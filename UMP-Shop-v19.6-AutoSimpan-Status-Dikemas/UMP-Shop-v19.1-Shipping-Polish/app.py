from flask import Flask, request, jsonify, session, send_from_directory, redirect, url_for
from pathlib import Path
import sqlite3, os
from werkzeug.security import generate_password_hash, check_password_hash

BASE = Path(__file__).resolve().parent
SITE = BASE / "static" / "site"
DB = BASE / "ump_shop.db"
app = Flask(__name__, static_folder="static")
app.secret_key = os.environ.get("UMP_SECRET_KEY", "ganti-kunci-rahasia-ump-shop-sebelum-online")
app.config.update(SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SAMESITE="Lax")

def db():
    con = sqlite3.connect(DB)
    con.row_factory = sqlite3.Row
    return con

def init_db():
    with db() as con:
        con.execute("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, role TEXT NOT NULL)")
        # Demo accounts; change passwords before any public deployment.
        for username, password, role in [("admin", "admin123", "admin"), ("owner", "owner123", "owner"), ("customer", "customer123", "customer")]:
            if not con.execute("SELECT id FROM users WHERE username=?", (username,)).fetchone():
                con.execute("INSERT INTO users(username,password_hash,role) VALUES(?,?,?)", (username, generate_password_hash(password), role))

@app.get("/")
def home(): return send_from_directory(SITE, "index.html")

@app.get("/<path:filename>")
def site_file(filename):
    # Serve only files inside the existing website folder.
    return send_from_directory(SITE, filename)

@app.post("/api/login")
def login():
    data = request.get_json(silent=True) or request.form
    username = str(data.get("username", "")).strip()
    password = str(data.get("password", ""))
    requested_role = str(data.get("role", "customer"))
    with db() as con:
        user = con.execute("SELECT * FROM users WHERE username=?", (username,)).fetchone()
    if not user or not check_password_hash(user["password_hash"], password) or user["role"] != requested_role:
        return jsonify(ok=False, message="Login gagal. Periksa jenis akun, username, dan password."), 401
    session.clear(); session["user_id"] = user["id"]; session["username"] = user["username"]; session["role"] = user["role"]
    redirect_page = "dashboard.html" if user["role"] == "admin" else ("owner.html" if user["role"] == "owner" else "customer.html")
    return jsonify(ok=True, role=user["role"], redirect=redirect_page)

@app.post("/api/logout")
def logout():
    session.clear()
    return jsonify(ok=True, redirect="index.html")

@app.get("/api/session")
def session_info():
    if "user_id" not in session: return jsonify(authenticated=False), 401
    return jsonify(authenticated=True, username=session["username"], role=session["role"])

@app.post("/api/messages/delete")
def delete_message():
    # Endpoint guard for future server-backed chat storage; current chat history remains in browser localStorage.
    if "user_id" not in session: return jsonify(ok=False, message="Silakan login kembali."), 401
    data = request.get_json(silent=True) or {}
    if data.get("message_id") is None: return jsonify(ok=False, message="ID pesan wajib diisi."), 400
    return jsonify(ok=True, message="Permintaan hapus diterima. Untuk chat lintas perangkat, riwayat pesan perlu dipindahkan ke database server." )


# --- Penyimpanan bersama: SQLite (lokal) atau Postgres (hosting) ---
import json, time

PG_URL = os.environ.get("DATABASE_URL") or os.environ.get("POSTGRES_URL")
ON_VERCEL = bool(os.environ.get("VERCEL"))
ALLOWED = {'ump_products','ump_transactions','ump_customer_orders','ump_attendance','ump_employees',
           'ump_wholesale_catalog','ump_customers','ump_chats','ump_reviews','ump_customer_admin_chats',
           'ump_payment_settings','ump_stock_history','attendance'}
NEWEST_FIRST = {'ump_customer_orders','ump_transactions','ump_reviews','ump_attendance','ump_stock_history'}
SCHEMA = "CREATE TABLE IF NOT EXISTS app_state (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT)"
_ready = False

class Store:
    """Satu transaksi ke SQLite atau Postgres."""
    def __enter__(self):
        if PG_URL:
            import psycopg
            self.con = psycopg.connect(PG_URL, prepare_threshold=None)
        else:
            self.con = sqlite3.connect(DB, timeout=10, isolation_level=None)
            self.con.execute("BEGIN IMMEDIATE")
        return self
    def run(self, sql, args=()):
        return self.con.execute(sql.replace('?', '%s') if PG_URL else sql, args)
    def __exit__(self, error_type, *_):
        self.con.rollback() if error_type else self.con.commit()
        self.con.close()

def prepare_store():
    """Buat tabel; database hosting yang masih kosong diisi data dari ump_shop.db."""
    global _ready
    if _ready: return
    with Store() as st:
        st.run(SCHEMA)
        if PG_URL and DB.exists() and not st.run("SELECT 1 FROM app_state LIMIT 1").fetchone():
            src = sqlite3.connect(f"file:{DB}?mode=ro", uri=True)
            for key, value in src.execute("SELECT key,value FROM app_state"):
                st.run("INSERT INTO app_state(key,value,updated_at) VALUES(?,?,?) ON CONFLICT(key) DO NOTHING",
                       (key, value, str(time.time_ns())))
            src.close()
    _ready = True

def storage_missing():
    return ON_VERCEL and not PG_URL

def no_storage():
    return jsonify(ok=False, message="Database belum dipasang di Vercel (DATABASE_URL kosong)."), 503

def item_id(item):
    if isinstance(item, dict):
        for field in ('orderId' if 'orderId' in item and 'items' in item else 'id', 'id'):
            if item.get(field) is not None: return str(item[field])
    return json.dumps(item, sort_keys=True, ensure_ascii=False)

def merge(key, current, upsert, remove, is_map):
    """Terapkan hanya perubahan dari satu perangkat, agar data perangkat lain tidak tertimpa."""
    removed = {str(x) for x in remove}
    if is_map:
        out = dict(current) if isinstance(current, dict) else {}
        out.update(upsert)
        return {k: v for k, v in out.items() if k not in removed}
    out = [x for x in (current if isinstance(current, list) else []) if item_id(x) not in removed]
    index = {item_id(x): i for i, x in enumerate(out)}
    new = []
    for item in upsert:
        i = index.get(item_id(item))
        if i is None: new.append(item)
        else: out[i] = item
    return new + out if key in NEWEST_FIRST else out + new

@app.get('/api/state')
def get_state():
    if storage_missing(): return no_storage()
    prepare_store()
    with Store() as st:
        stamps = st.run("SELECT key,updated_at FROM app_state ORDER BY key").fetchall()
        version = "|".join(f"{k}:{u}" for k, u in stamps)
        if request.args.get('v') == version:
            return jsonify(ok=True, unchanged=True)
        rows = st.run("SELECT key,value FROM app_state").fetchall()
    return jsonify(ok=True, version=version, state={k: json.loads(v) for k, v in rows})

@app.post('/api/state/<key>')
def put_state(key):
    if key not in ALLOWED: return jsonify(ok=False, message='Key tidak diizinkan'), 400
    if storage_missing(): return no_storage()
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict) or 'upsert' not in payload:
        return jsonify(ok=False, message='Muat ulang halaman untuk memakai versi terbaru.'), 400
    is_map = isinstance(payload['upsert'], dict)
    prepare_store()
    with Store() as st:
        st.run("INSERT INTO app_state(key,value,updated_at) VALUES(?,?,?) ON CONFLICT(key) DO NOTHING",
               (key, '{}' if is_map else '[]', '0'))
        lock = " FOR UPDATE" if PG_URL else ""
        current = json.loads(st.run("SELECT value FROM app_state WHERE key=?" + lock, (key,)).fetchone()[0])
        value = merge(key, current, payload['upsert'], payload.get('remove', []), is_map)
        st.run("UPDATE app_state SET value=?, updated_at=? WHERE key=?",
               (json.dumps(value, ensure_ascii=False), str(time.time_ns()), key))
    return jsonify(ok=True, value=value)

if __name__ == "__main__":
    init_db()
    print("UMP Shop berjalan di http://127.0.0.1:5000")
    app.run(host="127.0.0.1", port=5000, debug=True)

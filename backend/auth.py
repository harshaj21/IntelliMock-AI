"""Minimal real auth: SQLite + PBKDF2 password hashing + HMAC-signed tokens (stdlib only)."""
import base64, hashlib, hmac, json, os, secrets, sqlite3, time
from fastapi import Header, HTTPException

DB = os.path.join(os.path.dirname(__file__), "intellimock.db")
SECRET = os.getenv("APP_SECRET", "dev-secret-change-me").encode()
EMPTY_PROGRESS = {"scores": {"algorithms": 0, "complexity": 0, "communication": 0, "star": 0, "depth": 0},
                  "solved": {}, "submissions": [], "reports": []}


def db():
    c = sqlite3.connect(DB)
    c.row_factory = sqlite3.Row
    return c


def init():
    with db() as c:
        c.execute("create table if not exists users(email text primary key, name text, salt text, pw text, progress text)")


def _hash(pw: str, salt: str) -> str:
    return hashlib.pbkdf2_hmac("sha256", pw.encode(), salt.encode(), 120_000).hex()


def make_token(email: str) -> str:
    body = base64.urlsafe_b64encode(json.dumps({"e": email, "x": int(time.time()) + 7 * 86400}).encode()).decode()
    return body + "." + hmac.new(SECRET, body.encode(), hashlib.sha256).hexdigest()


def read_token(tok: str):
    try:
        body, sig = tok.split(".")
        if not hmac.compare_digest(sig, hmac.new(SECRET, body.encode(), hashlib.sha256).hexdigest()):
            return None
        data = json.loads(base64.urlsafe_b64decode(body))
        return data["e"] if data["x"] > time.time() else None
    except Exception:
        return None


def current_user(authorization: str = Header(None)) -> str:
    email = read_token(authorization.split(" ", 1)[1]) if authorization and " " in authorization else None
    if not email:
        raise HTTPException(401, "Please log in again.")
    return email


def signup(name: str, email: str, pw: str):
    email = email.strip().lower()
    if len(pw) < 6 or "@" not in email or not name.strip():
        raise HTTPException(400, "Enter your name, a valid email and a password of 6+ characters.")
    salt = secrets.token_hex(8)
    try:
        with db() as c:
            c.execute("insert into users values(?,?,?,?,?)",
                      (email, name.strip(), salt, _hash(pw, salt), json.dumps(EMPTY_PROGRESS)))
    except sqlite3.IntegrityError:
        raise HTTPException(409, "An account with this email already exists. Log in instead.")
    return {"token": make_token(email), "user": {"name": name.strip(), "email": email}, "progress": EMPTY_PROGRESS}


def login(email: str, pw: str):
    email = email.strip().lower()
    with db() as c:
        row = c.execute("select * from users where email=?", (email,)).fetchone()
    if not row or not hmac.compare_digest(row["pw"], _hash(pw, row["salt"])):
        raise HTTPException(401, "Wrong email or password.")
    return {"token": make_token(email), "user": {"name": row["name"], "email": email},
            "progress": json.loads(row["progress"])}


def get_user(email: str):
    with db() as c:
        row = c.execute("select * from users where email=?", (email,)).fetchone()
    if not row:
        raise HTTPException(401, "Account not found.")
    return {"user": {"name": row["name"], "email": email}, "progress": json.loads(row["progress"])}


def save_progress(email: str, progress: dict):
    with db() as c:
        c.execute("update users set progress=? where email=?", (json.dumps(progress), email))

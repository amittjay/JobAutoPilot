import pyodbc

CONN_STR = (
    "DRIVER={ODBC Driver 17 for SQL Server};"
    "SERVER=DESKTOP-68U9GSL\\AMITT;"
    "DATABASE=JobAutoPilot;"
    "Trusted_Connection=yes;"
)


def get_conn():
    return pyodbc.connect(CONN_STR)


def fetch_all(sql, params=()):
    conn = get_conn()
    cur = conn.cursor()
    cur.execute(sql, params)
    cols = [c[0] for c in cur.description] if cur.description else []
    rows = [dict(zip(cols, r)) for r in cur.fetchall()]
    conn.close()
    return rows


def execute(sql, params=()):
    conn = get_conn()
    cur = conn.cursor()
    cur.execute(sql, params)
    conn.commit()
    conn.close()
    return True

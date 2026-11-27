# -*- coding: utf-8 -*-
import psycopg2

c = psycopg2.connect("postgresql://almahue:almahue@localhost:5433/almahue")
cur = c.cursor()
cur.execute('SELECT id, "razonSocial", activo FROM erp."Empresa" ORDER BY id')
print("EMPRESAS")
for r in cur.fetchall():
    print(r)

cur.execute(
    """
    SELECT u.id, u.email, u.nombre, u."rolId", r.nombre, u."empresaId"
    FROM erp."Usuario" u
    LEFT JOIN erp."Rol" r ON r.id = u."rolId"
    WHERE r.nombre ILIKE %s OR u.email ILIKE %s OR r.permisos::text LIKE %s
    ORDER BY u.email
    """,
    ("%admin%", "%admin%", "%\"*%\"%"),
)
print("ADMINS")
for r in cur.fetchall():
    print(r)

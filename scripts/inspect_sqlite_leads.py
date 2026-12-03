import json
import os
import sqlite3

paths = [
    r"scripts/ec2-custom.db",
    r"prisma/db/custom.db",
    r"db/custom.db",
    r"vidyamarg-backup/prisma/db/custom.db",
]

for path in paths:
    if not os.path.exists(path):
        print(path, "MISSING")
        continue
    con = sqlite3.connect(path)
    cur = con.cursor()
    cur.execute(
        "select id, deleted, length(data) from Record where collection='leads'"
    )
    rows = cur.fetchall()
    active = [r for r in rows if r[1] == 0]
    deleted = [r for r in rows if r[1] != 0]
    deleted_with_data = [r for r in deleted if (r[2] or 0) > 2]
    print("==", path, "size", os.path.getsize(path))
    print(
        " total",
        len(rows),
        "active",
        len(active),
        "deleted",
        len(deleted),
        "deletedWithData",
        len(deleted_with_data),
    )
    for r in active[:8]:
        cur.execute(
            "select data from Record where collection=? and id=?", ("leads", r[0])
        )
        raw = cur.fetchone()[0]
        try:
            d = json.loads(raw)
            print("  active", r[0], d.get("studentName"), "fee", d.get("totalFee"))
        except Exception as e:
            print("  active", r[0], e)
    con.close()

"""Upgrade the previous checkins table without deleting user observations.
Back up the database, stop the API, then run from backend:
    python migrate_optional_sensors.py
Uses the same backend/.env DATABASE_URL as the application.
Fresh databases do not need this script. No accounts or example records are added.
"""
from sqlalchemy import inspect, text
from main import engine, Checkin
names=['moisture','ph','nitrogen','phosphorus','potassium']
columns={c['name']:c for c in inspect(engine).get_columns('checkins')}
needs_nullable=any(k in columns and not columns[k]['nullable'] for k in names)
missing=[k for k in ['temperature','humidity','notes'] if k not in columns]
if not needs_nullable and not missing:
    print('Schema is already up to date. No changes made.')
elif engine.dialect.name=='sqlite':
    # Rebuild only this table; preserve all existing column values and row IDs.
    with engine.begin() as conn:
        backup='checkins_before_optional_sensors'
        if backup in inspect(conn).get_table_names():raise RuntimeError('A migration backup table already exists. Inspect it before retrying.')
        before=conn.execute(text('SELECT COUNT(*) FROM checkins')).scalar_one()
        conn.execute(text(f'ALTER TABLE checkins RENAME TO {backup}'))
        Checkin.__table__.create(conn)
        targets=[];sources=[]
        for col in Checkin.__table__.columns:
            if col.name in columns:
                targets.append(col.name);sources.append(col.name)
            elif col.name=='notes':targets.append('notes');sources.append("''")
        conn.execute(text(f"INSERT INTO checkins ({', '.join(targets)}) SELECT {', '.join(sources)} FROM {backup}"))
        after=conn.execute(text('SELECT COUNT(*) FROM checkins')).scalar_one()
        if before!=after:raise RuntimeError('Row-count mismatch; aborting migration.')
        conn.execute(text(f'DROP TABLE {backup}'))
    print(f'Upgraded SQLite schema. Preserved {after} observations.')
elif engine.dialect.name=='mysql':
    # MySQL DDL implicitly commits. Back up first and do not run concurrently.
    with engine.begin() as conn:
        for k in names:
            if k in columns and not columns[k]['nullable']:conn.execute(text(f'ALTER TABLE checkins MODIFY COLUMN {k} DOUBLE NULL'))
        for k in missing:
            conn.execute(text(f'ALTER TABLE checkins ADD COLUMN {k} '+('TEXT NULL' if k=='notes' else 'DOUBLE NULL')))
        conn.execute(text("UPDATE checkins SET notes='' WHERE notes IS NULL"))
    print('Upgraded MySQL optional-sensor schema. Existing observations retained.')
else:raise RuntimeError('This migration supports SQLite and MySQL only.')

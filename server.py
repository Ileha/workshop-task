#!/usr/bin/env python3
"""Serves the page from public/ and read-only question data from a local SQLite database."""
import argparse
import json
import os
import re
import sqlite3
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PUBLIC = ROOT / 'public'
DB_PATH = ROOT / 'questions.db'
SQL_FILES = [ROOT / 'db' / 'schema.sql', ROOT / 'db' / 'seed.sql']
QUESTIONS_URL = re.compile(r'/api/topics/(\d+)/questions')


def create_db(path):
    # Build in a temp file and rename it, so an interrupted run never leaves a half-filled database.
    tmp = path.with_name(path.name + '.tmp')
    tmp.unlink(missing_ok=True)
    con = sqlite3.connect(tmp)
    try:
        for f in SQL_FILES:
            con.executescript(f.read_text(encoding='utf-8'))
        con.commit()
    finally:
        con.close()
    os.replace(tmp, path)


def query(sql, params=()):
    # mode=ro: the web page can only read; edit questions through db/seed.sql or the sqlite3 shell.
    con = sqlite3.connect(f'{DB_PATH.as_uri()}?mode=ro', uri=True)
    con.row_factory = sqlite3.Row
    try:
        return [dict(r) for r in con.execute(sql, params)]
    finally:
        con.close()


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split('?', 1)[0]
        if not path.startswith('/api/'):
            return super().do_GET()
        try:
            if path == '/api/topics':
                return self.send_json(query('select id, name from topics order by name'))
            if path == '/api/questions':
                return self.send_json(query(
                    'select q.id, q.text, t.name as topic from questions q join topics t on t.id = q.topic_id'))
            m = QUESTIONS_URL.fullmatch(path)
            if not m:
                return self.send_json({'error': 'not found'}, 404)
            topic_id = int(m[1])
            if not query('select 1 from topics where id = ?', (topic_id,)):
                return self.send_json({'error': 'topic not found'}, 404)
            self.send_json(query('select id, text from questions where topic_id = ?', (topic_id,)))
        except sqlite3.Error as e:
            self.send_json({'error': str(e)}, 500)

    def send_json(self, data, status=200):
        body = json.dumps(data).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(body)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--port', type=int, default=8000)
    p.add_argument('--host', default='0.0.0.0',
                   help='0.0.0.0 (default) lets phones on the same Wi-Fi connect; 127.0.0.1 = this computer only')
    p.add_argument('--reset', action='store_true',
                   help='rebuild questions.db from db/*.sql, discarding changes made directly in the database')
    args = p.parse_args()

    if args.reset or not DB_PATH.exists():
        create_db(DB_PATH)
        print(f'Created {DB_PATH.name} from db/schema.sql and db/seed.sql')
    try:
        [counts] = query('select (select count(*) from topics) topics, (select count(*) from questions) questions')
        print(f'{counts["topics"]} topics, {counts["questions"]} questions')
    except sqlite3.Error as e:
        print(f'Warning: cannot read {DB_PATH.name} ({e}). Run with --reset to rebuild it.')

    server = ThreadingHTTPServer((args.host, args.port), partial(Handler, directory=str(PUBLIC)))
    print(f'Open http://localhost:{args.port} (Ctrl+C to stop)')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == '__main__':
    main()

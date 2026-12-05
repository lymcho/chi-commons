#!/usr/bin/env python3
"""Open the local app without replacing a server already using the requested port."""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.request import urlopen
import argparse,webbrowser
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--open',action='store_true');p.add_argument('--port',type=int,default=8765);args=p.parse_args()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
for port in range(args.port,args.port+20):
 url=f'http://127.0.0.1:{port}/'
 try:
  with urlopen(url,timeout=.3) as r:ours=b'<title>CHI Commons' in r.read(20000)
 except Exception:ours=False
 if ours:
  print('CHI Commons is ready at '+url,flush=True)
  if args.open:webbrowser.open(url)
  raise SystemExit(0)
 try:server=ThreadingHTTPServer(('127.0.0.1',port),partial(Handler,directory=str(ROOT)));break
 except OSError:continue
else:raise SystemExit('Could not find an available local preview port.')
print('CHI Commons is ready at '+url+'\nKeep this window open while exploring.',flush=True)
if args.open:webbrowser.open(url)
try:server.serve_forever()
except KeyboardInterrupt:server.server_close()

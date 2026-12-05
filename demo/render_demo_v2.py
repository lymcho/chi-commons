from pathlib import Path
import functools,http.server,threading,subprocess,base64,json,math,wave,struct,time
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent
OUT=ROOT/'output-v2';OUT.mkdir(exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True)
 page=browser.new_page(viewport={'width':1920,'height':1080},device_scale_factor=1)
 page.goto(f'http://127.0.0.1:{server.server_port}/film-v2.html')
 page.wait_for_function('window.isReady === true')
 page_errors=[]
 page.on('pageerror',lambda error:page_errors.append(str(error)))
 page.evaluate('window.setManual()')
 for sec in [0.7,3,5.8,8,10.8,13.9,16.1,19.4,21.8,24.4,26.5,28.8]:
  page.evaluate('(t)=>window.renderAt(t)',sec)
  page.locator('canvas').screenshot(path=str(OUT/f'frame-{sec:04.1f}.png'))
 assert not page_errors,page_errors
 print('Storyboard frames ready',flush=True)
 if '--frames-only' not in __import__('sys').argv:
  sr=48000;duration=30;notes=[(4.4,660),(10.3,587),(15.5,784),(17.5,660),(23.3,880),(26.4,587)]
  with wave.open(str(OUT/'interaction-cues.wav'),'wb') as w:
   w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr)
   buf=bytearray()
   for n in range(sr*duration):
    t=n/sr;s=0
    for onset,freq in notes:
     dt=t-onset
     if 0<=dt<.16:s+=.075*math.sin(2*math.pi*freq*dt)*(1-math.exp(-dt*300))*math.exp(-dt*36)
    buf.extend(struct.pack('<h',int(max(-1,min(1,s))*32767)))
   w.writeframes(buf)
  cmd=['ffmpeg','-y','-hide_banner','-loglevel','warning','-f','image2pipe','-vcodec','mjpeg','-framerate','30','-i','pipe:0','-i',str(OUT/'interaction-cues.wav'),'-c:v','libx264','-preset','medium','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-t','30','-movflags','+faststart',str(OUT/'chi-commons-30s-landscape-v2.mp4')]
  with open(OUT/'render.log','w') as err:
   proc=subprocess.Popen(cmd,stdin=subprocess.PIPE,stderr=err)
   for f in range(900):
    b=page.evaluate('(t)=>{window.renderAt(t);return document.getElementById("scene").toDataURL("image/jpeg",0.93).split(",")[1]}',f/30)
    proc.stdin.write(base64.b64decode(b))
    if f%150==0:print(f'Rendered {f}/900 frames',flush=True)
   proc.stdin.close();code=proc.wait()
   if code:raise RuntimeError((OUT/'render.log').read_text())
  print('MP4 export complete',flush=True)
 browser.close()
server.shutdown()

"""Measure visible movement during heavy scrolling, touch swipes and tap-to-walk."""
from pathlib import Path
import json,os
from playwright.sync_api import sync_playwright
BASE=os.environ.get('CHI_PREVIEW_URL','http://127.0.0.1:8765/')
OUT=Path(__file__).resolve().parents[1]/'evidence'/'explorer';OUT.mkdir(exist_ok=True)
checks=[];measurements={}
def check(label,condition=True):
 assert condition,label
 checks.append(label);print('PASS',label,flush=True)
def record(page,seconds):
 page.evaluate('''seconds=>{window.paceDone=false;window.paceFrames=[];const start=performance.now();function take(t){paceFrames.push({t,x:commons.actor.x,y:commons.actor.y,distance:commons.actor.distance});if(t-start<seconds*1000)requestAnimationFrame(take);else window.paceDone=true;}requestAnimationFrame(take)}''',seconds)
def measured(page,label):
 page.wait_for_function('window.paceDone');samples=page.evaluate('paceFrames')
 speeds=[(b['distance']-a['distance'])*1000/(b['t']-a['t']) for a,b in zip(samples,samples[1:]) if b['t']>a['t']]
 measurements[label]={'peak_pixels_per_second':max(speeds,default=0),'samples':samples}
 return max(speeds,default=0)
with sync_playwright() as p:
 b=p.chromium.launch();page=b.new_page(viewport={'width':1440,'height':1000});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(BASE);page.wait_for_function('window.appReady')
 cap=page.evaluate("async()=> (await import('/app/movement.js')).MAX_WALK_SPEED")
 check('A single walking speed limit is configured',cap==68)
 page.locator('#stage').hover();record(page,3)
 for _ in range(6):page.mouse.wheel(0,1800);page.wait_for_timeout(30)
 peak=measured(page,'rapid_wheel');check('Fast repeated wheel input stays below the walking speed cap',0<peak<=cap+.5)
 page.get_by_role('button',name='Enter AI & us',exact=True).click();page.wait_for_function('commons.actor.path.length > 0')
 record(page,1.5);peak=measured(page,'tap_to_walk');check('Tap-to-walk uses the same speed cap',0<peak<=cap+.5)
 page.wait_for_function("commons.state.scene === 'room'",timeout=12000);check('Paced walking still reaches the room')
 context=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True);phone=context.new_page();phone.on('pageerror',lambda e:errors.append(str(e)));phone.goto(BASE);phone.wait_for_function('window.appReady');touch=context.new_cdp_session(phone)
 record(phone,2.8);touch.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':195,'y':660}]})
 for i in range(1,9):touch.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':195,'y':660-i*47}]});phone.wait_for_timeout(16)
 touch.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});peak=measured(phone,'fast_swipe');check('A fast mobile flick also stays below the speed cap',0<peak<=cap+.5)
 check('All four illustrated directions and twelve poses load',phone.evaluate("async()=>{const{explorerFrames}=await import('/app/assets/explorer-frames.js');return ['up','down','left','right'].every(d=>explorerFrames[d].length===3)&&commons.renderer.images.explorer.width>0}"))
 phone.get_by_role('button',name='Reduce motion',exact=True).click();phone.locator('#stage').focus();phone.keyboard.press('ArrowUp');phone.wait_for_timeout(150)
 check('Quiet mode keeps instant movement available without a walk animation',phone.evaluate('commons.actor.stride===0'))
 check('Character drawing and paced movement have no runtime errors',not errors)
 (OUT/'pace-checks.json').write_text(json.dumps({'checks':checks,'speed_cap':cap,'measurements':measurements,'runtime_errors':errors},indent=2));b.close()
print(f'Completed {len(checks)} pace and character checks')

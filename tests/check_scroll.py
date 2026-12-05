"""Check smooth scrolling, input cancellation, touch, and native panel scrolling."""
from pathlib import Path
import json
import os
from playwright.sync_api import sync_playwright

BASE = os.environ.get('CHI_PREVIEW_URL', 'http://127.0.0.1:8765/')
OUT = Path(__file__).resolve().parents[1] / 'evidence' / 'scroll'
OUT.mkdir(parents=True, exist_ok=True)
checks = []


def check(label, condition=True):
    assert condition, label
    checks.append(label)
    print('PASS', label, flush=True)


def wait(page, expression):
    page.wait_for_function(expression, timeout=12000)


with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': 1440, 'height': 1000})
    errors = []
    external = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: external.append(r.url) if not r.url.startswith(BASE) else None)
    page.goto(BASE)
    wait(page, 'window.appReady === true')
    check('Lenis has the complete bounded world scroll range', page.evaluate('commons.scrolling.lenis.limit === 1170'))
    page.locator('#stage').hover()
    page.evaluate('''() => {
      window.motionSamples=[]; const start=performance.now();
      function sample(t){motionSamples.push({t:t-start,y:commons.actor.y});
        if(t-start<1100)requestAnimationFrame(sample);else window.motionDone=true;}
      requestAnimationFrame(sample);
    }''')
    page.mouse.wheel(0, 180)
    wait(page, 'window.motionDone === true')
    samples = page.evaluate('motionSamples')
    positions = [s['y'] for s in samples]
    check('Wheel input eases through intermediate positions', len({round(y, 1) for y in positions}) > 12)
    check('Scrolling keeps the existing upward exploration direction', positions[-1] < positions[0] - 40)
    check('Forward glide is monotonic without position jumps', all(b <= a + .1 and a-b < 30 for a, b in zip(positions, positions[1:])))
    before = page.evaluate('commons.actor.y')
    page.mouse.wheel(0, -90)
    wait(page, f'commons.actor.y > {before + 30}')
    check('Reverse scrolling works smoothly')

    # Interrupt an active glide with a real click on a moving doorway.
    page.mouse.wheel(0, 50)
    page.wait_for_timeout(60)
    box = page.locator('[data-hotspot="door-ai"]').bounding_box()
    page.mouse.click(box['x']+box['width']/2, box['y']+box['height']/2)
    wait(page, 'commons.scrolling.lenis.isStopped && commons.actor.path.length > 0')
    check('Tapping a doorway immediately cancels scroll momentum')
    wait(page, "commons.state.scene === 'room'")
    check('Tap-to-walk still enters a room')
    page.locator('#back-button').click()
    wait(page, "commons.state.scene === 'world'")
    check('Returning from a room preserves the doorway position', page.evaluate('Math.abs(commons.actor.x-62)<1'))
    page.locator('#stage').hover()
    page.mouse.wheel(0, 100)
    wait(page, 'commons.scrolling.centering')
    x = page.evaluate('commons.actor.x')
    check('Scrolling from a doorway walks back to the open lane', 62 <= x < 195)
    wait(page, 'commons.scrolling.active && Math.abs(commons.actor.x-195)<1')
    check('Smooth scrolling resumes after the character reaches the lane')

    page.mouse.wheel(0, 100)
    page.get_by_role('button', name='Open journal', exact=True).click()
    wait(page, "commons.state.panel === 'journal'")
    y = page.evaluate('commons.actor.y')
    page.wait_for_timeout(300)
    check('Opening a panel freezes the world immediately', abs(page.evaluate('commons.actor.y')-y)<.1)
    page.get_by_role('button', name='Close panel', exact=True).click()
    wait(page, '!commons.state.panel')
    page.get_by_role('button', name='Reduce motion', exact=True).click()
    page.locator('#stage').hover()
    page.mouse.wheel(0, 60)
    page.wait_for_timeout(120)
    y = page.evaluate('commons.actor.y')
    page.wait_for_timeout(300)
    check('Quiet mode removes the glide and walking animation', abs(page.evaluate('commons.actor.y')-y)<.1 and page.evaluate('commons.actor.stride === 0'))

    page.goto(BASE+'#/room/ai/research')
    wait(page, 'window.appReady === true')
    body = page.locator('.sheet-body')
    body.hover()
    page.mouse.wheel(0, 360)
    wait(page, 'document.querySelector(".sheet-body").scrollTop > 0')
    check('Research panels retain their own native scrolling', page.evaluate('commons.scrolling.lenis.isStopped'))
    check('Lenis is served locally without external runtime requests', not external)

    context = browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    phone = context.new_page()
    phone.on('pageerror', lambda e: errors.append(str(e)))
    phone.goto(BASE)
    wait(phone, 'window.appReady === true')
    touch = context.new_cdp_session(phone)
    initial = phone.evaluate('commons.actor.y')
    touch.send('Input.dispatchTouchEvent', {'type':'touchStart','touchPoints':[{'x':195,'y':610}]})
    for i in range(1, 9):
        touch.send('Input.dispatchTouchEvent', {'type':'touchMove','touchPoints':[{'x':195,'y':610-i*12}]})
        phone.wait_for_timeout(20)
    touch.send('Input.dispatchTouchEvent', {'type':'touchEnd','touchPoints':[]})
    wait(phone, f'commons.actor.y < {initial-40}')
    check('Real one-finger swipes work with Lenis')
    phone.wait_for_timeout(500)
    phone.get_by_role('button', name='Enter AI & us', exact=True).tap()
    wait(phone, "commons.state.scene === 'room'")
    check('Touch taps remain distinct from swipe gestures')
    phone.screenshot(path=str(OUT/'mobile-room.png'), animations='disabled')

    reduced = browser.new_page(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
    reduced.goto(BASE)
    wait(reduced, 'window.appReady === true')
    reduced.locator('#stage').focus()
    reduced.keyboard.press('ArrowUp')
    wait(reduced, 'commons.actor.y < 1700')
    check('System reduced-motion preference is respected', reduced.evaluate('commons.quiet && commons.actor.stride === 0'))
    check('No scrolling or interaction runtime errors', not errors)
    (OUT/'checks.json').write_text(json.dumps({'passed':len(checks),'checks':checks,'motion_samples':samples,'runtime_errors':errors}, indent=2))
    browser.close()

print(f'Completed {len(checks)} scroll checks')

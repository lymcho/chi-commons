"""Export the concept companion, its presentation boards, and a portable ZIP.
Run from the project root with the local preview available on port 8765.
"""
from pathlib import Path
import base64
import html
import json
import zipfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CONCEPT = ROOT / 'concepts'
EXPORT = ROOT / 'exports'
EXPORT.mkdir(exist_ok=True)

def data_image(path):
    return 'data:image/png;base64,' + base64.b64encode(path.read_bytes()).decode()

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': 1440, 'height': 1100}, device_scale_factor=2)
    page.goto('http://127.0.0.1:8765/concepts/')
    page.wait_for_function('window.conceptReady === true')
    meta = page.evaluate('''() => [...document.querySelectorAll('.concept')].map(el => ({
      screen: el.querySelector('.phone').dataset.screen,
      title: el.querySelector('h3').textContent,
      label: el.querySelector('.eyebrow').textContent,
      phase: el.querySelector('.phase').textContent
    }))''')
    for el in page.locator('.phone').all():
        el.screenshot(path=str(CONCEPT / 'screens' / (el.get_attribute('data-screen') + '.png')))
    css = (CONCEPT / 'style.css').read_text()
    evidence = 'data:application/json;base64,' + base64.b64encode((CONCEPT / 'archive-evidence.json').read_bytes()).decode()
    portable = page.evaluate('''({css, evidence}) => {
      const doc = document.documentElement.cloneNode(true);
      const originals = [...document.querySelectorAll('canvas')];
      [...doc.querySelectorAll('canvas')].forEach((c,i) => {
        const img = document.createElement('img');
        img.className = c.className;
        img.alt = 'Hand-drawn concept scene: ' + c.dataset.scene;
        img.src = originals[i].toDataURL('image/png');
        c.replaceWith(img);
      });
      doc.querySelectorAll('script,link[rel="stylesheet"]').forEach(x => x.remove());
      const style = document.createElement('style'); style.textContent = css; doc.querySelector('head').append(style);
      const prototype = doc.querySelector('a[href="../"]');
      prototype.href = '#next'; prototype.textContent = 'Prototype scope';
      const counts = doc.querySelector('a[href="archive-evidence.json"]');
      counts.href = evidence; counts.download = 'archive-evidence.json';
      return '<!doctype html>\\n' + doc.outerHTML;
    }''', {'css': css, 'evidence': evidence})
    portable_path = EXPORT / 'CHI-Commons-Concept-Companion.html'
    portable_path.write_text(portable)

    board_css = '''*{box-sizing:border-box}body{margin:0;background:#f7f7f7;color:#252525;font-family:Arial,Helvetica,sans-serif}.board{width:1440px;padding:48px 56px 28px}.top{display:flex;justify-content:space-between;align-items:start;border-top:1px solid #aaa;padding-top:16px}.brand,.eyebrow{font-size:10px;letter-spacing:.12em}.eyebrow{color:#bc4d31}h1{font-size:42px;letter-spacing:-.04em;font-weight:400;margin:27px 0 12px}.intro{font-size:15px;color:#666;line-height:1.6;margin:0 0 32px;max-width:1100px}.screens{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:28px}article{min-width:0}article .eyebrow{font-size:9px;height:26px;line-height:1.5;margin:0}h2{font-size:17px;font-weight:400;letter-spacing:-.015em;line-height:1.3;height:46px;margin:8px 0 17px}img{display:block;width:100%;height:auto;border:1px solid #bbb}.caption{font-size:12px;line-height:1.6;color:#626262;margin:15px 0 0;min-height:60px}.foot{border-top:1px solid #c7c7c7;margin-top:30px;padding-top:15px;display:flex;justify-content:space-between;font-size:10px;color:#777}'''
    boards = [
      ('01-arrive-discover-connect', 'A question becomes a way into CHI.',
       'Begin with a concern, discover an unexpected relationship, and carry a shared question into the conference.', meta[:4],
       ['Start with what someone wonders about, then suggest an intelligible first room.',
        'Explain why another room is relevant, with the original research close by.',
        'Invite a small contribution around a question. Quiet participation stays welcome.',
        'Turn something from the archive into a question to take into a live encounter.']),
      ('02-reflect-return-include', 'The experience keeps growing after the encounter.',
       'Preserve what shifted, return to an unfinished thread, explore the archive across years, and choose a comfortable way in.', meta[4:],
       ['Record a change in thinking alongside the research that prompted it.',
        'Build a personal trail of questions, papers, and private reflections.',
        'Explore a changing research landscape using clearly defined historical measures.',
        'Offer the same research and journal through a reading view as well as the world.'])
    ]
    for slug, title, intro, items, captions in boards:
        cards = ''.join('<article><p class="eyebrow">'+html.escape(item['label'])+'</p><h2>'+html.escape(item['title'])+'</h2><img alt="'+html.escape(item['title'])+'" src="'+data_image(CONCEPT/'screens'/(item['screen']+'.png'))+'"><p class="caption">'+html.escape(caption)+'</p></article>' for item,caption in zip(items,captions))
        content = '<!doctype html><html lang="en"><meta charset="utf-8"><title>'+html.escape(title)+'</title><style>'+board_css+'</style><main class="board"><div class="top"><span class="brand">CHI COMMONS</span><span class="eyebrow">PROPOSED EXTENSIONS / VISUAL STUDIES</span></div><h1>'+html.escape(title)+'</h1><p class="intro">'+html.escape(intro)+'</p><div class="screens">'+cards+'</div><div class="foot"><span>A community you can find your way into.</span><span>Concept companion · 2026</span></div></main></html>'
        (CONCEPT/'boards'/(slug+'.html')).write_text(content)
        board = browser.new_page(viewport={'width':1440,'height':1050},device_scale_factor=2)
        board.set_content(content)
        board.locator('img').evaluate_all('(imgs)=>Promise.all(imgs.map(i=>i.decode()))')
        board.locator('.board').screenshot(path=str(CONCEPT/'boards'/(slug+'.png')))
        board.close()
    # Verify the companion with the network disabled, including mobile bounds.
    context = browser.new_context(offline=True, viewport={'width':1440,'height':1100})
    check = context.new_page()
    errors=[]
    check.on('pageerror',lambda e:errors.append(str(e)))
    check.goto(portable_path.as_uri())
    check.locator('.art').evaluate_all('(imgs)=>Promise.all(imgs.map(i=>i.decode()))')
    result={'offline_errors':errors,'screen_count':check.locator('.phone').count(),'external_dependencies':check.locator('script[src],link[rel="stylesheet"],img:not([src^="data:"])').count(),'width_checks':[]}
    for width in [1440,768,390,320]:
        check.set_viewport_size({'width':width,'height':900})
        result['width_checks'].append({'width':width,'horizontal_overflow':check.evaluate('document.documentElement.scrollWidth>innerWidth')})
    assert result['screen_count']==8 and not result['offline_errors'] and result['external_dependencies']==0
    assert not any(c['horizontal_overflow'] for c in result['width_checks'])
    (CONCEPT/'export-check.json').write_text(json.dumps(result,indent=2))
    browser.close()

readme = '''CHI COMMONS — CONCEPT COMPANION

Open CHI-Commons-Concept-Companion.html in a browser. It is self-contained and works offline.

The companion explains the concept, form factor, eight proposed extensions, a development sequence, and pilot questions.
The screens folder contains eight individual PNGs. The boards folder contains two four-screen presentation boards.
Archive-evidence.json records the historical keyword counts and method.

These are visual studies, not implemented app features. Social contributions and personal notes are illustrative.
The historical keyword counts use the supplied CHI 2023–2026 programme feeds; they describe phrase prevalence, not popularity or impact.
The working prototype is packaged separately. It has not been changed by this companion.

Programme data © ACM CHI 2027, CC BY-NC-SA 4.0.
Source documentation and original feeds are linked inside the companion.
'''
(EXPORT/'CHI-Commons-Concept-README.txt').write_text(readme)
archive = EXPORT/'CHI-Commons-Concept-Companion.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as z:
    z.write(portable_path, portable_path.name)
    z.writestr('README.txt',readme)
    z.write(CONCEPT/'archive-evidence.json','archive-evidence.json')
    for f in sorted((CONCEPT/'screens').glob('*.png')): z.write(f,'screens/'+f.name)
    for f in sorted((CONCEPT/'boards').glob('0*.png')): z.write(f,'boards/'+f.name)
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
print(json.dumps({'companion':str(portable_path),'zip':str(archive),'zip_mb':round(archive.stat().st_size/1e6,2),'checks':result},indent=2))

import { drawing, colors } from '../app/ink.js';
import { character } from '../app/character.js';
import { prepareExplorerAtlas } from '../app/explorer.js';
import { Renderer } from '../app/renderer.js';
import { rooms } from '../app/scenes.js';

const images = {};
const files = { explorer: 'explorer-atlas.png', home: 'home-sheet.png', coffee: 'coffee.png', picnic: 'picnic.png', vase: 'vase.png', stool: 'stool.png', backpack: 'backpack.png' };
const book = '<svg class="book-icon" viewBox="0 0 26 28" aria-hidden="true"><path d="M6 3L23 2L22 25L6 26ZM3 7H8M3 12H8M3 17H8M3 22H8M11 8H19M11 12H18M11 16H18"/></svg>';
const lock = '<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M2 6H10V13H2ZM4 6V3A2 2 0 0 1 8 3V6"/></svg>';
document.querySelectorAll('.journal-slot').forEach(el => el.innerHTML = book);
document.querySelectorAll('.lock-slot').forEach(el => el.innerHTML = lock);

function render(canvas) {
  const rect = canvas.getBoundingClientRect();
  const ratio = rect.width / 390;
  const H = rect.height / ratio;
  const c = canvas.getContext('2d');
  canvas.width = Math.round(rect.width * 2);
  canvas.height = Math.round(rect.height * 2);
  c.setTransform(2 * ratio, 0, 0, 2 * ratio, 0, 0);
  c.fillStyle = colors.world; c.fillRect(0, 0, 390, H);
  const d = drawing(c, images);
  const p = Object.create(Renderer.prototype);
  Object.assign(p, { c, d, images, selected: null, hover: null });
  const hero = (x, y, dir = 'up', scale = 1.12) => character(d, { x, y, dir, distance: 0, stride: 0 }, { quiet: true, scale });
  const guest = (x, y, dir = 'down', scale = 1.05) => character(d, { x, y, dir, distance: 0, stride: 0 }, { guide: true, quiet: true, scale });
  const house = (id, x, y, scale) => {
    const r = rooms[id]; c.save(); c.translate(x, y); c.scale(scale, scale);
    p.building({ ...r, world: { ...r.world, x: 0, y: 0 }, door: { x: r.door.x - r.world.x, y: r.door.y - r.world.y } });
    c.restore();
  };
  const scene = canvas.dataset.scene;
  if (scene === 'compass') {
    house('ai', 37, 26, .78); house('play', 256, 105, .7);
    d.tree(196, 105, .7); d.plant(326, H - 19, .65);
    hero(176, H - 12); d.bench(31, H - 48, .8);
  } else if (scene === 'detour') {
    house('ai', 25, 31, .68); house('play', 266, 92, .68);
    guest(148, H - 29, 'right'); d.bubble(135, H - 115);
    hero(211, H - 15, 'right'); d.plant(46, H - 28, .64); d.tree(352, H - 14, .55);
  } else if (scene === 'table') {
    c.save(); c.translate(61, 17); c.scale(.86, .86); c.translate(-25, -1045); p.cafe(); c.restore();
    guest(62, H - 14, 'right'); guest(201, H - 38, 'left');
    hero(267, H - 11, 'left'); d.plant(343, H - 19, .85);
    d.bubble(188, H - 127); d.tree(327, 66, .58);
  } else if (scene === 'notice') {
    d.path([[217,39],[302,36],[302,129],[217,132],[217,39]], colors.world);
    d.line(226,132,226,153); d.line(294,130,294,150);
    d.rect(227,52,25,34, colors.paper); d.rect(261,51,30,22, colors.paper); d.rect(255,92,35,24, colors.paper);
    d.line(232,61,245,61); d.line(232,66,245,66); d.line(266,58,285,58); d.line(261,100,284,100);
    d.sign('QUESTIONS',222,13,75); hero(146,H-13,'right'); d.tree(47,H-20,.75); d.plant(344,H-29,.8);
  } else if (scene === 'pause') {
    d.bench(169,H-55,1.35); hero(115,H-11,'right'); d.tree(306,H-30,.85);
    d.plant(53,H-17,.6); d.line(0,H-29,34,H-29,'#999',.5);
  } else if (scene === 'connections') {
    const node = (label,x,y,w,selected=false) => {
      c.beginPath(); c.roundRect(x,y,w,31,4);c.fillStyle=colors.paper;c.fill();c.strokeStyle=selected?colors.accent:colors.ink;c.lineWidth=selected?.9:.6;c.stroke();
      d.text(label,x+w/2,y+19,11,colors.ink,'center');
    };
    c.strokeStyle='#858585';c.lineWidth=.65;
    c.beginPath();c.moveTo(195,57);c.bezierCurveTo(195,91,69,71,69,114);c.moveTo(195,57);c.bezierCurveTo(195,87,194,89,194,114);c.moveTo(195,57);c.bezierCurveTo(195,86,319,82,319,114);c.moveTo(69,145);c.bezierCurveTo(69,184,194,169,194,207);c.moveTo(319,145);c.bezierCurveTo(319,182,194,178,194,207);c.stroke();
    node('My original question',105,26,180,true);node('A paper',24,114,90);node('My note',149,114,90);node('A conversation',263,114,112);node('A question to return to',99,207,190);
    d.text('2026 archive',69,164,8,colors.muted,'center');d.text('My reflection',194,164,8,colors.muted,'center');d.text('An encounter',319,164,8,colors.muted,'center');
  } else if (scene === 'years') {
    for (let i=0;i<4;i++) {
      let x=24+i*91,y=19;
      d.path([[x,y+19],[x+14,y+10],[x+59,y+13],[x+45,y+22],[x,y+19]],colors.world);
      d.path([[x+45,y+22],[x+59,y+13],[x+59,y+86],[x+45,y+95],[x+45,y+22]],colors.world);
      d.path([[x,y+19],[x+45,y+22],[x+45,y+95],[x,y+92],[x,y+19]],colors.world);
      d.sign(String(2023+i),x+3,y+35,38);p.door(x+15,y+69,12,24,i===3);
    }
  } else if (scene === 'modes') {
    house('ai', 55, 12, .58); house('play', 286, 47, .5);
    hero(194,H-3,'down',1.04);d.plant(251,H-25,.5);
  }
}

async function init() {
  await Promise.all(Object.entries(files).map(([name,file]) => new Promise((resolve,reject) => {
    const image = new Image();
    image.onload = () => { images[name] = name === 'explorer' ? prepareExplorerAtlas(image) : image; resolve(); };
    image.onerror = () => reject(new Error('Cannot load '+file));
    image.src = new URL('../app/assets/'+file, import.meta.url);
  })));
  const canvases=[...document.querySelectorAll('canvas[data-scene]')];
  canvases.forEach(render);
  const observer=new ResizeObserver(entries=>entries.forEach(entry=>render(entry.target)));
  canvases.forEach(canvas=>observer.observe(canvas));
  window.conceptReady=true;
}
init().catch(error=>{console.error(error);window.conceptError=String(error)});

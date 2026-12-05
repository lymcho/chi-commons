import{drawing,colors}from'./ink.js';import{character}from'./character.js';import{prepareExplorerAtlas}from'./explorer.js';import{rooms,hotspots}from'./scenes.js';
const files={explorer:'explorer-atlas.png',chase:'chase-buildings.png',trees:'outside-c.png',home:'home-sheet.png',coffee:'coffee.png',picnic:'picnic.png',vase:'vase.png',stool:'stool.png',backpack:'backpack.png'};
export class Renderer{
 constructor(canvas,stage){this.canvas=canvas;this.stage=stage;this.c=canvas.getContext('2d');this.images={};this.d=drawing(this.c,this.images);this.W=390;this.H=650;this.camera=1300;this.hover=null;this.selected=null;this.pulse=null;this.scene='world';this.room='ai';this.resize();this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(stage);}
 async load(){await Promise.all(Object.entries(files).map(([name,file])=>new Promise((res,rej)=>{const im=new Image;im.onload=()=>{try{this.images[name]=name==='explorer'?prepareExplorerAtlas(im):im;res()}catch(e){rej(e)}};im.onerror=()=>rej(new Error('Could not load '+file));im.src=new URL('./assets/'+file,import.meta.url)})))}
 resize(){const r=this.stage.getBoundingClientRect();if(!r.width||!r.height)return;this.scale=r.width/390;this.H=r.height/this.scale;this.dpr=Math.min(devicePixelRatio||1,2.5);this.canvas.width=Math.round(r.width*this.dpr);this.canvas.height=Math.round(r.height*this.dpr);this.canvas.style.width=r.width+'px';this.canvas.style.height=r.height+'px';this.roomScale=Math.min(1,this.H/650);this.oy=(this.H-650*this.roomScale)/2;this.ox=(390-390*this.roomScale)/2;}
 screen(p){let x=p.x,y=p.y;if(this.scene==='world')y-=this.camera;else{x=this.ox+x*this.roomScale;y=this.oy+y*this.roomScale}return{x:x*this.scale,y:y*this.scale}}
 game(p){let x=p.x/this.scale,y=p.y/this.scale;if(this.scene==='world')y+=this.camera;else{x=(x-this.ox)/this.roomScale;y=(y-this.oy)/this.roomScale}return{x,y}}
 draw(actor,dt,time,quiet=false,panel=null){const c=this.c,d=this.d;c.setTransform(this.dpr*this.scale,0,0,this.dpr*this.scale,0,0);c.clearRect(0,0,390,this.H);c.fillStyle=colors.world;c.fillRect(0,0,390,this.H);
  if(this.scene==='world'){const target=Math.max(760,Math.min(2100-this.H,actor.y-this.H*.7));this.camera+= (target-this.camera)*(quiet?1:1-Math.exp(-dt*6));c.save();c.translate(0,-this.camera);this.world(actor,time,quiet);this.feedback(time);c.restore()}
  else{c.save();c.translate(this.ox,this.oy);c.scale(this.roomScale,this.roomScale);this.interior(actor,time,quiet,panel);this.feedback(time);c.restore()}
 }
 feedback(time){const c=this.c,d=this.d;
  if(this.pulse&&time-this.pulse.time<.7){const q=(time-this.pulse.time)/.7;c.save();c.globalAlpha=Math.sin(q*Math.PI)*.65;d.circle(this.pulse.x,this.pulse.y,7+q*13,null,colors.accent,.8);c.restore()}
 }
 cafe(){
  const d=this.d,c=this.c,{world,ink}=colors;
  // The canopy, its supports, and the counter share one perspective.
  d.line(46,1045,46,1102);
  d.line(153,1052,153,1108);
  const backL=[44,1045],backR=[159,1052],frontL=[20,1075],frontR=[138,1082];
  d.path([backL,backR,frontR,frontL,backL],world);
  const between=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  for(let i=0;i<12;i+=2){
   const a=between(backL,backR,i/12),b=between(backL,backR,(i+1)/12);
   const e=between(frontL,frontR,i/12),f=between(frontL,frontR,(i+1)/12);
   d.path([a,b,f,e,a],ink,ink,.35);
  }
  d.path([frontL,frontR,[138,1089],[20,1082],frontL],world);
  for(let i=0;i<12;i+=2){
   const a=between(frontL,frontR,i/12),b=between(frontL,frontR,(i+1)/12);
   d.path([a,b,[b[0],b[1]+7],[a[0],a[1]+7],a],ink,ink,.35);
  }
  d.path([[132,1121],[153,1106],[153,1150],[132,1165],[132,1121]],world);
  d.path([[25,1115],[132,1121],[132,1165],[25,1159],[25,1115]],world);
  d.path([[25,1115],[46,1100],[153,1106],[132,1121],[25,1115]],world);
  d.sign('COMMON TABLE',31,1131,96);
  // A legible cup and two full-size stools replace the tiny cropped props.
  c.beginPath();c.ellipse(100,1115,8,2.2,0,0,Math.PI*2);c.strokeStyle=ink;c.lineWidth=.55;c.stroke();
  d.path([[95,1107],[95,1113],[97,1115],[102,1115],[104,1113],[104,1107]],world);
  c.beginPath();c.ellipse(99.5,1107,4.5,1.5,0,0,Math.PI*2);c.fillStyle=world;c.fill();c.stroke();
  d.path([[104,1108],[107,1108],[107,1111],[104,1112]],null,ink,.55);
  for(const[x,y]of[[50,1184],[112,1188]]){
   d.line(x-7,y+1,x-7,y+15);d.line(x+8,y,x+8,y+13);d.line(x,y+5,x,y+19);
   d.path([[x-9,y],[x+1,y-4],[x+10,y],[x,y+5],[x-9,y]],world);
  }
 }
 watchTerminal(){
  const d=this.d,{world,ink}=colors;
  // Cabinet first; the monitor rests directly on its top, without a gap.
  d.path([[337,260],[357,245],[357,270],[337,285],[337,260]],world);
  d.path([[312,254.5],[337,260],[337,285],[312,279.5],[312,254.5]],world);
  d.path([[337,220],[359,205],[359,245],[337,260],[337,220]],world);
  d.path([[310,214],[332,199],[359,205],[337,220],[310,214]],world);
  d.path([[310,214],[337,220],[337,260],[310,254],[310,214]],world);
  // Screen and play icon lie within the same sloping front face.
  d.path([[314,220],[333,224],[333,251],[314,247],[314,220]],ink);
  d.path([[320,228],[328,236],[320,242],[320,228]],world,world,.4);
  d.circle(332,255,.8,null,ink,.45);
  d.sign('WATCH',307,174,52);
 }
 roomExit(active){
  const c=this.c,d=this.d,{world,ink,accent}=colors;
  c.beginPath();c.moveTo(31,565);c.lineTo(31,540);
  c.bezierCurveTo(31,531,36,525,44,525);
  c.bezierCurveTo(52,525,57,531,57,540);
  c.lineTo(57,565);c.closePath();c.fillStyle=world;c.fill();
  c.strokeStyle=active?accent:ink;c.lineWidth=.7;c.stroke();
  c.beginPath();c.moveTo(36,564);c.lineTo(36,541);
  c.bezierCurveTo(36,535,39,532,44,532);
  c.bezierCurveTo(49,532,52,535,52,541);
  c.lineTo(52,564);c.closePath();c.fillStyle=ink;c.fill();c.strokeStyle=ink;c.stroke();
  d.line(38,542,38,561,world,.45);d.circle(49,550,.65,world,world,.3);
  d.path([[30,565],[57,565],[60,568],[32,569],[30,565]],world,ink,.55);
 }
 door(x,y,w=17,h=33,active=false){const d=this.d,{ink,world,accent}=colors;d.path([[x,y+h],[x,y+8],[x+4,y+2],[x+w*.55,y],[x+w,y+7],[x+w,y+h],[x,y+h]],ink,ink,.7);d.line(x+2,y+h-2,x+2,y+10,world,.55);d.line(x+w*.55,y+h*.66,x+w*.8,y+h*.66,world,.45);if(active){this.c.save();this.c.globalAlpha=.7;d.path([[x-3,y+h+3],[x-3,y+7],[x+3,y-2],[x+w*.55,y-4],[x+w+3,y+5],[x+w+3,y+h+3]],null,accent,.8);this.c.restore()}}
 building(room){const d=this.d,{x,y,w,h}=room.world,{world,ink}=colors;const active=this.selected==='door-'+room.id||this.hover==='door-'+room.id;
  if(room.id==='ai'){
   d.path([[x,y],[x+28,y-14],[x+w+28,y-12],[x+w,y+2],[x,y]],world);d.path([[x+w,y+2],[x+w+28,y-12],[x+w+28,y+h-7],[x+w,y+h+6],[x+w,y+2]],world);d.path([[x,y],[x+w,y+2],[x+w,y+h+6],[x+1,y+h],[x,y]],world);
   // Tiny windows and irregular vertical details keep the hand-built architecture.
   for(let row=0;row<2;row++)for(let col=0;col<2;col++){const wx=x+18+col*27,wy=y+25+row*25;d.path([[wx,wy+11],[wx,wy+3],[wx+2,wy],[wx+7,wy],[wx+9,wy+3],[wx+9,wy+11],[wx,wy+11]],ink);d.line(wx+2,wy+9,wx+2,wy+3,world,.4)}
   d.sign('AI & US',x+12,y+87,64);this.door(room.door.x-8,room.door.y-17,17,34,active);d.plant(x+w+15,y+h+7,.65);
  }else if(room.id==='access'){
   // Both volumes use the same depth vector. Draw the tower first so its
   // windows and edges are properly hidden behind the lower entrance roof.
   const towerLeft=x+14,towerRight=x+w;
   d.path([[towerLeft,y+6],[towerLeft+20,y-9],[towerRight+20,y-5],[towerRight,y+10],[towerLeft,y+6]],world);
   d.path([[towerRight,y+10],[towerRight+20,y-5],[towerRight+20,y+h-29],[towerRight,y+h-14],[towerRight,y+10]],world);
   d.path([[towerLeft,y+6],[towerRight,y+10],[towerRight,y+h-14],[towerLeft,y+h-18],[towerLeft,y+6]],world);
   for(let i=0;i<2;i++){
    d.rect(x+34,y+23+i*15,23,6,ink);
    d.line(x+36,y+24.7+i*15,x+53,y+24.7+i*15,world,.4);
   }
   const porchLeft=x-6,porchRight=x+54;
   d.path([[porchRight,y+68],[porchRight+20,y+52],[porchRight+20,y+h-14],[porchRight,y+h+2],[porchRight,y+68]],world);
   d.path([[porchLeft,y+64],[porchRight,y+68],[porchRight,y+h+2],[porchLeft,y+h-2],[porchLeft,y+64]],world);
   d.path([[porchLeft,y+64],[porchLeft+20,y+48],[porchRight+20,y+52],[porchRight,y+68],[porchLeft,y+64]],world);
   d.sign('ACCESS',x-2,y+72,54);
   this.door(room.door.x-8,room.door.y-17,17,34,active);
  }else{
   // A single connected roof replaces the cropped tile patch. Its eaves
   // meet the walls, and all roof ribs stay inside the front roof plane.
   d.path([[x+w,y+17],[x+w+25,y],[x+w+25,y+h-13],[x+w,y+h+4],[x+w,y+17]],world);
   d.path([[x,y+10],[x+w,y+17],[x+w,y+h+4],[x+1,y+h],[x,y+10]],world);
   const ridgeL=[x+12,y-30],ridgeR=[x+w+12,y-23];
   const eaveL=[x-4,y+10],eaveR=[x+w+4,y+17],backEave=[x+w+29,y];
   d.path([ridgeR,backEave,eaveR,ridgeR],world);
   d.path([ridgeL,ridgeR,eaveR,eaveL,ridgeL],world);
   this.c.save();
   this.c.beginPath();
   [ridgeL,ridgeR,eaveR,eaveL].forEach((p,i)=>i?this.c.lineTo(...p):this.c.moveTo(...p));
   this.c.closePath();this.c.clip();
   for(let i=1;i<15;i++){
    const t=i/15,top=[ridgeL[0]+(ridgeR[0]-ridgeL[0])*t,ridgeL[1]+(ridgeR[1]-ridgeL[1])*t];
    const bottom=[eaveL[0]+(eaveR[0]-eaveL[0])*t,eaveL[1]+(eaveR[1]-eaveL[1])*t];
    this.c.beginPath();this.c.moveTo(...top);
    this.c.bezierCurveTo(top[0]-2.4,top[1]+13,bottom[0]+3.4,bottom[1]-13,...bottom);
    this.c.strokeStyle=ink;this.c.lineWidth=.6;this.c.stroke();
   }
   this.c.restore();
   d.sign('PLAY',x+14,y+36,49);
   this.door(room.door.x-9,room.door.y-17,18,34,active);
   d.plant(x+w+46,y+h-2,.65);
  }
 }
 world(actor,time,quiet){const d=this.d;
  Object.values(rooms).forEach(r=>this.building(r));
  // Quiet space is deliberate; small objects reward looking rather than fill it.
  d.tree(154,1434,.82);d.tree(365,1779,.73);d.tree(17,1624,.85);d.bench(42,1689,1.2);d.lamp(225,1697);d.plant(246,1700,.8);
  d.line(0,1585,28,1585,'#828282',.55);d.line(365,1741,390,1741,'#828282',.55);
  this.cafe();
  character(d,{x:254,y:1176,dir:'down',distance:0,stride:0},{guide:true,scale:1.02});d.bubble(241,1092);d.plant(320,1222,.9);
  d.rect(274,919,65,54,colors.world);d.rect(280,926,18,21,colors.paper);d.rect(304,927,26,13,colors.paper);d.line(279,973,279,994);d.line(334,973,334,994);d.sign('FIELD NOTES',267,893,85);d.tree(99,936,.85);d.prop('picnic',56,2014,37,37);
  character(d,actor,{quiet});
 }
 interior(actor,time,quiet,panel){const d=this.d,{world,ink,accent}=colors;const id=this.room;
  d.line(0,171,179,171);d.line(179,171,222,129);d.line(222,129,390,129);d.line(179,171,179,74);
  // Research cabinet: generous floor and fine strokes, matching the approved sketch.
  const x=35,y=215;d.path([[x,y],[x+40,y-15],[x+58,y-7],[x+17,y+10],[x,y]],world);d.path([[x+17,y+10],[x+58,y-7],[x+58,y+83],[x+17,y+101],[x+17,y+10]],world);d.path([[x,y],[x+17,y+10],[x+17,y+101],[x,y+90],[x,y]],world);
  for(let r=0;r<3;r++){d.line(x+18,y+34+r*28,x+57,y+17+r*28);for(let b=0;b<5;b++){let xx=x+22+b*6,yy=y+28+r*28-b*2.6;d.path([[xx,yy],[xx,yy-17],[xx+4,yy-19],[xx+4,yy-2]],null,ink,.55)}}d.sign('RESEARCH',30,178,73);d.plant(51,205,.44);
  this.watchTerminal();
  // Each room shares a spatial vocabulary while its belongings change.
  if(id==='access'){d.path([[117,240],[123,234],[131,237],[132,251],[128,254],[120,250],[117,240]],world);d.line(129,252,151,269);d.circle(154,273,7,null,ink,.6);d.line(144,267,148,278);d.line(147,263,153,280)}
  if(id==='play'){d.rect(126,240,15,16,world);d.circle(130,244,1,ink);d.circle(137,252,1,ink);d.circle(135,245,1,ink);d.circle(130,252,1,ink);d.path([[155,245],[170,249],[167,262],[152,259],[155,245]],world);d.line(155,250,166,253)}
  // Study table and loose papers.
  d.path([[110,335],[183,317],[245,346],[168,367],[110,335]],world);d.line(110,335,110,378);d.line(168,367,168,410);d.line(245,346,245,389);d.line(112,340,168,372);d.line(168,372,243,351);
  for(let i=0;i<3;i++){const px=135+i*31,py=337+i*2;d.path([[px,py],[px+14,py-4],[px+23,py+7],[px+7,py+11],[px,py]],world,(this.selected==='paper'||this.hover==='paper')&&i===1?accent:ink,.65);for(let l=0;l<3;l++)d.line(px+6+l,py+2+l*2,px+14+l,py+l*2,colors.muted,.4)}
  // Original small props sit quietly within newly drawn room geometry.
  d.crop('home',143,221,47,72,83,310,24,37);d.prop('coffee',112,327,17,17);d.prop('backpack',87,372,18,24);d.plant(334,416,1);d.prop('stool',303,509,25,25);
  d.circle(306,104,9,ink);d.line(306,104,306,98,world,.6);d.line(306,104,310,102,world,.6);
  this.roomExit(this.hover==='exit-door'||this.selected==='exit-door');
  character(d,{x:276,y:330,dir:actor.x<276&&Math.abs(actor.y-330)<35?'left':'down',distance:0,stride:0},{guide:true,quiet,scale:1.12});
  if(panel!=='talk')d.bubble(262,246);
  character(d,actor,{quiet});d.target(64,165,this.hover==='shelf'||this.selected==='shelf');d.target(334,160,this.hover==='video'||this.selected==='video');
 }
}

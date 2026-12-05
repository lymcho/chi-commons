const canvas=document.getElementById('scene'),c=canvas.getContext('2d');
const BG='#eaeaea',INK='#222222',SOFT='#656565',ACC='#bf4b30',CARD='#f6f6f6',BOARD='#fafafa';
const imgs={};let manual=false,start=performance.now();
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)},lerp=(a,b,t)=>a+(b-a)*t;
const research={title:'Decoupling of Usefulness and Novelty',subtitle:'Evaluating the Impact of Generative AI on Design Outputs and Novice Designers’ Creative Thinking',summary:'In a 36-person ad-design study, GenAI-supported work was judged more novel, but not more useful.'};
function path(points,col=INK,width=.65,fill=null){c.beginPath();for(let i=0;i<points.length;i++){if(!i)c.moveTo(...points[i]);else c.lineTo(...points[i]);}c.lineWidth=width;c.strokeStyle=col;if(fill){c.fillStyle=fill;c.fill()}c.stroke()}
function line(x1,y1,x2,y2,col=INK,width=.65){path([[x1,y1],[lerp(x1,x2,.47)+.3,lerp(y1,y2,.47)-.3],[x2,y2]],col,width)}
function rect(x,y,w,h,fill=null,stroke=INK,lw=.65){if(fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}if(stroke)path([[x+.2,y],[x+w,y+.2],[x+w-.2,y+h],[x,y+h-.2],[x+.2,y]],stroke,lw)}
function round(x,y,w,h,r,fill,stroke=INK,lw=.65){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}}
function text(s,x,y,size=10,col=INK,weight='400',align='left',font='Arial'){c.font=`${weight} ${size}px ${font}`;c.fillStyle=col;c.textAlign=align;c.fillText(s,x,y)}
function wrap(s,x,y,max,size=11,lineH=17,col=INK,weight='400'){let words=s.split(' '),row='',cy=y;c.font=`${weight} ${size}px Arial`;for(const word of words){let n=row?row+' '+word:word;if(c.measureText(n).width>max&&row){text(row,x,cy,size,col,weight);row=word;cy+=lineH}else row=n}if(row)text(row,x,cy,size,col,weight);return cy+lineH}
function sign(label,x,y,w=null){w=w||label.length*5.8+12;round(x,y,w,20,2.5,INK,null);text(label,x+w/2,y+13.6,10,BG,'400','center','Arial')}
function dot(x,y,active=false,t=0){c.beginPath();c.arc(x,y,active?5.3:3.4,0,Math.PI*2);c.strokeStyle=active?ACC:INK;c.lineWidth=.8;c.stroke();c.beginPath();c.arc(x,y,1.3,0,Math.PI*2);c.fillStyle=active?ACC:INK;c.fill()}
function plant(x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);path([[-7,0],[-6,12],[-3,15],[4,15],[7,12],[8,0],[-7,0]]);for(let i=0;i<6;i++){let endx=(i-2.5)*4,endy=-20-(i%3)*6;path([[0,0],[endx*.5,endy*.4],[endx,endy],[endx*.65,endy*.3],[1,0]],INK,.6)}c.restore()}
function tree(x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);path([[-1,8],[-1,-17],[-8,-27],[-10,-38],[-7,-32],[-4,-26],[-4,-43],[-1,-35],[1,-21],[6,-34],[8,-38],[6,-25],[2,-14],[2,8]]);line(-4,8,5,8);c.restore()}
function building(x,y,w,h,label){let d=18;path([[x,y],[x+d,y-11],[x+w+d,y-10],[x+w,y+1],[x,y]],INK,.8,BG);path([[x+w,y+1],[x+w+d,y-10],[x+w+d,y+h-7],[x+w,y+h+3],[x+w,y+1]],INK,.8,BG);path([[x,y],[x+w,y+1],[x+w,y+h+3],[x+1,y+h],[x,y]],INK,.8,BG);const dx=x+w*.38,dy=y+h-29;path([[dx,dy+29],[dx,dy+5],[dx+5,dy],[dx+13,dy+5],[dx+13,dy+29],[dx,dy+29]],INK,.6,INK);line(dx+2,dy+28,dx+2,dy+7,BG,.5);line(dx+7,dy+17,dx+10,dy+17,BG,.5);for(let i=0;i<2;i++){rect(x+12+i*19,y+19,9,12,INK);line(x+14+i*19,y+20,x+14+i*19,y+29,BG,.5)}sign(label,x+w*.5-label.length*2.8-6,y+h*.47)}
function bench(x,y){path([[x,y],[x+31,y-5],[x+31,y+6],[x,y+11],[x,y]]);for(let i=0;i<3;i++)line(x,y+3+i*2.5,x+31,y-2+i*2.5);path([[x-2,y+12],[x+30,y+7],[x+37,y+12],[x+3,y+18],[x-2,y+12]]);line(x+3,y+18,x+3,y+25);line(x+34,y+13,x+34,y+20);line(x,y+11,x,y+21)}
function lamp(x,y){path([[x,y],[x,y-49],[x+2,y-53],[x+14,y-53],[x+14,y-50]]);c.beginPath();c.ellipse(x+12,y-50,5,2,0,0,Math.PI*2);c.fillStyle=INK;c.fill();line(x-4,y+1,x+4,y+1)}
// Native artwork is sampled directly from the creator's original object sheets.
function asset(name,sx,sy,sw,sh,x,y,w,h){const im=imgs[name];if(im)c.drawImage(im,sx,sy,sw,sh,x,y,w,h)}
function prop(name,x,y,w,h){if(imgs[name])c.drawImage(imgs[name],x,y,w,h)}
function circle(x,y,r,col=INK,lw=.65,fill=null){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}c.strokeStyle=col;c.lineWidth=lw;c.stroke()}
function tap(x,y,t,onset,duration=.65){let q=(t-onset)/duration;if(q<0||q>1)return;c.save();c.globalAlpha=Math.sin(q*Math.PI)*.8;circle(x,y,7+q*13,ACC,1.1);circle(x,y,2,ACC,.6,ACC);c.restore()}
function target(x,y,active=false){circle(x,y,4.7,active?ACC:SOFT,.8);circle(x,y,1.3,active?ACC:SOFT,.3,active?ACC:SOFT)}
function bubble(s,x,y,w=82){round(x,y,w,25,5,CARD);path([[x+w*.5-4,y+25],[x+w*.5,y+30],[x+w*.5+4,y+25]],INK,.6,CARD);text(s,x+w/2,y+16,11,INK,'400','center')}
function playerMark(x,y){c.save();c.globalAlpha=.62;c.beginPath();c.ellipse(x,y+1,8,2.4,0,0,Math.PI*2);c.strokeStyle=ACC;c.lineWidth=.7;c.stroke();c.restore()}
// A vector character: four orientations, opposite arm/leg swing, knee bend,
// stance-foot contact, small body bob, and a gait phase measured by distance.
function person(x,y,dir='up',distance=0,walking=false,scale=1,guide=false){
 c.save();c.translate(x,y);c.scale(scale,scale);const phase=distance*.115,a=walking?Math.sin(phase)*Number(walking):0,b=walking?Math.cos(phase)*Number(walking):0;
 const bob=walking?-Math.abs(Math.sin(phase*2))*.38:0,side=dir==='left'||dir==='right',f=dir==='left'?-1:1;
 c.lineCap='round';c.lineJoin='round';
 c.save();c.globalAlpha=.12;c.beginPath();c.ellipse(0,0,6.5,1.7,0,0,Math.PI*2);c.fillStyle=INK;c.fill();c.restore();
 function limb(p,width=1,col=INK){path(p,col,width)}
 if(side){
  const legs=[{s:a,z:0},{s:-a,z:1}];for(const l of legs){const fx=l.s*4.1*f,fy=-Math.max(0,-l.s)*1.8;limb([[0,-13+bob],[fx*.5,-7.3-Math.max(0,-l.s)*1.3],[fx,fy-1.2]],1.1);line(fx-1,fy,fx+2.3*f,fy,INK,1.1)}
  // far arm remains behind the torso
  limb([[0,-27+bob],[a*2*f,-20+bob],[a*3*f,-15+bob]],.8);
  path([[-3,-29+bob],[3.5,-28+bob],[5,-17+bob],[3,-13+bob],[-3,-13+bob],[-4,-23+bob],[-3,-29+bob]],INK,.75,CARD);
  path([[-3,-16+bob],[4,-16+bob],[3,-11+bob],[-3,-11+bob],[-3,-16+bob]],INK,.6,INK);
  limb([[1,-26+bob],[-a*2*f,-20+bob],[-a*3.2*f,-15.4+bob]],.95);
  c.beginPath();c.ellipse(0,-35.5+bob,4.1,5.1,0,0,Math.PI*2);c.fillStyle=CARD;c.fill();c.lineWidth=.75;c.strokeStyle=INK;c.stroke();
  path([[-3.5,-34+bob],[-4.4,-37+bob],[-2.2,-40+bob],[2,-40+bob],[4,-37+bob],[1.2,-37.4+bob],[0,-34.5+bob],[-3.5,-34+bob]],INK,.5,INK);
  path([[3.6*f,-35.5+bob],[5.4*f,-34.4+bob],[3.4*f,-33.6+bob]],INK,.5);circle(2.4*f,-36.2+bob,.32,INK,.3,INK);
 }else{
  const back=dir==='up';for(const s of [-1,1]){const swing=a*s,fx=s*2.4,fy=swing*2.7-Math.max(0,-swing)*1.8;limb([[s*2.1,-13+bob],[s*2.6,-7+Math.min(0,swing)*1.6],[fx,fy-1.4]],1.1);line(fx-1.3,fy,fx+1.5,fy,INK,1)}
  for(const s of [-1,1])limb([[s*5,-26+bob],[s*(6.1+.4*a),-21+bob+s*a*1.5],[s*5.7,-16+bob+s*a*2.8]],.9);
  path([[-4.5,-29+bob],[-6,-26+bob],[-4.5,-17+bob],[-4,-13+bob],[4,-13+bob],[4.5,-17+bob],[6,-26+bob],[4.5,-29+bob],[-4.5,-29+bob]],INK,.75,CARD);
  path([[-4,-16+bob],[4,-16+bob],[4,-11+bob],[.5,-11+bob],[0,-13+bob],[-.5,-11+bob],[-4,-11+bob],[-4,-16+bob]],INK,.6,INK);
  c.beginPath();c.ellipse(0,-35.5+bob,4.3,5.3,0,0,Math.PI*2);c.fillStyle=CARD;c.fill();c.lineWidth=.75;c.strokeStyle=INK;c.stroke();
  if(back)path([[-4.2,-34+bob],[-4.7,-37+bob],[-3,-40.2+bob],[0,-41+bob],[3.5,-39.7+bob],[4.5,-36+bob],[3.7,-32.8+bob],[0,-33.5+bob],[-4.2,-34+bob]],INK,.5,INK);
  else{path([[-4.3,-35.5+bob],[-4.6,-38+bob],[-2.5,-40.5+bob],[1,-41+bob],[4,-38.5+bob],[4,-35.5+bob],[2,-37.7+bob],[0,-36.5+bob],[-2,-37.5+bob],[-4.3,-35.5+bob]],INK,.5,INK);circle(-1.5,-35+bob,.3,INK,.3,INK);circle(1.5,-35+bob,.3,INK,.3,INK);line(-1,-32.4+bob,1,-32.2+bob,INK,.4)}
 }
 if(guide){if(!side){circle(-2,-35.2+bob,1.65,INK,.5);circle(2,-35.2+bob,1.65,INK,.5);line(-.5,-35.2+bob,.5,-35.2+bob,INK,.4)}else{circle(2.3*f,-35.3+bob,1.9,INK,.5);line(-1,-35.8+bob,1.5*f,-35.8+bob,INK,.5)}}
 c.restore();c.lineCap='butt';c.lineJoin='miter';
}
function route(points,time,a,b){const lens=points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1]));let total=lens.reduce((a,b)=>a+b,0),u=clamp((time-a)/(b-a));const ramp=.12;let smooth=u<ramp?.5*u*u/ramp:u>1-ramp?(1-ramp)-.5*(1-u)*(1-u)/ramp:u-ramp/2;smooth=clamp(smooth/(1-ramp));let distance=smooth*total,remaining=distance;
 for(let i=0;i<lens.length;i++){if(remaining<=lens[i]||i===lens.length-1){let q=clamp(remaining/lens[i]),p=points[i],p2=points[i+1],dx=p2[0]-p[0],dy=p2[1]-p[1];return{x:lerp(p[0],p2[0],q),y:lerp(p[1],p2[1],q),dir:Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'),distance,walking:time>a&&time<b?clamp(Math.min(u/.12,(1-u)/.12)):0}}remaining-=lens[i]}
}
function drawPlayer(state,t){playerMark(state.x,state.y);person(state.x,state.y,state.dir,state.distance,state.walking,1.12)}
function status(){text('9:41',25,25,11,INK,'600');for(let i=0;i<4;i++)rect(282+i*3,23-i*2,1.6,3+i*2,INK,null);path([[301,18],[305,16],[309,18]],INK,1);path([[303,21],[305,20],[307,21]],INK,.9);circle(305,23,.6,INK,.3,INK);round(316,16,20,9,2,null,INK,.8);rect(318,18,15,5,INK,null);rect(337,18,1.7,5,INK,null)}
function appHeader(room=false){rect(0,0,360,95,BG,null);status();text(room?'‹  World':'‹  CHI',18,66,13,INK,'400');text(room?'AI & us':'Commons',180,66,15,INK,'500','center');text('Exit ↗',340,66,12,INK,'400','right');line(16,89,344,89,'#c9c9c9',.6)}
function appBottom(saved=false){rect(0,718,360,62,BG,null);line(16,718,344,718,'#c9c9c9',.6);circle(93,736,5.5,INK,.7);line(90,739,96,733,INK,.7);text('World',109,741,11);rect(223,729,10,13,null,INK,.7);line(226,733,231,733);line(226,736,231,736);text('Journal',242,741,11);if(saved)circle(237,728,2.8,ACC,.3,ACC);round(127,768,106,3,1.5,INK,null)}
function cropWorld(){c.beginPath();c.rect(0,94,360,623);c.clip()}
function drawTown(t,returned=false){let drift=returned?120:120*ease((t-1.4)/3.0);c.save();cropWorld();c.translate(0,drift);
 // Different destinations, built from the original roof, awning, and prop sheets.
 // A little play pavilion, not another copy of the same tall house.
 path([[19,147],[91,150],[91,238],[20,235],[19,147]],INK,.7,BG);path([[91,150],[111,137],[111,228],[91,238]],INK,.7,BG);
 asset('chase',590,54,168,92,8,110,112,61);sign('PLAY',36,185,48);path([[49,235],[49,212],[58,207],[66,213],[66,236]],INK,.6,INK);
 // The AI workshop has a broad flat roof, a large window and a plant.
 path([[232,179],[309,178],[327,190],[250,194],[232,179]],INK,.7,BG);path([[232,179],[250,194],[250,285],[232,272],[232,179]],INK,.7,BG);path([[250,194],[327,190],[327,279],[250,285],[250,194]],INK,.7,BG);
 rect(292,210,22,20,INK);line(303,210,303,230,BG,.8);line(292,220,314,220,BG,.8);sign('AI & US',250,234,67);path([[263,282],[263,263],[267,258],[275,258],[279,263],[279,283]],INK,.65,INK);
 prop('vase',315,247,24,34);
 // An open café counter, original striped awning and coffee props.
 path([[22,423],[83,416],[106,430],[45,438],[22,423]],INK,.7,BG);path([[22,423],[45,438],[45,478],[22,466],[22,423]],INK,.7,BG);path([[45,438],[106,430],[106,468],[45,478],[45,438]],INK,.7,BG);
 asset('chase',290,235,99,60,28,375,84,51);sign('COMMON TABLE',27,447,102);prop('coffee',62,409,18,18);prop('stool',32,480,24,24);prop('stool',82,471,24,24);
 // A noticeboard, a gathering place, foliage and inhabitants add small discoveries.
 path([[226,530],[288,529],[288,581],[226,581],[226,530]],INK,.75,BG);line(232,581,232,599);line(282,581,282,599);rect(232,536,19,20,CARD);rect(258,537,23,12,CARD);line(236,542,247,542,SOFT,.5);line(236,546,247,546,SOFT,.5);line(261,542,276,542,SOFT,.5);sign('NOTICEBOARD',225,512,78);
 asset('trees',0,42,147,110,3,277,88,66);asset('trees',42,42,58,112,310,483,31,60);asset('trees',95,42,51,112,111,647,26,57);
 lamp(199,174);bench(212,633);prop('picnic',34,602,42,42);prop('backpack',99,471,17,23);
 person(151,251,'down',0,false,.9,true);bubble('…',137,180,28);person(119,451,'left',0,false,.9);person(319,620,'up',0,false,.88);
 line(0,345,29,345,'#909090',.55);line(331,363,360,363,'#909090',.55);line(0,687,42,687,'#909090',.5);
 c.restore();
 let st=returned?{x:270,y:440,dir:'down',distance:0,walking:false}:{x:180,y:562,dir:'up',distance:120*ease((t-1.4)/3),walking:t>1.4&&t<4.35};
 if(!returned&&t>=4.65)st=route([[180,562],[270,562],[270,404]],t,4.65,8.05);
 drawPlayer(st,t);
 if(!returned&&t>=4.3&&t<8.2){round(252,367,39,47,4,null,ACC,.8);tap(271,392,t,4.35);if(t<5.9){c.save();c.globalAlpha=.38;c.setLineDash([2,5]);path([[193,562],[270,562],[270,420]],ACC,.8);c.restore()}}
 if(!returned&&t>1.55&&t<3.1){let q=(t-1.55)/1.55;c.save();c.globalAlpha=Math.sin(q*Math.PI)*.55;line(336,565-q*60,336,601-q*60,ACC,1.2);path([[332,570-q*60],[336,565-q*60],[340,570-q*60]],ACC,1.2);c.restore()}
 if(!returned&&t<4.5){round(98,667,164,30,5,BG,null);text('Swipe up to wander',180,686,12,SOFT,'400','center')}
 appHeader(false);appBottom(returned);
}
function roomScenery(t){
 c.save();cropWorld();
 line(19,252,163,252);line(163,252,200,211);line(200,211,343,211);line(163,252,163,159);
 // Original furniture/objects are sampled from the source sheets.
 asset('home',501,138,96,111,29,278,65,75);for(let r=0;r<2;r++)for(let i=0;i<6;i++){let bx=40+i*6,by=302+r*23-i*.55;path([[bx,by],[bx,by-12],[bx+3,by-13],[bx+3,by]],INK,.45)}sign('RESEARCH',27,256,72);
 // reading table
 path([[102,421],[180,402],[236,429],[155,451],[102,421]],INK,.8,BG);line(102,421,102,467);line(155,451,155,492);line(236,429,236,474);line(104,426,154,456);line(155,456,235,434);
 asset('home',143,221,47,72,75,400,24,37);prop('coffee',108,411,20,20);prop('backpack',73,445,19,26);
 for(let i=0;i<3;i++){let xx=133+i*30,yy=419+i*2;path([[xx,yy],[xx+14,yy-4],[xx+23,yy+7],[xx+7,yy+11],[xx,yy]],i===1&&t>11?ACC:INK,.7,CARD);line(xx+7,yy+2,xx+15,yy,SOFT,.5);line(xx+8,yy+5,xx+16,yy+3,SOFT,.5)}
 // video corner
 path([[286,279],[311,264],[335,273],[310,289],[286,279]],INK,.7,BG);path([[286,279],[310,289],[310,324],[286,313],[286,279]],INK,.7,BG);path([[310,289],[335,273],[335,307],[310,324]],INK,.7,BG);rect(290,286,16,24,INK);path([[295,292],[301,298],[295,303]],BG,.5,BG);path([[286,317],[310,328],[334,311],[334,334],[310,348],[286,338],[286,317]],INK,.7,BG);sign('WATCH',283,241,51);
 prop('vase',294,472,31,43);circle(287,180,9,INK,.65,INK);line(287,180,287,174,BG,.6);line(287,180,291,179,BG,.6);
 // A bench and soft object from the original asset sheets.
 asset('home',600,227,100,47,30,539,67,31);prop('stool',281,597,25,25);
 // The exit is a real, visible world object.
 path([[32,663],[32,635],[36,622],[45,617],[53,622],[55,633],[55,663]],INK,.8,INK);path([[28,664],[28,632],[33,619],[43,614],[52,618]],INK,.6);line(37,660,51,657,BG,.6);text('To the commons',25,684,10,SOFT);
 let st;if(t<10.25)st=route([[180,661],[180,600]],t,8.6,10.1);else if(t<12.5)st=route([[180,600],[180,480]],t,10.45,12.35);else if(t<17.5)st={x:180,y:480,dir:'up',distance:181,walking:false};else if(t<20.15)st=route([[180,480],[297,480],[297,414]],t,17.65,20.1);else if(t<25.7)st={x:297,y:414,dir:'left',distance:384,walking:false};else st={x:297,y:414,dir:'down',distance:384,walking:false};
 // NPC face is separated from its bubble and from the bottom dialogue panel.
 person(271,411,t>=19.5?'right':'down',0,false,1.1,true);if(t<20.35)bubble('…',256,327,28);
 drawPlayer(st,t);target(64,239,t<12.5);target(308,225,false);
 if(t>10.2&&t<11.6)bubble('Read a summary',122,365,109);
 tap(177,423,t,10.25);tap(271,387,t,17.45);
 c.restore();appHeader(true);appBottom(t>=15.8);
}
function closeButton(x,y){round(x-22,y-22,44,44,8,null,null);line(x-4,y-4,x+4,y+4,INK,1.1);line(x+4,y-4,x-4,y+4,INK,1.1)}
function researchSheet(t){let a=ease((t-12.5)/.4)*(1-ease((t-16.8)/.35));if(a<=0)return;c.save();c.globalAlpha=a;c.fillStyle='rgba(234,234,234,.50)';c.fillRect(0,95,360,623);const y=lerp(325,208,a);round(16,y,328,402,10,CARD,'#a9a9a9',.7);
 text('CHI 2026 / RESEARCH',33,y+30,10,SOFT,'500');closeButton(319,y+27);
 let cy=wrap(research.title,33,y+62,277,21,26,INK,'500');cy=wrap(research.subtitle,33,cy+3,283,11.5,16,SOFT);text('IN BRIEF',33,cy+18,9,SOFT,'500');wrap(research.summary,33,cy+39,280,13,20);
 line(33,y+281,327,y+281,'#d0d0d0',.6);text('Read publication ↗',33,y+307,12);text('ACM Digital Library',33,y+325,10,SOFT);
 round(32,y+343,296,42,6,t>=15.8?ACC:INK,null);text(t>=15.8?'✓  Saved to journal':'＋ Save to journal',180,y+369,13,CARD,'500','center');tap(183,y+365,t,15.45);tap(319,y+27,t,16.6);c.restore()}
function dialogueSheet(t){let a=ease((t-20.4)/.35)*(1-ease((t-25.4)/.3));if(a<=0)return;c.save();c.globalAlpha=a;let y=lerp(580,511,a);round(16,y,328,193,9,CARD,'#aaa',.7);text('ROOM GUIDE',32,y+28,11,INK,'500');text('Fictional character',32,y+45,9,SOFT);closeButton(319,y+27);
 if(t<23.65){text('What are you curious about?',32,y+76,14);line(32,y+94,328,y+94,'#ccc',.6);text('›',33,y+122,19,ACC);text('AI and creative work',51,y+121,13);line(32,y+139,328,y+139,'#ccc',.6);text('Something unexpected',51,y+167,13);tap(178,y+118,t,23.25)}else{wrap('Try the research table. One paper asks whether more novel designs are also more useful.',32,y+76,283,13,20);text('Back to the room',32,y+169,12,ACC);tap(319,y+27,t,25.05)}c.restore()}
const beats=[{n:'01',label:'EXPLORE',title:['A world worth','wandering into.'],body:'Swipe up to travel. Discover a café, a noticeboard, and places where research lives.',gesture:'SWIPE UP',detail:'One simple direction. Plenty to notice.'},{n:'02',label:'APPROACH',title:['One tap.','A natural approach.'],body:'Choose a doorway or an object. Your character turns and walks over automatically.',gesture:'TAP A TARGET',detail:'Generous targets. No movement controls.'},{n:'03',label:'DISCOVER',title:['Follow a question.','Keep a discovery.'],body:'Open a short research summary. Save a paper to your journal, then return to the room.',gesture:'READ + KEEP',detail:'Your discoveries, kept in one place.'},{n:'04',label:'CONNECT',title:['A conversation','opens a new thread.'],body:'Meet a room guide without losing sight of the world—or the person you are speaking with.',gesture:'TALK',detail:'Keep the conversation in context.'},{n:'05',label:'RETURN',title:['Always an easy','way back.'],body:'Close a conversation, return to the commons, or leave the experience from a persistent control.',gesture:'BACK TO THE WORLD',detail:'Close a panel. Leave a room. Keep exploring.'}];
function beatIndex(t){return t<8.35?0:t<12.5?1:t<17.25?2:t<25.4?3:4}
function board(t){rect(0,0,1280,720,BOARD,null);text('CHI COMMONS',86,77,13,INK,'600');text('A hand-drawn way into the conference',86,102,12,SOFT);const bi=beatIndex(t),b=beats[bi];text(b.n+' / '+b.label,86,191,11,ACC,'600');b.title.forEach((s,i)=>text(s,83,257+i*52,43,INK,'500'));wrap(b.body,86,378,489,18,28,SOFT);line(86,491,574,491,'#d5d5d5',.65);text(b.gesture,86,523,11,INK,'600');text(b.detail,86,550,13,SOFT);
 for(let i=0;i<5;i++){round(86+i*98,610,83,2.2,1,i<=bi?ACC:'#dddddd',null)}text('DESIGN WALKTHROUGH / 30 SECONDS',86,648,9,SOFT,'500');text('Programme data © ACM CHI 2027 · CC BY-NC-SA 4.0',86,674,8,SOFT);
}
function device(t){const x=819,y=29;round(x,y,308,660,39,'#292929',null);round(x+2,y+2,304,656,37,'#404040',null);round(x+4,y+4,300,652,35,'#111111',null);rect(x-2,y+89,2,29,'#555',null);rect(x-2,y+130,2,45,'#555',null);rect(x+308,y+140,2,52,'#555',null);
 c.save();round(x+10,y+15,288,624,27,BG,null);c.clip();c.translate(x+10,y+15);c.scale(.8,.8);rect(0,0,360,780,BG,null);
 const room=t>=8.5&&t<27.1;if(room){roomScenery(t);researchSheet(t);dialogueSheet(t);tap(52,61,t,26.35)}else drawTown(t,t>=27.1);
 if(t>=8.1&&t<8.9){let a=t<8.5?ease((t-8.1)/.4):1-ease((t-8.5)/.4);c.fillStyle=`rgba(234,234,234,${a})`;c.fillRect(0,95,360,623)}
 if(t>=26.7&&t<27.5){let a=t<27.1?ease((t-26.7)/.4):1-ease((t-27.1)/.4);c.fillStyle=`rgba(234,234,234,${a})`;c.fillRect(0,95,360,623)}
 c.restore();round(x+116,y+21,77,17,9,'#161616',null);
}
window.renderAt=function(t){t=clamp(t,0,30);c.setTransform(1.5,0,0,1.5,0,0);c.clearRect(0,0,1280,720);board(t);device(t);return t};
window.ready=Promise.all(Object.entries({chase:'chase-buildings.png',trees:'outside-c.png',home:'home-sheet.png',coffee:'coffee.png',picnic:'picnic.png',vase:'vase.png',stool:'stool.png',backpack:'backpack.png'}).map(([name,file])=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{imgs[name]=im;resolve()};im.onerror=reject;im.src='assets/'+file}))).then(()=>{window.isReady=true;function frame(now){if(!manual)window.renderAt(Math.min((now-start)/1000,30));requestAnimationFrame(frame)}requestAnimationFrame(frame)});
window.setManual=()=>manual=true;document.getElementById('replay').onclick=()=>{manual=false;start=performance.now()};
window.demoDiagnostics={directions:['up','down','left','right'],gameBounds:{width:360,height:780},dialogueTop:511,npcHeadY:366,navigationTouchHeight:44,background:BG,panel:CARD,typeface:'Arial',simulationLabel:false};

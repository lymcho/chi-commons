import{colors}from'./ink.js';
import{explorer}from'./explorer.js';
export function character(d,actor,{guide=false,quiet=false,scale=1.12}={}){
 if(!guide)return explorer(d,actor,{quiet,scale});
 const {c,path,line,circle}=d,{ink,paper,accent}=colors;
 const {x,y,dir='down',distance=0}=actor,blend=quiet?0:actor.stride||0;
 const phase=distance*.145,a=Math.sin(phase)*blend,bob=-Math.abs(Math.sin(phase*2))*.36*blend,side=dir==='left'||dir==='right',f=dir==='left'?-1:1;
 const coat=guide?paper:accent;
 c.save();c.translate(x,y);c.scale(scale,scale);
 c.save();c.globalAlpha=.13;c.beginPath();c.ellipse(0,1,6.8,1.8,0,0,Math.PI*2);c.fillStyle=ink;c.fill();c.restore();
 function limb(p,w=.85){path(p,null,ink,w)}
 if(side){
  for(const swing of[a,-a]){let fx=swing*4.8*f,fy=-Math.max(0,-swing)*2;limb([[0,-13+bob],[fx*.45,-7.5-Math.max(0,-swing)],[fx,fy-.9]],1);line(fx-1,fy,fx+2*f,fy,ink,.9)}
  limb([[0,-27+bob],[a*2*f,-21+bob],[a*3*f,-16+bob]],.8);
  path([[-3,-29+bob],[3.6,-28+bob],[4.5,-15+bob],[3,-11+bob],[-3.5,-11+bob],[-4,-23+bob],[-3,-29+bob]],coat,ink,.75);
  limb([[1,-26+bob],[-a*2*f,-20+bob],[-a*3.1*f,-15.6+bob]],.9);
  c.save();c.scale(f,1);c.beginPath();c.ellipse(0,-35.7+bob,4.1,5.1,0,0,Math.PI*2);c.fillStyle=paper;c.fill();c.strokeStyle=ink;c.lineWidth=.7;c.stroke();
  path([[-3.7,-33.6+bob],[-4.5,-37+bob],[-2.4,-40.5+bob],[1.5,-41+bob],[4.2,-37.3+bob],[1,-37.5+bob],[0,-34.1+bob],[-3.7,-33.6+bob]],ink,ink,.4);
  path([[3.6,-35.5+bob],[5.3,-34.4+bob],[3.5,-33.5+bob]],null,ink,.5);circle(2.3,-36+bob,.3,ink,ink,.3);if(guide){circle(2.1,-35.7+bob,1.8,null,ink,.5);line(-1,-36+bob,1,-36+bob,ink,.5)}c.restore();
 }else{
  const back=dir==='up';
  for(const s of[-1,1]){const q=a*s,fy=q*2.8-Math.max(0,-q)*1.5;limb([[s*2.2,-12+bob],[s*2.6,-6.9+Math.min(0,q)*1.6],[s*2.4,fy-1.1]],1);line(s*2.4-1.3,fy,s*2.4+1.5,fy,ink,.9)}
  for(const s of[-1,1])limb([[s*5,-26+bob],[s*6.1,-21+bob+s*a*1.4],[s*5.7,-16+bob+s*a*2.5]],.8);
  path([[-4.3,-29+bob],[-5.8,-26+bob],[-4.5,-17+bob],[-4.2,-11+bob],[4.2,-11+bob],[4.5,-17+bob],[5.8,-26+bob],[4.3,-29+bob],[-4.3,-29+bob]],coat,ink,.75);
  if(!guide)line(0,-27+bob,0,-11+bob,ink,.35);
  c.beginPath();c.ellipse(0,-35.7+bob,4.3,5.3,0,0,Math.PI*2);c.fillStyle=paper;c.fill();c.strokeStyle=ink;c.lineWidth=.7;c.stroke();
  if(back)path([[-4.1,-33.5+bob],[-4.6,-37+bob],[-3,-40.5+bob],[0,-41.2+bob],[3.5,-39.8+bob],[4.4,-36+bob],[3.6,-32.9+bob],[0,-33.4+bob],[-4.1,-33.5+bob]],ink,ink,.4);
  else{path([[-4.1,-35.5+bob],[-4.5,-38+bob],[-2.4,-40.6+bob],[.9,-41.1+bob],[4,-38.6+bob],[4,-35.6+bob],[2,-37.9+bob],[0,-36.5+bob],[-2,-37.6+bob],[-4.1,-35.5+bob]],ink,ink,.4);circle(-1.5,-35.2+bob,.28,ink,ink,.2);circle(1.5,-35.2+bob,.28,ink,ink,.2);line(-1,-32.7+bob,1,-32.5+bob,ink,.4);if(guide){circle(-2,-35.3+bob,1.6,null,ink,.5);circle(2,-35.3+bob,1.6,null,ink,.5);line(-.5,-35.3+bob,.5,-35.3+bob,ink,.4)}}
 }
 c.restore();
}

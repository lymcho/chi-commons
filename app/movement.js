// A small orthogonal path finder keeps tap-to-approach routes on the floor.
export const MAX_WALK_SPEED=68;
export const WALK_ACCELERATION=240;
const CELL=10,dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
export function findPath(start,goal,boxes,bounds){
 const blocked=(x,y)=>x<bounds.minX||x>bounds.maxX||y<bounds.minY||y>bounds.maxY||boxes.some(b=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h);
 const snap=p=>({x:Math.round(p.x/CELL)*CELL,y:Math.round(p.y/CELL)*CELL});const s=snap(start),g=snap(goal),key=p=>p.x+','+p.y;
 if(blocked(g.x,g.y))return null;
 let open=[{...s,g:0,f:dist(s,g)}],came=new Map(),scores=new Map([[key(s),0]]),done=new Set(),found=false;
 for(let n=0;open.length&&n<15000;n++){
  open.sort((a,b)=>a.f-b.f||b.g-a.g);const cur=open.shift(),k=key(cur);if(done.has(k))continue;done.add(k);
  if(k===key(g)){found=true;break}
  for(const[dx,dy]of[[0,-CELL],[CELL,0],[-CELL,0],[0,CELL]]){const next={x:cur.x+dx,y:cur.y+dy},nk=key(next),ng=cur.g+CELL;if((blocked(next.x,next.y)&&nk!==key(g))||done.has(nk)||ng>=(scores.get(nk)??Infinity))continue;scores.set(nk,ng);came.set(nk,k);open.push({...next,g:ng,f:ng+dist(next,g)})}
 }
 if(!found)return null;let k=key(g),raw=[g];while(k!==key(s)){k=came.get(k);if(!k)return null;const[x,y]=k.split(',').map(Number);raw.push({x,y})}raw.reverse();
 const out=[{...start}];for(let i=1;i<raw.length-1;i++){const a=raw[i-1],b=raw[i],c=raw[i+1];if(b.x-a.x!==c.x-b.x||b.y-a.y!==c.y-b.y)out.push(b)}out.push(g);if(Math.hypot(g.x-goal.x,g.y-goal.y)>1)out.push({...goal});return out.slice(1);
}
export class Walker{
 constructor(x,y){this.x=x;this.y=y;this.dir='up';this.distance=0;this.stride=0;this.speed=0;this.path=[];this.done=null;this.quiet=false;this.lastStep=0;}
 walk(points,done){this.path=points||[];this.done=done;this.speed=0;this.total=this.remaining();if(!this.path.length){this.done=null;done?.()}}
 remaining(){let x=this.x,y=this.y,n=0;for(const p of this.path){n+=Math.hypot(p.x-x,p.y-y);x=p.x;y=p.y}return n}
 stop(){this.path=[];this.done=null;this.speed=0;this.stride=0}
 update(dt){if(!this.path.length){this.stride=Math.max(0,this.stride-dt*7);return}if(this.quiet){const p=this.path.at(-1);this.x=p.x;this.y=p.y;this.finish();return}
  const remaining=this.remaining();this.speed=Math.min(MAX_WALK_SPEED,this.speed+dt*WALK_ACCELERATION,Math.max(12,Math.sqrt(remaining*2*WALK_ACCELERATION)));let step=this.speed*dt;
  while(step>0&&this.path.length){const p=this.path[0],dx=p.x-this.x,dy=p.y-this.y,d=Math.hypot(dx,dy);if(d>.1)this.dir=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';const move=Math.min(step,d);if(d>.001){this.x+=dx/d*move;this.y+=dy/d*move}this.distance+=move;step-=move;if(d<=move+.01)this.path.shift();else break;}
  this.stride=Math.min(1,this.speed/60);if(!this.path.length)this.finish();
 }
 finish(){this.path=[];this.speed=0;this.stride=0;const done=this.done;this.done=null;done?.()}
}

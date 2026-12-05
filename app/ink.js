export const colors={world:'#eaeaea',paper:'#f6f6f6',ink:'#252525',muted:'#696969',accent:'#c14e32',line:'#c4c4c4'};
export function drawing(c,images={}){
 const {world,ink,accent}=colors;
 function path(p,fill=null,col=ink,w=.7){c.beginPath();p.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));if(fill){c.fillStyle=fill;c.fill()}c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.stroke()}
 function line(x,y,x2,y2,col=ink,w=.7){path([[x,y],[(x+x2)/2+.2,(y+y2)/2-.2],[x2,y2]],null,col,w)}
 function rect(x,y,w,h,fill=null,col=ink,lw=.7){path([[x+.3,y],[x+w,y+.25],[x+w-.2,y+h],[x,y+h-.2],[x+.3,y]],fill,col,lw)}
 function circle(x,y,r,fill=null,col=ink,w=.7){c.beginPath();c.ellipse(x,y,r,r*1.025,.02,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function text(s,x,y,size=11,col=ink,align='left',weight=400){c.font=`${weight} ${size}px Arial`;c.textAlign=align;c.fillStyle=col;c.fillText(s,x,y)}
 function sign(label,x,y,w=null){w=w||label.length*6+14;c.beginPath();c.roundRect(x,y,w,22,2.7);c.fillStyle=ink;c.fill();text(label,x+w/2,y+14.7,10.5,world,'center')}
 function plant(x,y,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);path([[-7,0],[-6,13],[-3,16],[5,16],[8,12],[9,0],[-7,0]],world);for(let i=0;i<6;i++){let px=(i-2.5)*4,py=-20-(i%3)*6;path([[0,0],[px*.5,py*.5],[px,py],[px*.7,py*.3],[1,0]],null,ink,.6)}c.restore()}
 function tree(x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);path([[-1,8],[-1,-18],[-9,-27],[-11,-40],[-7,-33],[-4,-27],[-4,-43],[-1,-36],[1,-21],[6,-34],[8,-40],[6,-26],[2,-14],[2,8]],null,ink,.65);line(-4,8,5,8);c.restore()}
 function bench(x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);path([[0,0],[33,-6],[33,8],[0,14],[0,0]],world);for(let i=0;i<3;i++)line(0,3+i*3,33,-3+i*3);path([[-2,15],[33,9],[40,15],[3,22],[-2,15]],world);line(3,22,3,31);line(37,16,37,26);line(0,14,0,25);c.restore()}
 function lamp(x,y){path([[x,y],[x,y-56],[x+2,y-60],[x+15,y-60],[x+15,y-56]]);c.beginPath();c.ellipse(x+13,y-56,6,2,0,0,Math.PI*2);c.fillStyle=ink;c.fill();line(x-4,y+1,x+5,y+1)}
 function prop(name,x,y,w,h){if(images[name])c.drawImage(images[name],x,y,w,h)}
 function crop(name,sx,sy,sw,sh,x,y,w,h){if(images[name])c.drawImage(images[name],sx,sy,sw,sh,x,y,w,h)}
 function target(x,y,active=false){circle(x,y,active?5.4:4,null,active?accent:ink,.65);circle(x,y,1.05,active?accent:ink,active?accent:ink,.4)}
 function bubble(x,y,label='…',width=28){c.beginPath();c.roundRect(x,y,width,23,5);c.fillStyle=world;c.fill();c.strokeStyle=ink;c.lineWidth=.6;c.stroke();path([[x+width*.4,y+23],[x+width*.5,y+28],[x+width*.62,y+23]],world);text(label,x+width/2,y+14,10,ink,'center')}
 return{c,images,path,line,rect,circle,text,sign,plant,tree,bench,lamp,prop,crop,target,bubble};
}

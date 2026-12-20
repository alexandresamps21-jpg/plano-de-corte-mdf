let zoom=1,tilt=.305,dimensions=true;
const woods=new Map();
function wood(id){
 if(woods.has(id))return woods.get(id);
 const c=document.createElement('canvas');c.width=1024;c.height=512;
 const g=c.getContext('2d'),pixels=g.createImageData(1024,512),base=id==='freijo'?[195,137,80]:[129,79,52];
 let seed=712;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const grain=Array.from({length:800},()=>rand()-.5);
 for(let y=0,i=0;y<512;y++)for(let x=0;x<1024;x++){
 const v=y+60+6*Math.sin(x*.007+y*.019)+3*Math.sin(x*.013+y*.06)+16*Math.sin(x*.002+y*.025);
 const k=1+.085*Math.sin(v*.22)+.04*Math.sin(v*.072)+.035*Math.sin(v*2.25)+.155*grain[Math.floor(v*1.13)]+.08*(rand()-.5);
 for(const channel of base)pixels.data[i++]=channel*k;pixels.data[i++]=255;
 }
 g.putImageData(pixels,0,0);woods.set(id,c);return c;
}
function renderScene(g,faces,{W,H,x0,x1,y0,y1,scale:s,up,flat,cos,sin}){
 const map=([x,y])=>[W/2+(x-(x0+x1)/2)*s,H/2+(y-(y0+y1)/2)*s];
 const point=(x,y,z)=>map([x*cos-y*sin,-(x*sin+y*cos)*up-z*flat]);
 const line=(a,b)=>{g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()};
 g.save();g.strokeStyle='#dddabe13';g.lineWidth=1.4;
 if(up>.045){
 const unit=100*Math.max(1,Math.ceil(1.1/s));
 for(let i=-36;i<=36;i++){
 line(point(i*unit,-40*unit,0),point(i*unit,40*unit,0));
 line(point(-40*unit,i*unit,0),point(40*unit,i*unit,0));
 }}
 const corners=[[0,0],[p.w,0],[p.w,p.d],[0,p.d]];
 g.save();g.filter='blur(32px)';g.fillStyle='#000a';g.beginPath();for(const [x,y] of corners)g.lineTo(...point(x,y,-12));g.fill();g.restore();
 for(const f of faces){
 const q=f.pp.map(map),[a,b,c,d]=q;
 const material=o.finishes[f.c]||['','#20211e','metal'];
 const shade=[.98,.7,.76,.72,1.14,.55][f.side];
 g.save();g.beginPath();for(const v of q)g.lineTo(...v);g.closePath();
 g.fillStyle=material[1];g.fill();
 if(material[2]==='madeira'){
 g.save();g.clip();const [u,v]=f.vertical&&f.side<4?[d,b]:[b,d];
 g.transform((u[0]-a[0])/1024,(u[1]-a[1])/1024,(v[0]-a[0])/512,(v[1]-a[1])/512,...a);
 g.drawImage(wood(f.c),0,0);g.restore();
 }
 g.fillStyle=shade>1?'#fff3c52b':'rgba(12,8,4,'+(1-shade)+')';g.fill();
 const light=g.createLinearGradient(0,0,W*.72,H);
 light.addColorStop(0,'#fff2cc42');light.addColorStop(.48,'#ffe8c506');light.addColorStop(1,'#10090361');g.fillStyle=light;g.fill();
 if(f.back&&f.side===0&&spread<.7){g.save();g.clip();g.strokeStyle="#23150390";g.lineWidth=50;g.filter="blur(34px)";g.stroke();g.restore()}
 g.strokeStyle='#211509bb';g.lineWidth=2;g.stroke();g.clip();g.lineWidth=2;g.strokeStyle='#fff2ce79';line(a,b);line(c,d);
 g.restore();
 }
 if(dimensions&&spread<.02&&zoom<1.23){
 const pts=corners.flatMap(([x,y])=>[point(x,y,0),point(x,y,p.h)]);
 function dim(A,B,value){
 let dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy);
 if(len<115)return;
 let nx=-dy/len,ny=dx/len;
 if((A[0]-W/2)*nx+(A[1]-H/2)*ny<0){nx=-nx;ny=-ny}
 const small=g.canvas.clientWidth<540;const dist=(small?78:53)+Math.max(...pts.map(([x,y])=>(x-A[0])*nx+(y-A[1])*ny));
 const mid=[(A[0]+B[0])/2+nx*dist,(A[1]+B[1])/2+ny*dist];
 if(mid[0]<22||mid[0]>W-22||mid[1]<22||mid[1]>H-22)return;
 g.save();g.translate(...mid);g.rotate(Math.atan2(dy,dx)+(dx<0?Math.PI:0));
 g.strokeStyle='#e9f1b9af';g.lineWidth=2;line([-len/2,0],[len/2,0]);
 for(const t of [-len/2,len/2])line([t,-10],[t,10]);
 if(small)g.scale(1.85,1.85);g.font='500 28px Arial';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#232720';g.beginPath();g.roundRect(-70,-22,140,44,12);g.fill();g.fillStyle='#f1f7cb';g.fillText(value+' mm',0,1);g.restore();
 }
 const y=cos>=0?0:p.d,x=sin>=0?0:p.w;
 dim(point(0,y,p.h),point(p.w,y,p.h),p.w);
 dim(point(x,p.d-y,0),point(x,p.d-y,p.h),p.h);
 if(Math.abs(sin)>.2)dim(point(x,0,0),point(x,p.d,0),p.d);
 }
 g.restore();
}

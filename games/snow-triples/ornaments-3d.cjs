// Orthographic 3D renderer for the ten enamel ornaments in each gift box.
// node ornaments-3d.cjs [samplesPerUnit]. Requires pngjs and sharp. No runtime WebGL needed.
const fs=require('node:fs'),{PNG}=require('pngjs'),sharp=require('sharp');
const {sin,cos,sqrt,abs,max,min,pow,round,floor,exp,PI}=Math, rad=PI/180, clamp=x=>max(0,min(1,x));
const marks=[0,1,2].map(n=>PNG.sync.read(fs.readFileSync('mark'+n+'.png')));
const samples=+(process.argv[2]||3);
const size=(x,y)=>sqrt(x*x+y*y);
const V=(x,y,z)=>{let l=1/sqrt(x*x+y*y+z*z);return [x*l,y*l,z*l]};
// Centre on gift, distance toward viewer, radius, inclination, bank, logo bearing, hanging loop, design.
const stack=[
 [143,112, 31,81,48,-17,-15,-164,1],
 [283, 92, 40,85,51, 14, 14,-122,0],
 [426,105, 44,83,53, 20, -8, -21,2],
 [104,192,153,78,56, 24,-22,-178,0],
 [222,167,159,83,43,-11, 25,-135,2],
 [359,169,167,84,59,-19,  1, -39,1],
 [462,203,183,77,46,-28, 12,   7,0],
 [150,248,286,90,54,-13,  8,-172,1],
 [413,258,301,91,61, 13,-38, -24,2],
 [286,235,363,92,55, -8,-12,-146,0]
];
function arrange(other){
 if(!other)return stack;
 return stack.map(([x,y,z,r,tilt,roll,yaw,cap,k],i)=>[
  560-x,y+[3,4,-7,7,-4,-1,0,1,-1,2][i],z,r,
  tilt+[4,-6,5,-4,5,-7,4,0,-6,2][i],-roll+3, -yaw-2, -180-cap, [0,2,1,1,0,2,0,2,0,1][i]
 ]);
}
function rounded(q,h,b){
 const a=q+b,t=h+b;return min(0,max(a,t))+size(max(0,a),max(0,t))-b
}
function draw(layout,W,H,S,ox=0,oy=0){
 const w=round(W*S),h=round(H*S),rgba=Buffer.alloc(w*h*4);
 const depth=new Float32Array(w*h).fill(-10000),ids=new Int8Array(w*h).fill(-1);
 const light=V(-.49,-.80,.46),soft=V(-.66,-.53,.81),rim=V(.65,-.7,.3);
 for(let j=0;j<layout.length;j++){
  const [X,Y,Z,R,tilt,roll,yaw,hook,k]=layout[j],im=marks[k];
  const a=cos(tilt*rad),b=sin(tilt*rad),c=cos(roll*rad),s=sin(roll*rad);
  const u=cos(yaw*rad),v=sin(yaw*rad),ha=cos(hook*rad),hb=sin(hook*rad);
  // A soft edge on each side of the solid logo, a through hole, then a milled radial slot.
  function enamel(x,y,z){
   const r=size(x,y),q=max(r-1,.2222-r);
   const thickness=.171+.052*max(0,1-r*r);
   const disk=rounded(q,abs(z)-thickness,.074);
   if(k===0||x*u+y*v<.10)return disk;
   const slot=.022-abs(-x*v+y*u);
   return rounded(slot,disk,.009)
  }
  function hanger(x,y,z){
   const l=x*ha+y*hb,t=-x*hb+y*ha;
   if(l<.78)return .89-l;
   const r=size(t,z),stem=rounded(r-.122,abs(l-1.036)-.092,.014);
   const trim=min(size(r-.126,l-1.01)-.020,size(r-.117,l-1.099)-.018);
   const wire=size(size((l-1.21)*.93,t*.64-z*.768)-.094,t*.768+z*.64)-.020;
   return min(stem,trim,wire)
  }
  function sdf(x,y,z){return min(enamel(x,y,z),hanger(x,y,z))}
  const x0=max(0,floor((X-ox-1.34*R)*S)),x1=min(w,round((X-ox+1.34*R)*S));
  const y0=max(0,floor((Y-oy-1.34*R)*S)),y1=min(h,round((Y-oy+1.34*R)*S));
  for(let py=y0;py<y1;py++)for(let px=x0;px<x1;px++){
   const dx=((px+.5)/S+ox-X)/R,dy=((py+.5)/S+oy-Y)/R;
   const x=c*dx+s*dy,yy=-s*dx+c*dy;
   if(abs(yy)>a*1.34+.275*b||abs(x)>1.34)continue;
   let t=1.36,y,z,d;
   for(let q=0;q<56;q++){
    y=yy*a+t*b;z=t*a-yy*b;
    d=sdf(x,y,z);
    if(d<.00052)break;
    t-=d*.94;
    if(t< -1.39)break;
   }
   if(d>.00052||t< -1.39)continue;
   const i=py*w+px;
   if(depth[i]>Z+t*R)continue;
   const e=.0018;
   const [nx,ny,nz]=V(sdf(x+e,y,z)-sdf(x-e,y,z),sdf(x,y+e,z)-sdf(x,y-e,z),sdf(x,y,z+e)-sdf(x,y,z-e));
   const gy=a*ny-b*nz;
   const A=c*nx-s*gy,B=s*nx+c*gy,C=b*ny+a*nz;
   const dot=dir=>max(0,A*dir[0]+B*dir[1]+C*dir[2]);
   const l=dot(light),r=size(x,y),spec=pow(dot(soft),72)+.6*pow(dot(rim),58);
   const tx=x*u+y*v,ty=-x*v+y*u;
   let red,green,blue;
   const metal=hanger(x,y,z)<enamel(x,y,z);
   if(metal){
    const val=clamp(.19+.61*l+.3*(.5+.5*sin(16*A+4*B))+spec);
    red=135+120*clamp(val*1.7);green=62+179*val;blue=14+132*val*val;
    const sheen=clamp(spec*1.53+pow(max(0,sin(17*A-3*B)),8)*.46);
    red+=(255-red)*sheen;green+=(255-green)*sheen;blue+=(255-blue)*sheen
   }else{
    // Use the provided PNG as the actual texture. Sample the painted side of the edge.
    const rr=max(.255,min(.97,r))/max(.001,r);
    const pos=(round((.5+.5*tx*rr)*(im.width-1))+round((.5+.5*ty*rr)*(im.height-1))*im.width)*4;
    const wall=1-clamp(nz),inside=r<.26;
    let lightness=.69+.286*l+.076*max(0,-B)+.041*max(0,1-r*r)-.048*y;
    lightness*=1-wall*(inside?.57:.25);
    if(inside)lightness*=.83+.17*clamp((r-.222)*21);
    const col=im.data[pos+3]>170?[im.data[pos],im.data[pos+1],im.data[pos+2]]:k===2?[255,255,255]:[0,123,255];
    const side=clamp(wall*1.15);
    red=col[0]*lightness*(1-.18*side)+3;green=col[1]*lightness*(1-.095*side)+3;blue=col[2]*lightness+8+side*7;
    // Reflections of the two soft boxes and the snow. No patterns on the signs.
    const facing=clamp(nz),fres=pow(1-clamp(C),3);
    const streak=exp(-pow((r-.803)*23,2))*exp(-pow((x+.48)*2.6,2))*(y<0?1:0);
    const shine=exp(-pow((x+.52)*17,2)-pow((y+.44)*19,2));
    const top=clamp(-y*.8-x*.23)*facing;
    const intensity=clamp(.75*spec+.27*fres+.09*top+.58*streak+1.18*shine+.056*max(0,A)*wall+.097*exp(-pow((z+.071)*32,2))*wall);
    const rimLight=clamp(.42*exp(-pow((z-.148)*38,2))*wall);
    red+=(255-red)*intensity;green+=(255-green)*intensity;blue+=(255-blue)*intensity;
    red+=(174-red)*rimLight;green+=(216-green)*rimLight;blue+=(255-blue)*rimLight;
   }
   ids[i]=j;depth[i]=Z+t*R;
   const p=i*4;
   rgba[p]=round(min(255,red));rgba[p+1]=round(min(255,green));rgba[p+2]=round(min(255,blue));rgba[p+3]=255;
  }
 }
 // Contact shade and soft directional shadows, evaluated from the visible surface.
 const taps=[];
 for(let n=0;n<40;n++){
  const a=n*2.39996323,r=2+n*.53;
  taps.push([round((cos(a)*r*.90-r*.55)*S),round((sin(a)*r*.83-r*.78)*S),r])
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const index=w*y+x,id=ids[index];if(id===-1)continue;
  let occlusion=0;
  for(const [a,b,r] of taps){
   const xx=x+a,yy=y+b;if(xx<0||xx>=w||yy<0||yy>=h)continue;
   const n=w*yy+xx;
   if(ids[n]!==id&&depth[n]>depth[index]+r*.35)occlusion+=1;
  }
  const ao=1-.49*occlusion/taps.length,p=index*4;
  rgba[p]*=ao;rgba[p+1]*=ao;rgba[p+2]*=ao*.88+.12;
 }
 return sharp(rgba,{raw:{width:w,height:h,channels:4}})
}
(async()=>{
 for(const side of [0,1]){
  const sideName='ornaments-'+side;
  const pic=draw(arrange(side),600,368,samples,-20,-16);
  await pic.clone().webp({quality:95,alphaQuality:100,effort:5}).toFile(sideName+'.webp');
  await pic.clone().png().toFile(sideName+'.png');
 }
 if(process.argv.includes('--sheet')){
  const sheet=stack.map(([x,y,z,r,tilt,roll,yaw,cap,k],i)=>[105+205*(i%5),110+222*Math.floor(i/5),50,73,tilt-6,roll,yaw,cap,k]);
  const src=await draw(sheet,1025,448,3).png().toBuffer();
  fs.writeFileSync('ornaments.svg','<svg xmlns="http://www.w3.org/2000/svg" width="3075" height="1344" viewBox="0 0 3075 1344"><image width="3075" height="1344" href="data:image/png;base64,'+src.toString('base64')+'"/></svg>');
 }
})().catch(err=>{console.error(err);process.exit(1)})

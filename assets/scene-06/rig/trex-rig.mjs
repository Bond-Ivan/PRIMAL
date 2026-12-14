// Native cleaned-texture pixels, positive x right, positive y down. No dependencies.
export function createTrexRig(config) {
 const {width:w,height:h,cols,rows,weights,duration,maxStrength,pivot,breathPivot,amplitudes:A}=config;
 if(weights.length!==cols*rows*4||cols*rows>=65536)throw Error('Invalid T-Rex rig');
 const rest=new Float32Array(cols*rows*2), uv=new Float32Array(rest.length), positions=new Float32Array(rest.length),indices=new Uint16Array((cols-1)*(rows-1)*6);
 const dx=w/(cols-1),dy=h/(rows-1),W=Float32Array.from(weights);let k=0;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const n=j*cols+i;rest[n*2]=i*dx;rest[n*2+1]=j*dy;uv[n*2]=i/(cols-1);uv[n*2+1]=j/(rows-1);if(i<cols-1&&j<rows-1){const a=n,b=n+1,c=n+cols,d=c+1;indices.set([a,b,d,a,d,c],k);k+=6;}}
 positions.set(rest);
 const clamp=(v,l,u)=>Math.max(l,Math.min(u,v));const time=s=>((s%duration)+duration)%duration;
 function blinkAtTime(seconds,strength=1){if(strength<=0||!config.blink.enabled)return 0;let closure=0;const t=time(seconds);for(const ev of config.blink.events){const q=(t-ev.center)/ev.halfWidth;if(Math.abs(q)<1)closure=Math.max(closure,Math.cos(q*Math.PI/2)**2);}return closure;}
 function poseAtTime(seconds,strength=1,out=positions){
  if(!Number.isFinite(seconds)||!Number.isFinite(strength))throw Error('Non-finite pose parameter');strength=clamp(strength,0,maxStrength);
  if(!strength){out.set(rest);return out;}
  const t=time(seconds)/duration*2*Math.PI,b=Math.sin(3*t-.7)*.5+.5,breath=(b-.5)*2;
  const ang=A.headDegrees*Math.PI/180*Math.sin(t+.3)*strength,cs=Math.cos(ang),sn=Math.sin(ang);
  const hx=A.headX*Math.sin(t+.8)*strength,hy=A.headY*Math.sin(t-.5)*strength;
  for(let n=0;n<rest.length/2;n++){
   const x=rest[n*2],y=rest[n*2+1],hw=W[n*4],bw=W[n*4+1],nw=W[n*4+2],tw=W[n*4+3];
   const px=x-pivot[0],py=y-pivot[1],bx=clamp((x-breathPivot[0])/210,-1,1),by=clamp((y-breathPivot[1])/210,-1,1);
   const tailPhase=t-(x-1300)/620*1.35;
   out[n*2]=x+hw*((cs-1)*px-sn*py+hx)+strength*(bw*A.breathX*bx*breath+nw*A.neckX*Math.sin(3*t-.9)+tw*A.tailX*Math.sin(tailPhase+.7));
   out[n*2+1]=y+hw*(sn*px+(cs-1)*py+hy)+strength*(bw*A.breathY*by*breath+nw*A.neckY*Math.sin(3*t-1.1)+tw*A.tailY*Math.sin(tailPhase));
  }return out;
 }
 function projectSourcePoint(x,y,p=positions,out=[0,0]){const gx=clamp(x/dx,0,cols-1),gy=clamp(y/dy,0,rows-1),i=Math.min(cols-2,Math.floor(gx)),j=Math.min(rows-2,Math.floor(gy)),u=gx-i,v=gy-j,a=(j*cols+i)*2,b=a+2,c=a+cols*2,d=c+2;for(let z=0;z<2;z++)out[z]=u>=v?(1-u)*p[a+z]+(u-v)*p[b+z]+v*p[d+z]:(1-v)*p[a+z]+u*p[d+z]+(v-u)*p[c+z];return out;}
 return {width:w,height:h,cols,rows,rest,uv,indices,positions,poseAtTime,projectSourcePoint,blinkAtTime};
}

import {readFileSync,writeFileSync} from 'node:fs';
import {createTreeRig} from './tree-rig.mjs';
const config=JSON.parse(readFileSync(new URL('./tree-rig.json',import.meta.url)));
const rig=createTreeRig(config),{rest,indices,width:w,height:h}=rig;
const area=(p,i)=>{const a=indices[i]*2,b=indices[i+1]*2,c=indices[i+2]*2;return (p[b]-p[a])*(p[c+1]-p[a+1])-(p[b+1]-p[a+1])*(p[c]-p[a]);};
const r=Array.from({length:indices.length/3},(_,i)=>area(rest,i*3));
const pts=config.protectedPoints;
const ref=pts.map(([x,y])=>rig.projectSourcePoint(x,y,rest));
let minAreaRatio=Infinity,maxAreaRatio=0,maxDisplacement=0,maxLockedShift=0,maxOutside=0,frames=0,inversions=0;
for(const strength of [0,.5,1,1.2]) for(let f=0;f<=120;f++){
  const p=rig.poseAtTime(config.duration*f/120,strength);frames++;
  for(let i=0;i<indices.length;i+=3){const ratio=area(p,i)/r[i/3];minAreaRatio=Math.min(minAreaRatio,ratio);maxAreaRatio=Math.max(maxAreaRatio,ratio);if(ratio<=0)inversions++;}
  for(let i=0;i<p.length;i+=2){maxDisplacement=Math.max(maxDisplacement,Math.hypot(p[i]-rest[i],p[i+1]-rest[i+1]));maxOutside=Math.max(maxOutside,-p[i],p[i]-w,-p[i+1],p[i+1]-h);}
  for(let i=0;i<pts.length;i++){const xy=rig.projectSourcePoint(...pts[i],p);maxLockedShift=Math.max(maxLockedShift,Math.hypot(xy[0]-ref[i][0],xy[1]-ref[i][1]));}
}
const start=Float32Array.from(rig.poseAtTime(0,1.2)),end=rig.poseAtTime(config.duration,1.2);
const loopExact=start.every((x,i)=>x===end[i]);const zero=rig.poseAtTime(1.3,0).every((x,i)=>x===rest[i]);
const stats={frames,strengths:[0,.5,1,1.2],vertices:rest.length/2,triangles:indices.length/3,triangleChecks:frames*indices.length/3,inversions,minAreaRatio,maxAreaRatio,maxDisplacementPx:maxDisplacement,protectedPoints:pts.length,maxLockedShiftPx:maxLockedShift,maxOutsidePx:maxOutside,loopExact,zeroStrengthExact:zero};
console.log(JSON.stringify(stats,null,2));writeFileSync(new URL('../audit/pack-validation/tree-rig.json',import.meta.url),JSON.stringify(stats,null,2)+'\n');
if(inversions||minAreaRatio<.65||maxLockedShift>1e-4||maxOutside>1e-4||!loopExact||!zero)process.exit(1);

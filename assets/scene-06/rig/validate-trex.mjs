import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import assert from 'node:assert/strict';import {createTrexRig} from './trex-rig.mjs';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url))),summary={};
for(const id of ['master','closeup']){
 const c=JSON.parse(fs.readFileSync(path.join(root,'rig',`trex-${id}.json`))),r=createTrexRig(c),{rest,indices}=r;
 const fixed=[];for(let i=0;i<rest.length/2;i++)if(c.weights.slice(i*4,i*4+4).every(v=>v===0))fixed.push(i);
 const jaw=id==='master'?[[210,325],[385,610],[430,197],[310,500],[565,320],[220,400],[280,650]]:[[695,224],[320,450],[500,680],[400,930]];
 const refs=jaw.map(([x,y])=>r.projectSourcePoint(x,y,rest));const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const area=(p,i)=>{const a=indices[i]*2,b=indices[i+1]*2,d=indices[i+2]*2;return (p[b]-p[a])*(p[d+1]-p[a+1])-(p[b+1]-p[a+1])*(p[d]-p[a]);};const areas=[];for(let i=0;i<indices.length;i+=3)areas.push(area(rest,i));
 let max=0,minArea=Infinity,flips=0,frames=0,feetMax=0,fixedMax=0,jawDistError=0,outside=0;let maxGradient=0;
 for(const strength of [0,.5,1,1.15])for(let f=0;f<=120;f++){
   const p=r.poseAtTime(c.duration*f/120,strength);frames++;
   for(let i=0;i<indices.length;i+=3){const ratio=area(p,i)/areas[i/3];minArea=Math.min(minArea,ratio);if(ratio<=0)flips++;}
   for(let i=0;i<p.length;i+=2){max=Math.max(max,Math.hypot(p[i]-rest[i],p[i+1]-rest[i+1]));if(p[i]<0||p[i]>c.width||p[i+1]<0||p[i+1]>c.height)outside++;}
   for(const i of fixed)fixedMax=Math.max(fixedMax,Math.hypot(p[i*2]-rest[i*2],p[i*2+1]-rest[i*2+1]));
   for(const [x,y] of c.anchors.feet)feetMax=Math.max(feetMax,dist(r.projectSourcePoint(x,y,p),r.projectSourcePoint(x,y,rest)));
   const q=jaw.map(([x,y])=>r.projectSourcePoint(x,y,p));for(let i=0;i<q.length;i++)for(let j=i+1;j<q.length;j++)jawDistError=Math.max(jawDistError,Math.abs(dist(q[i],q[j])-dist(refs[i],refs[j])));
   // Bound local displacement gradient for inverse sampling stability (Frobenius norm per cell triangle).
   for(let j=0;j<c.rows-1;j++)for(let i=0;i<c.cols-1;i++){const a=(j*c.cols+i)*2,b=a+2,cc=a+2*c.cols,d=cc+2;for(const [u,v,z] of [[a,b,d],[a,d,cc]]){const h1=v===b?[u,v]:[z,v],h2=v===b?[v,z]:[u,z];const gx0=((p[h1[1]]-rest[h1[1]])-(p[h1[0]]-rest[h1[0]]))/(c.width/(c.cols-1)),gx1=((p[h1[1]+1]-rest[h1[1]+1])-(p[h1[0]+1]-rest[h1[0]+1]))/(c.width/(c.cols-1));const gy0=((p[h2[1]]-rest[h2[1]])-(p[h2[0]]-rest[h2[0]]))/(c.height/(c.rows-1)),gy1=((p[h2[1]+1]-rest[h2[1]+1])-(p[h2[0]+1]-rest[h2[0]+1]))/(c.height/(c.rows-1));maxGradient=Math.max(maxGradient,Math.hypot(gx0,gx1,gy0,gy1));}}
 }
 const start=Array.from(r.poseAtTime(0,1.15)),end=Array.from(r.poseAtTime(c.duration,1.15));assert.deepEqual(start,end);assert.deepEqual(Array.from(r.poseAtTime(1,0)),Array.from(rest));
 assert.equal(flips,0);assert.equal(outside,0);assert.equal(fixedMax,0);assert.equal(feetMax,0);assert(jawDistError<.01,`Rigid jaw landmark distance error ${jawDistError}`);assert(maxGradient<.6);assert(r.blinkAtTime(3.3)>.99&&r.blinkAtTime(0)===0&&r.blinkAtTime(3.3,0)===0);
 summary[id]={frames,vertices:rest.length/2,triangles:indices.length/3,triangleChecks:frames*indices.length/3,minAreaRatio:minArea,flips,outside,fixedVertices:fixed.length,fixedMax,feetMax,jawDistError,maxDisplacement:max,maxGradient,loopExact:true,reducedMotionExact:true};
}fs.writeFileSync(path.join(root,'audit','pack-validation','trex-rig.json'),JSON.stringify(summary,null,2)+'\n');console.log(summary);

// Pure ES module. All geometry is in the approved texture's native pixel coordinates.
// A single indexed mesh avoids double rendering and gaps between independent cutouts.
export function createTreeRig(config) {
  const {width:w,height:h,cols,rows,zones,duration,maxStrength,weights}=config;
  if(cols<2||rows<2||zones.length!==6||weights.length!==cols*rows*zones.length) throw Error('Invalid tree rig config');
  const n=cols*rows, count=zones.length, stepX=w/(cols-1), stepY=h/(rows-1);
  const rest=new Float32Array(n*2), uv=new Float32Array(n*2);
  const indices=new Uint16Array((cols-1)*(rows-1)*6);
  const influence=Float32Array.from(weights); let j=0;
  for(let y=0;y<rows;y++) for(let x=0;x<cols;x++){
    const k=(y*cols+x)*2;rest[k]=x*stepX;rest[k+1]=y*stepY;uv[k]=x/(cols-1);uv[k+1]=y/(rows-1);
    if(x<cols-1&&y<rows-1){const a=y*cols+x,b=a+1,c=a+cols,d=c+1;indices.set([a,b,d,a,d,c],j);j+=6;}
  }
  const positions=new Float32Array(rest), modes=new Float64Array(count*2);
  const clamp=(v,l,u)=>Math.max(l,Math.min(u,v));
  function poseAtTime(seconds,strength=1,out=positions){
    if(!Number.isFinite(seconds)||!Number.isFinite(strength)) throw Error('Non-finite pose parameter');
    const t=((seconds%duration)+duration)%duration/duration*Math.PI*2;
    strength=clamp(strength,0,maxStrength);
    for(let i=0;i<count;i++){
      const z=zones[i],phase=z.cycles*t+z.phase;
      // Integer harmonics guarantee a seamless periodic loop, independent per foliage zone.
      const gust=0.87+0.13*Math.sin(t+z.phase*.4);
      modes[i*2]=z.amplitude[0]*(.86*Math.sin(phase)+.14*Math.sin((z.cycles+1)*t+z.phase*.6))*gust*strength;
      modes[i*2+1]=z.amplitude[1]*(.87*Math.sin(phase+.85)+.13*Math.sin((z.cycles+2)*t-z.phase*.4))*gust*strength;
    }
    for(let i=0;i<n;i++){
      let dx=0,dy=0;for(let z=0;z<count;z++){const v=influence[i*count+z];dx+=v*modes[z*2];dy+=v*modes[z*2+1];}
      out[i*2]=rest[i*2]+dx;out[i*2+1]=rest[i*2+1]+dy;
    }return out;
  }
  // Piecewise-affine interpolation uses the exact diagonal and indices of the mesh.
  function projectSourcePoint(x,y,p=positions,out=[0,0]){
    x=clamp(x,0,w);y=clamp(y,0,h);const gx=x/stepX,gy=y/stepY,ix=Math.min(cols-2,Math.floor(gx)),iy=Math.min(rows-2,Math.floor(gy));
    const u=gx-ix,v=gy-iy,a=(iy*cols+ix)*2,b=a+2,c=a+cols*2,d=c+2;
    if(u>=v){out[0]=(1-u)*p[a]+(u-v)*p[b]+v*p[d];out[1]=(1-u)*p[a+1]+(u-v)*p[b+1]+v*p[d+1];}
    else{out[0]=(1-v)*p[a]+u*p[d]+(v-u)*p[c];out[1]=(1-v)*p[a+1]+u*p[d+1]+(v-u)*p[c+1];}return out;
  }
  return {width:w,height:h,cols,rows,rest,uv,indices,positions,poseAtTime,projectSourcePoint};
}

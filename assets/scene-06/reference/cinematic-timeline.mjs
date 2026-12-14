import {layout} from './layout.mjs';
// One scroll-controlled timeline. Stateless mapping makes reverse scrolling exact.
export const CUTS=Object.freeze({introToCloseup:.325,closeupToFull:.67});
export const PHASES=Object.freeze([{id:'valley',title:'The Land of Fire',from:0,to:.325},{id:'encounter',title:'The Predator Revealed',from:.325,to:.67},{id:'king',title:'The Last King',from:.67,to:1}]);
const clamp01=v=>Math.max(0,Math.min(1,v));
function smooth(a,b,t){const u=clamp01((t-a)/(b-a));return u*u*(3-2*u);}
// Close encounter uses the same rock, a brief peek followed by a short withdrawal
// behind it. The cut happens during a covered interval, not a dissolve/morph.
export function cinematicState(progress,width,height){
 if(!Number.isFinite(progress)||!(width>0&&height>0))throw Error('Invalid cinematic input');
 const u=clamp01(progress),aspect=width/height;
 const peek=aspect>=1.15&&aspect<1.6?.32:.35;
 let rock=1,shot='intro';
 if(u<.325){rock=1-smooth(.16,.30,u);}
 else if(u<.67){shot='closeup';rock=peek*smooth(.345,.48,u)*(1-smooth(.55,.645,u));}
 else {shot='full';rock=smooth(.69,.94,u);}
 const phase=PHASES[shot==='intro'?0:shot==='closeup'?1:2];
 return {progress:u,shot,phase:phase.id,title:phase.title,rockProgress:rock,peek,shadowOpacity:shot==='full'?smooth(0,.35,rock):0,covered:rock===0};
}
export function cinematicLayout(width,height,progress,{zoom=1,panY=0,forceShot=null}={}){
 const s=cinematicState(progress,width,height),shot=forceShot??s.shot;
 if(!['intro','closeup','full'].includes(shot))throw Error('Invalid shot');
 const q=layout(width,height,{progress:s.rockProgress,zoom,panY,shot:shot==='closeup'?'closeup':'full',intro:shot==='intro',coverIntro:true});
 return {...q,cinematic:{...s,shot,shadowOpacity:shot==='full'?s.shadowOpacity:0}};
}
export function renderCinematic(scene,{width=1600,height=900,progress=0,zoom=1,panY=0,...options}={}){
 const q=cinematicLayout(width,height,progress,{zoom,panY});
 return scene.render({...options,width,height,shot:q.cinematic.shot,progress:q.cinematic.rockProgress,zoom,panY,layoutOverride:q,shadowOpacity:q.cinematic.shadowOpacity});
}

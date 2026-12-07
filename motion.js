'use strict';

// Keep one shared preference for the instrument, the directory models and navigation.
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
let pausedByUser = false;
try { pausedByUser = localStorage.getItem('qiyan.motion-paused') === 'yes'; } catch {}
function motionPaused() { return pausedByUser || motionQuery.matches; }
function syncMotion() {
  document.documentElement.classList.toggle('quiet-motion',motionPaused());
  document.dispatchEvent(new Event('qiyan-motion-change'));
}
function toggleMotion() {
  pausedByUser = !pausedByUser;
  try { localStorage.setItem('qiyan.motion-paused',pausedByUser?'yes':'no'); } catch {}
  syncMotion();
}
motionQuery.addEventListener('change',syncMotion);
syncMotion();

function buildModel(kind) {
  const lines=[];
  const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  if(kind==='A') {
    const surface=(u,v)=>[u*39,2+34*Math.exp(-2.7*((u-.13)**2+(v+.09)**2))-7*Math.sin(u*2+v),v*37];
    for(let i=0;i<=20;i++){const a=i/10-1;lines.push(sample(32,t=>surface(a,t*2-1)),sample(32,t=>surface(t*2-1,a)));}
  } else if(kind==='B') {
    for(let layer=0;layer<4;layer++) {
      const y=(layer-1.5)*11;
      for(let i=0;i<=10;i++){
        const p=-32+i*6.4;
        lines.push([[p,y,-32],[p,y,32]],[[-32,y,p],[32,y,p]]);
      }
    }
  } else {
    const torus=(u,v)=>[(30+9*Math.cos(v))*Math.cos(u),9*Math.sin(v),(30+9*Math.cos(v))*Math.sin(u)];
    for(let i=0;i<32;i++)lines.push(sample(24,t=>torus(i*Math.PI/16,t*Math.PI*2)));
    for(let j=0;j<14;j++)lines.push(sample(48,t=>torus(t*Math.PI*2,j*Math.PI/7)));
  }
  return lines;
}
const models=Object.fromEntries(['A','B','C'].map(k=>[k,buildModel(k)]));

function drawModel(canvas,yawOffset=0,pitchOffset=0,energy=0) {
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const ratio=Math.min(window.devicePixelRatio||1,2);
  const px=Math.round(w*ratio),py=Math.round(h*ratio);
  if(canvas.width!==px||canvas.height!==py){canvas.width=px;canvas.height=py;}
  const g=canvas.getContext('2d');if(!g)return;
  g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,w,h);
  g.translate(w*.5,h*(canvas.dataset.art==='A'?.59:.51));
  const scale=Math.min(w/125,h/84);
  const yaw=.69+yawOffset,pitch=.43+pitchOffset,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const color=getComputedStyle(canvas).getPropertyValue('--accent').trim()||'#588875';
  for(const points of models[canvas.dataset.art]) {
    g.beginPath();let depth=0;
    points.forEach(([x,y,z],i)=>{
      const side=x*cy-z*sy,forward=x*sy+z*cy;
      const viewY=forward*sp-y*cp,viewZ=forward*cp+y*sp;
      const perspective=230/(230-viewZ);
      const sx=side*scale*perspective,ys=viewY*scale*perspective;
      if(i===0)g.moveTo(sx,ys);else g.lineTo(sx,ys);
      depth+=viewZ;
    });
    const near=depth/points.length;
    g.globalAlpha=.60+Math.min(.34,Math.max(0,(near+40)/220));
    g.lineWidth=(.65+Math.max(0,near)/155)*Math.max(.85,scale);
    g.strokeStyle=energy>.2&&near>19?'#278765':color;g.stroke();
  }
  g.globalAlpha=1;
}

function drawArt(){document.querySelectorAll('canvas[data-art]').forEach(c=>drawModel(c));}

function mountModels() {
  const controller=new AbortController(),signal=controller.signal;
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  const cleanups=[];
  for(const card of document.querySelectorAll('.atlas-card')) {
    const canvas=card.querySelector('canvas');if(!canvas)continue;
    let yaw=0,pitch=0,targetYaw=0,targetPitch=0,frame=0;
    function paint() {
      yaw+=(targetYaw-yaw)*.15;pitch+=(targetPitch-pitch)*.15;
      const active=Math.abs(targetYaw-yaw)+Math.abs(targetPitch-pitch)>.001;
      if(!active){yaw=targetYaw;pitch=targetPitch;}
      drawModel(canvas,yaw,pitch,Math.abs(yaw));
      frame=active?requestAnimationFrame(paint):0;
    }
    function aim(x,y){if(motionPaused())return;targetYaw=x;targetPitch=y;if(!frame)frame=requestAnimationFrame(paint);}
    function reset(){cancelAnimationFrame(frame);frame=0;yaw=pitch=targetYaw=targetPitch=0;drawModel(canvas);}
    cleanups.push(()=>cancelAnimationFrame(frame));
    card.addEventListener('pointermove',e=>{
      if(!fine.matches||e.pointerType==='touch')return;
      const b=card.getBoundingClientRect();
      aim(((e.clientX-b.left)/b.width-.5)*1.25+.13,((e.clientY-b.top)/b.height-.5)*.48);
    },{signal});
    card.addEventListener('pointerleave',()=>aim(0,0),{signal});
    card.addEventListener('focus',()=>aim(.46,.11),{signal});
    card.addEventListener('blur',()=>aim(0,0),{signal});
    document.addEventListener('qiyan-motion-change',reset,{signal});
  }
  return ()=>{controller.abort();cleanups.forEach(cancel=>cancel());};
}

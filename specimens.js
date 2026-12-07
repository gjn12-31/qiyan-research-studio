'use strict';

// Local polygon models share a camera and two studio lights. The renderer never needs a GPU context.
const specimenCache=new Map();
const paintColors={jade:[65,178,142],mint:[155,228,205],ice:[191,219,229],ink:[43,85,84],pearl:[225,235,225],violet:[152,158,208],brass:[188,163,117]};
function specimenMesh(id){
  if(specimenCache.has(id))return specimenCache.get(id);
  const mesh=[];
  function point(p,center,spin=[0,0,0]){
    let [x,y,z]=p;
    for(const [a,b,r] of [[1,2,spin[0]],[0,2,spin[1]],[0,1,spin[2]]]){
      const q=[x,y,z],c=Math.cos(r),s=Math.sin(r);
      [q[a],q[b]]=[q[a]*c-q[b]*s,q[a]*s+q[b]*c];[x,y,z]=q;
    }
    return [x+center[0],y+center[1],z+center[2]];
  }
  function face(points,color){mesh.push({points,color:paintColors[color]});}
  function surface(fn,rows,cols,center,color,spin){
    const grid=Array.from({length:rows+1},(_,i)=>Array.from({length:cols+1},(_,j)=>point(fn(i/rows,j/cols),center,spin)));
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)face([grid[i][j],grid[i+1][j],grid[i+1][j+1],grid[i][j+1]],color);
  }
  function torus(center,major,minor,color,spin=[0,0,0]){
    surface((u,v)=>{const a=u*2*Math.PI,b=v*2*Math.PI;return [(major+minor*Math.cos(b))*Math.cos(a),(major+minor*Math.cos(b))*Math.sin(a),minor*Math.sin(b)]},36,8,center,color,spin);
  }
  function cylinder(center,r1,r2,h,color,spin=[0,0,0]){
    const n=24,top=[],bottom=[];
    for(let j=0;j<n;j++){const a=j*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a);top.push(point([r1*c,h/2,r1*s],center,spin));bottom.push(point([r2*c,-h/2,r2*s],center,spin));}
    for(let j=0;j<n;j++){const k=(j+1)%n;face([top[j],top[k],bottom[k],bottom[j]],color);}
    face(top.slice().reverse(),color);face(bottom,color);
  }
  function orb(center,scale,color,spin){
    surface((u,v)=>{const a=2*Math.PI*u,b=Math.PI*(v-.5);return [Math.cos(a)*Math.cos(b)*scale[0],Math.sin(b)*scale[1],Math.sin(a)*Math.cos(b)*scale[2]]},22,12,center,color,spin);
  }
  function box(center,size,color,spin){
    const ps=[];for(const y of [-1,1])for(const z of [-1,1])for(const x of [-1,1])ps.push(point([x*size[0]/2,y*size[1]/2,z*size[2]/2],center,spin));
    for(const indices of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])face(indices.map(i=>ps[i]),color);
  }
  if(id==='focus'){
    cylinder([-19,-24,1],5,6,42,'ink',[0,0,-.57]);cylinder([-11,-9,1],7,7,8,'brass',[0,0,-.57]);
    orb([7,14,0],[25,25,4.5],'mint');torus([7,14,0],26,3.4,'ink');torus([7,14,3],25.8,1.8,'jade');
    orb([0,23,4.4],[3.5,7,.8],'pearl',[0,0,-.55]);
  }else if(id==='screen'){
    for(let i=0;i<4;i++){const tilt=-.12+i*.07;box([(i-1.5)*3,i*7-13,0],[63,3,40],['violet','ice','pearl','pearl'][i],[0,tilt,0]);}
    for(let i=0;i<4;i++)box([-4,9.1,-11+6*i],[i===3?24:40,.55,1.4],'violet',[0,.09,0]);
  }else if(id==='repeat'){
    box([0,-21,0],[72,4,37],'ice');[21,33,27,47,38].forEach((n,i)=>{box([-26+i*13,-18+n/2,3],[8,n,15],i===3?'jade':'mint');});
  }else if(id==='fault'){
    for(let i=0;i<3;i++){box([i*2-2,i*16-16,0],[55,5,43],['ink','ice','jade'][i],[0,i*.12,0]);}
    for(const x of [-19,19])for(const z of [-14,14])cylinder([x,1,z],2,2,30,'brass');
    box([0,22,0],[20,7,18],'pearl',[0,.24,0]);
  }else if(id==='claim'){
    cylinder([0,-30,0],13,18,5,'ink');cylinder([0,-2,0],2.2,3,52,'brass');
    box([0,23,0],[79,3,4],'jade',[0,0,-.07]);
    for(const [x,y] of [[-33,5],[33,0]]){cylinder([x,y+6,0],.9,.9,22,'ink');cylinder([x,y-7,0],14,5,6,'mint');}
    orb([0,26,0],[5,5,5],'jade');
  }else if(id==='budget'){
    cylinder([0,31,0],20,21,4,'ink');cylinder([0,-31,0],21,20,4,'ink');
    cylinder([0,15,0],18,2,27,'ice');cylinder([0,-15,0],2,18,27,'mint');cylinder([0,-21,0],6,17,14,'jade');
    for(const [x,z] of [[-18,-6],[18,-6],[0,16]])cylinder([x,0,z],1.5,1.5,59,'brass');
  }else if(id==='pitch'){
    cylinder([0,-34,0],15,20,4,'ink');cylinder([0,-22,0],3,3,20,'brass');
    cylinder([0,8,0],13,12,34,'jade');orb([0,25,0],[13,11,13],'mint');orb([0,-9,0],[12,9,12],'jade');
    for(let i=0;i<4;i++)torus([0,10+i*4,0],13.2,.75,'ink',[Math.PI/2,0,0]);
    for(const x of [-17,17]){box([x,-7,0],[3,19,4],'ink');}box([0,-17,0],[36,3.5,5],'ink');
  }
  specimenCache.set(id,mesh);return mesh;
}
function paintSpecimen(canvas,yaw,pitch){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const dpr=Math.min(devicePixelRatio||1,2);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
  const g=canvas.getContext('2d');if(!g)return;
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),scale=Math.min(w/99,h/92);
  const project=([x,y,z])=>{const side=cy*x-sy*z,f=sy*x+cy*z;return [side,cp*y+sp*f,cp*f-sp*y];};
  const projected=specimenMesh(canvas.dataset.specimen).map(face=>{
    const p=face.points.map(project);return {p,color:face.color,depth:p.reduce((a,v)=>a+v[2],0)/p.length};
  }).sort((a,b)=>a.depth-b.depth);
  for(const {p,color} of projected){
    const a=p[0],b=p[1],c=p[2],u=b.map((n,i)=>n-a[i]),v=c.map((n,i)=>n-a[i]);
    let nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];const len=Math.hypot(nx,ny,nz);if(len<.0001)continue;
    const sign=nz>=0?1:-1;nx*=sign/len;ny*=sign/len;nz*=sign/len;
    const diffuse=.58+.47*Math.max(0,-nx*.48+ny*.76+nz*.44), shine=52*Math.pow(Math.max(0,-nx*.3+ny*.45+nz*.84),13);
    const tone='rgb('+color.map(c=>Math.min(255,Math.round(c*diffuse+shine))).join(',')+')';
    g.beginPath();p.forEach(([x,y,z],i)=>{const k=182/(182-z)*scale;const px=w/2+x*k,py=h*.51-y*k;if(i)g.lineTo(px,py);else g.moveTo(px,py);});g.closePath();g.fillStyle=tone;g.fill();g.strokeStyle=tone;g.lineWidth=.46;g.stroke();
  }
}
function miniature(id){return '<div class="specimen-bay" aria-hidden="true"><div class="specimen-dial"></div><canvas data-specimen="'+id+'"></canvas></div>';}
function mountSpecimens(root,signal){
  const visible=new Set(),all=Array.from(root.querySelectorAll('[data-specimen]')),poses=new Map(all.map(c=>[c,{x:0,y:0}]));
  let frame=0,last=0;
  function draw(time,still=false){
    for(const canvas of visible){const pose=poses.get(canvas),base=canvas.dataset.specimen==='focus'?-.28:.54;
      paintSpecimen(canvas,base+(still?0:.13*Math.sin(time*.00065)+pose.x*.38),.32+(still?0:.035*Math.cos(time*.0008)+pose.y*.18));
    }
  }
  function loop(t){frame=0;if(document.hidden||!visible.size||motionPaused())return;if(t-last>=45){draw(t);last=t;}frame=requestAnimationFrame(loop);}
  function sync(){cancelAnimationFrame(frame);frame=0;draw(performance.now(),motionPaused());if(!document.hidden&&visible.size&&!motionPaused())frame=requestAnimationFrame(loop);}
  const observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target);}sync();});
  all.forEach(canvas=>{
    paintSpecimen(canvas,canvas.dataset.specimen==='focus'?-.28:.54,.32);observer.observe(canvas);
    const area=canvas.closest('.field-station');
    area.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||motionPaused())return;const r=area.getBoundingClientRect();poses.set(canvas,{x:2*(e.clientX-r.left)/r.width-1,y:2*(e.clientY-r.top)/r.height-1});},{signal});
    area.addEventListener('pointerleave',()=>poses.set(canvas,{x:0,y:0}),{signal});
  });
  document.addEventListener('visibilitychange',sync,{signal});document.addEventListener('qiyan-motion-change',sync,{signal});window.addEventListener('resize',sync,{signal});
  signal.addEventListener('abort',()=>{observer.disconnect();cancelAnimationFrame(frame);},{once:true});
}

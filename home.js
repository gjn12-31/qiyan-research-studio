'use strict';

const observatoryChapters = [
  ['paths','研究路径'],['focus','问题取景器'],['screen','摘要盲筛'],['bench','证据实验台'],
  ['repeat','重复实验窗'],['fault','复现排查'],['coaching','教练模式'],['claim','主张压力测试'],
  ['budget','时间预算'],['pitch','组会排练'],['instruments','科研工具'],['journal','研究手记']
];

const mapGroups=[
  ['从问题出发','compass',['paths','focus','screen']],
  ['核对实验','sliders',['bench','repeat','fault']],
  ['形成判断','target',['coaching','claim','budget']],
  ['交流与归档','book',['pitch','instruments','journal']]
];
function researchMap(){
  const last=stationCatalog.find(([id])=>id===state.studioLast?.id);
  const saved=new Set(state.practice.map(r=>r.station).filter(id=>stationCatalog.some(([s])=>s===id)));
  const curves=Array.from({length:12},(_,i)=>'<path d="M-20 '+(90+i*6)+' C15 '+(94+i*4)+' 28 '+(83+i*3)+' 52 '+(50+i*4)+' S89 '+(18+i*4)+' 109 '+(32+i*3)+' S142 '+(68+i*4)+' 172 '+(35+i*4)+' S206 '+(-6+i*4)+' 236 '+(17+i*3)+'"/>').join('');
  showModal('研究地图','<div class="map-banner"><svg viewBox="0 0 220 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="currentColor">'+curves+'</g></svg><div><span>已保存练习</span><strong>'+saved.size+' <small>/ 7</small></strong></div>'+(last?btn('接着写 · '+last[1],'mapjump:'+last[0]+':resume','','map-resume'):'')+'</div><div class="map-groups">'+mapGroups.map(([name,icon,ids])=>'<section><h3>'+ic(icon)+name+'</h3>'+ids.map(id=>{const chapter=observatoryChapters.find(([key])=>key===id);return '<button data-act="mapjump:'+id+'"><span>'+chapter[1]+'</span>'+(saved.has(id)?'<span class="map-check">'+ic('check')+' 已存</span>':'<span aria-hidden="true">↗</span>')+'</button>';}).join('')+'</section>').join('')+'</div>');
}
function landingAtChapter(id,resume=false){
  if(!observatoryChapters.some(([key])=>key===id))return false;
  const section=document.getElementById(id);
  if(!section)return false;
  section.scrollIntoView({block:'start',behavior:'instant'});
  const field=resume&&Array.from(section.querySelectorAll('[name]')).find(el=>el.name===state.studioLast?.field);
  const target=field||section.querySelector('h2');
  if(target){if(!field)target.tabIndex=-1;target.focus({preventScroll:true});if(field)field.scrollIntoView({block:'center',behavior:'instant'});}
  return true;
}

const evidenceScenes = [
  {title:'先作判断', sheet:'RUN / 01', label:'模型验证记录', value:'94.2', unit:'%', cap:'课程分类任务 · 单次验证准确率',
   prompt:'一次高分，足以说明模型能泛化吗？',
   text:'你在组会前拿到一组验证结果。同学认为可以直接写进结论，你会先做什么？',
   choices:['先核对数据是怎样划分的','直接用准确率支持泛化结论'],
   replies:['把数据处理的顺序翻出来。即使划分比例相同，拟合变换的时机也会影响结果。','单个数值还缺少实验条件。下一页给出了预处理记录，可以据此修正判断。']},
  {title:'核对证据', sheet:'LOG / 02', label:'预处理记录', value:'全量拟合 → 划分', unit:'', cap:'预处理顺序 · 实验笔记第 2 页',
   prompt:'哪一步让测试集信息进入了训练？',
   text:'实验日志先在全量样本上拟合标准化器，再划分训练集与测试集。请定位需要修改的一步。',
   choices:['仅用训练集拟合标准化器','只把随机种子换一个值'],
   replies:['测试集应沿用训练集得到的变换参数。现在可以在相同划分与指标下重新评估。','更换种子仍会让测试样本影响均值与方差。需要先划分，再只用训练集拟合。']},
  {title:'更换条件', sheet:'TEST / 03', label:'迁移验证计划', value:'A / B', unit:'', cap:'课程 A 训练 · 课程 B 独立测试',
   prompt:'换到另一门课程，原来的结论还成立吗？',
   text:'新样本来自另一门课程。如何区分流程修正的影响与数据分布的变化？',
   choices:['分别记录同课程和跨课程结果','把两门课混在一起报告均值'],
   replies:['分开报告两个条件，保留数据来源与误差，再说明结论适用的范围。','合并均值会掩盖跨课程差异。分别记录两种条件，更容易解释结论的边界。']}
];

const coachingModes = [
  {en:'DEMONSTRATE',name:'看一次示范',note:'第一次接触任务时，先看教练如何拆解验证过程。',ask:'如何判断预处理过程有无泄漏？',reply:'先画出数据划分与拟合变换的先后顺序，然后圈出每一步实际读取的样本。',output:'画出流程图，标注训练集和测试集分别在哪一步出现。'},
  {en:'GUIDE',name:'沿线索验证',note:'熟悉步骤后，教练收起示范，只保留关键追问。',ask:'我已经检查了划分比例，还应看什么？',reply:'标准化参数是谁算出来的？你能找到对应代码或实验记录吗？',output:'写下自己的判断，附上能直接支持它的原始记录。'},
  {en:'REVIEW',name:'独立后评审',note:'完成后，按量规自查。',ask:'我完成了验证，现在可以归档吗？',reply:'哪条证据支持主张？它在什么条件下失效？',output:'提交核查后的阶段产出，保存判断依据与适用边界。'}
];

function orbitalScene() {
  // Clip the original engraved instrument in its own 900 × 600 coordinate space.
  const pieces = [
    'M49 364Q54 356 63 361L93 348 96 344 129 331 130 327 148 321 153 314 167 309 168 302 259 265 263 258 277 253 278 249 289 245 289 241 305 234 305 230 488 156 492 150 504 146 506 150 688 72 692 66 699 65 702 58 712 55 716 49 748 34Q754 23 762 24Q777 12 789 18Q820 21 837 74Q852 122 831 144Q821 155 800 151L780 154 754 153 748 158 730 156 723 161 711 159 709 163 532 228 533 236 522 241 510 236 445 262 442 273 394 285 378 279 300 313 296 318 282 321 278 320 197 353 189 355 181 352 163 359 161 365 151 367 145 362 136 364 132 369 101 378 97 375 75 383 70 390Q60 401 53 386Q47 374 49 364Z',
    'M220 248L268 224 273 220 279 216 283 217 296 211 302 209 326 199 329 194 342 191Q349 192 349 204L341 209 315 221 311 228 307 228 311 238 291 246 286 235 283 237 285 247 273 251 268 242 249 251 246 256 241 255 225 261Q218 260 220 248Z',
    'M396 270L411 271 421 268 435 265 442 307 448 310 452 320 446 321 448 327 458 326 465 323Q476 319 475 339L467 347 456 344 450 346 454 349 493 353 493 364 484 367 501 391 566 516 577 539 574 548 581 562 575 569 590 572 590 579Q575 586 554 580L554 573 562 568 555 556 548 553 534 533 529 525 513 500 501 495 443 477 438 480 440 491 436 501 429 505 422 501 422 493 425 489 423 480 410 480 406 524 400 529 399 534 405 536 404 543 379 545 378 538 385 533 384 527 381 523 386 482 347 493 342 496 334 495 313 529 309 541 301 552 288 555 282 565 288 571 290 579Q274 586 254 580L252 576 264 568 267 557 263 552 269 535 279 519 347 390 351 377 359 365 352 363 353 352 389 347 383 341 386 333 396 331 401 322 404 318 388 321 383 318Z',
    'M501 231L514 229Q507 301 448 314L441 314 438 298Q489 285 501 231Z'
  ];
  const gaps = [
    'M396 396L390 466 343 482Z','M444 395L451 402 498 479 448 464 440 449Z',
    'M417 397L421 396 421 450 415 456 410 456Z','M407 285L402 309 409 306Z'
  ];
  const contours=pieces.map(d=>'<path d="'+d+'"/>').join('');
  return '<div class="observatory-art" role="img" aria-label="日光下的启研望远镜，镜面泛着玉绿色反光">'+
    '<div class="instrument-plinth" aria-hidden="true"><i></i></div><svg class="sky-register" viewBox="0 0 600 390" aria-hidden="true"><defs><pattern id="sky-points" width="36" height="36" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".95" fill="#527e78"/></pattern></defs><rect width="600" height="390" fill="url(#sky-points)"/><g fill="none" stroke="currentColor" stroke-width="1"><path d="M30 122V95h25 M565 230v25h-25 M48 62l5 -4 4 5 M482 57h18m-9 -9v18 M65 305l63 -22 28 -35 51 15"/><circle cx="128" cy="283" r="3"/><circle cx="156" cy="248" r="3"/></g></svg>'+
    '<div class="chart-layer" aria-hidden="true"><div class="dial-ring"></div><div class="dial-cross"></div></div>'+
    '<div class="orbit-layer" aria-hidden="true"><i class="orbit o1"><b></b></i><i class="orbit o2"><b></b></i><i class="orbit o3"><b></b></i></div>'+
    '<div class="scope-layer"><svg class="day-scope" viewBox="0 0 900 600" aria-hidden="true"><defs>'+
    '<clipPath id="instrument-cut">'+contours+'</clipPath><mask id="leg-gaps"><rect width="900" height="600" fill="white"/>'+gaps.map(d=>'<path fill="black" d="'+d+'"/>').join('')+'</mask>'+
    '<linearGradient id="lens-light" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#173e37" stop-opacity=".7"/><stop offset=".55" stop-color="#16CF8C" stop-opacity=".46"/><stop offset="1" stop-color="#c9f1ed" stop-opacity=".72"/></linearGradient></defs>'+
    '<g clip-path="url(#instrument-cut)" mask="url(#leg-gaps)"><image class="scope-etch" href="telescope.webp" width="900" height="600"/>'+
    '<ellipse cx="797" cy="84" rx="25" ry="59" transform="rotate(-20 797 84)" fill="url(#lens-light)"/><path class="lens-flare" d="M783 49Q793 39 802 72" fill="none" stroke="#caffed" stroke-width="3.5" stroke-linecap="round"/></g></svg></div></div>';
}
function plateCard(p) {
  return '<button class="atlas-card '+p.key+'" data-act="new:'+p.key+'">'+
    '<span class="plate-title"><span>'+p.en+'</span>'+ic(p.icon)+'</span>'+
    '<span class="plate-art"><canvas data-art="'+p.key+'" aria-hidden="true"></canvas></span>'+
    '<span class="plate-info"><strong>'+p.name+'</strong><span>'+p.pitch+'</span></span>'+
    '<span class="plate-foot"><span>'+p.stages.length+' 个阶段</span><span>启动项目 <span aria-hidden="true">↗</span></span></span></button>';
}
function chapterTitle(en,title,text='') {
  return '<div class="chapter-head"><span class="overline">'+en+'</span><h2>'+title+'</h2>'+(text?'<p>'+text+'</p>':'')+'</div>';
}
function practiceJournal(){
  const entries=state.practice.filter(item=>item.station).slice(0,3);
  if(!entries.length)return '';
  return '<div class="journal-card practice-journal"><div class="journal-label">'+ic('pen')+' 最近的练习手记</div>'+entries.map(item=>'<a class="journal-entry" href="#'+(item.id?'tools/record/'+esc(item.id):'tools')+'"><span><b>'+esc(item.title)+'</b><small>'+esc(item.body.split('\n')[0])+'</small></span><span>'+esc(item.date)+' ↗</span></a>').join('')+'</div>';
}
function home() {
  const p=state.projects.find(project=>!finished(project))||state.projects[0];
  const archived=allRecords().filter(o=>o.r.done).sort((a,b)=>b.r.done.localeCompare(a.r.done)||b.i-a.i);
  const recent=archived.slice(0,2).map(({p:project,i,r})=>'<a class="journal-entry" href="#project/'+project.id+'/'+i+'"><span><b>'+esc(pathOf(project).stages[i])+'</b><small>'+esc(project.name)+'</small></span><span>'+esc(r.loc)+' ↗</span></a>').join('');
  return '<div id="observatory"><section class="obs-hero" id="top">'+
    '<div class="hero-field"></div><div class="obs-wrap obs-hero-grid"><div class="obs-intro">'+
    '<div class="obs-brandline"><i></i> RESEARCHLAUNCH <span>/</span> 科研工作台</div>'+
    '<h1>让研究，<br>从<em>好问题</em>开始。</h1>'+
    '<p>为第一次组会、复现与投稿而设计。<br>带着一个问题出发，把每个判断落到证据上。</p>'+
    '<div class="hero-actions">'+btn('开启新项目','new:A','plus','obs-btn bright')+link('我的项目','projects','folder','obs-btn glass')+'</div></div>'+
    '<div class="instrument-stage">'+orbitalScene()+'<div class="optic-selector" role="group" aria-label="望远镜观察视角"><button type="button" data-optic="wide" aria-pressed="true">全景</button><button type="button" data-optic="detail" aria-pressed="false">镜头近景</button></div></div></div><div class="obs-wrap hero-baseline"><button data-jump="paths"><span aria-hidden="true">↓</span> 向下探索</button><button id="motionToggle" aria-pressed="false">暂停动效</button></div></section>'+
    '<nav class="chapter-nav" aria-label="首页章节"><div class="obs-wrap map-dock"><button class="map-trigger" data-act="researchmap">'+ic('compass')+'研究地图</button><div class="chapter-strip">'+observatoryChapters.map(([id,label])=>'<button data-jump="'+id+'">'+label+'</button>').join('')+'</div></div><i class="reading-progress"></i></nav>'+
    '<section id="paths" class="obs-section paper"><div class="obs-wrap">'+chapterTitle('PROJECT ATLAS','选择你的研究路径','按这次要完成的项目，领取第一张任务卡。')+
    '<div class="atlas-cards">'+paths.map(plateCard).join('')+'</div></div></section>'+
    focusStation()+screenStation()+'<section id="bench" class="obs-section lab"><div class="obs-wrap bench-grid"><div class="bench-copy">'+chapterTitle('EVIDENCE LAB','一个高分，<br><em>够作证吗？</em>','用一段课程实验记录，走完判断、核查与迁移的过程。')+
    '<div class="scene-select" aria-label="选择实验步骤">'+evidenceScenes.map((s,i)=>'<button type="button" data-scene="'+i+'"><span>0'+(i+1)+'</span>'+s.title+'</button>').join('')+'</div></div><div class="experiment" id="experiment"></div></div></section>'+
    repeatStation()+faultStation()+'<section id="coaching" class="obs-section night"><div class="obs-wrap coach-grid"><div>'+chapterTitle('COACHING MODES','提示逐渐退场，<br><em>判断留给你。</em>','同一个验证问题，在不同熟练度下会得到怎样的提示？')+
    '<div class="mode-switch">'+coachingModes.map((m,i)=>'<button data-mode="'+i+'">L'+(i+1)+' · '+m.name+'</button>').join('')+'</div></div><div id="coachPreview"></div></div></section>'+
    claimStation()+budgetStation()+pitchStation()+'<section id="instruments" class="obs-section paper"><div class="obs-wrap">'+chapterTitle('INSTRUMENT LIBRARY','选一件顺手的研究工具','从眼前卡住的那一步开始。练习结果可以回到工作台里继续使用。')+
    '<div class="instrument-list">'+kit.map(([id,icon,title,desc],i)=>'<button data-act="'+id+'"><span class="instrument-icon">'+ic(icon)+'</span><span><strong>'+title+'</strong><small>'+desc+'</small></span><span class="instrument-open">'+ic('plus')+'</span></button>').join('')+'</div></div></section>'+
    '<section id="journal" class="obs-section journal"><div class="obs-wrap">'+chapterTitle('FIELD JOURNAL','把这次判断，留给下一次研究。')+
    '<div class="journal-grid"><div class="journal-card"><div class="journal-label">'+ic('flag')+' 当前项目</div>'+projectLine(p)+'</div>'+
    '<div class="journal-card archive-card"><div class="journal-label">'+ic('book')+' 成长档案</div><h3>已归档的阶段记录 <small>'+archived.length+'</small></h3>'+recent+link('查看我的成长档案','growth','','flat')+'</div></div>'+
    '<div id="practiceJournal">'+practiceJournal()+'</div><button class="back-top" data-jump="top">回到观测台顶部 ↑</button></div></section></div>';
}

function mountObservatory(root) {
  const controller = new AbortController(), signal = controller.signal;
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const hero = root.querySelector('.obs-hero'), motion = root.querySelector('#motionToggle');
  let paused = motionPaused(), frame = 0, readFrame = 0, scene = 0;
  const replies = new Map();
  let targetX=0,targetY=0,x=0,y=0;
  function setMotion() {
    paused=motionPaused();
    root.classList.toggle('still',paused);
    motion.textContent=motionQuery.matches?'已随系统减少动效':paused?'开启动效':'暂停动效';
    motion.disabled=motionQuery.matches;
    motion.setAttribute('aria-pressed',String(paused));
    if (paused) { cancelAnimationFrame(frame); frame=0; x=y=targetX=targetY=0; hero.style.setProperty('--mx','0');hero.style.setProperty('--my','0'); }
  }
  function paint() {
    x+=(targetX-x)*.13;y+=(targetY-y)*.13;
    hero.style.setProperty('--mx',x.toFixed(4));hero.style.setProperty('--my',y.toFixed(4));
    frame=Math.abs(x-targetX)+Math.abs(y-targetY)>.001?requestAnimationFrame(paint):0;
  }
  function aim(a,b) { if(paused||!fine.matches)return;targetX=a;targetY=b;if(!frame)frame=requestAnimationFrame(paint); }
  hero.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const b=hero.getBoundingClientRect();aim((e.clientX-b.left)/b.width*2-1,(e.clientY-b.top)/b.height*2-1);},{signal});
  hero.addEventListener('pointerleave',()=>aim(0,0),{signal});
  function displayScene() {
    const s=evidenceScenes[scene], choice=replies.get(scene);
    root.querySelectorAll('[data-scene]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===scene)));
    root.querySelector('#experiment').innerHTML='<div class="sheet-head"><span>'+s.label+'</span><span>'+s.sheet+'</span></div><div class="readout step-'+scene+'"><strong>'+s.value+'<small>'+s.unit+'</small></strong><span>'+s.cap+'</span></div>'+
      '<div class="sheet-body"><small>教学示例</small><h3>'+s.prompt+'</h3><p>'+s.text+'</p><div class="choices">'+s.choices.map((c,i)=>'<button data-choice="'+i+'" aria-pressed="'+(i===choice)+'">'+c+'</button>').join('')+'</div>'+
      '<div class="scene-feedback" aria-live="polite">'+(choice===undefined?'':'<p>'+s.replies[choice]+'</p>'+(scene<2?'<button data-next>继续核查</button>':btn('进入迁移练习','transfer','compass','flat')))+'</div></div>';
  }
  function displayMode(i) {
    const m=coachingModes[i];
    root.querySelectorAll('[data-mode]').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    root.querySelector('#coachPreview').innerHTML='<div class="coach-sheet"><div class="sheet-head"><span>'+m.en+'</span><span>L'+(i+1)+'</span></div><p class="coach-intro">'+m.note+'</p><div class="dialog-line"><small>研究者</small><p>'+m.ask+'</p></div><div class="dialog-line coach-line"><small>启研教练</small><p>'+m.reply+'</p></div><div class="coach-output"><strong>本阶段产出</strong><p>'+m.output+'</p></div>'+btn('开始一次追问','coach:'+state.projects[0].id,'chat','obs-btn glass')+'</div>';
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.id==='motionToggle'){toggleMotion();}
    else if(b.dataset.optic){
      hero.classList.toggle('near-optic',b.dataset.optic==='detail');
      hero.querySelectorAll('[data-optic]').forEach(item=>item.setAttribute('aria-pressed',String(item===b)));
    }
    else if(b.dataset.jump){root.querySelector('#'+b.dataset.jump)?.scrollIntoView({behavior:paused?'instant':'smooth',block:'start'});}
    else if(b.hasAttribute('data-scene')){scene=Number(b.dataset.scene);displayScene();}
    else if(b.hasAttribute('data-choice')){replies.set(scene,Number(b.dataset.choice));displayScene();root.querySelector('[data-choice="'+replies.get(scene)+'"]').focus({preventScroll:true});}
    else if(b.hasAttribute('data-next')){scene++;displayScene();root.querySelector('[data-scene="'+scene+'"]').focus({preventScroll:true});}
    else if(b.hasAttribute('data-mode'))displayMode(Number(b.dataset.mode));
  },{signal});
  document.addEventListener('qiyan-motion-change',setMotion,{signal});
  const nav=root.querySelector('.chapter-nav'), navItems=Array.from(nav.querySelectorAll('[data-jump]'));
  const chapterElements=observatoryChapters.map(([id])=>root.querySelector('#'+id));
  let lastChapter=-1;
  function updateRead(){
    readFrame=0;
    nav.style.setProperty('--read',String(Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))));
    let current=-1;chapterElements.forEach((s,i)=>{if(s.getBoundingClientRect().top<Math.max(120,innerHeight*.35))current=i;});
    navItems.forEach((b,i)=>b.setAttribute('aria-current',i===current?'location':'false'));
    if(current!==lastChapter){
      lastChapter=current;
      const item=navItems[current],strip=nav.querySelector('.chapter-strip');
      if(item){const box=item.getBoundingClientRect(),edge=strip.getBoundingClientRect();if(box.left<edge.left||box.right>edge.right)strip.scrollLeft+=box.left-edge.left-12;}
    }
  }
  const onScroll=()=>{if(!readFrame)readFrame=requestAnimationFrame(updateRead);};
  window.addEventListener('scroll',onScroll,{passive:true,signal});window.addEventListener('resize',onScroll,{signal});
  const heroObserver=new IntersectionObserver(([entry])=>hero.classList.toggle('optics-idle',!entry.isIntersecting));
  heroObserver.observe(hero);
  signal.addEventListener('abort',()=>heroObserver.disconnect(),{once:true});
  mountStations(root,signal);setMotion();displayScene();displayMode(0);updateRead();
  return ()=>{controller.abort();cancelAnimationFrame(frame);cancelAnimationFrame(readFrame);};
}

'use strict';

const observatoryChapters = [
  ['paths', '研究路径'], ['bench', '证据实验台'], ['coaching', '教练模式'],
  ['instruments', '科研工具'], ['journal', '研究手记']
];

const evidenceScenes = [
  {title:'先作判断', sheet:'RUN / 01', label:'模型验证记录', value:'94.2', unit:'%', cap:'课程分类任务 · 单次验证准确率',
   prompt:'一次高分，足以说明模型能泛化吗？',
   text:'你在组会前拿到一组验证结果。同学认为可以直接写进结论，你会先做什么？',
   choices:['先核对数据是怎样划分的','直接用准确率支持泛化结论'],
   replies:['把数据处理的顺序翻出来。即使划分比例相同，拟合变换的时机也会影响结果。','单个数值还缺少实验条件。下一页给出了预处理记录，可以据此修正判断。']},
  {title:'核对证据', sheet:'LOG / 02', label:'预处理记录', value:'01—02', unit:'', cap:'实验笔记 · 第 2 页',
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
  {en:'REVIEW',name:'独立后评审',note:'独立完成任务后，回到量规检查判断与证据。',ask:'我完成了验证，现在可以归档吗？',reply:'请指出你的主张、证据位置和适用条件，再写出一个可能推翻它的结果。',output:'提交核查后的阶段产出，保存判断依据与适用边界。'}
];

function starChart() {
  let seed = 73;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const dots = Array.from({length:104}, () => {
    const x = (random()*680).toFixed(1), y = (random()*520).toFixed(1);
    return '<circle cx="'+x+'" cy="'+y+'" r="'+(.45+random()*1.05).toFixed(1)+'" opacity="'+(.25+random()*.6).toFixed(2)+'"/>';
  }).join('');
  const ticks = Array.from({length:120}, (_,i) => '<path d="M350 44v'+(i%5===0?9:3)+'" transform="rotate('+i*3+' 350 260)"/>').join('');
  return '<svg class="sky-map" aria-hidden="true" viewBox="0 0 680 520"><g fill="#ffe8b5">'+dots+'</g><g fill="none" stroke="#a99d75" opacity=".47">'+ticks+'<circle cx="350" cy="260" r="219" stroke-dasharray="1 6"/><path d="M22 260h636M350 10v495" stroke-dasharray="2 9"/></g></svg>';
}
function orbitalScene() {
  return '<div class="observatory-art" role="img" aria-label="铜版望远镜、观测刻度与随指针移动的行星轨道">'+
    '<div class="chart-layer">'+starChart()+'</div>'+
    '<div class="solar-disc"></div><div class="orbit-layer"><i class="orbit o1"><b></b></i><i class="orbit o2"><b></b></i><i class="orbit o3"></i></div>'+
    '<div class="scope-layer"><img class="scope-etch" src="telescope.webp" alt=""></div>'+
    '<div class="front-stars" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i></div></div>';
}
function plateCard(p) {
  return '<button class="atlas-card '+p.key+'" data-act="new:'+p.key+'">'+
    '<span class="plate-title"><span>'+p.en+'</span>'+ic(p.icon)+'</span>'+
    '<span class="plate-art"><canvas data-art="'+p.key+'" aria-hidden="true"></canvas></span>'+
    '<span class="plate-info"><strong>'+p.name+'</strong><span>'+p.pitch+'</span></span>'+
    '<span class="plate-foot"><span>'+p.stages.length+' 个阶段</span><span>启动项目 '+ic('plus')+'</span></span></button>';
}
function chapterTitle(en,title,text='') {
  return '<div class="chapter-head"><span class="overline">'+en+'</span><h2>'+title+'</h2>'+(text?'<p>'+text+'</p>':'')+'</div>';
}
function home() {
  const p=state.projects[0];
  return '<div id="observatory"><section class="obs-hero" id="top">'+
    '<div class="hero-field"></div><div class="obs-wrap obs-hero-grid"><div class="obs-intro">'+
    '<div class="obs-brandline"><i></i> RESEARCHLAUNCH <span>/</span> 科研工作台</div>'+
    '<h1>让研究，<br>从<em>好问题</em>开始。</h1>'+
    '<p>为第一次组会、复现与投稿而设计。<br>带着一个问题出发，把每个判断落到证据上。</p>'+
    '<div class="hero-actions">'+btn('开启新项目','new:A','plus','obs-btn bright')+link('我的项目','projects','folder','obs-btn glass')+'</div></div>'+
    orbitalScene()+'</div><div class="obs-wrap hero-baseline"><button data-jump="paths"><span aria-hidden="true">↓</span> 向下探索</button><button id="motionToggle" aria-pressed="false">暂停动效</button></div></section>'+
    '<nav class="chapter-nav" aria-label="首页章节"><div class="obs-wrap">'+observatoryChapters.map(([id,label])=>'<button data-jump="'+id+'">'+label+'</button>').join('')+'</div><i class="reading-progress"></i></nav>'+
    '<section id="paths" class="obs-section paper"><div class="obs-wrap">'+chapterTitle('PROJECT ATLAS','选择你的研究路径','按这次要完成的项目，领取第一张任务卡。')+
    '<div class="atlas-cards">'+paths.map(plateCard).join('')+'</div></div></section>'+
    '<section id="bench" class="obs-section lab"><div class="obs-wrap bench-grid"><div class="bench-copy">'+chapterTitle('EVIDENCE LAB','一个高分，<br><em>够作证吗？</em>','用一段课程实验记录，走完判断、核查与迁移的过程。')+
    '<div class="scene-select" aria-label="选择实验步骤">'+evidenceScenes.map((s,i)=>'<button type="button" data-scene="'+i+'"><span>0'+(i+1)+'</span>'+s.title+'</button>').join('')+'</div></div><div class="experiment" id="experiment"></div></div></section>'+
    '<section id="coaching" class="obs-section night"><div class="obs-wrap coach-grid"><div>'+chapterTitle('COACHING MODES','提示逐渐退场，<br><em>判断留给你。</em>','同一个验证问题，在不同熟练度下会得到怎样的提示？')+
    '<div class="mode-switch">'+coachingModes.map((m,i)=>'<button data-mode="'+i+'">L'+(i+1)+' · '+m.name+'</button>').join('')+'</div></div><div id="coachPreview"></div></div></section>'+
    '<section id="instruments" class="obs-section paper"><div class="obs-wrap">'+chapterTitle('INSTRUMENT LIBRARY','选一件顺手的研究工具','从眼前卡住的那一步开始。练习结果可以回到工作台里继续使用。')+
    '<div class="instrument-list">'+kit.map(([id,icon,title,desc],i)=>'<button data-act="'+id+'"><span class="instrument-icon">'+ic(icon)+'</span><span><strong>'+title+'</strong><small>'+desc+'</small></span><span class="instrument-open">'+ic('plus')+'</span></button>').join('')+'</div></div></section>'+
    '<section id="journal" class="obs-section journal"><div class="obs-wrap">'+chapterTitle('FIELD JOURNAL','把这次判断，留给下一次研究。')+
    '<div class="journal-grid"><div class="journal-card"><div class="journal-label">'+ic('flag')+' 当前项目</div>'+projectLine(p)+'</div>'+
    '<div class="journal-card archive-card"><div class="journal-label">'+ic('book')+' 成长档案</div><h3>研究留下了什么？</h3><div class="journal-stats"><div><strong>'+allRecords().filter(o=>o.r.done).length+'</strong><span>份阶段记录</span></div><div><strong>'+state.sources.length+'</strong><span>条证据</span></div></div>'+link('查看我的成长档案','growth','chart','obs-btn ink')+'</div></div>'+
    '<button class="back-top" data-jump="top">回到观测台顶部 ↑</button></div></section></div>';
}

function mountObservatory(root) {
  const controller = new AbortController(), signal = controller.signal;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const hero = root.querySelector('.obs-hero'), motion = root.querySelector('#motionToggle');
  let paused = reduced.matches, frame = 0, readFrame = 0, scene = 0;
  const replies = new Map();
  let targetX=0,targetY=0,x=0,y=0;
  function setMotion() {
    root.classList.toggle('still',paused);
    motion.textContent=paused?'开启动效':'暂停动效';
    motion.setAttribute('aria-pressed',String(paused));
    if (paused) { cancelAnimationFrame(frame); frame=0; x=y=targetX=targetY=0; hero.style.setProperty('--mx','0');hero.style.setProperty('--my','0'); resetCard(); }
  }
  function paint() {
    x+=(targetX-x)*.13;y+=(targetY-y)*.13;
    hero.style.setProperty('--mx',x.toFixed(4));hero.style.setProperty('--my',y.toFixed(4));
    frame=Math.abs(x-targetX)+Math.abs(y-targetY)>.001?requestAnimationFrame(paint):0;
  }
  function aim(a,b) { if(paused||!fine.matches)return;targetX=a;targetY=b;if(!frame)frame=requestAnimationFrame(paint); }
  hero.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const b=hero.getBoundingClientRect();aim((e.clientX-b.left)/b.width*2-1,(e.clientY-b.top)/b.height*2-1);},{signal});
  hero.addEventListener('pointerleave',()=>aim(0,0),{signal});
  let activeCard;
  function resetCard(){if(!activeCard)return;activeCard.removeAttribute('style');activeCard=null;}
  for(const c of root.querySelectorAll('.atlas-card')){
    c.addEventListener('pointermove',e=>{
      if(paused||!fine.matches||e.pointerType==='touch')return;
      activeCard=c;const b=c.getBoundingClientRect(),dx=(e.clientX-b.left)/b.width,dy=(e.clientY-b.top)/b.height;
      c.style.setProperty('--rx',((.5-dy)*8).toFixed(2)+'deg');c.style.setProperty('--ry',((dx-.5)*10).toFixed(2)+'deg');
      c.style.setProperty('--gx',Math.round(dx*100)+'%');c.style.setProperty('--gy',Math.round(dy*100)+'%');
    },{signal});
    c.addEventListener('pointerleave',resetCard,{signal});
  }
  function displayScene() {
    const s=evidenceScenes[scene], choice=replies.get(scene);
    root.querySelectorAll('[data-scene]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===scene)));
    root.querySelector('#experiment').innerHTML='<div class="sheet-head"><span>'+s.label+'</span><span>'+s.sheet+'</span></div><div class="readout"><strong>'+s.value+'<small>'+s.unit+'</small></strong><span>'+s.cap+'</span></div>'+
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
    if(b.id==='motionToggle'){paused=!paused;setMotion();}
    else if(b.dataset.jump){root.querySelector('#'+b.dataset.jump)?.scrollIntoView({behavior:paused?'instant':'smooth',block:'start'});}
    else if(b.hasAttribute('data-scene')){scene=Number(b.dataset.scene);displayScene();}
    else if(b.hasAttribute('data-choice')){replies.set(scene,Number(b.dataset.choice));displayScene();root.querySelector('[data-choice="'+replies.get(scene)+'"]').focus({preventScroll:true});}
    else if(b.hasAttribute('data-next')){scene++;displayScene();root.querySelector('[data-scene="'+scene+'"]').focus({preventScroll:true});}
    else if(b.hasAttribute('data-mode'))displayMode(Number(b.dataset.mode));
  },{signal});
  reduced.addEventListener('change',()=>{paused=reduced.matches;setMotion();},{signal});
  const nav=root.querySelector('.chapter-nav'), navItems=Array.from(nav.querySelectorAll('button'));
  const chapterElements=observatoryChapters.map(([id])=>root.querySelector('#'+id));
  function updateRead(){
    readFrame=0;
    nav.style.setProperty('--read',String(Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))));
    let current=-1;chapterElements.forEach((s,i)=>{if(s.getBoundingClientRect().top<Math.max(120,innerHeight*.35))current=i;});
    navItems.forEach((b,i)=>b.setAttribute('aria-current',i===current?'location':'false'));
  }
  const onScroll=()=>{if(!readFrame)readFrame=requestAnimationFrame(updateRead);};
  window.addEventListener('scroll',onScroll,{passive:true,signal});window.addEventListener('resize',onScroll,{signal});
  setMotion();displayScene();displayMode(0);updateRead();
  return ()=>{controller.abort();cancelAnimationFrame(frame);cancelAnimationFrame(readFrame);};
}

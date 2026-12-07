'use strict';

const galleryDescriptions={
  paths:'选择组会调研、论文复现或首次投稿，领取阶段任务。',
  focus:'把研究对象、比较条件和指标合成一个可检验的问题。',
  screen:'读三段摘要，记录纳入、排除或待查的理由。',
  bench:'用三步核查判断，一次高分能支持多大的结论。',
  repeat:'逐次加入实验结果，看两种方法的平均分怎样变化。',
  fault:'对照原文与本机配置，每次只改一个实验变量。',
  coaching:'切换示范、引导与评审，练习独立回答追问。',
  claim:'并排读主张和证据，亲手改写一句过强的结论。',
  budget:'给阅读、验证和表达分配下一次组会前的时间。',
  pitch:'用 90 秒排练问题、证据与下一步。',
  instruments:'打开证据手册、结果对齐、模拟审稿等六件工具。',
  journal:'回到当前项目，回看近期练习和归档的阶段产出。'
};
const welcomeAnswers=[
  ['启研是什么？','给计算机研究新生的 AI 协作训练台。','AI 可以解释算法、提出实验方案或批注论文。你负责提出可检验的问题、辨认建议中的假设，亲手验证，并在新条件下解释自己的选择。','看看怎样使用','walkthrough'],
  ['从哪里开始？','选一个你想练习的研究决定。','要向组会报告，就选「第一次组会调研」。创建项目后，第一张任务卡会请你写下研究问题、判断依据以及可以核查的材料。','选择研究路径','paths'],
  ['最后会留下什么？','一份能回看协作过程的学习档案。','通过检查点后，阶段产出、判断理由和证据位置会一起进入成长档案。下次汇报时，你可以打开记录或导出作品集。','查看成长档案','growth']
];
function illustration(id,cls=''){
  const index=observatoryChapters.findIndex(row=>row[0]===id);
  return '<span aria-hidden="true" class="clay-art '+cls+'" style="--col:'+(index%4)+';--row:'+Math.floor(index/4)+'"></span>';
}
function welcomeReply(index){
  const [,title,copy,action,target]=welcomeAnswers[index];
  return '<h3>'+title+'</h3><p>'+copy+'</p><a href="#'+(target==='growth'?'growth':'home/'+target)+'">'+action+' <span aria-hidden="true">↗</span></a>';
}
function welcomeDesk(){
  return '<section id="about" class="welcome-section"><div class="obs-wrap welcome-layout"><div class="welcome-copy"><span class="overline">关于启研</span><h2>AI 能帮到哪一步，<br>我该亲手做什么？</h2><p>点一个你关心的问题。</p><div class="welcome-questions">'+welcomeAnswers.map(([q],i)=>'<button data-welcome="'+i+'" aria-pressed="'+(i===0)+'" aria-controls="welcomeReply">'+q+'</button>').join('')+'</div></div>'+
    '<div class="welcome-tableau"><div aria-hidden="true" class="desk-ring"></div>'+illustration('budget','float-sand')+illustration('screen','float-pages')+
    '<div class="desk-conversation"><div class="desk-question" id="welcomeQuestion">'+welcomeAnswers[0][0]+'</div><div class="desk-answer" id="welcomeReply" aria-live="polite">'+welcomeReply(0)+'</div></div>'+illustration('coaching','desk-guide')+'</div></div></section>';
}

const filmSteps=[
  ['选定问题','把组会变成一次验证练习','模型在课程 A 得到高分。你决定先查数据处理顺序，再向组会报告。','paths','去选路径'],
  ['先作预判','先说出你预计会发生什么','如果测试数据影响了标准化参数，评估可能偏乐观。把预期写下来，再听 AI 的解释。','focus','试写研究问题'],
  ['对照 AI','把 AI 的解释当作待查假设','AI 说训练只用了训练集。你追问，分割之前的均值和方差又来自哪些样本？','claim','练习判断'],
  ['核对证据','沿着出处回到实验笔记','定位第 2 页，逐行核对标准化与划分的顺序，再决定怎样重跑。','bench','亲手核查'],
  ['换条件','换一批学生，再设计验证','如果每个学生有多次提交，按学生分组能否防止样本重叠？留下你的新方案和原始证据。','journal','查看研究手记']
];
function scenePaper(label,content,mark){
  return '<div class="film-paper"><div class="film-paper-head"><i></i>'+label+'</div>'+content+'<div class="film-paper-foot">'+ic('book')+mark+'</div></div>';
}
function filmBoards(index){
  switch(index){
    case 0:return '<div class="film-route-fan"><span>论文投稿</span><span>论文复现</span>'+scenePaper('研究路径',illustration('paths')+'<b>第一次组会调研</b>','6 个阶段 · 领取任务卡')+'</div>';
    case 1:return scenePaper('阶段任务 · 研究问题','<div class="film-pencil">'+ic('pen')+'</div><strong class="film-question">预处理顺序会影响<br>分类准确率吗？</strong><div class="film-rule"></div>','对象 · 条件 · 指标');
    case 2:return scenePaper('AI 建议 · 教学样例','<div class="film-score">94.2<small>%</small></div><span class="film-score-caption">单次验证准确率</span><div class="film-annotation">只用训练集就够了？</div>','证据范围 · 同一门课程');
    case 3:return scenePaper('实验笔记 · 第 2 页','<div class="film-code"><div><small>01</small>读取全部样本</div><div class="highlight"><small>02</small>拟合标准化器</div><div><small>03</small>划分训练集与测试集</div></div>','已定位 · 预处理记录');
    default:return '<div class="film-folder">'+scenePaper('成长档案 · 阶段记录','<div class="archive-stamp">'+ic('check')+'</div><b>新学生，如何验证？</b><p>按学生分组，检查两组标识的交集。</p>','证据来源 · 实验笔记第 2 页')+'</div>';
  }
}
function workflowTheater(){
  return '<section id="walkthrough" class="workflow-section"><div class="obs-wrap"><div class="film-heading"><span class="overline">使用演示</span><h2>AI 说模型表现好，你怎么查？</h2><p>看一位计算机新生怎样从 AI 的解释出发，查代码、改判断，再设计下一次验证。</p></div>'+
    '<div class="workflow-player"><div class="film-stage"><div class="film-gridlines"></div><div class="film-orbit"></div><div id="filmBoard" class="film-board"></div><div class="film-caption" id="filmCaption"></div></div>'+
    '<div class="film-console"><div class="film-track" aria-hidden="true"><i></i></div><div class="film-transport"><button type="button" id="filmPlay"></button><span class="film-clock"></span><span class="film-example">组会调研 · 教学演示</span></div><div class="film-steps" role="group" aria-label="选择演示步骤">'+filmSteps.map(([label],i)=>'<button type="button" data-film="'+i+'"><span>'+String(i+1).padStart(2,'0')+'</span>'+label+'</button>').join('')+'</div></div></div></div></section>';
}
function mountFilm(root,signal){
  const player=root.querySelector('.workflow-player'),play=player.querySelector('#filmPlay'), buttons=Array.from(player.querySelectorAll('[data-film]'));
  const segment=5000,total=segment*filmSteps.length;
  const board=player.querySelector('#filmBoard'),caption=player.querySelector('#filmCaption'),track=player.querySelector('.film-track i'),clock=player.querySelector('.film-clock');
  let elapsed=0,shown=-1,wantsPlay=!motionPaused(),visible=false,start=0,frame=0;
  function renderTime(){
    const index=Math.min(filmSteps.length-1,Math.floor(elapsed/segment));
    if(index!==shown){
      shown=index;const [label,title,text,id,action]=filmSteps[index];
      board.innerHTML=filmBoards(index);
      caption.innerHTML='<small>'+String(index+1).padStart(2,'0')+' / 05　'+label+'</small><h3>'+title+'</h3><p>'+text+'</p><a href="#home/'+id+'">'+action+' ↗</a>';
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    }
    clock.textContent='00:'+String(Math.floor(elapsed/1000)).padStart(2,'0')+' / 00:25';
    track.style.transform='scaleX('+elapsed/total+')';
  }
  function controls(){
    const quiet=motionPaused();play.disabled=quiet;play.textContent=quiet?'逐步观看':elapsed===total?'↺ 重播':wantsPlay?'Ⅱ 暂停':'▷ 播放';
    player.classList.toggle('film-playing',wantsPlay&&visible&&!quiet&&!document.hidden);
  }
  function loop(now){
    frame=0;elapsed=Math.min(total,elapsed+now-start);start=now;renderTime();
    if(elapsed===total){wantsPlay=false;controls();}else frame=requestAnimationFrame(loop);
  }
  function sync(){
    cancelAnimationFrame(frame);frame=0;controls();
    if(wantsPlay&&visible&&!document.hidden&&!motionPaused()){start=performance.now();frame=requestAnimationFrame(loop);}
  }
  play.addEventListener('click',()=>{if(elapsed===total){elapsed=0;renderTime();}wantsPlay=!wantsPlay;sync();},{signal});
  buttons.forEach((button,i)=>button.addEventListener('click',()=>{wantsPlay=false;elapsed=i*segment;renderTime();sync();},{signal}));
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();},{threshold:.15});
  observer.observe(player);
  document.addEventListener('visibilitychange',sync,{signal});document.addEventListener('qiyan-motion-change',()=>{if(motionPaused())wantsPlay=false;sync();},{signal});
  signal.addEventListener('abort',()=>{cancelAnimationFrame(frame);observer.disconnect();},{once:true});
  renderTime();controls();
}

function moduleGallery(sections){
  const buttons=observatoryChapters.map(([id,title])=>'<button type="button" id="tile-'+id+'" data-module="'+id+'" class="module-card" aria-expanded="false" aria-controls="'+id+'">'+illustration(id)+'<span class="module-label"><strong>'+title+'</strong><span>'+galleryDescriptions[id]+'</span></span><i class="module-plus" aria-hidden="true"></i></button>').join('');
  return '<section id="gallery" class="gallery-section"><div class="obs-wrap"><div class="gallery-heading"><div><span class="overline">研究工作台</span><h2>把能力带进一次真实研究。</h2><p>组会用原文核对 AI 摘要，复现用运行记录核对 AI 解释，投稿用实验表核对 AI 措辞。选择相应工具，把观察带回项目。</p></div>'+btn('研究地图','researchmap','compass','btn secondary')+'</div><div class="module-grid">'+buttons+'<div id="deckPanel" hidden><div class="deck-top"><b id="deckName"></b><button data-fold type="button">收起模块 ↑</button></div>'+sections+'</div></div></div></section>';
}
function placeChapterPanel(button){
  const grid=button.parentElement;
  const buttons=Array.from(grid.querySelectorAll('[data-module]'));
  const columns=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
  const index=buttons.indexOf(button),end=Math.min(buttons.length-1,Math.ceil((index+1)/columns)*columns-1);
  const panel=document.getElementById('deckPanel');
  if(buttons[end].nextElementSibling!==panel)buttons[end].after(panel);
}
function exposeChapter(id){
  const button=document.getElementById('tile-'+id);
  if(!button)return;
  const panel=document.getElementById('deckPanel');
  placeChapterPanel(button);
  panel.hidden=false;
  for(const [key,name] of observatoryChapters){
    document.getElementById(key).hidden=key!==id;
    document.getElementById('tile-'+key).setAttribute('aria-expanded',String(key===id));
    if(key===id)document.getElementById('deckName').textContent=name;
  }
  panel.dataset.open=id;
  if(id==='paths')drawArt();
}
function mountShowcase(root,signal){
  const panel=root.querySelector('#deckPanel');
  function closePanel(){
    const opener=document.getElementById('tile-'+panel.dataset.open);
    if(!opener)return;
    opener.setAttribute('aria-expanded','false');panel.hidden=true;delete panel.dataset.open;
    history.replaceState(null,'','#home/gallery');
    opener.focus({preventScroll:true});opener.scrollIntoView({block:'center',behavior:'instant'});
  }
  root.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button)return;
    if(button.hasAttribute('data-fold')){closePanel();return;}
    if(button.dataset.module){
      const id=button.dataset.module;
      if(panel.dataset.open===id){closePanel();return;}
      history.pushState(null,'','#home/'+id);
      landingAtChapter(id);
    }
    if(button.hasAttribute('data-welcome')){
      const index=Number(button.dataset.welcome);
      root.querySelector('#welcomeQuestion').textContent=welcomeAnswers[index][0];
      root.querySelector('#welcomeReply').innerHTML=welcomeReply(index);
      root.querySelectorAll('[data-welcome]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    }
  },{signal});
  const layout=matchMedia('(max-width:760px)');
  layout.addEventListener('change',()=>{if(panel.dataset.open)placeChapterPanel(document.getElementById('tile-'+panel.dataset.open));},{signal});
  const seen=new IntersectionObserver(entries=>{for(const entry of entries){entry.target.classList.toggle('in-view',entry.isIntersecting);if(entry.isIntersecting)entry.target.classList.add('has-entered');}},{threshold:.08});
  root.querySelectorAll('.welcome-layout,.workflow-player,.module-card,.gallery-heading,.window-card').forEach(el=>seen.observe(el));
  signal.addEventListener('abort',()=>seen.disconnect(),{once:true});
  mountFilm(root,signal);mountStudyWindows(root,signal);
  const id=route()[1];if(observatoryChapters.some(([key])=>key===id))exposeChapter(id);
}

const evidenceTrail=[
  ['组会草稿','“模型可以推广到其他课程。”','先圈出这句话承诺的范围。'],
  ['返回出处','实验笔记 · 第 2 页','课堂 A 的一次划分，记录了 94.2% 的准确率。'],
  ['修订措辞','“在课程 A 的这次划分中观察到高分。”','把跨课程泛化列为待验证的问题。']
];
function studyWindows(){
  return '<section class="study-windows" id="windows"><div class="obs-wrap">'+chapterTitle('研究现场','证据多一点，判断会怎样变？','在两个小实验里，亲手改变一次观察条件。')+
    '<div class="window-pair"><article class="window-card"><h3>追一条主张的出处</h3><p>从组会草稿往回查，看原始记录支持到哪里。</p><div class="trail-screen"><div class="trail-rail">'+evidenceTrail.map(([s],i)=>'<button data-trail="'+i+'" aria-pressed="'+(i===0)+'">'+ic(['pen','book','check'][i])+'<span>'+s+'</span></button>').join('')+'</div><div id="trailNote" class="trail-note" aria-live="polite"></div></div><a href="#home/claim">自己审一条主张 ↗</a></article>'+
    '<article class="window-card"><h3>把一次高分放回六次运行</h3><p>逐次加入同一测试集上的配对结果，比较两种方法。</p><div class="run-screen"><div class="run-summary"><span>教学数据 · 准确率</span><strong id="runPeekCount"></strong></div><div id="runPeekGraph"></div><div class="run-controls"><span id="runPeekMean"></span><button id="runPeekStep" type="button"></button></div></div><a href="#home/repeat">打开重复实验窗 ↗</a></article></div></div></section>';
}
function mountStudyWindows(root,signal){
  const trail=root.querySelector('.trail-screen'),note=root.querySelector('#trailNote');
  function readStep(index){
    trail.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    const [label,quote,text]=evidenceTrail[index];
    note.innerHTML='<small>'+label+'</small><strong>'+quote+'</strong><p>'+text+'</p>';
  }
  trail.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>readStep(i),{signal}));
  const counter=root.querySelector('#runPeekCount'),plot=root.querySelector('#runPeekGraph'),summary=root.querySelector('#runPeekMean'),step=root.querySelector('#runPeekStep');
  let runs=1;
  function update(){
    counter.textContent=runs+' / 6 次';plot.innerHTML=runPlot(runs);
    summary.textContent=runScores.map((s,i)=>(i?'B':'A')+' 均值 '+mean(s.slice(0,runs)).toFixed(2)+'%').join('　');
    step.textContent=runs===6?'从头比较 ↺':'加入一次运行 ＋';
  }
  step.addEventListener('click',()=>{runs=runs%6+1;update();},{signal});
  readStep(0);update();
}

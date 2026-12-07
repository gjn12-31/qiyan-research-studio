'use strict';
const $ = (q,root=document)=>root.querySelector(q);
const $$ = (q,root=document)=>Array.from(root.querySelectorAll(q));
const esc = (v='')=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic = k=>'<svg class="ic" aria-hidden="true" viewBox="0 0 24 24">'+(icons[k]||icons.spark)+'</svg>';
const logo='<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="1" y="1" width="38" height="38" rx="10" fill="#245C46"/><g fill="none" stroke="#FDFEFC" stroke-linejoin="round"><path d="m20 6 3.1 10.8L33 20l-9.9 3.2L20 34l-3.2-10.8L7 20l9.8-3.2z" stroke-width="1.6"/><path d="m12 28 15-16-5 10z" fill="#FDFEFC" stroke-width="1"/></g></svg>';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const today=()=>new Date().toLocaleDateString('sv-SE');
const base={projects:[sampleProject],sources:starterSources.map((s,i)=>({...s,id:'s'+i})),practice:[],notes:[],name:'林同学'};
let state;try{state=JSON.parse(localStorage.getItem('qiyan.v1'))||structuredClone(base)}catch{state=structuredClone(base)}
function save(){try{localStorage.setItem('qiyan.v1',JSON.stringify(state))}catch{toast('浏览器存储不可用，本次记录仍保留在页面中')}}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2600)}
const pathOf=p=>paths.find(x=>x.key===(p.path||p));
const stageOf=p=>pathOf(p).stages[p.step]||'完成复盘';
const finished=p=>p.step>=pathOf(p).stages.length;
const btn=(txt,action,icon='',style='btn')=>'<button type="button" class="'+style+'" data-act="'+esc(action)+'">'+(icon?ic(icon):'')+esc(txt)+'</button>';
const link=(txt,route,icon='',style='btn')=>'<a class="'+style+'" href="#'+route+'">'+(icon?ic(icon):'')+esc(txt)+'</a>';
const tag=(s,c='')=>'<span class="tag '+c+'">'+esc(s)+'</span>';
const sectionHead=(s,en,extra='')=>'<div class="section-head"><div class="section-title"><h2>'+s+'</h2><span class="en">'+en+'</span></div>'+extra+'</div>';
const pageHead=(k,t,p,a='')=>'<div class="pagehead"><div class="mast-copy"><div class="eyebrow">'+k+'</div><h1>'+esc(t)+'</h1><p>'+esc(p)+'</p></div>'+a+'</div>';
const progress=(n,max)=>'<div class="row"><div class="progress"><span style="width:'+100*n/max+'%"></span></div><small class="sub">'+n+' / '+max+' 阶段</small></div>';
const navItems=[['home','工作台'],['projects','项目空间'],['tools','科研工具'],['growth','成长档案']];
const route=()=>location.hash.slice(1).split('/');
function go(r){if(location.hash==='#'+r)openRoute();else location.hash=r}
function header(page){$('#head').innerHTML='<div class="wrap bar"><a class="brand" href="#home" aria-label="启研首页">'+logo+'<strong>启研</strong><em>ResearchLaunch</em></a><nav class="nav" aria-label="主导航">'+navItems.map(([k,v])=>'<a class="'+(page===k?'on':'')+'" href="#'+k+'" '+(page===k?'aria-current="page"':'')+'>'+v+'</a>').join('')+'</nav><div class="end"><button class="round" data-act="search" aria-label="搜索工作台">'+ic('search')+'</button><button class="avatar" data-act="profile" aria-label="个人工作区">'+esc([...state.name][0]||'研')+'</button></div></div>'}
function pathCards(){return '<div class="paths">'+paths.map(p=>'<button class="path '+p.key+'" data-act="new:'+p.key+'"><span class="kicker">'+p.en+'</span><h3>'+p.name+'</h3><p>'+p.pitch+'</p><span class="tagline">'+ic(p.icon)+p.stages.length+' 个阶段</span><canvas aria-hidden="true" data-art="'+p.key+'"></canvas></button>').join('')+'</div>'}
function projectLine(p){const t=pathOf(p);return '<article class="project-line">'+tag(finished(p)?'已完成':'进行中','live')+' <span class="sub">'+t.name+'</span><h3>'+esc(p.name)+'</h3><p class="sub">当前阶段 · '+stageOf(p)+'</p><div style="margin-top:12px">'+progress(p.step,t.stages.length)+'</div><div class="actions" style="margin-top:13px">'+link(finished(p)?'查看作品':'继续研究','project/'+p.id,'folder','btn secondary small')+'</div></article>'}
let projectFilter='全部';
function projects(){const items=state.projects.filter(p=>projectFilter==='全部'||(finished(p)?'已完成':'进行中')===projectFilter);return '<div class="wrap page project-space">'+pageHead('PROJECT SPACE','项目空间','把想练的能力带进组会、复现或投稿，每一阶段留下一次自己的研究决定。',btn('开启新项目','new:A','plus'))+sectionHead('我的项目','PROJECT INDEX')+'<div class="filters">'+['全部','进行中','已完成'].map(f=>btn(f,'filter:'+f,'','chip '+(f===projectFilter?'on':''))).join('')+'</div>'+items.map(p=>'<div class="work-card '+p.path+'"><div class="project-glyph" aria-hidden="true"><canvas data-art="'+p.path+'"></canvas></div><div class="project-brief"><div class="between"><div>'+ '<h3>'+esc(p.name)+'</h3>'+tag(pathOf(p).name)+' '+(abilities[p.goal]?tag(abilities[p.goal].name):'')+' '+tag(finished(p)?'已完成':'进行中','live')+'<p class="sub">当前阶段 · '+stageOf(p)+(p.due?'　目标日期 '+esc(p.due):'')+'</p></div>'+link('进入项目','project/'+p.id,'folder','btn secondary small nowrap')+'</div>'+progress(p.step,pathOf(p).stages.length)+'</div></div>').join('')+(items.length?'':'<div class="card empty">这个状态下还没有项目。</div>')+'<section class="section">'+sectionHead('从模板启动','PATHWAYS')+'<div class="atlas-cards">'+paths.map(plateCard).join('')+'</div>'+'</section></div>'}
const hints=['示范','引导','只评审'];
function level(p,i=p.step){return Math.min(2,Math.floor((i+Number(p.baseline||0))/2))}
const rubric=(r={})=>[{name:'自己的判断',ok:(r.text||'').trim().length>=16,tip:'请用至少 16 个字写清你的判断和对象。'},{name:'判断依据',ok:(r.reason||'').trim().length>=12,tip:'请用至少 12 个字解释你的取舍或替代方案。'},{name:'证据定位',ok:!!(r.source||'').trim()&&!!(r.loc||'').trim(),tip:'请补上来源名称与页码、表号或记录位置。'},{name:'亲自核查',ok:!!r.checked,tip:'请核查原始材料和适用条件，再勾选核查项。'}];
function field(label,name,val='',placeholder='',area=false){const body=area?'<textarea name="'+name+'" maxlength="6000" placeholder="'+esc(placeholder)+'">'+esc(val)+'</textarea>':'<input name="'+name+'" maxlength="240" value="'+esc(val)+'" placeholder="'+esc(placeholder)+'">';return '<label class="field">'+label+body+'</label>'}
let idleTimer;

function entry(r){
 const d=r.dialogue,notes=r.excerpt?'<blockquote class="archive-quote">'+esc(r.excerpt)+'</blockquote>':'';
 const dialogue=d?.first?'<details class="archive-coach"><summary>教练追问 · '+(d.completed?'两轮已记录':'阶段草稿')+'</summary><strong>'+esc(d.question||'第一轮回应')+'</strong><p>'+esc(d.first)+'</p>'+(d.second?'<strong>条件变化后的调整</strong><p>'+esc(d.second)+'</p>':'')+'</details>':'';
 return '<div class="record"><h4>阶段产出</h4><p>'+esc(r.text)+'</p><h4>判断依据</h4><p>'+esc(r.reason)+'</p><p class="sub">证据 · '+esc(r.source)+' / '+esc(r.loc)+'</p>'+notes+(r.collab?.mode?'<h4>AI 分工与取舍</h4><p>'+esc(contributionSummary(r.collab))+'</p>':'')+dialogue+'</div>'}

function review(){const pending=taskDraft();if(!pending)return;const [p,i,r]=pending,checks=stageChecks(p,i,r);
if(checks.some(x=>!x.ok)){r.tries=(r.tries||0)+1;save();$('#reviewMsg').innerHTML='<div class="note warm"><strong>还有 '+checks.filter(x=>!x.ok).length+' 项需要补充</strong><ul>'+checks.map((x,n)=>x.ok?'':'<li>'+btn(x.tip,'locate:'+n,'','missing-link')+'</li>').join('')+'</ul>'+(r.tries>=2?btn('查看阶段追问','focuscoach','spark','btn secondary small'):'')+'</div>';return}
 showModal('检查点反馈','<div class="note">'+checks.length+' 项记录已齐全。请最后确认，这些证据足以支持你写下的判断。</div>'+checks.map(x=>'<div class="record">'+ic('check')+' '+x.name+'</div>').join('')+'<div class="actions">'+btn('确认并完成此阶段','finish:'+p.id+':'+i,'flag')+btn('返回修改','dismiss','','btn secondary')+'</div>')}
function finish(p,i){if(p.step!==i||stageChecks(p,i,p.records[i]).some(r=>!r.ok))return;const r=p.records[i];r.done=today();p.step++;if(!state.sources.some(s=>s.title===r.source&&s.loc===r.loc))state.sources.unshift({id:uid(),title:r.source,loc:r.loc,note:r.excerpt||r.text,project:p.id});save();closeModal();go('project/'+p.id);toast(finished(p)?'项目已完成，作品已存入成长档案':'阶段已完成，已开启下一张任务卡')}
const kit=[
 ['library','book','证据手册','按文献、页码和原始记录整理证据。','A'],
 ['align','layers','结果对齐','比较基线与复现值，记录差异原因。','B'],
 ['defense','chat','模拟组会','通过五轮追问，练习讲清研究决定。','C'],
 ['peer','pen','模拟审稿','从方法、证据和表达三种视角检查稿件。','C'],
 ['transfer','compass','迁移练习','改变一个条件，重新判断原方法是否适用。','A'],
 ['reviewlog','shield','主张与证据','逐项查看项目中的主张、来源与核查状态。','B']
];
function toolsPage(){return '<div class="wrap page instrument-page">'+pageHead('RESEARCH TOOLKIT','科研工具','围绕当前任务，选择一次核查、一次对照或一轮追问。')+sectionHead('AI 能力练习','LEARNING LAB')+'<div class="station-links">'+Object.entries(abilities).map(([k,a])=>link(a.name,'learn/'+k,'','')).join('')+'</div><section class="section">'+sectionHead('项目辅助工具','INSTRUMENTS')+'<div class="tools">'+kit.map(([a,k,n,s,c])=>'<button class="card tool '+c+'" data-act="'+a+'"><span class="instrument-face" aria-hidden="true"><span class="symbol">'+ic(k)+'</span></span><h3>'+n+'</h3><p>'+s+'</p></button>').join('')+'</div></section><section class="section">'+sectionHead('首页练习','FIELD STATIONS')+'<div class="station-links">'+stationCatalog.map(([id,n])=>link(n+' ↗','home/'+id,'','')).join('')+'</div></section><section class="section">'+sectionHead('练习记录','PRACTICE LOG')+'<div class="panel">'+(state.practice.length?state.practice.map(v=>'<details class="record"'+(v.id?' data-practice-id="'+esc(v.id)+'"':'')+'><summary>'+esc(v.title)+' · '+esc(v.date)+'</summary><p>'+esc(v.body)+'</p></details>').join(''):'<p class="muted">完成一次模拟组会、结果对齐或迁移练习后，可以在这里回看。</p>')+'</div></section></div>'}
const allRecords=()=>state.projects.flatMap(p=>Object.entries(p.records).map(([n,r])=>({p,i:Number(n),r})));
function radar(){const pts=skills.map((x,i)=>{const a=i*Math.PI/3-Math.PI/2;return [Math.cos(a),Math.sin(a)]});const counts=evidenceCounts();const poly=(rad)=>pts.map(([x,y],i)=>(170+x*rad(i))+','+(140+y*rad(i))).join(' ');return '<svg class="radar" viewBox="0 0 340 280" role="img" aria-label="'+esc(skills.map((s,i)=>s+' '+counts[i]+' 条').join('，'))+'">'+[1,2,3,4].map(v=>'<polygon points="'+poly(()=>v*24)+'" fill="'+(v===1?'#F6F9F7':'none')+'" stroke="#DBE2DC"/>').join('')+pts.map(([x,y])=>'<path d="M170 140l'+x*96+' '+y*96+'" stroke="#DBE2DC"/>').join('')+'<polygon points="'+poly(i=>Math.min(4,counts[i])*24)+'" fill="#16cf8c42" stroke="#34715A" stroke-width="2"/>'+pts.map(([x,y],i)=>'<text x="'+(170+x*125)+'" y="'+(145+y*117)+'" text-anchor="middle" fill="#52605D" font-family="sans-serif" font-size="12">'+skills[i]+'</text>').join('')+'</svg>'}
let growthTab='判断日志';
function growth(){const rows=allRecords().filter(o=>o.r.done).sort((a,b)=>b.r.done.localeCompare(a.r.done)||b.i-a.i);let list='';
 if(growthTab==='判断日志')list=rows.map(o=>'<details class="record"><summary>'+esc(o.p.name)+' · '+pathOf(o.p).stages[o.i]+'</summary>'+entry(o.r)+'</details>').join('')||'<p class="empty">完成阶段后会保存你的判断记录。</p>';
 if(growthTab==='项目作品')list=state.projects.map(p=>'<article class="record"><h4>'+esc(p.name)+'</h4><p class="sub">'+pathOf(p).name+' · 已归档 '+p.step+' 份阶段产出</p>'+link('查看作品','project/'+p.id+'/0','book','flat')+'</article>').join('');
 if(growthTab==='证据索引')list=state.sources.map(s=>'<details class="record"><summary>'+esc(s.title)+' · <span class="knum">'+esc(s.loc)+'</span></summary><p>'+esc(s.note)+'</p></details>').join('')||'<p class="empty">归档后的证据会出现在这里。</p>';
 if(growthTab==='AI 协作复盘')list='<p class="muted">回看一次使用提示的经历，写下哪些决定由自己完成。</p>'+btn('写一条复盘','reflect','pen','btn secondary small')+state.notes.map(n=>'<div class="record"><p>'+esc(n.body)+'</p><small>'+esc(n.date)+'</small></div>').join('');
 return '<div class="wrap page growth-page">'+pageHead('GROWTH ARCHIVE','成长档案','从每一次研究决定里，回看你如何提问、验证和调整。',btn('导师视图','mentor','user','btn secondary'))+'<div class="summary">'+[['进行中项目',state.projects.filter(p=>!finished(p)).length],['个人归档阶段',personalStages().length],['已存证据',state.sources.length]].map(([s,n])=>'<div class="stat"><b>'+n+'</b><small>'+s+'</small></div>').join('')+'</div>'+growthEvidence()+'<section class="section split"><div class="panel">'+sectionHead('研究作品集','PORTFOLIO',btn('导出','export','download','flat'))+'<div class="tabs">'+['判断日志','项目作品','证据索引','AI 协作复盘'].map(x=>btn(x,'growthtab:'+x,'','chip '+(growthTab===x?'on':''))).join('')+'</div>'+list+'</div><div class="panel radar-panel">'+sectionHead('六维能力雷达','EVIDENCE')+radar()+'<p class="form-note">每格代表一条相关练习或阶段记录，最多画四格。项目管理取自时间预算练习；AI 协作取自有建议和处置的记录。内置示例阶段不计入。</p></div></section></div>'}
function showModal(title,body){const d=$('#modal');d.innerHTML='<div class="modal-head"><h2 id="modal-title">'+esc(title)+'</h2><button class="round" data-act="dismiss" aria-label="关闭">'+ic('close')+'</button></div><div class="modal-inner">'+body+'</div>';d.setAttribute('aria-labelledby','modal-title');if(!d.open)d.showModal();d.scrollTop=0}
function closeModal(){if($('#modal').open)$('#modal').close()}
function newProject(k='A'){const t=pathOf(k)||paths[0];showModal('开启新项目','<form id="newForm"><label class="field">研究路径<select name="path" id="pathSelect">'+paths.map(p=>'<option value="'+p.key+'" '+(p===t?'selected':'')+'>'+p.name+'</option>').join('')+'</select></label><div class="note" id="pathPreview">'+t.stages.join('　›　')+'</div>'+field('项目名称','name','','例如，课程作业中 AI 代码的验证方法')+goalPicker()+'<label class="field">我的起点<select name="baseline"><option value="0">第一次尝试，希望看一个示范</option><option value="2">已有经验，希望获得方向提示</option><option value="4">可以独立完成，直接接受评审</option></select></label><label class="field">预计完成日期（选填）<input name="due" type="date"></label><div class="actions"><button class="btn">'+ic('flag')+'创建并领取任务卡</button></div></form>');$('#newForm [name=name]').required=true}
function practice(title,body,extra={}){state.practice.unshift({title,body,date:today(),...extra});save();closeModal();render();toast('练习记录已保存')}
function library(filter=''){showModal('证据手册','<div class="searchbox"><input id="sourceSearch" aria-label="筛选证据" placeholder="搜索名称、页码或摘记" value="'+esc(filter)+'">'+btn('添加','addsource','plus','btn secondary small')+'</div><div id="sourceList"></div>');sourceList(filter)}
function sourceList(q){const items=state.sources.filter(s=>(s.title+s.note+s.loc).toLowerCase().includes(q.trim().toLowerCase()));$('#sourceList').innerHTML=items.map(s=>'<article class="record"><h4>'+esc(s.title)+'</h4>'+tag(s.loc)+'<p class="sub">'+esc(s.note)+'</p></article>').join('')||'<p class="empty">没有匹配的证据。</p>'}
function evidenceLog(){showModal('主张与证据',allRecords().map(({p,i,r})=>'<div class="record">'+tag(r.checked&&r.loc?'已自查':'待核查',r.checked&&r.loc?'live':'warn')+' <small>'+esc(p.name)+' · '+pathOf(p).stages[i]+'</small><h4>'+esc(r.text||'尚无主张')+'</h4><p class="sub">'+esc(r.source||'缺少来源')+' / '+esc(r.loc||'缺少定位')+'</p>'+(r.excerpt?'<blockquote class="archive-quote">'+esc(r.excerpt)+'</blockquote>':'')+'</div>').join('')||'<p class="empty">在任务卡中写下第一条主张后，即可在这里核查。</p>')}
let defenseState={answers:[],project:''};
function defense(){const i=defenseState.answers.length;showModal('模拟组会','<div class="between">'+tag('模拟问答','live')+'<span class="knum">'+(i+1)+' / 5</span></div><h3>'+defenseQs[i]+'</h3><form id="defenseForm" class="history">'+field('我的回答','reply','','用自己的话回答，并尽量指向具体材料。',true)+'<button class="btn">'+(i===4?'完成模拟，保存记录':'记录回答，进入下一问')+'</button></form>');$('#defenseForm textarea').required=true}
function peer(){showModal('模拟审稿','<form id="peerForm">'+field('我的论文段落','text','','粘贴你写的段落，选择一个视角准备自查。',true)+'<label class="field">评审视角<select name="lens"><option>研究方法</option><option>证据强度</option><option>学术表达</option></select></label><button class="btn">查看评审追问</button></form>');$('#peerForm textarea').required=true}
function mentor(){const pending=allRecords().filter(o=>!o.r.done);showModal('导师视图 · 本机预览','<p class="muted">从一次有具体材料的判断入手，追问学生换条件后怎样独立解释。</p>'+mentorLearning()+'<h3 class="subhead">待讨论事项</h3>'+(pending.length?pending.map(o=>'<div class="record"><b>'+esc(o.p.name)+' · '+pathOf(o.p).stages[o.i]+'</b><p>'+esc(o.r.text||'任务草稿尚未写完。')+'</p><p class="sub">'+stageChecks(o.p,o.i,o.r).filter(a=>!a.ok).map(a=>a.name+'待补充').join('、')+'</p></div>').join(''):'<div class="note">目前没有待核查的草稿。可从学生已归档的决定中，选择一条追问其依据。</div>')+'<h3 class="subhead">项目进度</h3>'+state.projects.map(p=>'<div class="record"><h4>'+esc(p.name)+'</h4>'+progress(p.step,pathOf(p).stages.length)+'</div>').join('')+btn('导出作品集','export','download','btn secondary'))}
function download(){const lines=['# 启研 · '+state.name+'的研究作品集','导出日期 '+today()];for(const p of state.projects){lines.push('\n## '+p.name,pathOf(p).name+' · '+p.step+'/'+pathOf(p).stages.length+' 阶段');for(const [n,r] of Object.entries(p.records)){lines.push('\n### '+pathOf(p).stages[n]+(r.done?'（已归档）':'（草稿）'),r.text||'','判断依据　'+(r.reason||''),'证据来源　'+(r.source||'')+' / '+(r.loc||''));if(r.collab?.mode)lines.push('AI 分工与取舍　'+contributionSummary(r.collab));if(r.excerpt)lines.push('原文摘记或实验观察　'+r.excerpt);if(r.dialogue?.first)lines.push('阶段追问　'+(r.dialogue.question||''),r.dialogue.first,r.dialogue.second||'')}}lines.push(...learningExport());for(const s of state.practice)lines.push('\n## '+s.title,s.body);for(const n of state.notes)lines.push('\n## AI 协作复盘',n.body);const blob=new Blob(['\uFEFF'+lines.join('\n\n')],{type:'text/markdown;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='启研_研究作品集.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);toast('作品集已导出')}
const coachQs=[
 ['先写出你的研究对象、想比较的条件，以及可以观察的结果。','你能把这个方向缩小到一次实验或一篇原文能回答的问题吗？'],
 ['把检索词、范围与排除理由记在同一张对照表里。','你为什么保留这一条材料？如果更换关键词，会漏掉什么？'],
 ['把作者的结论、原文位置和适用条件并排列出。','原文中哪一段直接支持你的判断？它有哪些适用条件？'],
 ['先记录预期，再整理支持和冲突的证据。','哪条记录可能挑战你现在的解释？'],
 ['把每个观点对应到一张图或一段原文。','如果听众只记得一个结论，你会选什么证据来支撑它？'],
 ['先独立回答，再回看原始材料修订。','如果有人质疑你的方法，你会先带对方看哪项证据？']
];
function coach(p,follow=false){const i=Math.min(p.step,pathOf(p).stages.length-1),l=level(p,i),r=p.records[i]||{},prompt=p.path==='A'?coachQs[i][1]:pathOf(p).aims[i]+' 哪项证据最容易被忽略？';showModal('启研教练','<div class="tagline">'+tag('L'+(l+1)+' · '+hints[l],'live')+'<span class="sub">'+pathOf(p).stages[i]+' · 预设练习</span></div><h3 class="subhead">'+(follow?'如果条件改变，你还会坚持这个判断吗？':l===2?'逐项核对你的研究决定':prompt)+'</h3><div class="note">'+(follow?'试着写出一个可能推翻原判断的观察结果。':l===2?'评审维度：产出、判断依据、证据定位、亲自核查。':l===1?'先指出可回查的位置，再解释它与结论之间的关系。':p.path==='A'?coachQs[i][0]:'示范：先列出一个方法设定，再写下选择它的理由、预期结果和可查记录。')+'</div><form id="coachForm" data-id="'+p.id+'" data-follow="'+(follow?'1':'0')+'">'+field(follow?'我的调整':'我的回应','answer',follow?'':r.coach||'','写下你的想法……',true)+'<button class="btn">'+(follow?'记录本次对话':'记录并继续追问')+'</button></form>');$('#coachForm textarea').required=true}
function search(q=''){const ql=q.trim().toLowerCase();const results=[...navItems.map(([k,n])=>[n,'工作区',()=>go(k)]),...Object.entries(abilities).map(([k,a])=>[a.name,'AI 能力练习 · '+learningCases[k].title,()=>go('learn/'+k)]),...state.projects.map(p=>[p.name,pathOf(p).name,()=>go('project/'+p.id)]),...kit.map(([a,k,n,s])=>[n,s,()=>act(a)]),...stationCatalog.map(([id,n,en,s])=>[n,s,()=>go('home/'+id)])].filter(([n,s])=>(n+s).toLowerCase().includes(ql));search.results=results;$('#globalResults').innerHTML=results.map(([n,s],i)=>'<button class="choice" data-act="result:'+i+'"><b>'+esc(n)+'</b>　<small>'+esc(s)+'</small></button>').join('')||'<p class="empty">没有匹配的项目或工具。</p>'}
function act(raw){const [a,b,c]=raw.split(':'),p=state.projects.find(v=>v.id===b)||state.projects[0];switch(a){
 case 'researchmap':researchMap();break;case 'learnproject':practiceProject(b);break;
 case 'mapjump':closeModal();if(route()[0]==='home'&&route()[1]===b&&route()[2]===c)landingAtChapter(b,c==='resume');else go('home/'+b+(c==='resume'?'/resume':''));break;
 case 'dismiss':closeModal();break;case 'new':newProject(b);break;case 'filter':projectFilter=b;render();break;
 case 'picksource':pickSource();break;case 'cite':citeSource(b);break;case 'locate':locateCheck(Number(b));break;case 'taskcoach':advanceTaskCoach();break;case 'focusevidence':$('#taskForm [name=source]')?.focus();break;case 'focuscoach':($('#taskCoach textarea')||$('#taskCoach summary'))?.focus();break;
 case 'stage':go('project/'+p.id+'/'+c);break;case 'draft':taskDraft();toast('草稿已保存在本机');break;case 'finish':finish(p,Number(c));break;case 'coach':coach(p);break;
 case 'growthtab':growthTab=b;render();break;case 'export':download();break;case 'mentor':mentor();break;
 case 'library':library();break;case 'addsource':showModal('添加证据','<form id="sourceForm">'+field('来源名称','title','','论文、课程材料或实验记录')+field('定位信息','loc','','页码、图表编号或记录行号')+field('原文摘记或实验观察','note','','记下支持判断的原始材料。',true)+'<button class="btn">保存证据</button></form>');$$('#sourceForm input,#sourceForm textarea').forEach(e=>e.required=true);break;
 case 'reviewlog':evidenceLog();break;case 'defense':defenseState={answers:[],project:b||''};defense();break;case 'peer':peer();break;
 case 'align':showModal('结果对齐','<form id="alignForm">'+field('比较的指标','metric','','例如，验证集准确率（%）')+'<div class="two"><label class="field">原文基线<input type="number" step="any" name="base" required></label><label class="field">复现结果<input type="number" step="any" name="result" required></label></div><div id="alignDiff" class="note">填入同一单位的数值后可查看差异。</div>'+field('差异判断与下一步验证','reason','','优先排查哪一项设定？为什么？',true)+'<button class="btn">保存对齐记录</button></form>');$('#alignForm [name=metric]').required=true;$('#alignForm textarea').required=true;break;
 case 'transfer':showModal('迁移练习','<div class="note">假设数据从单一课程变成跨课程样本。请重新审视原来方法的适用条件，也可以自行更换情境。</div><form id="transferForm">'+field('改变的条件','change','','例如，训练集与测试集来自不同课程')+field('新的判断与验证方法','reason','','哪些步骤需要调整？用什么结果检验？',true)+'<button class="btn">保存迁移练习</button></form>');$$('#transferForm input,#transferForm textarea').forEach(e=>e.required=true);break;
 case 'reflect':showModal('AI 协作复盘','<form id="reflectForm">'+field('我如何使用并核查 AI 建议','note','','我请 AI 提供了什么？我亲自核对了哪一步？下次怎样独立完成？',true)+'<button class="btn">保存复盘</button></form>');$('#reflectForm textarea').required=true;break;
 case 'profile':showModal('个人工作区','<form id="profileForm">'+field('显示名称','name',state.name)+'<p class="form-note">你的项目和成长记录保存在这个浏览器中。</p><div class="actions"><button class="btn">保存名称</button>'+btn('导出作品集','export','download','btn secondary')+'</div></form>');$('#profileForm input').required=true;$('#profileForm input').maxLength=18;break;
 case 'search':showModal('搜索工作台','<input id="globalSearch" type="search" placeholder="查找项目、页面或科研工具" aria-label="搜索内容"><div id="globalResults"></div>');search();$('#globalSearch').focus();break;
 case 'result':closeModal();search.results[Number(b)]?.[2]();break;
 }}
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(el)act(el.dataset.act);if(e.target===$('#modal')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}});
document.addEventListener('input',e=>{if(e.target.closest('#taskForm')){
 const f=e.target.form;
 if(e.target.name==='aiMode')$('#aiContribution').hidden=e.target.value!=='assisted';
 if(['text','source','loc','excerpt','reason','aiMode','aiClaim','aiDecision'].includes(e.target.name)&&f.elements.checked.checked){
   f.elements.checked.checked=false;toast('判断或证据有更新，请重新核查');
 }
 taskDraft();clearTaskFeedback();startIdle();
}if(e.target.id==='citationSearch')listCitations(e.target.value);if(e.target.id==='sourceSearch')sourceList(e.target.value);if(e.target.id==='globalSearch')search(e.target.value);if(e.target.closest('#alignForm')){const f=$('#alignForm'),a=f.elements.base.value,b=f.elements.result.value;if(a&&b)$('#alignDiff').textContent='复现值减去基线的差值为 '+Number((Number(b)-Number(a)).toFixed(6))+'（原指标单位）。';else $('#alignDiff').textContent='填入同一单位的数值后可查看差异。'}});
document.addEventListener('change',e=>{if(e.target.id==='pathSelect')$('#pathPreview').textContent=pathOf(e.target.value).stages.join('　›　')});
document.addEventListener('submit',e=>{const f=e.target;if(!(f instanceof HTMLFormElement))return;e.preventDefault();const d=Object.fromEntries(new FormData(f));switch(f.id){
 case 'newForm':{if(!d.name.trim())return toast('请输入项目名称');const p={id:uid(),name:d.name.trim(),path:d.path,trainingVersion:1,goal:learningKey(d.goal),fromAttempt:f.dataset.attempt||'',baseline:Number(d.baseline),due:d.due,date:today(),step:0,records:{}};state.projects.unshift(p);save();closeModal();go('project/'+p.id);break}
 case 'taskForm':review();break;case 'sourceForm':state.sources.unshift({id:uid(),...d});save();library();toast('证据已加入手册');break;
 case 'alignForm':practice('结果对齐 · '+d.metric,'原文 '+d.base+' / 复现 '+d.result+' / 差值 '+Number((Number(d.result)-Number(d.base)).toFixed(6))+'\n'+d.reason);break;
 case 'transferForm':practice('迁移练习 · '+d.change,d.reason);break;
 case 'defenseForm':defenseState.answers.push(d.reply);if(defenseState.answers.length<5){defense()}else{const title=state.projects.find(p=>p.id===defenseState.project)?.name;practice('模拟组会'+(title?' · '+title:''),defenseQs.map((q,i)=>q+'\n'+defenseState.answers[i]).join('\n\n'),{kind:'defense',project:defenseState.project})}break;
 case 'peerForm':{const qs={'研究方法':'对照组是否能区分方法本身的效果？如果只更换数据划分，结果还能复现吗？','证据强度':'哪张图或哪条原始记录直接支持这段话？结论是否超出了样本范围？','学术表达':'“显著”“普遍”等词分别有何依据？哪一句需要补上条件？'};showModal('审稿追问 · '+d.lens,'<div class="answer">'+esc(d.text)+'</div><div class="note">'+qs[d.lens]+'</div><form id="peerReply">'+field('我的修改决定','response','','逐条说明要补充的材料或要收窄的结论。',true)+'<button class="btn">保存审稿记录</button></form>');$('#peerReply').dataset.context=d.lens+'\n原文　'+d.text+'\n追问　'+qs[d.lens];$('#peerReply textarea').required=true;break}
 case 'peerReply':practice('模拟审稿',f.dataset.context+'\n修改决定　'+d.response);break;
 case 'reflectForm':state.notes.unshift({date:today(),body:d.note});save();closeModal();render();toast('复盘已保存');break;
 case 'profileForm':if(!d.name.trim())return toast('请输入显示名称');state.name=d.name.trim();save();closeModal();render();break;
 case 'coachForm':{const p=state.projects.find(x=>x.id===f.dataset.id);if(f.dataset.follow==='0'){coach.first=d.answer;coach(p,true)}else{practice('教练追问 · '+p.name,coach.first+'\n条件变化后的调整　'+d.answer)}break}
 }});
function startIdle(){clearTimeout(idleTimer);if(!$('#taskForm'))return;idleTimer=setTimeout(()=>{const f=$('#taskForm');if(!f||document.hidden||$('#modal').open)return;const msg=$('#reviewMsg');if(msg&&!msg.textContent)msg.innerHTML='<div class="note">还在斟酌这一步？可以先和教练确认要核对的第一项证据。'+btn('查看阶段追问','focuscoach','chat','flat')+'</div>'},100000)}
let unmountHome,unmountModels;
function render(){unmountModels?.();unmountHome?.();unmountHome=null;const [r,id,n]=route();const p=state.projects.find(x=>x.id===id);let page=r||'home',html;if(page==='project'&&!p)page='projects';if(page==='project')html=taskPage(p,n===undefined?undefined:Math.max(0,Number(n)||0));else if(page==='projects')html=projects();else if(page==='learn')html=learningPage(id);else if(page==='tools')html=toolsPage();else if(page==='growth')html=growth();else{page='home';html=home()}header(page==='project'?'projects':page==='learn'?'home':page);$('#app').innerHTML=html;document.title='启研 · '+(page==='project'?p.name:page==='learn'?'AI 能力练习':navItems.find(n=>n[0]===page)?.[1]);if(page==='home')unmountHome=mountObservatory($('#observatory'));if(page==='project'){
 const strip=$('.milestone-strip'),active=$('.milestone-strip .active');
 if(active&&strip.scrollWidth>strip.clientWidth)strip.scrollLeft+=active.getBoundingClientRect().left-strip.getBoundingClientRect().left-(strip.clientWidth-active.offsetWidth)/2;
}drawArt();unmountModels=mountModels();startIdle()}
function openRoute(){
  render();
  const [page,id,mode]=route();
  if(page==='growth'&&id==='attempt'){
    const attempt=$$('[data-attempt-id]').find(el=>el.dataset.attemptId===mode);
    if(attempt){attempt.closest('.ability-log').open=true;attempt.open=true;attempt.scrollIntoView({block:'center'});attempt.querySelector('summary').focus({preventScroll:true});return;}
  }
  if(page==='tools'&&id==='record'){
    const entry=$$('[data-practice-id]').find(el=>el.dataset.practiceId===mode);
    if(entry){entry.open=true;entry.scrollIntoView({block:'center',behavior:'instant'});entry.querySelector('summary').focus({preventScroll:true});return;}
  }
  if(page!=='home'||!landingAtChapter(id,mode==='resume'))window.scrollTo(0,0);
}
document.addEventListener('click',event=>{
  const anchor=event.target.closest('a[href^="#home"]');
  if(!anchor||anchor.hash!==location.hash||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  const [,id,mode]=route();
  landingAtChapter(id||'top',mode==='resume');
});
window.addEventListener('hashchange',()=>{closeModal();openRoute()});window.addEventListener('resize',drawArt);openRoute();

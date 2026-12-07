'use strict';

function stageChecks(p, i, r) {
  const checks = rubric(r);
  if (p.path === 'A' && i === 5) {
    checks.push({
      name: '五轮模拟答辩',
      ok: state.practice.some(e => e.kind === 'defense' && e.project === p.id),
      tip: '在本任务中完成五轮模拟答辩，再提交检查点。'
    });
  }
  if(p.trainingVersion||r?.collab?.mode)checks.push({name:'AI 分工与取舍',ok:contributionCheck(r?.collab),tip:'说明是否借助 AI；若参考了建议，记录建议和你的处理。',field:!r?.collab?.mode?'aiMode':r.collab.mode==='solo'?'aiMode':!r.collab.claim?.trim()?'aiClaim':'aiDecision'});
  return checks;
}

function stageCoachPrompt(p, i) {
  if (level(p, i) === 2) return '你能指出本阶段最重要的判断、对应的证据，以及它的适用条件吗？';
  if (p.path === 'A') return coachQs[i][1];
  return '你会用哪一条原始记录来核对「' + outputsByPath[p.path][i].split('、')[0] + '」？';
}

function coachingPanel(p, i, r) {
  const session = r.dialogue || {};
  const first = session.question || stageCoachPrompt(p, i);
  const second = '如果更换样本或实验条件，什么结果会让你调整这个判断？';
  const step = session.completed ? 2 : session.advanced ? 1 : 0;
  const intro = level(p,i) === 0 ? (p.path === 'A' ? coachQs[i][0] : '先写下一个实验设定，再标出可以回查它的原始记录。') : '';
  const transcript = step > 0 ? '<details class="coach-transcript"><summary>回看第一轮问答</summary><b>'+esc(first)+'</b><p>'+esc(session.first)+'</p></details>' : '';
  const question = step === 0 ? first : second;
  const answer = step === 0 ? session.first : session.second;
  return '<div class="coach-mast"><span>'+ic('spark')+' 启研教练</span><small>L'+(level(p,i)+1)+' · '+hints[level(p,i)]+'</small></div>'+
    '<div class="coach-live"><div class="coach-meter"><span>阶段追问</span><span>'+(step===0?'1 / 2':step===1?'2 / 2':'已记录')+'</span></div>'+
    transcript+'<h3>'+esc(question)+'</h3>'+(intro && step===0?'<p class="coach-guide">'+esc(intro)+'</p>':'')+
    (step===2?'<p class="coach-final">'+esc(answer)+'</p><small>两轮回应已收入本阶段记录。</small>':
      '<label class="field">'+(step===0?'我的回应':'条件变化后的调整')+'<textarea name="coachAnswer" maxlength="6000" placeholder="用自己的话写下思路……">'+esc(answer||'')+'</textarea></label>'+
      btn(step===0?'回应并继续追问':'保存两轮问答','taskcoach','chat','btn coach-action'))+'</div>';
}

function checkpointPanel(checks) {
  const count=checks.filter(c=>c.ok).length;
  return '<div class="section-title"><h3>提交前核查</h3><span class="check-total">'+count+' / '+checks.length+'</span></div>'+
    '<div class="check-lines">'+checks.map((c,i)=>'<button type="button" data-act="locate:'+i+'" class="check-row '+(c.ok?'ready':'')+'"><span class="check-mark">'+(c.ok?'✓':'○')+'</span><span>'+c.name+'</span><small>'+(c.ok?'已就绪':'待补齐')+'</small></button>').join('')+'</div>';
}

function taskPage(p, idx) {
  const t=pathOf(p), i=Math.min(Number.isInteger(idx)?idx:p.step,p.step,t.stages.length-1);
  const r=p.records[i]||{}, archived=!!r.done;
  const related = p.path==='A'&&i===5 ? btn('进入模拟答辩','defense:'+p.id,'chat','btn secondary small') :
    p.path==='B'&&[2,3].includes(i) ? btn('比较复现指标','align','layers','btn secondary small') :
    p.path==='C'&&i===4 ? btn('体验模拟审稿','peer','pen','btn secondary small') : '';
  const milestones=t.stages.map((s,j)=>'<button class="stage '+(j===i?'active':'')+'" '+(j===i?'aria-current="step" ':'')+
    (j>p.step?'disabled':'data-act="stage:'+p.id+':'+j+'"')+'><span class="stepno">'+(j<p.step?'✓':j+1)+'</span><span>'+s+'</span></button>').join('');
  const head=pageHead(t.en,p.name,t.name+' · 已完成 '+p.step+' / '+t.stages.length+' 个阶段',link('项目空间','projects','folder','btn secondary small'));
  const taskHead='<div class="task-title"><div><span class="sheet-code">TASK '+t.key+' / '+String(i+1).padStart(2,'0')+'</span><h2>'+t.stages[i]+'</h2></div>'+tag(archived?'已归档':'进行中','live')+'</div><p class="lead">'+t.aims[i]+'</p>';
  const evidence='<section class="ledger paper-sheet"><div class="sheet-bar"><span>'+ic('book')+' 证据核查</span></div>'+
    '<div class="sheet-pad"><p class="field-hint">找到支持当前判断的原文或实验记录，标明可以回查的位置。</p><div class="two">'+
    field('证据来源','source',r.source,'文献名或实验记录名')+field('定位信息','loc',r.loc,'第几页、哪张表或哪一行？')+'</div>'+
    field('原文摘记或实验观察（选填）','excerpt',r.excerpt,'摘录支持判断的句子，或记下原始观察。',true)+
    '<label class="verify ledger-verify"><input type="checkbox" name="checked" '+(r.checked?'checked':'')+'><span>我已核对原始材料，确认这条证据支持当前判断及其适用条件。</span></label>'+btn('从手册引用','picksource','book','btn secondary small')+'</div></section>';
  const editor='<form id="taskForm" class="task-desk" data-id="'+p.id+'" data-idx="'+i+'">'+
    '<section class="writing paper-sheet"><div class="sheet-pad">'+taskHead+trainingBrief(p,i)+related+
    field('我的阶段产出','text',r.text,'请整理'+outputsByPath[p.path][i]+'。',true)+
    contributionFields(r)+field('判断依据','reason',r.reason,'你为何采纳、修改或拒绝这条建议？独立完成时，解释你排除了哪种可能。',true)+'</div></section>'+
    '<aside class="coach-console" id="taskCoach">'+coachingPanel(p,i,r)+'</aside>'+evidence+
    '<section class="checkpoint paper-sheet"><div id="readiness">'+checkpointPanel(stageChecks(p,i,r))+'</div>'+
    '<div class="task-submit"><div class="form-note">输入自动保存在本机。检查点按本地量规核对记录。</div><div id="reviewMsg" aria-live="polite"></div>'+
    '<div class="actions"><button class="btn" type="submit">'+ic('shield')+'提交检查点</button>'+btn('保存草稿','draft','','btn secondary')+'</div></div></section></form>';
  const archive='<section class="paper-sheet archived-sheet"><div class="sheet-pad">'+taskHead+entry(r)+
    (finished(p)?link('查看成长档案','growth','chart','btn secondary small'):link('返回当前任务','project/'+p.id,'flag','btn secondary small'))+'</div></section>';
  const shortcuts=archived?'':'<div class="task-shortcuts" aria-label="任务卡快捷入口">'+btn('教练追问','focuscoach','chat','btn secondary small')+btn('证据核查','focusevidence','book','btn secondary small')+'</div>';
  return '<div class="wrap page task">'+head+'<nav class="milestone-strip" aria-label="项目里程碑">'+milestones+'</nav>'+shortcuts+(archived?archive:editor)+'</div>';
}

function recordDraft() {
  const f=$('#taskForm');
  if(!f)return;
  const p=state.projects.find(p=>p.id===f.dataset.id),i=Number(f.dataset.idx);
  if(!p || p.step!==i)return;
  const previous=p.records[i]||{}, fd=new FormData(f);
  const r={...previous, text:fd.get('text'),reason:fd.get('reason'),source:fd.get('source'),loc:fd.get('loc'),
    excerpt:fd.get('excerpt'),checked:fd.has('checked')};
  r.collab={mode:fd.get('aiMode'),claim:fd.get('aiClaim'),decision:fd.get('aiDecision')};
  if(fd.has('coachAnswer')) {
    r.dialogue={...previous.dialogue};
    r.dialogue[r.dialogue.advanced?'second':'first']=fd.get('coachAnswer');
  }
  p.records[i]=r;
  return [p,i,r];
}

function refreshReadiness(p,i,r) {
  const el=$('#readiness');
  if(!el)return;
  const markup=checkpointPanel(stageChecks(p,i,r));
  if(el.innerHTML!==markup)el.innerHTML=markup;
}

function taskDraft() {
  const draft=recordDraft();
  if(draft){save();refreshReadiness(...draft);}
  return draft;
}

function advanceTaskCoach() {
  const draft=taskDraft();if(!draft)return;
  const [p,i,r]=draft, d=r.dialogue;
  if(!d || d.completed)return;
  if(!(d.advanced?d.second:d.first)?.trim()) {
    toast('先写下你的回应，再继续。');$('#taskForm [name=coachAnswer]').focus();return;
  }
  d.question=stageCoachPrompt(p,i);
  if(d.advanced){
    d.completed=true;
    state.practice.unshift({kind:'coach',project:p.id,stage:i,date:today(),title:'教练追问 · '+p.name+' · '+pathOf(p).stages[i],
      body:d.question+'\n'+d.first+'\n条件变化后的调整\n'+d.second});
  } else d.advanced=true;
  save();$('#taskCoach').innerHTML=coachingPanel(p,i,r);
  if(d.completed){toast('两轮回应已收入本阶段记录');$('#taskCoach summary')?.focus({preventScroll:true});}
  else $('#taskCoach textarea')?.focus({preventScroll:true});
}

function locateCheck(n) {
  const f=$('#taskForm');if(!f)return;
  const name=['text','reason',f.elements.source.value.trim()?'loc':'source','checked'][n];
  if(!name){
    const p=state.projects.find(item=>item.id===f.dataset.id),i=Number(f.dataset.idx);
    const target=stageChecks(p,i,p.records[i]||{})[n]?.field;
    if(target)f.elements[target]?.focus();else f.querySelector('[data-act^="defense:"]')?.focus();
    return;
  }
  f.elements[name].focus();
}

function pickSource() {
  showModal('引用手册证据','<label class="field">筛选已存证据<input id="citationSearch" type="search" placeholder="输入来源名称、页码或摘记"></label><div id="citationList"></div>');
  listCitations('');$('#citationSearch').focus();
}

function listCitations(q) {
  const results=state.sources.filter(s=>[s.title,s.loc,s.note].join(' ').toLowerCase().includes(q.trim().toLowerCase()));
  $('#citationList').innerHTML=results.map(s=>'<article class="citation-item"><div><h3>'+esc(s.title)+'</h3>'+tag(s.loc)+'</div><p>'+esc(s.note)+'</p>'+
    btn('引用到此任务','cite:'+s.id,'book','btn secondary small')+'</article>').join('')||'<p class="empty">没有匹配的证据。可关闭手册，直接在任务中填写来源。</p>';
}

function citeSource(id) {
  const f=$('#taskForm'),s=state.sources.find(s=>s.id===id);if(!f||!s)return;
  f.elements.source.value=s.title;f.elements.loc.value=s.loc;f.elements.excerpt.value=s.note||'';f.elements.checked.checked=false;
  closeModal();taskDraft();clearTaskFeedback();f.elements.excerpt.focus({preventScroll:true});toast('来源与摘记已带入，请核对原始材料');
}

function clearTaskFeedback(){
  const msg=$('#reviewMsg');if(msg)msg.replaceChildren();
}

'use strict';

const abilities={
  frame:{name:'提出与界定问题',icon:'target',request:'请 AI 列出可比较的候选方向和各自的假设。',own:'选定研究对象、改变的条件和可观察的指标。',artifact:'一句别人也能据此设计实验的研究问题。',module:'focus'},
  verify:{name:'理解原理与验证',icon:'layers',request:'请 AI 解释关键代码、预测边界输入，并提出可能的失败原因。',own:'先预测，再用最小例子、日志或对照实验核实解释。',artifact:'一组预期与实测对照，以及差异的原因。',module:'fault'},
  argue:{name:'证据判断与表达',icon:'book',request:'请 AI 扮演审稿人，标出结论中最强的断言。',own:'回到原表、代码和原文，决定哪些措辞能保留。',artifact:'一条有出处、适用条件和限定语的主张。',module:'claim'},
  adapt:{name:'迁移与独立应用',icon:'compass',request:'请 AI 给出一个改变约束的情境，暂时收起提示。',own:'独立预测原方法会在哪里失效，重新设计检验。',artifact:'原条件、新条件和修改理由的对照记录。',module:'repeat'}
};
function abilityDetail(key){
  const a=abilities[key];
  return '<div class="ability-details">'+[['交给 AI',a.request],['我来判断',a.own],['留下的证据',a.artifact]].map(([label,text])=>'<div><small>'+label+'</small><p>'+text+'</p></div>').join('')+'</div>'+nextLearningAction(key,state.learningDrafts?.[key]);
}
function abilitySection(){
  const key=Object.hasOwn(abilities,state.ability)?state.ability:'verify';
  return '<section class="ability-section" id="abilities"><div class="obs-wrap"><div class="chapter-head"><span class="overline">能力训练</span><h2>这次和 AI 合作，你想练会什么？</h2><p>选一项能力，看清 AI 的分工和自己要留下的学习证据。</p></div><div class="ability-grid">'+Object.entries(abilities).map(([k,a])=>'<button data-ability="'+k+'" aria-controls="abilityPreview" aria-pressed="'+(k===key)+'">'+ic(a.icon)+'<b>'+a.name+'</b></button>').join('')+'</div><div id="abilityPreview">'+abilityDetail(key)+'</div></div></section>';
}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-ability]');if(!button)return;
  state.ability=button.dataset.ability;save();
  document.querySelectorAll('[data-ability]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  document.getElementById('abilityPreview').innerHTML=abilityDetail(state.ability);
});

const learningCases={
  frame:{course:'数据结构课 · 组会选题',title:'缓存真的让所有请求都更快吗？',source:'课程测量记录 A',material:'同一组 1000 次读取。热点重复时，启用缓存的中位延迟为 4 ms，关闭时为 11 ms。顺序读取和冷启动均未测量。',ask:'先界定一个你能用这组材料回答的问题。需要固定什么，改变什么？',suggestion:'可以研究缓存能否提高所有访问模式下的性能。用热点读取的中位数作为整体性能指标。',probe:'哪一种访问模式没有测过？怎样把“性能”改成可测量的指标？'},
  verify:{course:'机器学习课 · 代码复现',title:'代码跑通了，验证分数可信吗？',source:'预处理脚本摘录 · 第 1–4 行',material:'1  X, y = load_course_data()\n2  X = StandardScaler().fit_transform(X)\n3  Xtr, Xte, ytr, yte = train_test_split(X, y)\n4  model.fit(Xtr, ytr)',ask:'预测哪一行会影响评估的独立性。即使程序没有报错，你会怎样检验？',suggestion:'第 4 行只在 Xtr 上训练，因此测试集没有进入训练。可以直接报告准确率。',probe:'第 2 行的均值和方差来自哪些样本？你会保留哪些条件做对照？'},
  argue:{course:'论文写作 · 实验结论',title:'AI 的润色，悄悄扩大了哪句话？',source:'实验表 1 · 固定测试集，准确率',material:'方法 A：88.0%、89.0%、90.0%\n方法 B：89.0%、90.0%、91.0%\n三列为配对种子，均来自同一门课程，未做显著性检验。',ask:'先用一句话报告能从表中读出的发现，再写下一个不能确定的结论。',suggestion:'方法 B 显著提升了不同课程中的泛化能力，可以作为论文的主要贡献。',probe:'表格支持哪个范围的均值比较？“显著”和“不同课程”各需要什么材料？'},
  adapt:{course:'算法课 · 边界测试',title:'换一种输入，还能直接二分吗？',source:'函数契约 · 查找阈值',material:'输入是按升序排列的数组，返回第一个 ≥ t 的下标；若不存在，返回数组长度。\n样例 a = [2, 4, 4, 9]，t = 4，期望下标 1。',ask:'如果二分在命中目标时立即返回，会在哪个样例失效？先手算一次。',suggestion:'一旦 mid 处等于 t 就可以停止，因为找到相同值的任意下标都满足契约。',probe:'同样是“找到”，返回 1 和 2 在这个函数的契约里有什么区别？'}
};
function learningKey(id){return Object.hasOwn(learningCases,id)?id:'verify';}
function learningDraft(key){
  state.learningDrafts??={};
  return state.learningDrafts[key]??={prediction:'',revealed:false};
}
function learningPage(id){
  const key=learningKey(id),item=learningCases[key],draft=learningDraft(key);
  if(draft.transferred)return transferPage(key,draft);
  return '<div id="learnDesk" data-case="'+key+'" class="wrap page learn-page">'+pageHead(item.course,item.title,'本次练习 · '+abilities[key].name,link('换一项能力','home/abilities','compass','btn secondary small'))+
    '<div class="learn-layout"><aside class="learn-source panel"><span class="overline">原始材料 · 教学案例</span><h2>'+item.source+'</h2><pre>'+esc(item.material)+'</pre></aside><section class="learn-work panel"><h2>先留下你的判断</h2><p>'+item.ask+'</p>'+
    (draft.revealed?'<blockquote>'+esc(draft.prediction)+'</blockquote>'+aiExchange(key,draft)+'<button class="btn" data-learn="transfer">完成对照，换条件独立试一次</button>':
      field('我的预期与理由','prediction',draft.prediction,'先给出自己的判断，再打开建议。',true)+'<button class="btn" data-learn="reveal">记录判断，查看 AI 建议</button>')+
    '<p role="status" class="learn-status"></p></section></div></div>';
}
function showLearnStep(){
  render();const h=document.getElementById('learnStep');h?.focus();
}
document.addEventListener('input',event=>{
  const desk=event.target.closest('#learnDesk');
  if(desk&&event.target.name){learningDraft(desk.dataset.case)[event.target.name]=event.target.value;save();}
});
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-learn]'),desk=button?.closest('#learnDesk');if(!desk)return;
  const key=desk.dataset.case,draft=learningDraft(key),status=desk.querySelector('.learn-status');
  if(button.dataset.learn==='reveal'){
    if(!draft.prediction.trim()){status.textContent='先写下一项预期或一个不确定的地方。';desk.querySelector('[name=prediction]').focus();return;}
    draft.revealed=true;save();showLearnStep();
  }else if(button.dataset.learn==='transfer'){
    if(!validExchange(draft)){status.textContent='请补齐 AI 建议来源、你的处置和核查理由。';return;}
    draft.transferred=true;save();showLearnStep();
  }else if(button.dataset.learn==='archive'){
    if(!draft.independent?.trim()){status.textContent='请先写下你在新条件下的处理与理由。';return;}
    if(!draft.archived){const record=learningSnapshot(key,draft);(state.learningRecords??=[]).unshift(record);draft.archived=record.id;save();}
    showLearnStep();
  }else if(button.dataset.learn==='again'&&draft.archived){delete state.learningDrafts[key];save();render();document.querySelector('[name=prediction]').focus();}

});

function inquiryPrompt(key,draft){
  const c=learningCases[key];
  return ['我在练习'+abilities[key].name+'。',c.source,c.material,'我的初步判断：'+draft.prediction,
    '请指出我判断中最需要核查的一个假设，给出一个可能的反例，并问我怎样验证。请区分材料中已有的事实和仍需验证的推测。'].join('\n\n');
}
function sourceEditor(key,d){
  if(d.origin==='external')return field('使用的 AI 工具或模型','model',d.model,'填实际使用的工具名称')+field('带回这次对话中的原始建议','reply',d.reply,'粘贴与这次判断有关的原话。',true);
  return '<p class="form-note">预设 AI 回答 · 教学样例</p><blockquote>'+esc(learningCases[key].suggestion)+'</blockquote>';
}
function aiExchange(key,d){
  const c=learningCases[key];
  return '<h2 id="learnStep" tabindex="-1">对照 AI 建议</h2><details class="learn-prompt"><summary>准备发给 AI 的问题</summary><p>把自己的判断和材料一起交给常用 AI，让它提出反例或核查线索。</p>'+
    '<label class="field">可编辑的提问<textarea name="prompt" rows="6">'+esc(d.prompt??inquiryPrompt(key,d))+'</textarea></label><button type="button" data-copy-inquiry class="btn secondary small">复制提问</button></details>'+
    '<label class="field">建议来源<select name="origin"><option value="sample">使用离线教学样例</option><option value="external" '+(d.origin==='external'?'selected':'')+'>使用我自己的 AI 对话</option></select></label><div id="exchangeSource">'+sourceEditor(key,d)+'</div><p>'+c.probe+'</p>'+
    '<label class="field">我的处置<select name="decision"><option value="">选择处置方式</option>'+['采纳','修改','拒绝','暂缓'].map(v=>'<option '+(v===d.decision?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'+field('核查位置、发现与理由','proof',d.proof,'在哪行代码、哪张表或哪个测试中查到了什么？',true);
}
document.addEventListener('change',event=>{
  const desk=event.target.closest('#learnDesk');if(!desk||event.target.name!=='origin')return;
  const key=desk.dataset.case,d=learningDraft(key);d.origin=event.target.value;save();
  document.getElementById('exchangeSource').innerHTML=sourceEditor(key,d);
});
document.addEventListener('click',async event=>{
  const copy=event.target.closest('[data-copy-inquiry]');if(!copy)return;
  const desk=copy.closest('#learnDesk'),area=desk.querySelector('[name=prompt]'),status=desk.querySelector('.learn-status');
  try{await navigator.clipboard.writeText(area.value);status.textContent='提问已复制，可粘贴到常用的 AI 工具中。';}
  catch{area.focus();area.select();status.textContent='提问已选中，可使用系统复制操作。';}
});

const transferCases={
  frame:['换成冷启动读取','新测量显示，缓存开启时首次读取 18 ms，关闭时 11 ms；连续读取的结果沿用原记录。','如果要向组会介绍缓存的作用，你会怎样重新界定问题和比较条件？','可以把首次与稳态读取分开报告，再控制请求顺序和数据规模。'],
  verify:['换成有重复学生的作业','同一学生提交多次作业。修正标准化顺序后，行级随机划分仍可能让同一学生出现在训练集和测试集。目标是预测新生的作业表现。','写出新的划分单位，以及一项能验证训练和测试彼此独立的检查。','可按学生标识分组划分，检查两组标识的交集，并只用训练集拟合变换。'],
  argue:['换一门课程复测','课程 B 的三次配对结果：A 为 87%、88%、89%；B 为 86%、88%、87%。','把两门课程的观察合成一句你愿意在论文里负责的结论。','课程 A 中 B 的均值较高，课程 B 中较低。应分别报告条件与波动，再讨论可能原因。'],
  adapt:['换成严格大于','新契约要求返回第一个 > t 的位置；输入仍为 [2, 4, 4, 9]，t = 4。','给出新下标。当中点等于 t 时，怎样移动边界？再给一个能区分两种契约的测试。','期望下标为 3。等于 t 时应继续向右；全等于 t 的数组能验证返回数组长度的分支。']
};
function transferPage(key,d){
  const [title,material,question,example]=transferCases[key],archived=d.archived;
  return '<div id="learnDesk" data-case="'+key+'" class="wrap page learn-page">'+pageHead('独立迁移 · '+abilities[key].name,title,archived?'已归档，可对照两次判断并回看使用过的 AI 建议。':'先把上一轮提示收起来，独立回答这个改变了条件的问题。')+
    '<div class="learn-layout"><aside class="learn-source panel"><h2>新的条件</h2><pre>'+esc(material)+'</pre></aside><section class="learn-work panel"><h2 id="learnStep" tabindex="-1">'+(archived?'已归档的独立回答':'现在由你判断')+'</h2><p>'+question+'</p>'+
    (archived?'<blockquote>'+esc(d.independent)+'</blockquote><details><summary>回看两次判断与核查要点</summary><h3>原问题</h3><blockquote>'+esc(d.prediction)+'</blockquote><p>'+caseChecks[key]+'</p><h3>改变条件后</h3><p>'+example+'</p></details><div class="actions">'+btn('带入真实项目','learnproject:'+key,'folder','btn')+link('查看成长档案','growth','book','btn secondary')+'<button class="btn secondary" data-learn="again">再练一轮</button></div>':
      field('新判断、理由和检验方法','independent',d.independent,'独立写下你的处理和理由。',true)+'<button class="btn" data-learn="archive">归档本轮能力练习</button>')+
    '<p role="status" class="learn-status"></p></section></div></div>';
}
function validExchange(d){
  return d.decision&&d.proof?.trim()&&(d.origin!=='external'||(d.model?.trim()&&d.reply?.trim()));
}
function learningSnapshot(key,d){
  return {id:uid(),date:today(),key,source:learningCases[key].source,prediction:d.prediction,
    origin:d.origin==='external'?'external':'sample',model:d.origin==='external'?d.model:'离线教学样例',
    prompt:d.prompt??inquiryPrompt(key,d),reply:d.origin==='external'?d.reply:learningCases[key].suggestion,
    decision:d.decision,proof:d.proof,independent:d.independent};
}

const stageTraining={
  A:[
    ['frame','列出两种检索方向，各写出一个隐含假设。','从方向中选一个可回答的问题，并说明为何放弃另一个。'],
    ['argue','为检索式建议同义词，并列出可能漏掉的文献类型。','亲自运行检索，打开论文，解释一条纳入和一条排除决定。'],
    ['verify','对照方法段解释一个关键步骤，指出它依赖的条件。','在原文或伪代码标出该步骤，自己推演一次输入与输出。'],
    ['argue','对综述草稿提出一种不同解释。','找出能区分两种解释的原始结果，标出目前的证据缺口。'],
    ['argue','从听众视角指出最难相信的一句汇报结论。','选支持该句的图表，独立解释横纵轴、样本和适用范围。'],
    ['adapt','改变汇报中的一个实验条件，再追问一次。','收起讲稿，解释原回答哪部分仍成立以及下一步怎样检验。']],
  B:[
    ['verify','把方法拆成输入、关键变换和输出，列出假设。','在原文定位每个步骤，手算一个小输入的预期结果。'],
    ['verify','根据依赖和报错给出两个排查假设。','记录实际版本，做最小运行，只改一处并观察差异。'],
    ['verify','列出原文与本机结果可能不一致的配置。','用同一划分和指标比较基线，保留命令、种子和日志位置。'],
    ['adapt','建议一个能够区分两种解释的消融实验。','先写方向性预测，只改变一个变量，用实际结果修订解释。'],
    ['argue','阅读报告，指出哪一条归因还缺对照。','区分已复现的观察与待验证的原因，链接相应运行记录。']],
  C:[
    ['frame','根据你提供的已有工作，提出一个可能的研究缺口。','查原文确认差异，将可实现的贡献写成一个可检验的问题。'],
    ['verify','挑战实验方案，提出一个混杂因素或遗漏基线。','用对照条件解释怎样排除它，并预先写下失败标准。'],
    ['verify','帮你列出异常结果的候选解释和所需检查。','回看原始日志，记录实际观察以及保留或排除的理由。'],
    ['argue','标出段落中暗含因果、显著性或泛化的词。','逐项对照表格，亲自重写超出材料范围的句子。'],
    ['adapt','用审稿人的口吻质疑最重要的一条主张。','区分可以据现有证据回应的部分与需要补做的实验。'],
    ['argue','列出稿件中使用 AI 的环节，提示可能遗漏的披露。','回查目标刊会的作者指南，核实引用与披露，保留核查位置。']]
};
function trainingBrief(p,i){
  const [key,request,own]=stageTraining[p.path][i];
  return '<details class="stage-brief" open><summary>'+ic('compass')+' 本阶段练习 · '+abilities[key].name+'</summary><p><b>请 AI</b>　'+request+'</p><p><b>我负责</b>　'+own+'</p>'+(p.goal&&abilities[p.goal]?'<small>我的长期练习目标 · '+abilities[p.goal].name+'</small>':'')+(p.fromAttempt?link('回看建项时的能力练习','growth/attempt/'+p.fromAttempt,'book','flat'):'')+'</details>';
}
function goalPicker(){
  const key=Object.hasOwn(abilities,state.ability)?state.ability:'verify';
  return '<label class="field">这次项目最想练的能力<select name="goal">'+Object.entries(abilities).map(([k,v])=>'<option value="'+k+'" '+(k===key?'selected':'')+'>'+v.name+'</option>').join('')+'</select></label>';
}

function contributionFields(r){
  const c=r.collab||{};
  return '<div class="contribution"><label class="field">这一步怎样使用了 AI？<select name="aiMode"><option value="">选择本次实际情况</option><option value="assisted" '+(c.mode==='assisted'?'selected':'')+'>我参考了 AI 的建议</option><option value="solo" '+(c.mode==='solo'?'selected':'')+'>这一步我独立完成</option></select></label><div id="aiContribution" '+(c.mode==='assisted'?'':'hidden')+'>'+
    field('AI 提出的具体建议','aiClaim',c.claim,'写下原话或准确转述。',true)+'<label class="field">我的处理<select name="aiDecision"><option value="">选择实际决定</option>'+['采纳','修改','拒绝','暂缓'].map(v=>'<option '+(v===c.decision?'selected':'')+'>'+v+'</option>').join('')+'</select></label></div></div>';
}
function contributionCheck(c){
  if(c?.mode==='solo')return true;
  return c?.mode==='assisted'&&!!c.claim?.trim()&&!!c.decision;
}
function contributionSummary(c){
  if(c?.mode==='solo')return '此阶段独立完成';
  if(c?.mode==='assisted')return 'AI 建议　'+(c.claim||'尚未记录')+'\n我的处理　'+(c.decision||'待决定');
  return '';
}

function personalStages(){
  return allRecords().filter(({p,i,r})=>r.done&&!(p.id==='demo'&&i<2));
}
function evidenceCounts(){
  const counts=[0,0,0,0,0,0];
  for(const {p,i,r} of personalStages()){
    const key=stageTraining[p.path][i][0];
    counts[{frame:0,verify:2,argue:3,adapt:2}[key]]++;
    if((p.path==='A'&&[1,2].includes(i))||(p.path==='C'&&i===0))counts[1]++;
    if(r.collab?.mode==='assisted'&&contributionCheck(r.collab))counts[5]++;
  }
  for(const r of state.learningRecords||[]){counts[{frame:0,verify:2,argue:3,adapt:2}[r.key]]++;counts[5]++;}
  for(const item of state.practice){
    if(item.station==='budget')counts[4]++;
    if(item.station==='screen')counts[1]++;
  }
  return counts;
}
function attemptDetails(record){
  const c=learningCases[record.key],changed=transferCases[record.key];
  const lines=[['原始材料',record.source+'\n'+c.material],['我最初的判断',record.prediction],['AI 建议 · '+record.model,record.reply],['我的处置 · '+record.decision,record.proof],['改变的条件',changed[1]],['我的独立回答',record.independent]];
  return '<details class="record learn-record" data-attempt-id="'+esc(record.id)+'"><summary>'+esc(c.title)+' · '+esc(record.date)+'</summary>'+lines.map(([label,body])=>'<h4>'+esc(label)+'</h4><p>'+esc(body)+'</p>').join('')+'</details>';
}
function growthEvidence(){
  const records=state.learningRecords||[],stages=personalStages();
  return '<section class="panel capability-archive"><div class="section-title"><h2>我的能力练习证据</h2></div><p class="form-note">展开一项能力，对照原判断、AI 建议与换条件后的独立回答。计数反映留下的记录数量。</p>'+
    Object.entries(abilities).map(([key,a])=>{
      const exercises=records.filter(r=>r.key===key),projects=stages.filter(({p,i})=>stageTraining[p.path][i][0]===key);
      return '<details class="ability-log"><summary>'+ic(a.icon)+' '+a.name+' <small>'+exercises.length+' 轮练习 · '+projects.length+' 条项目记录</small></summary>'+
        exercises.map(attemptDetails).join('')+projects.map(({p,i})=>link(p.name+' · '+pathOf(p).stages[i],'project/'+p.id+'/'+i,'book','flat')).join('')+
        (!exercises.length&&!projects.length?'<p class="muted">完成一次能力练习，或在项目中提交相关阶段，即可回看证据。</p>':'')+link('进入练习','learn/'+key,'','flat')+'</details>';
    }).join('')+'</section>';
}

function learningExport(){
  const lines=[];
  for(const record of state.learningRecords||[]){
    const item=learningCases[record.key],changed=transferCases[record.key];
    lines.push('\n## 能力练习 · '+abilities[record.key].name+' · '+record.date,item.title,
      '原始材料　'+record.source,item.material,'初始判断　'+record.prediction,
      '准备的提问　'+record.prompt,'建议来源　'+record.model,'AI 建议　'+record.reply,
      '我的处置　'+record.decision,'核查依据　'+record.proof,'新的条件　'+changed[1],'独立回答　'+record.independent);
  }
  return lines;
}
function mentorLearning(){
  const records=state.learningRecords||[];
  if(!records.length)return '<p class="note">学生归档能力练习后，这里会显示一次具体的判断与迁移，供面谈时追问。</p>';
  return '<h3 class="subhead">可用于追问的学习记录</h3>'+records.slice(0,3).map(r=>'<article class="record"><h4>'+esc(learningCases[r.key].title)+'</h4><p class="sub">'+esc(r.date)+' · '+esc(r.model)+'</p><p>最初判断　'+esc(r.prediction)+'</p><p>核查后'+esc(r.decision)+'　'+esc(r.proof)+'</p><p>换条件独立回答　'+esc(r.independent)+'</p><p class="note">面谈追问　'+esc(transferCases[r.key][2])+'</p></article>').join('');
}

const caseChecks={
  frame:'给定记录只覆盖热点重复读取。若要问“所有访问模式”，至少还需冷启动与顺序读取的对照。',
  verify:'第 2 行先从全量样本估计了均值和方差。应在划分后仅对训练集拟合，将同一组参数用于测试集，再比较结果。',
  argue:'A 的三次均值是 89%，B 是 90%。这些结果可支持在本次设定下的均值描述；跨课程效果和统计显著性需要另外检验。',
  adapt:'第一次命中可能是第二个 4。若要找第一个 ≥ t 的位置，命中时还应继续收缩右边界。'
};
function nextLearningAction(key,d){
  const name=d?.archived?'回看本轮练习':d?.transferred?'继续独立迁移':d?.revealed?'继续核查 AI 建议':d?.prediction?'继续我的预判':'开始这项练习';
  return link(name,'learn/'+key,'compass','btn');
}
function practiceProject(key){
  if(!Object.hasOwn(abilities,key))return;
  newProject({frame:'A',verify:'B',argue:'C',adapt:'B'}[key]);
  const form=document.getElementById('newForm');form.elements.goal.value=key;
  const attempt=state.learningDrafts?.[key]?.archived;if(attempt)form.dataset.attempt=attempt;
}

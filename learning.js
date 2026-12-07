'use strict';

const abilities={
  frame:{name:'提出与界定问题',icon:'target',request:'请 AI 列出可比较的候选方向和各自的假设。',own:'选定研究对象、改变的条件和可观察的指标。',artifact:'一句别人也能据此设计实验的研究问题。',module:'focus'},
  verify:{name:'理解原理与验证',icon:'layers',request:'请 AI 解释关键代码、预测边界输入，并提出可能的失败原因。',own:'先预测，再用最小例子、日志或对照实验核实解释。',artifact:'一组预期与实测对照，以及差异的原因。',module:'fault'},
  argue:{name:'证据判断与表达',icon:'book',request:'请 AI 扮演审稿人，标出结论中最强的断言。',own:'回到原表、代码和原文，决定哪些措辞能保留。',artifact:'一条有出处、适用条件和限定语的主张。',module:'claim'},
  adapt:{name:'迁移与独立应用',icon:'compass',request:'请 AI 给出一个改变约束的情境，暂时收起提示。',own:'独立预测原方法会在哪里失效，重新设计检验。',artifact:'原条件、新条件和修改理由的对照记录。',module:'repeat'}
};
function abilityDetail(key){
  const a=abilities[key];
  return '<div class="ability-details">'+[['交给 AI',a.request],['我来判断',a.own],['留下的证据',a.artifact]].map(([label,text])=>'<div><small>'+label+'</small><p>'+text+'</p></div>').join('')+'</div>'+link('练习这项能力','learn/'+key,'','btn');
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
  return '<div id="learnDesk" data-case="'+key+'" class="wrap page learn-page">'+pageHead(item.course,item.title,'本次练习 · '+abilities[key].name,link('换一项能力','home/abilities','compass','btn secondary small'))+
    '<div class="learn-layout"><aside class="learn-source panel"><span class="overline">原始材料 · 教学案例</span><h2>'+item.source+'</h2><pre>'+esc(item.material)+'</pre></aside><section class="learn-work panel"><h2>先留下你的判断</h2><p>'+item.ask+'</p>'+
    (draft.revealed?'<blockquote>'+esc(draft.prediction)+'</blockquote>'+aiExchange(key,draft):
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
  }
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

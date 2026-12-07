'use strict';

const abilities={
  frame:{name:'提出与界定问题',icon:'target',request:'请 AI 列出可比较的候选方向和各自的假设。',own:'选定研究对象、改变的条件和可观察的指标。',artifact:'一句别人也能据此设计实验的研究问题。',module:'focus'},
  verify:{name:'理解原理与验证',icon:'layers',request:'请 AI 解释关键代码、预测边界输入，并提出可能的失败原因。',own:'先预测，再用最小例子、日志或对照实验核实解释。',artifact:'一组预期与实测对照，以及差异的原因。',module:'fault'},
  argue:{name:'证据判断与表达',icon:'book',request:'请 AI 扮演审稿人，标出结论中最强的断言。',own:'回到原表、代码和原文，决定哪些措辞能保留。',artifact:'一条有出处、适用条件和限定语的主张。',module:'claim'},
  adapt:{name:'迁移与独立应用',icon:'compass',request:'请 AI 给出一个改变约束的情境，暂时收起提示。',own:'独立预测原方法会在哪里失效，重新设计检验。',artifact:'原条件、新条件和修改理由的对照记录。',module:'repeat'}
};
function abilityDetail(key){
  const a=abilities[key];
  return '<div class="ability-details">'+[['交给 AI',a.request],['我来判断',a.own],['留下的证据',a.artifact]].map(([label,text])=>'<div><small>'+label+'</small><p>'+text+'</p></div>').join('')+'</div>'+link('练习这项能力','home/'+a.module,'','btn');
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

'use strict';

const stationCatalog = [
  ['focus','问题取景器','QUESTION DESIGN','把一个宽泛方向，收成一句可检验的问题。'],
  ['screen','摘要盲筛','READING ROOM','只看方法和材料，决定哪一篇值得精读。'],
  ['repeat','重复实验窗','REPEATABILITY','把一次高分放回多次运行里看。'],
  ['fault','复现排查','REPLICATION DESK','两次运行的差异，先查哪一项？'],
  ['claim','主张压力测试','CLAIM REVIEW','这句话，证据撑得住吗？'],
  ['budget','研究时间预算','TIME BUDGET','下一次组会前，你打算怎样用这段时间？'],
  ['pitch','90 秒组会排练','REHEARSAL','用 90 秒，讲清一次研究决定。']
];
const abstracts = [
  {code:'A',text:'比较同一课程中两种预处理顺序。两次运行使用相同样本划分和随机种子，分别报告准确率，并附预处理代码。',note:'划分、变换和指标可回查，适合用于比较预处理顺序。'},
  {code:'B',text:'汇总八门课程中学生对 AI 辅助编程的满意度。正文报告问卷均值，未收集模型或预处理流程的实验数据。',note:'材料回答的是使用体验，无法直接检验预处理顺序。'},
  {code:'C',text:'一个跨课程分类器取得了较高准确率。附录给出样本数量和部分参数，但没有说明标准化器是在划分前还是划分后拟合。',note:'需要补查数据处理脚本，才能判断它与研究问题是否匹配。'}
];
const runScores=[[89.1,90.2,88.8,90.4,89.6,90.1],[94.2,88.5,89.4,89.7,88.9,90.3]];
const configurations=[
  {label:'样本划分',reference:'固定测试集 v2',local:'固定测试集 v2',action:'保留测试集，记录其版本和样本清单。',isolated:'固定测试集 v2'},
  {label:'预处理',reference:'只在训练集拟合',local:'在全部样本拟合',action:'只改标准化器的拟合范围，沿用本机种子重跑，再比较同一测试集上的指标。',isolated:'只在训练集拟合'},
  {label:'随机种子',reference:'17',local:'42',action:'只把种子改为 17，保留本机处理流程，记录指标与原运行的差值。',isolated:'17'}
];
const claims=[
  {statement:'“这套预处理方法在所有课程里都有效。”',record:'只有课程 A 的一次随机划分，未在其他课程复测。',fits:0,reason:'可以报告课程 A 这次划分上的观察，推广到其他课程需要独立验证。'},
  {statement:'“在这三组配对运行中，方法 B 的平均准确率高于 A。”',record:'同一测试集上，A 的三次结果为 88%、89%、90%，B 为 89%、90%、91%。',fits:1,reason:'均值分别是 89% 和 90%，记录支持这个限定在三组运行内的描述。'},
  {statement:'“使用 AI 辅导导致学生分数提高。”',record:'学生自行选择是否使用辅导，数据只记录了期末成绩和使用情况。',fits:0,reason:'自选分组可能伴随基础水平等差异，现有材料只支持关联描述。'}
];
const stationDefaults={
 focus:{subject:'',factor:'',metric:''},screen:{page:0},
 repeat:{runs:1,interpretation:''},fault:{variable:1,prediction:''},
 claim:{example:0},budget:{total:120,reading:40,testing:50,writing:30},
 pitch:{question:'',evidence:'',boundary:''}
};
function stationDraft(id) {
  state.studio??={};
  return state.studio[id]??={...stationDefaults[id]};
}
function stationField(name,label,value,placeholder,area=false){
  return field(label,name,value,placeholder,area);
}
function numberField(name,label,value,max){
  return '<label class="field">'+label+'<input type="number" name="'+name+'" value="'+esc(value)+'" min="0" max="'+max+'" step="1"></label>';
}
function stationActions(id,label='保存到练习记录',extra=''){
  return '<div class="station-actions"><button type="button" class="btn" data-store="'+id+'">'+ic('book')+label+'</button>'+extra+'</div><div class="station-status" role="status"></div>';
}
function stationSection(id,description,content){
  const [,name,en,title]=stationCatalog.find(row=>row[0]===id);
  return '<section id="'+id+'" class="obs-section field-station station-'+id+'"><div class="obs-wrap">'+
    '<div class="station-heading">'+miniature(id)+'<div class="station-name"><span class="overline">'+en+' / '+name+'</span><h2>'+title+'</h2></div><p>'+description+'</p></div>'+
    '<div class="station-surface">'+content+'</div></div></section>';
}
function focusQuestion(d){
  if(![d.subject,d.factor,d.metric].every(v=>v.trim()))return '';
  return '在'+d.subject.trim()+'中，'+d.factor.trim()+'会怎样影响'+d.metric.trim()+'？';
}
function focusStation(){
  const d=stationDraft('focus');
  return stationSection('focus','先界定研究对象、比较条件和观察指标，再带着问题启动一个项目。',
    '<div class="station-columns"><div class="station-inputs">'+
    stationField('subject','研究对象',d.subject,'例如，同一门课的自动评分作业')+
    stationField('factor','要比较的条件',d.factor,'例如，划分前后拟合标准化器')+
    stationField('metric','观察指标',d.metric,'例如，独立测试集上的准确率')+'</div>'+
    '<div class="focal-preview"><div class="focal-rings" aria-hidden="true"><i></i><i></i><i></i></div><div class="focal-copy"><span>我的研究问题</span><p data-live="focus"></p></div></div></div>'+
    stationActions('focus','保存研究问题','<button class="btn secondary" data-focus-project>用这个问题建项</button>'));
}
const decisions=['纳入精读','待补材料','排除'];
function screenPaper(d) {
  const i=Number(d.page),item=abstracts[i],choice=d['decision'+i];
  return '<div class="paper-meta"><span>教学摘要 · '+item.code+'</span><span>'+String(i+1).padStart(2,'0')+' / 03</span></div>'+
    '<h3>这份材料能回答筛选问题吗？</h3><blockquote>'+item.text+'</blockquote>'+
    '<div class="station-switch">'+decisions.map(x=>'<button data-decision="'+x+'" aria-pressed="'+(choice===x)+'">'+x+'</button>').join('')+'</div>'+
    stationField('reason'+i,'筛选理由',d['reason'+i]||'','记下材料中决定你取舍的那一点。')+
    '<details class="reading-hint"><summary>对照方法提示</summary><p>'+item.note+'</p></details>';
}
function screenStation(){
  const d=stationDraft('screen');
  return stationSection('screen','筛选问题是“预处理顺序是否影响课程分类准确率”。三段摘要均为教学示例，你可以给出不同取舍。',
    '<div class="screen-layout"><div class="paper-stack"><div id="screenPaper">'+screenPaper(d)+'</div></div><aside class="screen-index"><h3>我的筛选表</h3><div id="screenIndex"></div><p>点选任一摘要可以回看、修改理由。</p></aside></div>'+stationActions('screen','保存三篇筛选结果'));
}
function mean(v){return v.reduce((a,b)=>a+b,0)/v.length}
function runPlot(n){
  const x=i=>46+i*47,y=v=>146-(v-87)*15;
  let shapes='';
  for(const v of [88,90,92,94])shapes+='<line x1="40" x2="297" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#d9e6e0"/><text x="31" y="'+(y(v)+4)+'" text-anchor="end">'+v+'</text>';
  for(let i=0;i<6;i++)shapes+='<text x="'+x(i)+'" y="165" text-anchor="middle">'+(i+1)+'</text>';
  runScores.forEach((scores,k)=>{
    const pts=scores.slice(0,n).map((v,i)=>x(i)+','+y(v)).join(' ');
    const color=k?'#24684e':'#536c8c';
    shapes+='<polyline points="'+pts+'" fill="none" stroke="'+color+'" stroke-width="2.5" '+(k?'':'stroke-dasharray="5 4"')+'/>';
    scores.slice(0,n).forEach((v,i)=>{shapes+= k?'<circle cx="'+x(i)+'" cy="'+y(v)+'" r="4" fill="'+color+'"/>':'<rect x="'+(x(i)-3.5)+'" y="'+(y(v)-3.5)+'" width="7" height="7" fill="'+color+'"/>';});
  });
  return '<svg class="run-chart" viewBox="0 0 318 183" role="img" aria-label="同一测试集上的重复实验，当前展示前 '+n+' 次运行"><g font-family="monospace" font-size="11" fill="#52605d">'+shapes+'</g></svg>';
}
function repeatStation(){
  const d=stationDraft('repeat');
  return stationSection('repeat','两个方法使用同一个测试集和相同的六个种子。按记录顺序增加运行次数，观察均值如何变化。',
    '<div class="station-columns"><div class="plot-panel"><div class="paper-meta"><span>准确率（%）</span><span>教学数据</span></div><div id="runPlot"></div><div class="plot-legend">■ 方法 A　 ● 方法 B　 ·　 横轴为运行次序</div><details class="raw-runs"><summary>查看纳入的原始数值</summary><table><thead><tr><th>运行</th><th>方法 A</th><th>方法 B</th></tr></thead><tbody id="runRows"></tbody></table></details></div>'+
    '<div class="station-inputs"><label class="field">纳入前 <output id="runCount">'+d.runs+'</output> 次运行<input type="range" min="1" max="6" step="1" name="runs" value="'+esc(d.runs)+'" aria-label="纳入运行次数"></label><div class="pair-readout" data-live="repeat"></div>'+
    stationField('interpretation','我会怎样改写对模型的评价',d.interpretation,'比较单次与多次结果，说明证据的边界。',true)+'</div></div>'+stationActions('repeat','保存实验观察'));
}
function faultStation(){
  const d=stationDraft('fault');
  return stationSection('fault','原文与本机运行有两项设定不一致。选择一个变量，只改变这一项，得到下一次排查方案。',
    '<div class="config-table"><table><thead><tr><th>实验设定</th><th>原文记录</th><th>本机记录</th><th>下一次运行</th></tr></thead><tbody>'+configurations.map((x,i)=>'<tr><th>'+x.label+'</th><td>'+x.reference+'</td><td>'+x.local+'</td><td data-config="'+i+'"></td></tr>').join('')+'</tbody></table></div>'+
    '<div class="station-columns fault-controls"><div><label class="field">选择要对齐的变量<select name="variable">'+configurations.map((x,i)=>'<option value="'+i+'" '+(i===Number(d.variable)?'selected':'')+'>'+x.label+'</option>').join('')+'</select></label><p data-live="fault"></p></div>'+
    stationField('prediction','运行之前，写下预期',d.prediction,'如果差异来自这项设定，我预计会看到……',true)+'</div>'+stationActions('fault','保存排查方案'));
}
function claimCase(d){
  const i=Number(d.example),c=claims[i],selected=d['verdict'+i];
  return '<div class="claim-pair"><div><span class="overline">待审主张</span><blockquote>'+c.statement+'</blockquote></div><div><span class="overline">现有证据</span><p>'+c.record+'</p></div></div>'+
    '<div class="station-inputs"><div class="station-switch">'+['需要收窄','证据支持'].map((x,k)=>'<button data-verdict="'+k+'" aria-pressed="'+(selected===k)+'">'+x+'</button>').join('')+'</div>'+
    '<p class="verdict-feedback" aria-live="polite">'+(selected===undefined?'选出你的判断，再对照材料。':(selected===c.fits?'判断一致。':'再看适用范围。')+c.reason)+'</p>'+
    stationField('rewrite'+i,'写下你愿意在组会上使用的表述',d['rewrite'+i]||'','保留必要的数据和适用条件。',true)+'</div>';
}
function claimStation(){
  const d=stationDraft('claim');
  return stationSection('claim','把结论和材料放在一起，判断是否越界，再亲手改写一遍。',
    '<div class="case-tabs">'+['泛化边界','组内比较','因果解释'].map((s,i)=>'<button data-case="'+i+'" aria-pressed="'+(i===Number(d.example))+'">'+s+'</button>').join('')+'</div><div id="claimCase">'+claimCase(d)+'</div>'+stationActions('claim','保存当前主张评审'));
}
function budgetStation(){
  const d=stationDraft('budget');
  return stationSection('budget','用分钟分配阅读、验证和表达时间。先给最需要核查的环节留出空间，再保存安排。',
    '<div class="budget-board"><div class="budget-lead">'+numberField('total','可用时间（分钟）',d.total,1440)+'<strong data-live="budget"></strong></div>'+
    '<div class="budget-meter" aria-hidden="true"><i></i><i></i><i></i></div><div class="budget-inputs">'+
    [['reading','阅读'],['testing','验证'],['writing','表达']].map(([k,s])=>numberField(k,s+'（分钟）',d[k],1440)).join('')+'</div></div>'+stationActions('budget','保存本次时间安排'));
}
const pitchParts=[['question','问题',20],['evidence','证据',45],['boundary','边界与下一步',25]];
function pitchStation(){
  const d=stationDraft('pitch');
  return stationSection('pitch','按照问题、证据和边界排一遍讲述顺序。计时器会在下一段开始时切换提示。',
    '<div class="rehearsal"><aside class="timer-panel"><span>本轮剩余</span><output id="pitchClock" aria-label="剩余排练时间">01:30</output><strong id="pitchPhase">问题</strong>'+
    '<div class="station-switch"><button data-timer="toggle">开始计时</button><button data-timer="reset">重新计时</button></div></aside>'+
    '<div class="pitch-notes">'+pitchParts.map(([key,title,seconds])=>'<div data-phase="'+key+'">'+stationField(key,title+' · '+seconds+' 秒',d[key],'写下这一段最想让听众记住的一句话。')+'</div>').join('')+'</div></div>'+stationActions('pitch','保存排练提纲'));
}

function mountStations(root, signal) {
  const byId=id=>root.querySelector('#'+id);
  const live=id=>root.querySelector('[data-live="'+id+'"]');
  const d=stationDraft;
  const timeKeys=['reading','testing','writing'];
  const rehearsal=d('pitch');
  let elapsed=Number(rehearsal.elapsed)||0, started=rehearsal.started??null, tick=0;
  function rememberClock(){rehearsal.elapsed=elapsed;rehearsal.started=started;save();}
  function clockSeconds(){return Math.min(90,Math.floor(elapsed+(started===null?0:(Date.now()-started)/1000)));}
  function updateClock(){
    const seconds=clockSeconds(), left=90-seconds;
    byId('pitchClock').textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
    const stage=seconds<20?0:seconds<65?1:2;
    byId('pitchPhase').textContent=left?pitchParts[stage][1]:'排练结束';
    root.querySelectorAll('[data-phase]').forEach((el,i)=>el.classList.toggle('speaking',i===stage&&seconds<90));
    if(!left&&started!==null){stopTimer();elapsed=90;rememberClock();}
    root.querySelector('[data-timer="toggle"]').textContent=started!==null?'暂停计时':seconds===90?'再练一遍':seconds?'继续计时':'开始计时';
  }
  function stopTimer(){if(started!==null)elapsed=Math.min(90,elapsed+(Date.now()-started)/1000);started=null;clearInterval(tick);}
  function refresh(id){
    const model=d(id);
    if(id==='focus')live(id).textContent=focusQuestion(model)||'填入三个条件，这里会拼出待修改的研究问题。';
    if(id==='screen'){
      byId('screenIndex').innerHTML=abstracts.map((s,i)=>'<button data-paper="'+i+'" aria-pressed="'+(Number(model.page)===i)+'"><span>'+s.code+'</span><b>教学摘要 '+s.code+'</b><small>'+esc(model['decision'+i]||'待读')+'</small></button>').join('');
    }
    if(id==='repeat'){
      const n=Number(model.runs);byId('runCount').textContent=n;byId('runPlot').innerHTML=runPlot(n);
      byId('runRows').innerHTML=runScores[0].slice(0,n).map((value,i)=>'<tr><th scope="row">'+(i+1)+'</th><td>'+value.toFixed(1)+'%</td><td>'+runScores[1][i].toFixed(1)+'%</td></tr>').join('');
      live(id).innerHTML=runScores.map((v,i)=>'<span>方法 '+(i?'B':'A')+' 均值<b>'+mean(v.slice(0,n)).toFixed(2)+'%</b></span>').join('');
    }
    if(id==='fault'){
      const selected=Number(model.variable);
      configurations.forEach((x,i)=>{const cell=root.querySelector('[data-config="'+i+'"]');cell.textContent=i===selected?x.isolated:x.local;cell.classList.toggle('changed',i===selected&&x.reference!==x.local);});
      live(id).textContent=selected===0?'两个记录的样本划分相同。选择一项不同的设定，可以形成有区分度的排查。':configurations[selected].action;
    }
    if(id==='budget'){
      const sum=timeKeys.reduce((s,k)=>s+Number(model[k]),0), total=Number(model.total),left=total-sum;
      live(id).textContent=left<0?'超出 '+(-left)+' 分钟':'余下 '+left+' 分钟';
      root.querySelectorAll('.budget-meter i').forEach((el,i)=>el.style.width=Math.max(0,Number(model[timeKeys[i]])/Math.max(total,sum,1)*100)+'%');
    }
  }
  function report(id){
    const m=d(id), result=(body,title)=>({body,title:title||stationCatalog.find(x=>x[0]===id)[1]});
    if(id==='focus')return focusQuestion(m)?result(focusQuestion(m)):null;
    if(id==='screen')return abstracts.every((a,i)=>m['decision'+i]&&m['reason'+i]?.trim())?result(abstracts.map((a,i)=>'摘要 '+a.code+'　'+m['decision'+i]+'\n'+m['reason'+i]).join('\n\n')):null;
    if(id==='repeat'){
      const n=Number(m.runs);
      if(!m.interpretation.trim())return null;
      const rows=runScores[0].slice(0,n).map((v,i)=>'第 '+(i+1)+' 次　A '+v.toFixed(1)+'% ／ B '+runScores[1][i].toFixed(1)+'%');
      const averages='均值 A '+mean(runScores[0].slice(0,n)).toFixed(2)+'%，B '+mean(runScores[1].slice(0,n)).toFixed(2)+'%。';
      return result(['同一测试集，前 '+n+' 次配对运行。'+averages,...rows,m.interpretation].join('\n'));
    }
    if(id==='fault'){const c=configurations[Number(m.variable)];return Number(m.variable)!==0&&m.prediction.trim()?result(c.label+'　'+c.local+' → '+c.isolated+'\n验证安排　'+c.action+'\n预期　'+m.prediction):null;}
    if(id==='claim'){const i=Number(m.example);return m['verdict'+i]!==undefined&&m['rewrite'+i]?.trim()?result(claims[i].statement+'\n材料　'+claims[i].record+'\n我的判断　'+['需要收窄','证据支持'][m['verdict'+i]]+'\n改写　'+m['rewrite'+i]):null;}
    if(id==='budget'){
      const valid=['total',...timeKeys].every(k=>String(m[k]).trim()!==''&&Number.isInteger(Number(m[k]))&&Number(m[k])>=0&&Number(m[k])<=1440);
      const sum=timeKeys.reduce((a,k)=>a+Number(m[k]),0);return valid&&sum>0&&sum<=Number(m.total)?result('可用 '+m.total+' 分钟，阅读 '+m.reading+' 分钟，验证 '+m.testing+' 分钟，表达 '+m.writing+' 分钟。机动时间 '+(m.total-sum)+' 分钟。'):null;
    }
    if(id==='pitch')return pitchParts.every(([k])=>m[k].trim())?result(pitchParts.map(([k,n,s])=>n+'（'+s+' 秒）　'+m[k]).join('\n')+'\n本轮实际计时　'+clockSeconds()+' 秒'):null;
  }
  const instructions={focus:'请填全研究对象、比较条件和观察指标。',screen:'请为三段摘要逐一选择取舍并填写理由。',repeat:'请写下你对这些运行结果的解释。',fault:'请选择一项有差异的设定，并写下预期结果。',claim:'请给出判断并写下自己的表述。',budget:'请输入 0 到 1440 的整数分钟，分配至少一分钟，并控制在可用时间内。',pitch:'请为问题、证据、边界各写一句提纲。'};
  function status(id,message){byId(id).querySelector('.station-status').textContent=message;}
  root.addEventListener('input',e=>{
    const section=e.target.closest('.field-station');if(!section||!e.target.name)return;
    state.studioLast={id:section.id,field:e.target.name};
    d(section.id)[e.target.name]=e.target.value;save();status(section.id,'');
    if(['focus','runs','variable','budget'].includes(section.id)||['runs','variable'].includes(e.target.name))refresh(section.id);
  },{signal});
  root.addEventListener('click',e=>{
    const b=e.target.closest('button'),section=b?.closest('.field-station');if(!section)return;
    const id=section.id,m=d(id);
    if(!b.hasAttribute('data-store')&&state.studioLast?.id!==id){state.studioLast={id};save();}
    if(b.hasAttribute('data-store')){
      const outcome=report(id);
      if(!outcome){
        status(id,instructions[id]);
        if(id==='screen'){
          const missing=abstracts.findIndex((a,i)=>!m['decision'+i]||!m['reason'+i]?.trim());
          const jump=document.createElement('button');jump.className='flat';jump.dataset.paper=missing;
          jump.textContent='补写摘要 '+abstracts[missing].code;byId(id).querySelector('.station-status').append(jump);
        }
        return;
      }
      let record=state.practice.find(x=>x.station===id&&x.title===outcome.title&&x.body===outcome.body);
      if(!record){record={...outcome,station:id,date:today()};state.practice.unshift(record);}
      record.id??=uid();
      if(state.studioLast?.id!==id)state.studioLast={id};
      save();
      status(id,'已保存到练习记录。');
      byId(id).querySelector('.station-status').insertAdjacentHTML('beforeend',link('打开这条记录 ↗','tools/record/'+record.id,'','flat'));
      byId('practiceJournal').innerHTML=practiceJournal();
      return;
    }
    if(b.hasAttribute('data-focus-project')){
      const q=focusQuestion(m);if(!q){status(id,instructions[id]);return;}
      newProject('A');const name=document.querySelector('#newForm [name=name]');name.value=q;name.focus();return;
    }
    if(b.hasAttribute('data-paper')||b.hasAttribute('data-decision')){
      if(b.hasAttribute('data-paper'))m.page=Number(b.dataset.paper);else m['decision'+m.page]=b.dataset.decision;
      save();byId('screenPaper').innerHTML=screenPaper(m);refresh('screen');status(id,'');
      const dest=b.hasAttribute('data-paper')?byId('screenPaper').querySelector('[data-decision]'):byId('screenPaper').querySelector('input');dest?.focus({preventScroll:true});return;
    }
    if(b.hasAttribute('data-case')||b.hasAttribute('data-verdict')){
      if(b.hasAttribute('data-case'))m.example=Number(b.dataset.case);else m['verdict'+m.example]=Number(b.dataset.verdict);
      save();byId('claimCase').innerHTML=claimCase(m);status(id,'');
      root.querySelectorAll('[data-case]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.case)===Number(m.example))));
      if(b.hasAttribute('data-verdict'))byId('claimCase').querySelector('[data-verdict="'+b.dataset.verdict+'"]').focus({preventScroll:true});return;
    }
    if(b.dataset.timer){
      if(b.dataset.timer==='reset'){stopTimer();elapsed=0;}else if(started!==null)stopTimer();else{if(elapsed>=90)elapsed=0;started=Date.now();tick=setInterval(updateClock,250);}
      rememberClock();updateClock();
    }
  },{signal});
  if(started!==null)tick=setInterval(updateClock,250);
  signal.addEventListener('abort',()=>clearInterval(tick),{once:true});
  ['focus','screen','repeat','fault','budget'].forEach(refresh);updateClock();mountSpecimens(root,signal);
}

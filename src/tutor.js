import {scaffold} from './guide-model.js'
const nowGuide=()=>units[idx]
const book=()=>{
  const a=db.guided??={}
  return a[q.id]??={pos:0,entries:{},reflection:'',personal:[]}
}
const activeStep=()=>nowGuide().steps[book().pos]
const response=()=>book().entries[book().pos]??={}
const rich=s=>String(s||'').split('~').map((v,i)=>i%2?'<code>'+esc(v)+'</code>':esc(v)).join('')
const para=s=>String(s).split(/(?<!\|)\|(?!\|)/).map(p=>'<p>'+rich(p)+'</p>').join('')
const anchorName=s=>s.length>19?s.slice(0,18)+'…':s
let labRunning=false,labSerial=0
function guideSidebar(){
  const n=book().pos,steps=nowGuide().steps
  let s=sidebar()
  const entry='data-course="'+idx+'"'
  const pos=s.indexOf('</button>',s.indexOf(entry))+9
  const inner='<nav class="stepnav" aria-label="本节学习步骤">'+steps.map((step,i)=>'<button data-lessonstep="'+i+'" class="'+(n===i?'at':'')+(step.deeper?' deepened':'')+'" title="'+esc(step.title)+'"><i>'+(book().entries[i]?.ok?ic('ok'):(i+1))+'</i><span>'+esc(step.title)+'</span></button>').join('')+
    '<button data-lessonstep="'+steps.length+'" class="'+(n===steps.length?'at':'')+'"><i>'+ic('text')+'</i><span>用自己的话讲一次</span></button></nav>'
  return s.slice(0,pos)+inner+s.slice(pos)
}
function guideArtifact(show){
  if(show?.views)return '<div id="scene"></div>'
  if(show==='@scene')return '<div id="scene"></div>'
  if(show==='@main')return '<div class="guide-code numbered">'+q.example.src.split('\n').map((s,i)=>'<pre class="'+(i===2?'hl':'')+'"><i>'+(i+1)+'</i>'+paintCode(s)+'</pre>').join('')+'</div>'
  if(show==='@flow')return '<div class="pipe-demo"><div class="guide-code"><pre>'+paintCode('System.out.println("晚上好");')+'</pre></div><div class="compile-steps"><div><b>① 写下指令</b><small>Main.java 源代码</small></div>'+ic('arrow')+'<div><b>② 编译检查</b><small>生成 Main.class</small></div>'+ic('arrow')+'<div><b>③ 执行指令</b><small>屏幕上显示“晚上好”</small></div></div></div>'
  if(typeof show==='string')return '<div class="guide-code"><pre>'+paintCode(show)+'</pre></div>'
  if(show?.heads)return '<div class="learn-table"><table><thead><tr>'+show.heads.map(s=>'<th>'+esc(s)+'</th>').join('')+'</tr></thead><tbody>'+show.rows.map(row=>'<tr>'+row.map(s=>'<td>'+esc(s)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
  if(show?.labels)return '<div class="compare">'+[show.left,show.right].map((v,i)=>'<div class="guide-code"><div class="viz-label">'+ic('code')+esc(show.labels[i])+'</div><pre>'+paintCode(v)+'</pre></div>').join('')+'</div>'
  return ''
}
function microResult(){
  const a=response(),s=activeStep()
  if(!s)return ''
  if(!a.tried)return ''
  if(s.type==='lab'){
    if(!a.result)return ''
    const first=a.result,done=!!a.ok
    return '<section class="micro-feedback '+(done?'positive':'repair')+'"><strong>'+ic(done?'pass':'hint')+esc(first.title)+'</strong><p>'+rich(first.detail)+'</p>'+
      (first.show?'<div class="diff-mini"><div><small>这次输入</small><pre>'+esc(first.input||'无需输入')+'</pre></div><div><small>希望得到</small><pre>'+esc(first.target||'不输出')+'</pre></div><div><small>实际得到</small><pre>'+esc(first.actual||'没有输出')+'</pre></div></div>':'')+
      actualArtifact(labArtifacts.get(first),true)+(first.err?linkCoach(first.err)+'<details><summary>编译器和运行环境的原始消息</summary><pre>'+esc(first.err)+'</pre></details>':'')+
      (first.line?btn('focusLab','回到第 '+first.line+' 行','goto','link'):'')+'</section>'
  }
  const opt=s.type==='choose'?s.answers[a.choice]:null
  const detail=opt?opt.why:(a.ok?s.why:s.miss)
  return '<section class="micro-feedback '+(a.ok?'positive':'repair')+'" aria-live="polite"><strong>'+ic(a.ok?'pass':'hint')+(a.ok?(a.missed?'这次想通了':'判断正确'):'我们换个角度想一想')+'</strong><p>'+rich(detail)+'</p>'+
    (!a.ok?btn('againStep','我再试一次','again','link'):'')+'</section>'
}
function guidedOptions(){
  const a=response(),s=activeStep()
  if(!s)return ''
  let h=''
  if(s.type==='choose'){
    h='<div class="qa-options">'+s.answers.map((v,i)=>'<button data-guidechoice="'+i+'" class="'+(a.choice===i?(a.ok?'picked-right':'picked-wrong'):'')+'"><i>'+String.fromCharCode(65+i)+'</i><span>'+esc(v.value)+'</span>'+(a.choice===i?ic(a.ok?'pass':'fail'):'')+'</button>').join('')+'</div>'
  }else if(s.type==='write'){
    const lines=s.want.split('\n').length
    h='<div class="predict-input"><textarea id="studentValue" aria-label="我的预测" maxlength="260" spellcheck="false" rows="'+Math.min(5,lines)+'" placeholder="'+(lines>1?'按预期的顺序输入 '+lines+' 行结果':'在这里写下你的判断')+'">'+esc(a.text||'')+'</textarea>'+btn('judgeValue','看看我的答案','ok','button royal')+'</div>'
  }
  return '<h3 class="guide-prompt"><span>'+ic('pencil')+'</span>'+rich(s.prompt)+'</h3>'+h+'<div id="microFeedback">'+microResult()+'</div>'
}
function guidedLab(){
  const a=response(),s=activeStep(),value=a.text??s.initial
  const count=Math.min(11,Math.max(3,Math.max(s.initial.split('\n').length,s.solution.split('\n').length)+1))
  return '<div class="lab-box"><div class="lab-label"><span>'+ic('code')+'在这里动手</span><small>'+esc(s.label||'只写 main 里面的语句')+'</small>'+btn('resetLab','恢复','reset','lab-reset')+'</div>'+
    '<textarea id="studentCode" spellcheck="false" maxlength="4000" aria-label="随堂代码" rows="'+count+'" placeholder="在这里写下第一行 Java 代码">'+esc(value)+'</textarea>'+
    '<div class="lab-controls"><span>'+ic('terminal')+'用当前 JDK 验证</span>'+fullLaunch()+btn('runLab','运行这几行','play','button royal','id="runLab"')+'</div></div>'+
    '<div class="lab-extras"><details><summary>完整程序</summary><div class="guide-code"><pre id="labSource">'+paintCode(scaffold(value,s).source)+'</pre></div></details>'+
    '<details><summary>测试时会用到哪些数据？</summary>'+s.cases.map(([input,out])=>sample(input,out||'不输出')).join('')+'</details></div><div id="microFeedback">'+microResult()+'</div>'
}
function supportBlock(){
  const s=activeStep(),a=response()
  if(!s)return ''
  const possible=s.type==='choose'?s.answers.find(v=>v.ok).value:s.want
  const why=s.type==='choose'?s.answers.find(v=>v.ok).why:s.why
  return '<div class="support-links">'+btn('simpler',s.type==='lab'?'给我一些提示':'我没听懂，换个讲法','hint','textbtn')+
    askBtn(s.type==='lab'?'diagnose':'explain',s.type==='lab'?'问助教这段代码':'向助教追问','chat','textbtn')+(a.tried&&!a.ok?askBtn('similar','换题巩固','lab','textbtn'):'')+(a.missed||a.help?btn('demonstrate',s.type==='lab'?'看看怎么写':'带我推一遍','book','textbtn'):'')+'</div>'+
    (a.help?'<div class="another-way"><h4>'+ic('hint')+(s.type==='lab'?'只看下一步':'再举一个例子')+'</h4><p>'+rich(s.help)+'</p></div>':'')+
    (a.demo?'<div class="worked-out"><h4>跟着这条思路再做一次</h4>'+(s.type==='lab'?guideArtifact(s.solution):'<pre>'+esc(possible)+'</pre>')+'<p>'+rich(why)+'</p></div>':'')
}
function reflection(){
  const t=nowGuide(),a=book()
  return `<div class="teach-back"><p>试着先不看参考，用平时说话的方式解释。写一两句就可以，也可以先在心里讲一遍。</p>
    <div class="reflection-prompt">${esc(t.reflect)}</div>
    <textarea id="reflection" rows="4" maxlength="1500" placeholder="我会这样解释……" aria-label="我的解释">${esc(a.reflection||'')}</textarea>
    <div class="reflect-actions"><small>按节保存</small>${askBtn('reflect','请助教点评','chat')}${btn('seeModel',a.revealed?'收起参考':'对照一种讲法','book','button pale')}</div>
    <div id="myModel" ${a.revealed?'':'hidden'}><p>${rich(t.model)}</p><small>表达方式可以不同。对照看看，你有没有讲清楚原因？</small></div>
    <div class="self-rate"><h3>现在你能做到哪些？</h3>${t.checks.map((msg,i)=>'<label><input type="checkbox" data-rating="'+i+'" '+(a.personal?.[i]?'checked':'')+'><span>'+esc(msg)+'</span></label>').join('')}</div>${versionForLesson(q)}</div>`
}
function showFAQ(){
  const t=nowGuide()
  modal(q.title+' · 常见追问','<div class="answers">'+t.faq.map(([k,v],i)=>'<details '+(i===0?'open':'')+'><summary>'+ic('help')+esc(k)+ic('down')+'</summary><p>'+rich(v)+'</p></details>').join('')+'</div>'+btn('close','回到这一步','prev','button pale'))
}
function guideFooter(){
  const a=book(),n=a.pos,steps=nowGuide().steps
  return '<div class="tutor-controls">'+(n>0?btn('stepPrev','上一步','left','plain'):btn('notebook','记笔记','pencil','plain'))+
    '<div class="mini-route">'+steps.map((s,i)=>'<button class="'+(i===n?'here':a.entries[i]?.ok?'checked':'')+'" data-lessonstep="'+i+'" aria-label="第 '+(i+1)+' 步，'+esc(s.title)+'" title="'+esc(s.title)+'"><span></span></button>').join('')+'</div>'+
    (n>=steps.length?btn('example','打开完整例程'+ic('arrow'),'','button royal'):
      a.entries[n]?.ok?btn('stepNext',(n===steps.length-1?'回顾这一节':'下一步')+ic('arrow'),'','button royal'):'<div class="stepactions">'+btn('stepNext','先跳过','','plain')+btn('attempt',a.entries[n]?.tried?'再试一次':activeStep()?.type==='lab'?'动手写代码':'试着回答','pencil','button royal')+'</div>')+'</div>'
}
function renderTutor(){
  demoRun=null
  const a=book(),t=nowGuide()
  if(!Number.isInteger(a.pos)||a.pos<0||a.pos>t.steps.length)a.pos=0
  const n=a.pos,s=activeStep(),total=t.steps.length
  const oldSide=$('reader').querySelector('.reader-nav')?.scrollTop||0
  const chapter=q.id==='A'?'阶段项目':'第 '+q.id+' 节'
  $('reader').innerHTML=guideSidebar()+`<div class="tutor-window">
  <div class="paper-scroll scroll" id="guideScroll"><article class="paper guided">
    <div class="guide-top"><div>${chapter}　·　${esc(q.title)}</div><nav>${chapterButton()}${btn('words','本节术语','text','textbtn')}${btn('faq','常见追问','help','textbtn')}</nav></div>
    <div class="guide-head"><h1>${s?esc(s.title):'用自己的话讲一次'}</h1><span>${s?'第 '+(n+1)+' / '+total+' 步':'本节回顾'}</span></div>
    ${s?(inClass&&q.ch===10&&n===0?windowLink(true):'')+'<div class="guided-prose">'+para(s.body)+'</div>'+teachingGraphic(q.id,n)+guideArtifact(s.show)+experimentTools(s)+'<section id="micro" class="micro">'+(s.type==='lab'?guidedLab():guidedOptions())+'</section><div id="assistance">'+supportBlock()+'</div>':reflection()}
  </article></div>
  <div id="tutorFooter">${guideFooter()}</div></div>`
  if(s?.show==='@scene'||s?.show?.views)scene()
  const side=$('reader').querySelector('.reader-nav')
  side.scrollTop=oldSide
  const at=side.querySelector('.at')
  if(at){
    const r=at.getBoundingClientRect(),w=side.getBoundingClientRect()
    if(r.bottom>w.bottom-10||r.top<w.top+10)side.scrollTop+=r.top-w.top-95
  }
  bindGraphics();wireInputs()
}
function wireInputs(){
  const draft=$('studentValue')||$('studentCode')
  if(draft){
    draft.oninput=()=>{
      const a=response()
      a.text=draft.value;a.tried=false;a.result=null;a.ok=false;persist()
      const node=$('reader').querySelector('.stepnav .at i');if(node)node.textContent=book().pos+1
      $('microFeedback').innerHTML=''
      if($('labSource'))$('labSource').innerHTML=paintCode(scaffold(draft.value,activeStep()).source)
      $('tutorFooter').innerHTML=guideFooter()
    }
    draft.onkeydown=e=>{
      if(e.key==='Tab'&&draft.id==='studentCode'&&!e.shiftKey){
        e.preventDefault();draft.setRangeText('    ',draft.selectionStart,draft.selectionEnd,'end');draft.dispatchEvent(new Event('input'))
      }
      if(e.key==='Enter'&&!e.isComposing&&(e.ctrlKey||draft.id==='studentValue'&&!activeStep().want.includes('\n'))){
        e.preventDefault();draft.id==='studentCode'?runLab():judgeValue()
      }
    }
  }
  if($('reflection'))$('reflection').oninput=e=>{book().reflection=e.target.value;persist()}
  for(const item of document.querySelectorAll('[data-rating]'))item.onchange=()=>{book().personal[+item.dataset.rating]=item.checked;persist()}
}
const labArtifacts=new WeakMap()
function respond(correct,choice){
  const a=response()
  if(choice!==undefined)a.choice=choice
  a.ok=correct;a.tried=true;track(q.id,book().pos,correct)
  if(!correct)a.missed=(a.missed||0)+1
  if(correct){a.demo=false;a.help=false}
  persist()
  if(activeStep().type==='choose')$('micro').innerHTML=guidedOptions()
  else $('microFeedback').innerHTML=microResult()
  $('assistance').innerHTML=supportBlock()
  $('tutorFooter').innerHTML=guideFooter()
  const flag=$('reader').querySelector('.stepnav .at i')
  if(flag)flag.innerHTML=correct?ic('ok'):book().pos+1
  $('microFeedback').scrollIntoView({block:'nearest',behavior:'smooth'})
}
function judgeValue(){
  const inp=$('studentValue')
  if(!inp?.value.trim()){inp?.focus();return toast('先写下你的预测，或者点“换个讲法”。')}
  const v=norm(inp.value).trim(),s=activeStep()
  response().text=inp.value
  respond(v===s.want)
}
async function runLab(){
  if(labRunning)return
  if(!ready){
    if($('environment').disabled)return toast('正在准备 Java，请稍后再运行。')
    return jdkDialog()
  }
  const s=activeStep(),a=response(),v=$('studentCode').value
  if(!v.trim()){$('studentCode').focus();toast('先写一句代码，或者点下方的提示。');return}
  a.text=v;persist()
  const {source,offset}=scaffold(v,s)
  const n=++labSerial
  const run=$('runLab')
  run.disabled=true;run.innerHTML=ic('busy')+'运行中'
  $('microFeedback').innerHTML='<div class="running-mini">'+ic('busy')+' 正在用 JDK '+esc(version)+' 运行…'+btn('stopLab','停止','stop','link')+'</div>'
  labRunning=busy=true
  try{
    const result=await studio.run(s.cases.length===1?'run':'test',source,s.cases.map(c=>c[0]))
    if(n!==labSerial)return
    if(v!==$('studentCode')?.value){$('microFeedback').innerHTML='';return}
    if(result.error){a.result={title:'未能运行',detail:result.error};respond(false);return}
    const first=result.diagnostics?.find(d=>d.kind==='ERROR')
    if(!result.ok&&first){
      const line=Math.max(1,Math.min(v.split('\n').length,first.line-offset))
      a.result={title:'检查第 '+line+' 行',detail:advise(first,source),err:first.msg,line}
      respond(false);return
    }
    const failed=s.cases.findIndex(([input,out],i)=>!mark(result.runs[i],{out}))
    const i=failed===-1?0:failed,r=result.runs[i],f=failure(r)
    const [input,target]=s.cases[i]
    if(f){
      const line=f.line?Math.max(1,Math.min(v.split('\n').length,f.line-offset)):0
      a.result={title:f.title+(line?' · 第 '+line+' 行':''),detail:f.text,err:f.raw?.slice(0,650),line}
    }else{
      a.result={title:failed<0?(s.cases.length>1?s.cases.length+' 组输入全部通过':'这几行写对了'):'能运行，先看看差别',detail:failed<0?s.why:difference(r.out,target)+' '+s.help,
        show:true,input,target,actual:r.out.slice(0,360)}
    }
    if(r&&a.result)labArtifacts.set(a.result,r)
    const techniqueHint=failed===-1?technique(q.id,source,s.title):''
    if(techniqueHint)a.result={title:'输出一致，请继续检查实现方式',detail:techniqueHint}
    respond(failed===-1&&!techniqueHint)
  }catch(err){
    if(n===labSerial){a.result={title:'运行遇到问题',detail:err.message};respond(false)}
  }finally{
    if(n===labSerial){labRunning=busy=false;run.disabled=false;run.innerHTML=ic('play')+'运行这几行'}
  }
}
async function guideCommand(k){
  if(k==='stopLab'){
    ++labSerial;await studio.stop();labRunning=busy=false;renderTutor();toast('已停止运行');return
  }
  if(labRunning)return toast('正在运行代码，请先等待结果或停止。')
  const a=book(),s=activeStep()
  switch(k){
    case 'faq':return showFAQ()
    case 'attempt':{
      const box=$('studentCode')||$('studentValue')
      if(box)box.focus({preventScroll:true})
      $('micro').scrollIntoView({block:'center',behavior:'smooth'})
      $('micro').classList.remove('remind');void $('micro').offsetHeight;$('micro').classList.add('remind')
      return
    }
    case 'stepNext':return changeStep(a.pos+1)
    case 'stepPrev':return changeStep(a.pos-1)
    case 'seeModel':a.revealed=!a.revealed;persist();$('myModel').hidden=!a.revealed
      $('reader').querySelector('[data-do=seeModel]').innerHTML=ic('book')+(a.revealed?'收起参考':'对照一种讲法');if(a.revealed)$('myModel').scrollIntoView({block:'nearest',behavior:'smooth'});return
    case 'simpler':case 'demonstrate':{
      const r=response(),prop=k==='simpler'?'help':'demo'
      r[prop]=!r[prop];persist();$('assistance').innerHTML=supportBlock()
      if(r[prop])$('assistance').lastElementChild?.scrollIntoView({block:'nearest',behavior:'smooth'})
      return
    }
    case 'againStep':{
      const r=response();delete r.choice;r.tried=false;r.ok=false;persist()
      $('micro').innerHTML=guidedOptions();wireInputs()
      $('micro').scrollIntoView({block:'nearest',behavior:'smooth'});$('studentValue')?.select();return
    }
    case 'judgeValue':return judgeValue()
    case 'runLab':return runLab()
    case 'resetLab':{
      const box=$('studentCode')
      if(box.value===s.initial)return
      return ask('恢复随堂代码','这一步会恢复成原来的示例，其他步骤和独立练习不受影响。',()=>{box.value=s.initial;box.dispatchEvent(new Event('input'));box.focus()})
    }
    case 'focusLab':{
      const area=$('studentCode'),line=response().result?.line||1,lines=area.value.split('\n')
      const start=lines.slice(0,line-1).reduce((a,v)=>a+v.length+1,0)
      area.focus();area.setSelectionRange(start,start+(lines[line-1]||'').length);return
    }
  }
}
function changeStep(n){
  if(busy)return toast('运行完成后就能继续。')
  const a=book()
  if(n<0||n>nowGuide().steps.length)return
  a.pos=n;slide=0;persist();renderTutor();syncMentor()
}
function cleanGuide(data){
  let result={}
  course.forEach((c,i)=>{
    const a=data?.[c.id]
    if(!a||typeof a!=='object')return
    const t=units[i]
    const out=result[c.id]={pos:Number.isInteger(a.pos)&&a.pos>=0&&a.pos<=t.steps.length?a.pos:0,entries:{},personal:t.checks.map((_,j)=>a.personal?.[j]===true),reflection:typeof a.reflection==='string'?a.reflection.slice(0,1500):'',revealed:a.revealed===true}
    t.steps.forEach((s,j)=>{
      const e=a.entries?.[j]
      if(!e||typeof e!=='object')return
      let fresh=out.entries[j]={help:!!e.help,demo:!!e.demo,missed:e.missed?1:0,ok:!!e.ok}
      if(s.type==='choose'&&Number.isInteger(e.choice)&&s.answers[e.choice]){
        fresh.choice=e.choice;fresh.tried=true;fresh.ok=s.answers[e.choice].ok
      }
      if(typeof e.text==='string')fresh.text=e.text.slice(0,4000)
    })
  })
  return result
}

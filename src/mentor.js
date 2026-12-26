import {readExercise,newId,cleanExtras,extraExercise} from './extra-tasks.js'
const mentorThreads=new Map()
const mentorUI={conf:null,open:false,busy:null,privacy:{lesson:true,history:true},selected:'',thread:'',mode:'ask'}
const newThread=()=>({rows:[],draft:'',request:'',level:1,mode:'ask',error:''})
const mentorKey=()=>screen==='home'?'home':q.id
const getThread=()=>{
 const id=mentorKey()
 if(!mentorThreads.has(id))mentorThreads.set(id,newThread())
 return mentorThreads.get(id)
}
const mentorLink=()=>course[idx]||course[0]
const askBtn=(name,title,icon='',cls='link',more='')=>'<button type="button" data-ai="'+name+'" class="'+cls+'" '+more+'>'+ic(icon)+title+'</button>'
const aiLessons=['跟着学','运行例程','动手练习','课后自测']
const levelNames=['巩固基础','同级变式','综合挑战']
const aiCut=(s,n)=>String(s??'').length>n?String(s).slice(0,n)+'\n…（已截短）':String(s??'')
const aiRemoveMarkers=s=>String(s||'').replaceAll('~','').replace(/(?<!\|)\|(?!\|)/g,'\n')
const aiPageTitle=()=>screen==='home'?'Java 学习路线':q.versionTask?'版本对照 · '+q.title:q.full?'课堂实验 · '+q.title:q.extra?'加练 · '+q.title:q.challenge?'挑战 · '+q.title:q.id+'　'+(screen==='read'?activeStep()?.title||'用自己的话讲一次':q.title)
const aiAtEditor=()=>['example','exercise'].includes(screen)
const aiAtLab=()=>screen==='read'&&activeStep()?.type==='lab'
const aiAtReflection=()=>screen==='read'&&!activeStep()
function aiLessonText(){
 if(screen==='home')return 'Java 研习室，零基础起步。章节顺序如下。\n'+chapters.map((v,i)=>(i+1)+'　'+v+'。'+overviews[i]).join('\n')
 const c=mentorLink(),u=units[idx]
 let info=c.id+' '+c.title+' · '+c.goal+'\n'+(q.challenge?'独立编程':aiLessons[lessonStage])
 if(inClass)info+='\n基础精讲 · '+c.ref.cn+' · 第 '+c.id+' 节'+'。术语　'+c.words.map(w=>w[0]).join('、')+'。用简体中文解释，并尽量使用此前课次已经介绍的概念。'
 if(screen==='read'){
   const s=activeStep()
   if(!s)return info+'\n复述题　'+u.reflect+'\n要点　'+u.checks.join('、')
   const f=s.show
   const ex=f?.views?f.views[slide]?.slice(1).join('\n'):f?.labels?[f.left,f.right].join('\n'):f?.heads?[f.heads,...f.rows].map(r=>r.join(' / ')).join('\n'):f==='@scene'?walk[idx]?.view(walk[idx]?.options[slide],slide)?.join('\n'):f==='@main'?c.example.src:f==='@flow'?'编译、运行':typeof f==='string'?f:''
   info+='\n当前步骤　'+s.title+'\n'+aiRemoveMarkers(s.body)
   if(ex)info+='\n课堂示例\n'+ex
   if(s.prompt)info+='\n题目　'+aiRemoveMarkers(s.prompt)
   if(s.answers)info+='\n选项　'+s.answers.map((v,j)=>String.fromCharCode(65+j)+' '+v.value).join(' / ')
   if(s.type==='lab')info+='\n题面中的初始代码（未含学员的修改）\n'+scaffold(s.initial,s).source+'\n首组输入、期望输出\n'+JSON.stringify(s.cases[0])
 }else if(screen==='example')info+='\n例程要点\n'+c.points.map(p=>'第 '+p.line+' 行 '+p.title+'　'+p.desc).join('\n')+'\n课堂原始例程（未含修改）\n'+c.example.src+'\n示例输入　'+c.example.input
 else if(screen==='exercise')info+='\n'+q.title+'\n'+q.brief+'\n'+q.format+'\n样例输入　'+q.cases[0].input+'\n样例期望　'+q.cases[0].out
 else info+='\n自测题　'+c.review[0]+'\n选项　'+c.review[1].join(' / ')
 return aiCut(info,6400)
}
function aiMyWork(useSelection){
 if(useSelection&&mentorUI.selected)return '学员选中的片段\n'+aiCut(mentorUI.selected,5500)
 if(aiAtEditor()){
    const sel=ed.view.state.selection.main
    const code=ed.text().split('\n')
    const line=ed.view.state.doc.lineAt(sel.head).number
    const src=code.map((s,i)=>(i+1)+'　'+s).join('\n')
    if(src.length<=11500)return '学员当前源码，前缀为行号\n'+src
    let lo=Math.max(0,line-26),hi=Math.min(code.length,line+42)
    return '第 '+(lo+1)+' 至 '+hi+' 行附近的代码（较长，已摘录）\n'+aiCut(src.split('\n').slice(lo,hi).join('\n'),11400)
 }
 if(aiAtLab())return '学员当前的完整随堂代码\n'+scaffold($('studentCode')?.value??'',activeStep()).source
 if(aiAtReflection())return '学员本次复述\n'+($('reflection')?.value||'（未填写）')
 if(screen==='read'){
    const s=activeStep(),a=response()
    return '学员本次作答\n'+(s.type==='choose'?s.answers[a.choice]?.value||'未选':a.text||'未填写')
 }
 if(screen==='review')return '学员所选答案\n'+(q.review[1][db.quiz[q.id]]||'没有选择')
 return ''
}
function aiEvidence(){
 if(aiAtLab()){
   const r=response().result
   if(!r)return ''
   return [r.title,r.detail,r.err,r.show?'输入　'+r.input+'\n期望　'+r.target+'\n实际　'+r.actual:''].filter(Boolean).join('\n')
 }
 if(!aiAtEditor())return ''
 const lines=diag.slice(0,4).map(d=>'第 '+d.line+' 行 '+d.kind+'　'+d.msg)
 const run=last?.runs?.[selected]
 if(run){
   const t=last.test?q.cases[selected]:null
   lines.push('本次输入　'+aiCut(t?t.input:last.input,540))
   if(t)lines.push('期望　'+aiCut(t.out,540))
   lines.push('实际　'+aiCut(run.out,540))
   if(run.err)lines.push('异常或警告　'+aiCut(run.err,840))
   if(trace?.steps?.[frame]){
     const f=describe(trace,frame,ed.text())
     lines.push('正在回放第 '+(frame+1)+' 步，第 '+f.s.line+' 行，'+f.note,'本步变量　'+aiCut(JSON.stringify(f.vars),630))
   }
 }
 return lines.join('\n')
}
function aiHistory(t){
 const pairs=t.rows.filter(r=>r.kind==='ask'&&r.answer&&!r.partial)
 let size=0,result=[]
 for(const r of pairs.slice(-5).reverse()){
   const a=aiCut(r.answer,3600)
   size+=r.question.length+a.length
   if(size>12000)break
   result.unshift({role:'user',content:r.question},{role:'assistant',content:a})
 }
 return result
}
function mentorPacket(t){
 const has=k=>!!$('sendAI'+k)?.checked
 const task=t.mode==='task'
 const question=task?('出一道'+levelNames[t.level]+'编程题。'+(t.request.trim()||'围绕当前课堂内容，换一个应用场景，重点检查能否独立运用。')):t.draft.trim()
 const parts=[]
 if(has('Lesson'))parts.push(aiLessonText()+'\n当前 JDK　'+(version||'未就绪，按 Java 8'))
 if(has('Progress'))parts.push(studyDigest())
 if(has('Mine')&&screen!=='home')parts.push(aiCut(aiMyWork(false),11500))
 if(has('Select'))parts.push(aiMyWork(true))
 if(has('Result'))parts.push('编译与运行记录\n'+(aiCut(aiEvidence(),3400)||'本次没有可用的诊断或运行数据。'))
 const history=has('History')?aiHistory(t):[]
 return {context:aiCut(parts.filter(Boolean).join('\n\n'),23950),history,question}
}
function aiCheck(k,label,value=false,title=''){
 return '<label title="'+esc(title||label)+'"><input id="sendAI'+k+'" type="checkbox" '+(value?'checked':'')+'>'+label+'</label>'
}
function mentorPreview(){
 const p=mentorPacket(getThread()),conf=mentorUI.conf
 const dest=conf?.active?conf.base+'/chat/completions':'尚未接入模型'
 const parts=[['本轮问题',p.question||'还未输入'],['附带材料',p.context||'无'],...p.history.map((v,i)=>['上文 '+(Math.floor(i/2)+1)+'　'+(v.role==='user'?'我':'助教'),v.content])]
 modal('发送内容预览','<div class="ai-privacy"><div class="ai-site">'+ic('shield')+'<div><strong>'+esc(conf?.model||'未选择模型')+'</strong><small>'+esc(dest)+'</small></div></div><p>下方是要共享的学习内容。另有固定的教学或出题说明。密钥仅用于接口鉴权。可关闭上文，避免发送之前回答中引用过的片段。</p>'+parts.map(([a,b])=>'<h4>'+esc(a)+'</h4><pre>'+esc(b)+'</pre>').join('')+'<div class="dialogactions">'+btn('close','回到提问','prev','button royal')+'</div></div>','mentor-dialog')
}
function aiFormat(text){
 // Deliberately small Markdown subset. No raw HTML, URLs, remote images or executable actions.
 const inline=v=>esc(v).replace(/`([^`\n]{1,240})`/g,'<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>')
 const pieces=String(text).split('```')
 return pieces.map((v,i)=>{
   if(i%2){
     const code=v.replace(/^[a-z0-9+#_.-]{0,20}[ \t]*\r?\n/i,'').replace(/\n$/,'')
     return '<div class="ai-code"><header>'+ic('code')+'代码片段'+askBtn('copy','复制','copy')+'</header><pre>'+esc(code)+'</pre></div>'
   }
   return v.trim().split(/\n/).map(l=>{
     if(!l.trim())return '<div class="ai-break"></div>'
     if(/^#{1,5}\s/.test(l))return '<h4>'+inline(l.replace(/^#+\s+/,''))+'</h4>'
     if(/^\s*[-*]\s/.test(l))return '<p class="ai-li">'+inline(l.replace(/^\s*[-*]\s+/,''))+'</p>'
     return '<p>'+inline(l)+'</p>'
   }).join('')
 }).join('')
}
function aiMarker(text,active){
 return '<span class="ai-indicator '+(active?'connected':'')+'"><i></i>'+esc(text)+'</span>'
}
function aiMessage(r,n){
 const detail=r.task?'<section class="ai-received"><span>'+ic('lab')+'已出题 · '+levelNames[r.task.level]+'</span><h3>'+esc(r.task.title)+'</h3><p>'+esc(r.task.brief)+'</p><small>'+r.task.cases.length+' 组测试　·　打开前请核对期望值</small>'+askBtn('inspect',(db.extras?.some(x=>x.id===r.task.id)?'回到加练':'核对题目并练习')+ic('right'),'','button pale','data-n="'+n+'"')+'</section>':
    '<div class="ai-answer">'+aiFormat(r.answer)+(r.partial?'<p class="ai-muted">生成提前结束，未加入后续上下文。</p>':'')+'</div>'
 const u=r.usage
 return '<article class="ai-turn"><div class="ai-question">'+esc(r.question)+'</div><div class="ai-author">'+ic('spark')+'<span>'+esc(r.model)+'</span></div>'+detail+
  '<div class="ai-row-tools">'+(r.pin&&r.pin.key===key&&r.pin.rev===editNo?askBtn('toSource','定位第 '+r.pin.line+' 行','goto','link','data-n="'+n+'"'):'')+(!r.task?askBtn('saveNote','记到本节','pencil','link','data-n="'+n+'"')+askBtn('copyAll','复制','copy','link','data-n="'+n+'"'):'')+
    (u&&(u.input||u.output)?'<small title="输入 '+u.input+' · 输出 '+u.output+' · 缓存命中 '+u.cached+'">'+(u.input+u.output)+' tokens</small>':'')+'</div></article>'
}
function aiRows(t,scroll=true){
 const log=$('aiLog')
 if(!log)return
 const config=mentorUI.conf
 const current=mentorUI.busy
 let content=''
 if(!config?.active){
   content='<section class="ai-welcome"><div class="ai-emblem">'+ic('chat')+'</div><h3>在这一页，随时追问</h3><p>可以让助教换个例子、分析报错，或按当前知识点出一道能在编辑器里提交的新题。</p>'+
    askBtn('config','接入模型'+ic('arrow'),'','button royal')+'<small>支持 DeepSeek、通义千问、本机 Ollama 和自定义接口。未接入时，课堂和判题仍可离线使用。</small></section>'
 }else if(!t.rows.length&&current?.thread!==t){
   content='<section class="ai-welcome"><div class="ai-emblem">'+ic('chat')+'</div><h3>'+(screen==='home'?'从哪里开始学？':t.mode==='task'?'把刚学的内容用一次':'这里，哪一步还不清楚？')+'</h3><p>'+(t.mode==='task'?'指定情境、难度或想加强的知识。先核对题目和测试，再保存到“我的加练”。':'可以直接提问，也可以选一句作为开头。选好要附带的内容，确认后再发送。')+'</p></section>'
 }
 content+=t.rows.map(aiMessage).join('')
 if(current?.thread===t)content+='<article class="ai-turn"><div class="ai-question">'+esc(current.question)+'</div><div class="ai-author">'+ic('busy')+'<span>'+(current.kind==='task'?'正在准备题目和测试':'正在回答')+'</span></div><div class="ai-answer" id="aiStream">'+aiFormat(current.buffer.join(''))+'</div></article>'
 else if(current)content+='<div class="ai-notice">助教正在处理另一页的请求。'+askBtn('returnTo','回到提问处','prev')+'</div>'
 if(t.error)content+='<div class="ai-notice ai-problem">'+ic('info')+'<div>'+esc(t.error)+'</div></div>'
 log.innerHTML=content
 if(scroll)log.scrollTop=log.scrollHeight
}
function aiSuggestions(){
 if(screen==='home')return [['path','制定学习计划','我以前没编过程序。请按课程安排第一周的学习计划，列出每天要完成的小任务和自查方法。'],['how','怎么读代码','第一次看到 Java 程序，应该先从哪一行读起？给我一个小例子。']]
 const a=[['explain','换个例子','我还是没理解这一步。请先解释新术语，用一个不同的小例子带我手算一次，再出一道很短的预测题。']]
 if(aiAtEditor()||aiAtLab()){
   a.push(['diagnose','分析我的代码','请根据我附带的代码和本次结果，定位最早出现偏差的位置，讲清原因，先给一个修改提示。'])
   if(trace&&aiAtEditor())a.push(['trace','讲这一步','结合这一步的变量和代码，解释这一行的作用，并让我预测接下来的变化。'])
 }else if(aiAtReflection())a.push(['reflect','点评我的复述','请读我的复述，指出我已经讲对的地方、遗漏或含糊的条件，再用一个反例检验我是否真的理解。'])
 else a.push(['examine','考考我','先出一道关于本节的小问题，等我回答再点评。先不要展示答案。'])
 return a
}
function renderMentor(focus=false){
 if(!mentorUI.open)return
 const conf=mentorUI.conf,t=getThread(),task=t.mode==='task',running=!!mentorUI.busy
 const ready=!!conf?.active,selected=!!mentorUI.selected
 const inHome=screen==='home',mine=aiAtEditor()||aiAtLab()?'我的代码':aiAtReflection()?'我的复述':'我的答案'
 const here=mentorUI.thread===mentorKey()
 const kept=here?['Mine','Result','Select','Progress'].filter(k=>$('sendAI'+k)?.checked):[]
 mentorUI.thread=mentorKey()
 const panel=$('mentor')
 panel.innerHTML=`<header class="ai-heading"><span>${ic('spark')}AI 助教</span><div class="grow"></div>${askBtn('list','我的加练','lab','plain')}${askBtn('config','','settings','plain square','aria-label="模型设置" title="模型设置"')}${askBtn('hide','','close','plain square','aria-label="收起助教" title="收起助教 Esc"')}</header>
  <div class="ai-scope"><span>${ic(inHome?'book':'pin')}${esc(aiPageTitle())}</span>${t.rows.length&&!running?askBtn('clear','清空','reset','link'):''}</div>
  <div class="scroll" id="aiLog" role="log" aria-label="本节对话"></div>
  <div class="ai-dock">
   <div class="ai-mode">${askBtn('ask','随堂问答','chat',task?'':'chosen')}${askBtn('task','加一道编程题','pencil',task?'chosen':'')}</div>
   ${task?'<div class="ai-level">'+levelNames.map((v,i)=>askBtn('level',v,'',i===t.level?'sel':'','data-level="'+i+'"')).join('')+'</div>':'<div class="ai-suggest">'+aiSuggestions().map(([k,v])=>askBtn(k,v,'','')).join('')+'</div>'}
   <div class="ai-editor">
    <textarea id="aiQuestion" spellcheck="false" maxlength="${task?2420:3000}" aria-label="${task?'出题要求':'向助教提问'}" rows="3" placeholder="${task?'例如，换成统计车次，包含刚好等于门槛的输入。':'写下你的问题，Ctrl + Enter 发送'}">${esc(task?t.request:t.draft)}</textarea>
    <div class="ai-actionline">${askBtn('config',aiMarker(ready?conf.model:'设置模型',ready)+ic('down'),'','ai-model','title="'+esc(conf?.base||'')+'"')}${running?askBtn('abort','停止','stop','button secondary'):askBtn(ready?'send':'config',ready?(task?'生成题目':'发送'):'接入',ready?'send':'settings','button royal','id="aiSend"')}</div>
   </div>
   <div class="ai-permissions">${aiCheck('Lesson',inHome?'课程目录':'当前课堂',mentorUI.privacy.lesson)}${inHome?'':aiCheck('Mine',mine,kept.includes('Mine'))}${selected?aiCheck('Select','所选片段',kept.includes('Select')):''}${aiAtLab()||aiAtEditor()?aiCheck('Result','运行结果',kept.includes('Result'),'含编译报错、运行输入输出和当前回放变量，按实际可用内容附带'):''}${aiCheck('Progress','学习摘要',kept.includes('Progress'),'仅含内置课程的学情、课号与最多 5 个曾误答的知识点，不含个人笔记、代码和原始答案')}${aiHistory(t).length?aiCheck('History','上文',mentorUI.privacy.history,'最多带上本节最近 5 轮问答，可能包含曾引用的素材'):''}${askBtn('preview','预览','view','link')}</div>
   <div class="ai-foot">${ready?(conf.local?'发送至本机服务':'发送至 '+esc(conf.host)+'，可能计费'):'未连接，不会发送'}　·　回答仅供参考</div>
  </div>`
 aiRows(t)
 const area=$('aiQuestion')
 area.oninput=()=>{t[task?'request':'draft']=area.value;t.error=''}
 for(const k of ['Lesson','History'])if($('sendAI'+k))$('sendAI'+k).onchange=e=>{mentorUI.privacy[k.toLowerCase()]=e.target.checked}
 if(focus)area.focus()
}

function grabSelection(){
 const el=document.activeElement
 if(el&&el.closest('#mentor,#modal'))return ''
 if(el&&el.matches('#studentCode,#studentValue,#reflection,#stdin'))return el.value.slice(el.selectionStart,el.selectionEnd).trim()
 if(aiAtEditor()){
   const s=ed.view.state.selection.main
   if(!s.empty&&ed.view.hasFocus)return ed.view.state.sliceDoc(s.from,s.to).trim()
 }
 const sel=window.getSelection()
 if(sel?.anchorNode?.parentElement?.closest('#mentor,#modal,input[type=password]'))return ''
 return sel?.toString()?.trim()||''
}
function syncMentor(){
 if(!mentorUI.open)return
 mentorUI.selected='';mentorUI.thread=''
 renderMentor()
}
function flashMentor(){
 if(mentorUI.open&&aiAtEditor()){
   const a=$('mentor').querySelector('.ai-suggest')
   if(a)a.innerHTML=aiSuggestions().map(([k,v])=>askBtn(k,v,'','')).join('')
 }
}
function toggleMentor(visible=!mentorUI.open){
 const toggle=$('mentorToggle'),panel=$('mentor')
 if(visible){
    const pick=grabSelection()||mentorUI.tempSelection||''
    mentorUI.selected=aiCut(pick,5500)
    mentorUI.tempSelection=''
    pause()
 }
 mentorUI.open=visible
 document.body.classList.toggle('with-mentor',visible)
 panel.hidden=!visible
 toggle.setAttribute('aria-expanded',String(visible))
 if(visible)renderMentor(true)
 else {panel.innerHTML='';mentorUI.thread='';mentorUI.selected='';toggle.focus({preventScroll:true})}
 ed?.view.requestMeasure()
}
function aiQuick(kind){
 if(!mentorUI.open)toggleMentor(true)
 const t=getThread()
 const text=aiSuggestions().find(([k])=>kind===k)?.[2]||(kind==='solution'?'我需要完整的参考解法，请用当前这道题的一组输入解释每个关键步骤，最后给我一组自己检验的数据。':'请只提示下一步，给我一个能验证思路的小例子，暂时不要写出完整解法。')
 t.mode='ask';t.draft=text;t.error='';renderMentor(true)
 if(['diagnose','trace','reflect'].includes(kind))for(const k of ['Mine','Result'])if($('sendAI'+k))$('sendAI'+k).checked=true
 if(kind==='selection'&&$('sendAISelect')){
    $('sendAISelect').checked=true;t.draft='请解释我选中的这一段，结合输入逐步推演，最后告诉我最容易误解的地方。';$('aiQuestion').value=t.draft
 }
}
function restoreAIPage({at}){
 if(busy)return toast('现在正在运行，请稍后返回。')
 if(at.screen==='home')return home()
 if(at.edition)return openVersionLab(at.edition)
 if(at.full!=null)return openFullLab(at.idx,at.full)
 if(at.extra)return openExtra(at.extra)
 if(at.challenge)return challengeAt(at.challenge-1)
 toStage(at.idx,at.stage)
 if(at.screen==='read')changeStep(at.step)
}
function aiProblem(message){
 const m=mentorUI.busy
 if(!m||message?.id!==m.id||typeof message.text!=='string')return
 m.buffer.push(message.text)
 const out=$('aiStream'),log=$('aiLog')
 if(!out||!log||getThread()!==m.thread)return
 const near=log.scrollTop+log.clientHeight>=log.scrollHeight-60
 out.innerHTML=aiFormat(m.buffer.join(''))
 if(near)log.scrollTop=log.scrollHeight
}
async function aiSend(){
 const t=getThread()
 if(mentorUI.busy)return
 if(!mentorUI.conf?.active)return configureMentor()
 const kind=t.mode==='task'?'task':'ask',packet=mentorPacket(t)
 if(!packet.question)return $('aiQuestion')?.focus()
 if(kind==='task'&&(db.extras||[]).length>=100){t.error='加练题库已有 100 道题。请先在“我的加练”中整理已完成的题。';aiRows(t);return}
 const at={idx,stage:lessonStage,step:screen==='read'?book().pos:0,screen,challenge:q.challenge?q.ch:0,extra:q.extra?q.id:null,full:q.full?q.section:null,edition:q.versionTask?q.id:null}
 const id=crypto.randomUUID(),job=mentorUI.busy={id,thread:t,kind,question:packet.question,buffer:[],at}
 const level=t.level,link=mentorLink().id,model=mentorUI.conf.model
 const sourcePin=aiAtEditor()&&$('sendAIMine')?.checked?{key,rev:editNo,lines:ed.view.state.doc.lines}:null
 const draftKey=kind==='task'?'request':'draft',old=t[draftKey]
 t.error='';t[draftKey]=''
 for(const k of ['Mine','Select','Result','Progress'])if($('sendAI'+k))$('sendAI'+k).checked=false
 renderMentor()
 try{
   const result=await studio.mentor(kind,{id,...packet})
   const prior={question:job.question,kind,model,level,link,usage:result.usage}
   if(sourcePin&&result.text&&kind==='ask'){
     const mention=Number(result.text.match(/第\s*(\d+)\s*行/)?.[1])
     if(Number.isInteger(mention)&&mention>=1&&mention<=sourcePin.lines)prior.pin={...sourcePin,line:mention}
   }
   if(result.cancelled||result.error){
     t.error=result.cancelled?'已停止。没有继续发送请求。':result.error
     if(kind==='ask'&&job.buffer.length)t.rows.push({...prior,answer:job.buffer.join(''),partial:true})
     if(!t[draftKey])t[draftKey]=old
   }else if(kind==='task'){
      const task={...readExercise(result.text),level,id:newId(),link,created:Date.now(),source:model}
      t.rows.push({...prior,task})
   }else t.rows.push({...prior,answer:result.text,partial:!!result.truncated})
   if(t.rows.length>28)t.rows.splice(0,t.rows.length-28)
 }catch(e){
    t.error=kind==='task'?'这次没有加入题库。'+e.message:'助教未完成本次回答。请检查服务后重试。'
    if(!t[draftKey])t[draftKey]=old
 }finally{
    mentorUI.busy=null
    const active=$('aiQuestion')===document.activeElement
    renderMentor(active)
    if(!mentorUI.open||t!==getThread())toast('AI 助教 · '+(t.error||'已收到回复，请回到原课堂查看。'))
 }
}
function mentorNote(r){
 if(!r?.answer)return
 const c=course.find(o=>o.id===r.link)||mentorLink()
 const note='问　'+r.question+'\n助教　'+r.answer
 const full=[db.notes?.[c.id],note].filter(Boolean).join('\n\n')
 if(full.length>8000)return toast('本节笔记剩余空间不足，可复制需要的部分。')
 db.notes??={};db.notes[c.id]=full;persist()
 toast('已记入 '+c.id+' 节的笔记')
}
async function configureMentor(){
 if(mentorUI.busy)return toast('请先停止本次回答，再更换连接。')
 const c=mentorUI.conf=await studio.mentor('info')
 if(c.error)return toast(c.error)
 const options=Object.entries(c.presets).map(([k,v])=>'<option value="'+k+'" '+(c.provider===k?'selected':'')+'>'+esc(v.label)+'</option>').join('')
 modal('AI 助教 · 模型设置',`<div class="ai-settings">
    <div class="ai-site">${ic('shield')}<div><b>${c.active?'正在使用 '+esc(c.model):'按需接入，课程可离线使用'}</b><small>只在你点击测试或发送时连接。模型服务可能按用量计费。</small></div></div>
    <div class="api-fields">
     <label>模型服务<select id="aiProvider">${options}</select></label>
     <label>模型 ID<input id="aiModel" maxlength="160" autocomplete="off" spellcheck="false" list="aiModels" placeholder="服务商给出的模型名称"><datalist id="aiModels"></datalist></label>
    </div>
    <label for="aiBase">API 基础地址</label>
    <input id="aiBase" type="text" autocomplete="off" maxlength="400" spellcheck="false" placeholder="https://你的服务地址/v1">
    <small id="aiWhere"></small>
    <label for="aiKey">API Key <span id="aiKeyLabel"></span></label>
    <input id="aiKey" type="password" maxlength="2048" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="只填密钥，无需 Bearer 前缀">
    <div class="api-flags"><label><input id="aiRemember" type="checkbox"> 在这台电脑上记住密钥</label><label><input type="checkbox" id="aiStreaming"> 流式回答</label></div>
    <div class="api-flags" id="aiCompat"><label id="aiJSONLabel"><input id="aiJSON" type="checkbox"> 生成题目时指定 JSON 模式</label><label id="aiModernLabel"><input type="checkbox" id="aiModern"> 使用 max_completion_tokens</label></div>
    <details class="api-help"><summary>怎样接入？密钥和学习记录保存在哪里？</summary><p>DeepSeek 选择预设后，填入开放平台的 API Key。百炼请选择与密钥相同的地域地址。Ollama 需要先在本机运行对应服务并填写已下载的模型名。本机可不填密钥。自定义地址应兼容 Chat Completions，包含服务需要的 /v1 等前缀。</p><p>同一时间只保留一套连接。地址或服务变更后请重新输入密钥。默认密钥只在本次运行有效，勾选记住后由 Windows 当前账号加密，其他同账号程序仍可能访问它。配置与密钥均不进入学习记录或分发包。请只使用可信服务。</p><p>对话按课分开，关闭程序或更换模型后清空。主动记下的笔记、已收录的题目和草稿才随学习记录导出。测试连接会发送一条要求回复 OK 的短消息。兼容性问题可尝试取消流式回答或 JSON 模式。</p></details>
    <div id="aiConfigStatus" role="status"></div>
    <div class="api-buttons">${askBtn('forget','移除连接','','plain','id="aiForget"')}<div class="grow"></div>${askBtn('probe','测试连接','trace','button pale','id="aiProbe"')}${askBtn('apply','保存并使用','ok','button royal','id="aiApply"')}</div>
 </div>`,'mentor-dialog')
 const field=$('aiProvider'),key=$('aiKey'),base=$('aiBase'),status=$('aiConfigStatus')
 const reuse=()=>c.hasSecret&&field.value===c.provider&&base.value.trim().replace(/\/+$/,'')===c.base
 function hint(){
   const p=field.value
   if(p==='deepseek')$('aiWhere').textContent='使用 DeepSeek 官方接口，模型名可按平台提供的 ID 修改。'
   else if(p==='ollama')$('aiWhere').textContent='仅限本机回环地址。确认服务已启动，模型名称与本机列表一致。'
   else if(p==='qwen')$('aiWhere').textContent='默认使用北京兼容地址，也可填入百炼控制台所示的业务空间专属地址。'
   else $('aiWhere').textContent='自动补上 /chat/completions。远程服务须使用 HTTPS，本机回环地址可用 HTTP。'
   $('aiKeyLabel').textContent=reuse()?'留空沿用当前密钥':''
   key.placeholder=reuse()?'已设置，填写新值可更换':p==='ollama'?'本机服务通常可留空':'只填密钥，无需 Bearer 前缀'
 }
 function change(){
   const p=field.value,o=c.presets[p],same=c.provider===p
   base.value=same?c.base:o.base;base.readOnly=p==='deepseek'
   key.value=''
   $('aiModel').value=same?c.model:o.model
   $('aiModels').innerHTML=o.models.map(v=>'<option value="'+esc(v)+'"></option>').join('')
   $('aiRemember').checked=same&&c.remember
   $('aiStreaming').checked=!same||c.stream
   $('aiJSON').checked=same?c.json:p==='deepseek'||p==='ollama'
   $('aiModern').checked=same&&c.modern
   $('aiCompat').hidden=p==='deepseek'
   $('aiModernLabel').hidden=p!=='compatible'
   hint();status.textContent=c.notice||''
 }
 field.onchange=change
 base.oninput=()=>{key.value='';$('aiRemember').checked=false;hint()}
 $('modal').querySelector('.ai-settings').addEventListener('input',()=>{status.textContent=''})
 change()
 $('aiForget').hidden=!(c.active||c.notice||c.hasSecret)
 const data=()=>({provider:field.value,base:base.value,model:$('aiModel').value,secret:key.value,remember:$('aiRemember').checked,stream:$('aiStreaming').checked,json:$('aiJSON').checked,modern:$('aiModern').checked,reuse:reuse()})
 async function configOp(k){
   const cfg=data(),els=[...$('modal').querySelectorAll('button,select,input')]
   if(k==='probe'&&status.dataset.waiting==='1'){await studio.mentor('abort');return}
   els.forEach(e=>e.disabled=true)
   if(k==='probe'){$('aiProbe').disabled=false;$('aiProbe').innerHTML=ic('stop')+'停止测试';status.dataset.waiting='1'}
   status.className='';status.textContent=k==='probe'?'正在发送一条短测试消息…':'正在更新设置…'
   const r=await studio.mentor(k,cfg).catch(()=>({error:'连接操作未完成。'}))
   els.forEach(e=>e.disabled=false)
   status.dataset.waiting='0'
   if($('aiProbe'))$('aiProbe').innerHTML=ic('trace')+'测试连接'
   if(r.error||r.cancelled){status.className='bad';status.textContent=r.error||'测试已取消。';return}
   if(k==='probe'){status.className='good';status.textContent='收到模型回复，连接正常。点击“保存并使用”应用设置。';return}
   key.value=''
   if(k==='forget'||!c.active||c.base!==r.base||c.provider!==r.provider||c.model!==r.model||cfg.secret){
      const draft=getThread(),newT={...newThread(),draft:draft.draft,request:draft.request,level:draft.level,mode:draft.mode}
      mentorThreads.clear()
      if(k!=='forget')mentorThreads.set(mentorKey(),newT)
   }
   mentorUI.conf=r
   if(status.isConnected)close()
   if(k==='save'&&!mentorUI.open)toggleMentor(true)
   else renderMentor(true)
   toast(k==='forget'?'已移除连接和本机保存的密钥。':'已使用 '+r.model)
 }
 $('aiProbe').onclick=()=>configOp('probe')
 $('aiApply').onclick=()=>configOp('save')
 $('aiForget').onclick=()=>{if($('aiForget').dataset.confirm==='1')configOp('forget');else{$('aiForget').dataset.confirm='1';$('aiForget').textContent='确认移除';status.textContent='将移除密钥、配置及当前会话。已保存的加练和笔记保留。'}}
 $('modal').addEventListener('close',()=>{key.value='';if(status.dataset.waiting==='1')studio.mentor('abort')},{once:true})
}

function extraBy(id){return db.extras?.find(a=>a.id===id)}
function openExtra(id){
 if(busy)return toast('请等本次运行结束，再打开题目。')
 const entry=extraBy(id)
 if(!entry)return toast('没有找到这道加练。')
 const n=course.findIndex(c=>c.id===entry.link)
 if(n<0)return
 const task=extraExercise(entry,course[n])
 pause();close();focusMode=false
 document.body.classList.remove('focus','trace-open')
 $('expand').innerHTML=ic('expand')
 screen='exercise';lessonStage=2;document.body.dataset.screen=screen
 switchTo(n,'work',true,task);room()
 $('roomBar').innerHTML=btn('explain','返回 '+esc(entry.link)+' 课堂','prev','plain tohome')+'<div class="challenge-title">'+ic('spark')+'AI 加练　·　'+esc(entry.title)+'</div>'+askBtn('list','我的加练'+ic('right'),'','plain tonext')
 $('lesson').scrollTop=0;ed.view.requestMeasure();syncMentor()
}
function extraCard(r){
 const accepted=db.done[r.id],draft=!!db.draft[r.id+'.exercise']
 return '<article class="ai-item"><div><div><small>'+esc(r.link)+'　·　'+levelNames[r.level]+'　·　'+esc(r.source)+'</small>'+(r.edited?'<small>已修订</small>':'')+'</div><h3>'+esc(r.title)+'</h3><p>'+esc(r.brief)+'</p></div><footer><span class="'+(accepted?'good':'')+'">'+ic(accepted?'pass':draft?'pencil':'lab')+(accepted?'已通过':draft?'已有草稿':'尚未开始')+'</span><div class="grow"></div>'+askBtn('delete','删除','','plain','data-item="'+r.id+'"')+askBtn('edit','核对题目','','plain','data-item="'+r.id+'"')+askBtn('open',(draft?'继续练习':'进入练习')+ic('arrow'),'','button pale','data-item="'+r.id+'"')+'</footer></article>'
}
function extraList(){
 const all=db.extras||[]
 modal('我的加练','<div class="extra-list"><div class="extra-top"><div><b>已通过 '+all.filter(x=>db.done[x.id]).length+' / '+all.length+' 题</b><p>保存在本机，可离线练习。与主课和章末挑战分开计分。</p></div>'+askBtn('newTask','新建加练','pencil','button royal')+'</div>'+
   (all.length?'<input type="search" id="extraSearch" aria-label="查找加练" placeholder="按课号、题目或关键词查找"><section class="extra-cards" id="extraCards">'+all.map(extraCard).join('')+'</section>':
     '<div class="quiet">'+ic('lab')+'从任意课堂打开 AI 助教，选择“加一道编程题”。<br>题面生成后先核对，再存入这里。'+askBtn('practiceLocal','先试一题离线挑战'+ic('right'))+'</div>')+'</div>','mentor-dialog')
 if($('extraSearch'))$('extraSearch').oninput=e=>{
   const val=e.target.value.toLowerCase().trim()
   const results=all.filter(r=>(r.link+' '+r.title+' '+r.brief).toLowerCase().includes(val))
   $('extraCards').innerHTML=results.map(extraCard).join('')||'<p>没有匹配的加练。</p>'
 }
}
function dropExtra(id){
 if(busy)return toast('请先结束本次运行。')
 const r=extraBy(id)
 if(!r)return
 ask('删除加练','《'+r.title+'》的题目、代码草稿和通过记录都会删除，原课堂不受影响。',()=>{
   if(q.id===id)toStage(idx,0)
   db.extras=db.extras.filter(a=>a.id!==id)
   const k=id+'.exercise'
   delete db.draft[k];delete db.done[id];if(db.passedCode)delete db.passedCode[id]
   inputValues.delete(k);buffers.delete(k)
   for(const t of mentorThreads.values())t.rows=t.rows.filter(v=>v.task?.id!==id)
   mentorThreads.delete(id);persist();renderMentor();extraList()
 })
}
function inspectExtra(x){
 if(!x)return
 const existing=extraBy(x.id)
 const initial=readExercise(x),original=JSON.stringify(initial)
 const text=(n,val,r=2,attribute='')=>'<textarea aria-label="'+esc(n)+'" rows="'+r+'" '+attribute+' spellcheck="false">'+esc(val)+'</textarea>'
 const sampleBox=(c,i)=>'<fieldset><legend>用例 '+(i+1)+'</legend><div class="api-fields"><label>输入'+text('用例 '+(i+1)+' 输入',c.input,2,'data-k="input" maxlength="1200"')+'</label><label>期望输出'+text('用例 '+(i+1)+' 期望输出',c.out,2,'data-k="out" maxlength="1200"')+'</label></div><label>检查重点<input data-k="what" maxlength="85" value="'+esc(c.what)+'"></label><label>推导依据'+text('用例 '+(i+1)+' 依据',c.tip,2,'data-k="tip" maxlength="410"')+'</label>'+askBtn('removeCase','移除此用例','close','plain')+'</fieldset>'
 modal('核对题目与测试',`<div class="verify-task">
   <div class="ai-site">${ic('lab')}<div><b>第 ${esc(x.link)} 节　·　${levelNames[x.level]}　·　${esc(x.source)}</b><small>已检查字段和用例格式。模型的计算可能有误，请亲自验证每个预期值。${existing?'修订题目会保留草稿，清除之前的通过状态。':''}</small></div></div>
   <label>标题<input id="extraTitle" value="${esc(initial.title)}" maxlength="54"></label>
   <label>题目要求${text('题目要求',initial.brief,3,'id="extraBrief" maxlength="1350"')}</label>
   <label>输入与输出${text('输入与输出',initial.format,3,'id="extraFormat" maxlength="1050"')}</label>
   <section id="extraTests">${initial.cases.map(sampleBox).join('')}</section>
   ${askBtn('addCase','补一组测试','pencil','button pale')}
   <details><summary>提示与思路</summary><div id="extraHints">${initial.hints.map((h,i)=>text('第 '+(i+1)+' 个提示',h,2,'maxlength="360"')).join('')}</div><label>完成后回顾${text('完成后回顾',initial.insight,3,'id="extraInsight" maxlength="460"')}</label></details>
   <footer><span id="verifyError"></span><div class="grow"></div>${btn('close','取消','','plain')}${askBtn('store','仅保存','','button pale')}${askBtn('go','保存并练习'+ic('arrow'),'','button royal')}</footer>
 </div>`,'mentor-dialog')
 const tests=$('extraTests'),area=$('modal').querySelector('.verify-task')
 function saveExtra(go){
    if(busy)return $('verifyError').textContent='请先结束代码运行。'
    try{
      const rows=Array.from(tests.children).map(a=>Object.fromEntries([...a.querySelectorAll('[data-k]')].map(el=>[el.dataset.k,el.value])))
      const task=readExercise({title:$('extraTitle').value,format:$('extraFormat').value,brief:$('extraBrief').value,cases:rows,hints:[...$('extraHints').children].map(h=>h.value),insight:$('extraInsight').value})
      const changed=JSON.stringify(task)!==original
      const record={...x,...task,edited:!!x.edited||changed}
      db.extras??=[]
      if(existing)db.extras[db.extras.indexOf(existing)]=record
      else if(db.extras.length>=100)return $('verifyError').textContent='请先整理题库。'
      else db.extras.unshift(record)
      if(changed){
        delete db.done[x.id];if(db.passedCode)delete db.passedCode[x.id]
        inputValues.delete(x.id+'.exercise')
      }
      for(const t of mentorThreads.values())for(const r of t.rows)if(r.task?.id===x.id)r.task=record
      persist();close()
      if(go||q.id===x.id){
        if(mentorUI.open&&innerWidth<1220)toggleMentor(false)
        openExtra(x.id)
      }else{renderMentor();extraList()}
    }catch(e){$('verifyError').textContent=e.message}
 }
 area.onclick=e=>{
    const b=e.target.closest('button'),k=b?.dataset.ai
    if(k==='store'||k==='go')return saveExtra(k==='go')
    if(k==='addCase'){
       if(tests.children.length>=8)return $('verifyError').textContent='最多 8 组用例。'
       tests.insertAdjacentHTML('beforeend',sampleBox({input:'',out:'',what:'',tip:''},tests.children.length))
       tests.lastElementChild.querySelector('textarea').focus()
    }
    if(k==='removeCase'){
       if(tests.children.length===1)return $('verifyError').textContent='请保留至少一组测试。'
       b.closest('fieldset').remove()
       ;[...tests.children].forEach((a,i)=>a.querySelector('legend').textContent='用例 '+(i+1))
    }
 }
}
function initMentor(){
 try{db.extras=cleanExtras(db.extras,course)}catch{db.extras=[];toast('未能读取加练记录，请检查学习备份。')}
 studio.mentor('info').then(c=>{if(!c.error){mentorUI.conf=c;renderMentor()}})
 studio.onMentorText(aiProblem)
 document.addEventListener('pointerdown',e=>{
   const k=e.target.closest('[data-ai]')?.dataset.ai
   if(k==='toggle'||k==='selection')mentorUI.tempSelection=grabSelection()
 },true)
 document.addEventListener('keydown',e=>{
    if($('modal').open||e.isComposing)return
    if(e.altKey&&!e.ctrlKey&&e.key.toLowerCase()==='i'){
       e.preventDefault();e.stopImmediatePropagation()
       const sel=grabSelection()
       if(sel){mentorUI.tempSelection=sel;toggleMentor(true);aiQuick('selection')}
       else toggleMentor()
       return
    }
    if(e.key==='Escape'&&mentorUI.open){
       e.preventDefault();e.stopImmediatePropagation();toggleMentor(false);return
    }
    if(e.target.closest('#mentor')){
       if(e.ctrlKey&&e.key==='Enter'){e.preventDefault();aiSend()}
       e.stopImmediatePropagation()
    }
 },true)
 document.addEventListener('click',async e=>{
   const el=e.target.closest('button[data-ai]')
   if(!el||el.disabled)return
   const d=el.dataset,t=getThread(),r=t.rows[+d.n]
   switch(d.ai){
     case 'toggle':{
       const pick=mentorUI.tempSelection
       toggleMentor()
       if(pick&&mentorUI.open)aiQuick('selection')
       return
     }
     case 'hide':return toggleMentor(false)
     case 'config':return configureMentor()
     case 'list':return extraList()
     case 'practiceLocal':return hub('challenge')
     case 'open':return openExtra(d.item)
     case 'delete':return dropExtra(d.item)
     case 'edit':return inspectExtra(extraBy(d.item||q.id))
     case 'inspect':return extraBy(r?.task?.id)?openExtra(r.task.id):inspectExtra(r?.task)
     case 'clear':{
       if(mentorUI.busy)return
       return ask('清空这节对话','会清空这一页的问答和未保存的新题。已保存的加练、草稿和笔记都会保留。',()=>{mentorThreads.delete(mentorKey());renderMentor(true)})
     }
     case 'level':t.level=+d.level;renderMentor(true);return
     case 'newTask':close();t.mode='task';if(!mentorUI.open)toggleMentor(true);else renderMentor(true);return
     case 'ask':case 'task':t.mode=d.ai;t.error='';renderMentor(true);return
     case 'plan':return askReview()
     case 'similar':return askSimilar()
     case 'preview':return mentorPreview()
     case 'toSource':{
       const tag=r?.pin
       if(!tag||tag.key!==key||tag.rev!==editNo||!aiAtEditor())return toast('当前代码已经变化，请按最新代码核对行号。')
       if(busy)return toast('请等当前代码运行结束。')
       const pos=trace?.steps?.findIndex(s=>s.line===tag.line)
       if(pos>=0)seek(pos)
       else{pause();ed.jump(tag.line,'focus',true)}
       return
     }
     case 'saveNote':return mentorNote(r)
     case 'copy':case 'copyAll':{
       const s=d.ai==='copy'?el.closest('.ai-code').querySelector('pre')?.textContent:r?.answer
       if(s)try{await navigator.clipboard.writeText(s);toast('已复制。运行前请先核对代码。')}catch{toast('请选中需要的文字，按 Ctrl + C 复制。')}
       return
     }
     case 'abort':return studio.mentor('abort')
     case 'send':return aiSend()
     case 'returnTo':if(mentorUI.busy)return restoreAIPage(mentorUI.busy);return
     case 'solution':case 'hint':case 'path':case 'how':case 'explain':case 'diagnose':case 'trace':case 'examine':case 'reflect':return aiQuick(d.ai)
   }
 })
}

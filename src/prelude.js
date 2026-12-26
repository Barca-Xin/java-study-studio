import * as prettier from 'prettier/standalone'
import javaPlugin from 'prettier-plugin-java'
import {createElement,List,ChevronDown,ChevronLeft,ChevronRight,ArrowRight,CircleHelp,Settings2,Coffee,Search,AlignLeft,RotateCcw,Maximize2,Minimize2,Ellipsis,Square,Play,Send,Activity,StepBack,StepForward,Terminal,Keyboard,Bug,Pause,Check,CheckCheck,CircleCheck,CircleX,TriangleAlert,Lightbulb,Clock3,BookOpen,Code2,ChevronsRight,CornerDownLeft,FileCode2,GraduationCap,Undo2,Redo2,FolderOpen,Save,Braces,WrapText,Brackets,X,RefreshCw,BookOpenCheck,ArrowDownToLine,Info,LoaderCircle,MapPin,ChevronsUpDown,PlayCircle,PencilLine,PanelLeft,BookText,ScanLine,FlaskConical,ArrowUpRight,Hash,Highlighter,FileTerminal,Copy,CornerRightDown,ArrowLeft,Eye,MessageCircleMore,Sparkles,ShieldCheck,ChevronUp} from 'lucide'
import {technique} from './practice-check.js'
import {editor,updateAPI} from './editor.js'
import {course,chapters,units,challenges,core,versionPairs,versionExercises,track as trackID,label,otherLabel,keyForTrack,inClass,textbookIntro,readings,swap,projectIndex,demoIndex,classPlan,classProjects} from './tracks.js'
import {gradePicture} from './oop/pixel-check.js'
import {advise,norm,clue,describe,mark,failure,difference} from './coach.js'
const $=s=>document.getElementById(s)
const icons={list:List,down:ChevronDown,left:ChevronLeft,right:ChevronRight,arrow:ArrowRight,help:CircleHelp,settings:Settings2,coffee:Coffee,search:Search,align:AlignLeft,reset:RotateCcw,expand:Maximize2,shrink:Minimize2,more:Ellipsis,stop:Square,play:Play,send:Send,trace:Activity,back:StepBack,forward:StepForward,terminal:Terminal,input:Keyboard,bug:Bug,pause:Pause,ok:Check,done:CheckCheck,pass:CircleCheck,fail:CircleX,warn:TriangleAlert,hint:Lightbulb,time:Clock3,book:BookOpen,code:Code2,next:ChevronsRight,enter:CornerDownLeft,file:FileCode2,cap:GraduationCap,undo:Undo2,redo:Redo2,open:FolderOpen,save:Save,braces:Braces,wrap:WrapText,bracket:Brackets,close:X,again:RefreshCw,learn:BookOpenCheck,download:ArrowDownToLine,info:Info,busy:LoaderCircle,pin:MapPin,scroll:ChevronsUpDown,show:PlayCircle,pencil:PencilLine,panel:PanelLeft,text:BookText,scan:ScanLine,lab:FlaskConical,out:ArrowUpRight,hash:Hash,mark:Highlighter,cli:FileTerminal,copy:Copy,goto:CornerRightDown,prev:ArrowLeft,view:Eye,chat:MessageCircleMore,spark:Sparkles,shield:ShieldCheck,up:ChevronUp}
const graphic={}
for(const [k,v] of Object.entries(icons)){
  const el=createElement(v);el.setAttribute('aria-hidden','true');el.setAttribute('class','icon icon-'+k)
  graphic[k]=el.outerHTML
}
const ic=k=>graphic[k]||''
document.querySelectorAll('[data-ic]').forEach(el=>el.outerHTML=ic(el.dataset.ic))
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const compact=(s,n=160)=>esc(s.length>n?s.slice(0,n)+'…':s)
const btn=(k,text,icon='',cls='plain',ext='')=>'<button class="'+cls+'" data-do="'+k+'" '+ext+'>'+ic(icon)+text+'</button>'
const sectionKind=inClass?'讲':'章'
const sectionName=(i,j=i)=>inClass&&i===10?'配套课':'第 '+i+(j===i?'':'–'+j)+' '+sectionKind
const storage=keyForTrack
let saved={}
try{saved=JSON.parse(localStorage.getItem(storage))||{}}catch{}
const db={idx:0,mode:'learn',draft:{},done:{},quiz:{},pred:{},size:15,live:true,speed:1,...saved}
let queuedAction=null
let idx=Number.isInteger(db.idx)&&course[db.idx]?db.idx:0
let mode=['work','learn','quiz'].includes(db.mode)?db.mode:'work'
let q=course[idx],key='',ed,busy=false,op=0,diag=[],tab='result',last=null,trace=null,frame=0,playing=false,timer,checking,editNo=0,selected=0,hints=0,toastT,version='',focusMode=false,confirmFn,ready=false,progressTxt=''
const buffers=new Map(),inputValues=new Map()
const speedList=[0.5,1,1.5,2]
const isLesson=()=>mode==='learn'
const baseCode=()=>isLesson()?q.example.src:q.starter
const activeInput=()=>inputValues.get(key)??(isLesson()?q.example.input:q.cases[0].input)
const completed=c=>db.done[c.id]&&db.quiz[c.id]===Number(c.review[2])
function persist(){
  db.idx=idx;db.mode=mode
  try{localStorage.setItem(storage,JSON.stringify(db))}catch{toast('保存失败，请导出重要代码。')}
}
function toast(msg){
  clearTimeout(toastT);$('toast').textContent=msg;$('toast').hidden=false
  toastT=setTimeout(()=>$('toast').hidden=true,3000)
}
function settings(){
  document.documentElement.style.setProperty('--code-size',db.size+'px')
  $('speed').textContent=db.speed+'×'
  ed?.view.requestMeasure()
}
function progress(){
  const n=core.filter(completed).length
  progressTxt=n+' / '+core.length+' 主线完成'
  $('crumb').innerHTML='<span>'+(q.id==='A'?'阶段项目':(inClass&&q.ch===10?'':sectionName(q.ch)+'　')+chapters[q.ch-1])+'</span>'+ic('right')+'<b>'+esc(q.short)+'</b>'
  $('first').hidden=false;$('first').innerHTML=idx===demoIndex?'从第 1 节开始'+ic('arrow'):ic('lab')+'体验调试示例'
  $('paging').innerHTML=btn('prev','上一节','left','plain',idx===0?'disabled':'')+'<button class="progress-btn" data-do="catalog" title="查看课程进度"><span>'+progressTxt+'</span><em><b style="width:'+100*n/core.length+'%"></b></em></button>'+btn('next',idx===course.length-1?'课程总结':'下一节'+ic('right'),'','plain')
}
function question(review){
  const item=review?q.review:q.predict,store=review?db.quiz:db.pred,choice=store[q.id]
  const hit=choice===Number(item[2])
  return '<div class="question"><h3>'+ic(review?'cap':'lab')+(review?'换个问题试试':'先猜，再运行')+'</h3><p>'+esc(item[0])+'</p><div class="choices">'+item[1].map((s,i)=>'<button class="choice '+(choice===i?(hit?'correct':'incorrect'):'')+'" data-choice="'+i+'"><span>'+String.fromCharCode(65+i)+'</span>'+esc(s)+(choice===i?ic(hit?'pass':'fail'):'')+'</button>').join('')+'</div>'+
    (choice!==undefined?'<div class="answer '+(hit?'success':'try')+'"><strong>'+(hit?'答对了':'再想一想')+'</strong>　'+esc(item[3])+'</div>':'')+'</div>'
}
function sample(input,out){
  return '<div class="pair"><div><small>输入</small><pre>'+esc(input||'无需输入')+'</pre></div><i>'+ic('arrow')+'</i><div><small>期望输出</small><pre>'+esc(out)+'</pre></div></div>'
}
function lesson(keep=false){
  const el=$('lesson'),pos=keep?el.scrollTop:0
  for(const b of document.querySelectorAll('[data-mode]'))b.classList.toggle('active',b.dataset.mode===mode)
  let h='<div class="eyebrow"><b>'+(q.challenge?sectionName(q.ch):q.id==='A'?'阶段项目 A':'第 '+q.id+' 节')+'　·　'+esc(q.short)+'</b><small>'+ic('time')+q.time+' 分钟</small></div><h1>'+esc(q.title)+'</h1>'
  if(inClass)h+='<div class="book-target">'+chapterButton(course[idx])+'<small>'+esc(course[idx].ref.cn)+'</small></div>'
  if(inClass&&q.ch===10&&mode!=='quiz')h+=windowLink(false)
  if(isLesson()){
    h+='<div class="objective">'+ic('pin')+'<span>'+esc(q.goal)+'</span></div>'+question(false)+
      '<div class="trybox"><h3>'+ic('pencil')+'改一处试试</h3><p>'+esc(q.experiment)+'</p></div>'+
      '<div class="points">'+q.points.map((s,i)=>'<button class="point" data-line="'+s.line+'"><span>'+esc(s.title)+'<small>第 '+s.line+' 行 '+ic('out')+'</small></span><p>'+esc(s.desc)+'</p></button>').join('')+'</div>'+
      btn('practice','开始配套练习'+ic('arrow'),'','button teal full')
  }else if(mode==='work'){
    if(q.full)h+=fullActions()
    if(q.oop&&q.edits?.length&&q.starter.split('\n').length>=12)h+='<div class="starter-map"><small>起步代码位置</small>'+q.edits.map(n=>'<button data-anchor="'+n+'" class="link" title="跳到初始程序的第 '+n+' 行">第 '+n+' 行 '+ic('goto')+'</button>').join('')+'</div>'
    if(q.versionTask)h+='<div class="extra-meta">'+btn('versionList','查看两种写法','coffee','link')+'</div>'
    if(q.extra)h+='<div class="extra-meta">'+askBtn('edit','核对题目','view')+askBtn('list','我的加练','lab')+'</div>'
    if(q.project)h+='<div class="project-links">'+btn('sourceFiles','项目文件','file','link')+btn('freshProject','从空白开始','pencil','link')+btn('exportProject','导出工程','download','link')+'</div>'
    h+='<p class="lead">'+esc(q.brief)+'</p><div class="block"><h3>'+ic('input')+'输入与输出</h3><p>'+esc(q.format)+'</p></div>'+
      '<div class="block"><h3>'+ic('terminal')+'样例</h3>'+sample(q.cases[0].input,q.cases[0].out)+(q.note?'<div class="note">'+esc(q.note)+'</div>':'')+'</div>'
    if(q.challenge&&db.done[q.id])h+='<div class="answer success">'+esc(q.insight)+'</div>'
    if(db.done[q.id])h+='<div class="passbox">'+ic('pass')+'<div><strong>已有通过记录</strong>'+(q.versionTask?btn('versionList','查看版本对照'+ic('arrow'),'','link'):q.full?btn('fromFull','回到课堂'+ic('arrow'),'','link'):q.extra?askBtn('list','回到我的加练'+ic('arrow')):q.challenge?btn('examList','回到挑战列表'+ic('arrow'),'','link'):btn('quiz','去做课后自测'+ic('arrow'),'','link'))+(db.passedCode?.[q.id]?btn('lastPass','通过时的代码','code','link'):'')+'</div></div>'
    h+='<div class="tipbox"><button data-do="hint" class="tiphead">'+ic('hint')+'思路提示<span>'+hints+' / '+q.hints.length+'</span>'+ic(hints===q.hints.length?'reset':'right')+'</button>'+
      (hints?'<div class="tipbody">'+q.hints.slice(0,hints).map((s,i)=>'<p><b>'+(i+1)+'</b>'+esc(s)+'</p>').join('')+(hints<q.hints.length?btn('hint','再给一个提示','next','link'):(q.extra?askBtn('solution','向助教追问解法','chat'):btn('solution','查看参考思路与代码','code','link')))+'</div>':'')+'</div>'
    h+='<div class="work-asides">'+btn('explain','再读一遍原理','book','plain reviewlink')+askBtn('hint','请助教提示','chat')+'</div>'
  }else{
    h+='<p class="lead">'+esc(q.goal)+'</p>'+question(true)+'<div class="checklist"><h3>本节完成情况</h3><div>'+ic(db.done[q.id]?'pass':'info')+'配套练习'+btn('practice',db.done[q.id]?'回看代码':'去练习','','link')+'</div><div>'+ic(db.quiz[q.id]===Number(q.review[2])?'pass':'info')+'课后自测</div></div>'
    h+=completed(q)?btn('next',idx+1<course.length?'进入下一节'+ic('arrow'):'查看课程总结','','button teal full'):btn('explain','再读一遍讲解','book','button pale full')
  }
  if(q.disk&&mode!=='quiz')h+='<div class="disk-note">'+btn('disk','查看练习文件','save','link')+'<p>运行会带回本页上一次的 inventory.txt。提交时每组测试都从空目录开始，不改变你的文件。</p></div>'
  el.innerHTML=h;el.scrollTop=pos
  syncFileMenu()
  $('filetype').textContent=(q.full?'课堂副本':isLesson()?'例程':'练习')+' · 自动保存'
  $('submit').innerHTML=isLesson()?ic('pencil')+'去练习':ic('send')+'提交检测'
  $('submit').title=isLesson()?'切换到独立的练习草稿':'提交并检测全部测试用例  Ctrl + Shift + Enter'
  progress()
}
function switchTo(n,m,force=false,which=null){
  if(busy){toast('请先等待当前运行结束，或点击停止。');return}
  if(n<0)return
  if(n>=course.length){catalog(true);return}
  pause()
  if(!force&&idx===n&&mode===m&&!q.challenge)return
  if(key)buffers.set(key,ed.view.state)
  idx=n;q=which||course[n];mode=m
  const k=q.id+(isLesson()?'.example':'.exercise')
  const reload=key!==k||force
  if(reload){
    hints=0;editNo++;clearTimeout(checking);diag=[];last=null;trace=null;frame=0;selected=0;tab='result';key=k
    ed.load(buffers.get(key)??db.draft[key]??baseCode());ed.jump(0);ed.diagnostics([])
    ed.view.scrollDOM.scrollTop=0
    status('wait');renderTrace();bottom();if(isLesson())ed.jump(q.points.at(-1).line,'focus')
    if(ready)checkSoon(120,true)
  }
  lesson();persist()
}
function status(kind,how){
  const [icon,text]=({ok:['pass','编译通过'],error:['fail','编译未通过'],warn:['warn','有编译警告'],wait:['code','等待编译'],busy:['busy',how||'编译中'],off:['info','检查编译器']})[kind]
  $('compile').className=kind;$('compile').innerHTML=ic(icon)+'<span>'+text+'</span>'
}
function setBusy(v,text='正在运行'){
  busy=v
  $('stop').hidden=!v;$('run').hidden=v;$('submit').hidden=v
  $('compile').disabled=v
  if(v)status('busy',text)
}
function edited(text){
  db.draft[key]=text;persist();syncFileMenu();editNo++;pause();last=null;trace=null;frame=0;diag=[]
  if(tab!=='input')tab='result'
  renderTrace();bottom();status('wait')
  openTrace(false)
  queueMicrotask(()=>{ed.diagnostics([]);ed.jump(0)})
  checkSoon()
}
function showDebug(){
  if(busy)return
  toStage(demoIndex,2)
  if(ed.text()===q.starter)execute('test',0,true)
  else toast('已打开你的练习草稿，点击提交检测来回放。')
}
function checkSoon(ms=850,force=false){
  clearTimeout(checking)
  if(ready&&(db.live||force))checking=setTimeout(()=>{if(!busy)check(false)},ms)
}
function diagnostics(response){
  diag=(response.diagnostics||[]).map(d=>({...d,help:advise(d,ed.text())}))
  ed.diagnostics(diag)
  status(!response.ok?'error':diag.length?'warn':'ok')
  if(!response.ok){
    tab='diagnostic'
    const d=diag.find(d=>d.kind==='ERROR')
    if(d)ed.jump(d.line,'error')
  }else if(tab==='diagnostic'&&!diag.length)tab='result'
}
async function check(manual=false){
  if(busy||!ready)return
  const n=editNo
  clearTimeout(checking);status('busy','检查中')
  const res=await studio.run('check',ed.text())
  if(n!==editNo||busy)return
  if(res.error){status('off');toast(res.error);return}
  diagnostics(res);if(manual)tab='diagnostic'
  if(tab!=='input')bottom()
}
function clearRun(){trace=null;frame=0;pause();ed.jump(0);renderTrace()}
async function execute(type,caseId=0,initial=false){
  if(busy)return
  if(!ready){
    if($('environment').disabled){toast('正在检测 JDK，就绪后会自动运行。');const expected=editNo;queuedAction=()=>{if(editNo===expected&&['example','exercise'].includes(screen))return execute(type,caseId,initial)}}
    else jdkDialog()
    return
  }
  if(type==='test'&&isLesson()){toStage(idx,2);return}
  if(mode==='quiz'){mode='work';lesson();persist()}
  const source=ed.text(),number=editNo,mine=++op
  const test=type==='test',repeat=type==='case'
  const inputs=test?q.cases.map(t=>t.input):[repeat?q.cases[caseId].input:activeInput()]
  clearTimeout(checking);if(!repeat)last=null
  tab='result';setBusy(true,test?'正在判题':'正在运行');clearRun();bottom()
  try{
    const remember=q.disk&&type==='run'
    const snapshot=db.shelf?.[key]
    if(remember&&typeof snapshot==='string')inputs.push(snapshot)
    const resp=await studio.run(test?'test':remember?'persist':'trace',source,inputs)
    if(mine===op&&resp.ok&&(test||repeat)&&q.cases.some(t=>t.rectangle))await Promise.all(resp.runs.map((r,i)=>gradePicture(r,q.cases[repeat?caseId:i])))
    if(mine!==op)return
    setBusy(false)
    if(number!==editNo){status('wait');checkSoon(100,true);bottom();return}
    if(resp.error){last={error:resp.error};status('off');bottom();return}
    diagnostics(resp)
    if(!resp.ok){if(test&&q.full)resultInClass(false,source);if(test&&!q.challenge)track(q.id,'work',false);persist();last=null;openTrace(false);bottom();return}
    if(remember&&!failure(resp.runs[0])){
      db.shelf??={}
      if(typeof resp.runs[0].file==='string')db.shelf[key]=resp.runs[0].file
      else delete db.shelf[key]
      persist()
    }
    if(!repeat)last={test,runs:resp.runs,input:inputs[0],initial}
    else last.runs[caseId]=resp.runs[0]
    selected=caseId
    if(test){
      if(!q.challenge){track(q.id,'work',q.cases.every((t,i)=>mark(last.runs[i],t))&&!technique(q.id,source));persist()}
      const allValues=q.cases.every((t,i)=>mark(last.runs[i],t))
      if(q.full){resultInClass(allValues&&(q.live||!technique(q.link,source,q.title)),source);persist()}
      if(allValues){
        last.pattern=q.full&&!q.live?technique(q.link,source,q.title):technique(q.id,source)
        if(!last.pattern){db.done[q.id]=true;db.passedCode??={};db.passedCode[q.id]=source;persist();lesson(true)}
      }else if(mark(last.runs[0],q.cases[0])){
        const failed=q.cases.findIndex((t,i)=>last.runs[i]&&!mark(last.runs[i],t))
        if(failed>0){await execute('case',failed);return}
      }
    }
    setTrace(last.runs[selected],!!last.test)
    openTrace(!!trace)
    tab='result';bottom()
  }catch(e){
    if(mine===op){setBusy(false);status('off');last={error:'无法运行。'+e.message};bottom()}
  }
}
async function stop(){
  ++op;pause();await studio.stop();setBusy(false);status('wait');last=null;clearRun();tab='result';bottom();toast('已停止运行');checkSoon()
}

// Every guided experiment owns a buffer distinct from the lesson example and exercise.
// Only the original exercise region is mirrored into the short version, never a rewritten class shell.
const fullKey=(c,j)=>'L'+c.id+'s'+j
const fullItems=course.flatMap((c,i)=>units[i].steps.flatMap((s,j)=>s.live||s.type==='lab'?[{id:fullKey(c,j),i,j}]:[]))
function fragmentFrom(full,s,fragment){
 const candidates=[fragment,s.initial,s.solution]
 for(const value of new Set(candidates)){
   const {source,offset}=scaffold(value,s),lines=source.split('\n')
   const head=lines.slice(0,offset).join('\n')+(offset?'\n':'')
   const last=lines.slice(offset+value.split('\n').length)
   const tail=(last.length?'\n':'')+last.join('\n')
   const code=full.trimEnd()
   if(!code.startsWith(head)||!code.endsWith(tail.trimEnd())||code.length<head.length+tail.trimEnd().length)continue
   const pad=s.frame?s.frame.split('\n')[offset].match(/^\s*/)[0]:'        '
   const part=code.slice(head.length,code.length-tail.trimEnd().length)
   const out=part.split('\n').map(x=>x.startsWith(pad)?x.slice(pad.length):x).join('\n')
   if(out.length<=4000&&scaffold(out,s).source.trimEnd()===code)return out
 }
 return null
}
function fullLesson(i,j){
 const s=units[i]?.steps[j],c=course[i]
 if(!c||!s||!(s.live||s.type==='lab'))return null
 const id=fullKey(c,j),entry=db.guided?.[c.id]?.entries?.[j],live=!!s.live
 const code=live?s.live.source:scaffold(entry?.text??s.initial,s).source
 const base=live?s.live.source:scaffold(s.initial,s).source
 const cases=live?[[s.live.input,s.want]]:s.cases
 const answer=live?base:scaffold(s.solution,s).source
 const discrepancy=v=>v.length>0&&!answer.split('\n').includes(v)
 const line=live?1:Math.max(1,base.split('\n').findIndex(discrepancy)+1||scaffold(s.initial,s).offset+1)
 return {id,ch:c.ch,title:s.title,short:live?'推演实验':'随堂编程',time:live?6:10,link:c.id,section:j,
   challenge:true,full:true,live,starter:base,beginCode:code,answer,line,
   brief:aiRemoveMarkers(s.body),format:live?'本实验保留原例程的输入和预期。点击“运行”可以看修改后的真实结果。提交用于对照原始输出，预测题仍需回到课堂作答。':(s.label||'从 main 中的语句开始。')+'　提交时用本步骤的 '+cases.length+' 组数据核对。各组输入相互独立。',
   cases:cases.map(([input,out],n)=>({input,out,what:live?'原始例程':'随堂测试 '+(n+1),tip:aiRemoveMarkers(s.help)})),
   note:live?'可自由修改这个副本。原来课堂中的示例会保持不变。':'完整程序单独存稿。提交通过会点亮原课堂步骤。只修改题目片段时，可将结果同步回原来的短代码栏。',
   hints:[aiRemoveMarkers(s.help),aiRemoveMarkers(s.why)],insight:aiRemoveMarkers(s.why)}
}
function openFullLab(i=idx,j=book().pos){
 if(busy)return toast('运行结束后再切换到完整编辑器。')
 const task=fullLesson(i,j)
 if(!task)return
 const k=task.id+'.exercise'
 pause();close();focusMode=false
 document.body.classList.remove('focus','trace-open')
 $('expand').innerHTML=ic('expand')
 if(db.draft[k]==null){
   buffers.delete(k)
   if(task.beginCode!==task.starter)db.draft[k]=task.beginCode
 }
 screen='exercise';lessonStage=2;document.body.dataset.screen=screen
 const loaded=buffers.get(k)?.doc.toString()??db.draft[k]??task.starter
 task.matchesShort=loaded===task.beginCode
 switchTo(i,'work',true,task)
 db.visited=i;db.phase=0;persist();room()
 $('roomBar').innerHTML=btn('fromFull','返回第 '+esc(task.link)+' 节','prev','plain tohome')+
 '<div class="challenge-title">'+ic(task.live?'trace':'lab')+esc(task.short+'　·　'+task.title)+'</div>'+btn('fromFull','回到这一步'+ic('right'),'','plain tonext')
 $('lesson').scrollTop=0;ed.view.requestMeasure();ed.jump(task.line,'focus',true)
 syncMentor()
}
function fullEntry(){
 const c=course[idx]
 const item=(db.guided??={})[c.id]??={pos:q.section,reflection:'',personal:[],entries:{}}
 return item.entries[q.section]??={}
}
function resultInClass(ok,source){
 if(!q.full||q.live)return
 track(q.link,q.section,ok)
 if(!ok)return
 const a=fullEntry(),s=units[idx].steps[q.section]
 const fragment=fragmentFrom(source,s,a.text??s.initial)
 const unchanged=q.beginCode===scaffold(a.text??s.initial,s).source
 const canCopy=fragment!==null&&unchanged&&q.matchesShort
 if(canCopy){a.text=fragment;q.beginCode=source}
 a.tried=true;a.ok=true
 a.result={title:'已在完整编辑器中通过',detail:canCopy?'通过的代码片段已同步到上方。'+s.why:'通过的是独立保存的完整程序。上方短代码保留了你之前的写法，可点“完整编辑器”回看整份答案。'}
}
function returnToGuide(){
 if(!q.full||busy)return
 const j=q.section
 toStage(idx,0);changeStep(j)
 const target=$('micro')
 if(target&&!activeStep()?.live)target.scrollIntoView({block:'center'})
}
function refreshFull(){
 if(!q.full||q.live||busy)return
 const s=units[idx].steps[q.section],value=fullEntry().text??s.initial
 const source=scaffold(value,s).source
 if(source===ed.text())return toast('当前程序已经是这份随堂代码。')
 ask('从随堂片段重新载入','完整编辑器中的内容将替换为当前随堂片段和课程框架。替换后可用 Ctrl + Z 撤销。',()=>{
  ed.replace(source);q.beginCode=source;q.matchesShort=true;ed.jump(scaffold(value,s).offset+1,'focus',true)
 })
}
function fullActions(){
 return '<div class="extra-meta">'+btn('fromFull','回到课堂','prev','link')+
    (q.live?'':btn('pullFull','从片段重新载入','again','link'))+'</div>'
}
function fullLaunch(){
 const savedKey=fullKey(q,book().pos)+'.exercise'
 const has=typeof db.draft[savedKey]==='string'
 return btn('fullLab',has?'继续完整草稿':'完整编辑器','expand','link open-full-lab','title="带上整个程序进行代码补全、编译、回放与提交"')
}

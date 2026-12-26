// Pairs point to the corresponding lesson in the selected curriculum.
let activeMajor=0
const versionCount=()=>versionPairs.filter(p=>db.done[p.classic.id]||db.done[p.modern.id]).length
function versionSnippet(t){
 const code=t.starter
 if(t.level===25)return code
 const parts=code.split('\n')
 const start=parts.findIndex(v=>v.includes('public static void main(')),end=parts.findIndex((v,i)=>i>start&&v==='}')
 if(start<0||end<0)return code
 const body=parts.slice(start+1,end-1).map(l=>l.replace(/^ {8}/,'')).filter(l=>!l.startsWith('Scanner in = ')).join('\n')
 const types=parts.slice(end+1).join('\n').trim()
 return types?types+'\n\n// main 中的使用方式\n'+body:body
}
function modernPanel(i=0,whole=false){
 const pair=versionPairs[i]||versionPairs[0],available=activeMajor>=pair.level
 const position=course.findIndex(c=>c.id===pair.link)
 const card=(type,name,task,enabled)=>{
   const key=task.id+'.exercise'
   const caption=db.done[task.id]?'已通过':db.draft[key]!=null?'有草稿':'待练习'
   const blocked='当前 JDK 不支持该写法，可先读代码或练习左侧版本。'
   return '<section><header><b>'+name+'</b><small class="'+(enabled?'active':'')+'">'+(enabled?caption:'需要 JDK '+pair.level+'+')+'</small></header>'+
     '<div class="guide-code"><pre>'+paintCode(whole?task.starter:versionSnippet(task))+'</pre></div><div class="edition-buttons">'+
     (enabled?'<button class="button '+(type==='b'||!available?'royal':'pale')+'" data-versionlab="'+task.id+'">'+ic('code')+(db.draft[key]!=null?'继续这份草稿':'补全并提交')+'</button>':btn('jdk',activeMajor?'查看其他 JDK':'选择 JDK','coffee','button pale','title="'+esc(blocked)+'"'))+'</div></section>'
 }
 const list=versionPairs.map((v,j)=>'<button data-edition="'+j+'" class="'+(i===j?'chosen':'')+'"><small>JDK '+v.level+'+'+(db.done[v.modern.id]||db.done[v.classic.id]?'　已练习':'')+'</small><span>'+esc(v.title)+'</span></button>').join('')
 modal('Java 版本对照','<div class="edition-layout"><aside class="edition-index scroll"><h3>选学实验　'+versionCount()+' / '+versionPairs.length+'</h3>'+list+'</aside>'+
  '<article class="edition-content scroll"><div class="edition-top"><span>'+ic('coffee')+(ready?'当前 JDK '+esc(version):'JDK 尚未就绪')+'</span><button data-course="'+position+'" class="link">关联课 '+esc(pair.link)+ic('out')+'</button></div>'+
  '<h2>'+esc(pair.title)+'</h2><p>'+esc(pair.summary)+'</p><div class="version-toolbar"><span>'+(whole?'完整起步程序':'关键片段 · 两列均有需要修正的地方')+'</span><button class="link" data-edition="'+i+'" data-whole="'+(whole?'0':'1')+'">'+ic(whole?'shrink':'expand')+(whole?'只看关键片段':'查看完整源码')+'</button></div><div class="edition-pair">'+card('a','JDK 8 起',pair.classic,activeMajor>=8)+card('b','JDK '+pair.level+' 起',pair.modern,available)+'</div>'+
  '<h3>对照时看哪里</h3>'+para(pair.explain)+'<h3>用同一组数据核对</h3><p>'+esc(pair.classic.format)+'</p>'+sample(pair.classic.cases[0].input,pair.classic.cases[0].out)+
  '<p class="edition-notice">两列都是待修正的起步代码，可以分别提交。'+(available?'两种写法都能在当前 JDK 上练习。':'右侧可以先读，选择满足版本要求的 JDK 后即可练习。')+'通过其中一种即可记作已练习，选学记录不影响主线进度。</p></article></div>','edition')
 $('modal').querySelector('.edition-index .chosen')?.scrollIntoView({block:'nearest'})
}
function openVersionLab(id){
 if(busy)return toast('请等当前程序结束。')
 const task=versionExercises.find(x=>x.id===id)
 if(!task)return
 if(!ready||activeMajor<(task.modern?task.level:8))return jdkDialog()
 const i=course.findIndex(c=>c.id===task.link)
 pause();close();focusMode=false;document.body.classList.remove('focus','trace-open')
 screen='exercise';lessonStage=2;document.body.dataset.screen=screen
 $('expand').innerHTML=ic('expand')
 switchTo(i,'work',true,task);room()
 $('roomBar').innerHTML=btn('versionList','版本对照','prev','plain tohome')+'<div class="challenge-title">'+ic('coffee')+'JDK '+(task.modern?task.level:8)+' 起　·　'+esc(task.title)+'</div>'+btn('explain','关联课 '+task.link+ic('right'),'','plain tonext')
 $('lesson').scrollTop=0;ed.view.requestMeasure();syncMentor()
}
function versionForLesson(c){
 const i=versionPairs.findIndex(v=>v.link===c.id)
 if(i<0)return ''
 const pair=versionPairs[i]
 return '<button class="edition-call" data-edition="'+i+'">'+ic('coffee')+'<span><small>选学　·　对照 JDK 8 和 JDK '+pair.level+'</small>'+esc(pair.title)+'</span>'+ic('right')+'</button>'
}
function versionIndex(){
 return Math.max(0,versionPairs.findIndex(p=>p.classic.id===q.id||p.modern.id===q.id||(!q.versionTask&&p.link===q.id)))
}

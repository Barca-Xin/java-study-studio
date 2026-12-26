// Activity IDs are scoped to each curriculum.
const reviewDays=[1,3,7,14,30]
function track(gid,n,right){
 const list=db.revisit??={},id=gid+'/'+n
 const old=list[id]||{wins:0,miss:0}
 const now=Date.now()
 const level=right?Math.min(5,old.wins+1):0
 list[id]={wins:level,miss:old.miss+Number(!right),last:now,next:right?now+reviewDays[level-1]*86400000:now}
}
function dueItems(){
 const queue=[]
 course.forEach((lesson,i)=>{
   units[i].steps.forEach((s,j)=>{
     const id=lesson.id+'/'+j,a=db.guided?.[lesson.id]?.entries?.[j],memo=db.revisit?.[id]||(a?.missed?{next:0,wins:0,miss:a.missed,last:0}:null)
     if(!memo)return
     queue.push({memo,i,j,id,title:s.title,s,lesson})
   })
   for(const [kind,content] of [['pred',lesson.predict],['quiz',lesson.review],['work',null]]){
     const id=lesson.id+'/'+kind,memo=db.revisit?.[id]
     if(!memo)continue
     queue.push({memo,i,j:kind,id,lesson,title:content?content[0]:lesson.title+' · 独立编程',s:content?{type:'review',content}:null})
   }
 })
 return queue.sort((a,b)=>a.memo.next-b.memo.next||b.memo.miss-a.memo.miss)
}
function cleanRevisit(raw){
 const clean={}
 for(const [i,lesson] of course.entries()){
   for(const j of [...units[i].steps.keys(),'pred','quiz','work']){
     const id=lesson.id+'/'+j,m=raw?.[id]
     if(m&&Number.isInteger(m.wins)&&m.wins>=0&&m.wins<=5&&Number.isSafeInteger(m.miss)&&m.miss>=0&&Number.isFinite(m.next)&&Number.isFinite(m.last))clean[id]={wins:m.wins,miss:m.miss,next:m.next,last:m.last}
   }
 }
 return clean
}
function hub(tab='due'){
 const queue=dueItems(),now=Date.now(),due=queue.filter(t=>t.memo.next<=now)
 const items=tab==='wrong'?queue.filter(t=>t.memo.miss>0):tab==='due'?due:queue
 let h='<div class="hub-nav">'+[['due','待复习 '+due.length],['wrong','易错记录'],['all','全部记录'],['challenge','独立挑战'],['projects','项目作品']].map(([k,v])=>'<button data-hub="'+k+'" class="'+(k===tab?'sel':'')+'">'+v+'</button>').join('')+askBtn('list','我的加练','spark','')+'</div>'
 if(tab==='challenge'){
    h+='<div class="hub-intro"><h3>'+ic('lab')+'换题独立做一次</h3><p>每'+sectionKind+'一道新任务。先不看提示，自己设计输入和期望。挑战草稿与原课相互独立。</p></div><div class="challenge-grid">'+challenges.map((c,n)=>'<button class="challenge-link" data-challenge="'+n+'"><small>'+sectionName(c.ch)+'　'+chapters[c.ch-1].replace('配套课 · ','')+'</small><b>'+esc(c.title)+'</b><span>'+(db.done[c.id]?ic('pass')+'已通过':db.draft[c.id+'.exercise']!=null?ic('pencil')+'继续草稿':ic('time')+'约 '+c.time+' 分钟')+ic('arrow')+'</span></button>').join('')+'</div>'
 }else if(tab==='projects'){
   h+='<div class="hub-intro"><h3>'+ic('braces')+(inClass?'基础精讲的编程实践':'从收银台到独立交付')+'</h3><p>每个项目都能导出自己的代码、题面与测试。先读要求，自己拆分，再对照参考实现。</p><div class="open-materials">'+btn('manual','学习与项目手册','book','button pale')+btn('workshop','查看工程实验','open','button pale')+'</div></div>'
   const items=inClass?classProjects:[['A','把输入、循环、条件判断组装成第一张小票。'],['6.6','把整段程序拆成可重复检查的解析、计算与展示方法。'],['8.6','管理多件商品，拒绝价格冲突，替换计价规则。'],['10.6','五份独立源文件。测试入库、交易、持久化与重新加载。'],['12.6','在真实目录里重新编译，检查入口并打包可执行 JAR。'],['12.7','用状态模型、日期、费用和排序解决新的图书借还需求。'],['13.6','追踪每次最优选择，给出可以实际执行的装箱清单。'],['14.6','拆分日志读取、校验、分组和输出，独立核对错误与慢请求。'],['15.6','通过 JDBC 连接真实内存数据库，验证报名、退课与事务回滚。'],['16.6','交付 HTTP 预约服务，使用真实客户端核对响应与后续状态。']]
   h+='<div class="work-gallery">'+items.map(([id,desc])=>{
     const i=course.findIndex(c=>c.id===id),c=course[i]
     if(!c)return ''
     return '<section><div><small>'+id+'　'+(db.done[id]?'已通过':'可练习')+'</small><h3>'+esc(c.title)+'</h3><p>'+esc(desc)+'</p></div><div><button class="plain" data-course="'+i+'">回看课堂</button><button class="button pale" data-work="'+i+'">进入项目 '+ic('arrow')+'</button></div></section>'
   }).join('')+'</div>'
 }else{
   h+='<div class="hub-intro"><h3>'+ic('again')+(tab==='due'?'现在可以重做的题':tab==='wrong'?'有过误答的知识点':'练过的题目')+'</h3><p>答错的题立即进入复习。答对后按照 1、3、7、14、30 天的间隔安排，打开研习室时在这里查看。课堂里的原答案与代码会保留。</p><div class="path-links">'+btn('future','查看学习路线','pin','link')+askBtn('plan','请助教安排复习','spark')+'</div></div>'
   if(!items.length)h+='<div class="quiet">'+ic('check')+(tab==='due'?'目前没有到期的复习。可以先做一道独立挑战。':'这里还没有相应的作答记录。')+'<button data-hub="challenge" class="link">查看挑战 '+ic('arrow')+'</button></div>'
   else h+='<div class="revision-list">'+items.map((t)=>{
     const m=t.memo
     return '<button data-retry="'+esc(t.id)+'"><span class="kind">'+(t.s==null?'编程':t.s.type==='lab'?'随堂':t.j==='quiz'?'自测':t.j==='pred'?'预测':t.s.type==='write'?'推演':'辨析')+'</span><div><b>'+esc(t.title)+'</b><small>'+t.lesson.id+'　'+esc(t.lesson.short)+'　·　'+(m.miss?'有过 '+m.miss+' 次误答':'已答对')+'</small></div><small class="when">'+(m.next<=now?'现在重做':Math.ceil((m.next-now)/86400000)+' 天后到期')+'</small>'+ic('right')+'</button>'
   }).join('')+'</div>'
 }
 modal('复习与挑战',h,'revision')
}
let repeatQuestion=null
function retry(id){
 const r=dueItems().find(x=>x.id===id)
 if(!r)return
 if(!r.s){toStage(r.i,2);return}
 if(r.s.type==='lab'||r.j==='pred'){
    toStage(r.i,r.s.type==='lab'?0:1)
    if(!busy&&r.s.type==='lab')changeStep(r.j)
    return
 }
 repeatQuestion=r
 const s=r.s
 const ask=s.content?s.content[0]:s.prompt
 const options=s.content?s.content[1]:s.answers?.map(v=>v.value)
 const figure=s.show?.views?guideArtifact(s.show.views[0][1]):s.show==='@scene'||s.show==='@main'||s.show==='@flow'?guideArtifact(r.lesson.example.src):s.show?guideArtifact(s.show):''
 modal('重新想一次','<div class="retry-question"><div class="paper-top"><span>'+esc(r.lesson.id+'　'+r.lesson.title)+'</span><button data-returnlearnt="'+r.i+'" class="link">回到原来的讲解 '+ic('book')+'</button></div><h3>'+rich(ask)+'</h3>'+(s.body?'<details><summary>查看题目的背景和条件</summary>'+para(s.body)+'</details>':'')+figure+
   (options?'<div class="choices">'+options.map((opt,k)=>'<button class="choice" data-reanswer="'+k+'"><span>'+String.fromCharCode(65+k)+'</span>'+esc(opt)+'</button>').join('')+'</div>':'<div class="predict-input"><textarea id="retrytext" aria-label="复习答案" rows="3" placeholder="写出你的判断"></textarea>'+btn('retryAnswer','核对','ok','button royal')+'</div>')+'<div id="retryfeedback"></div><div class="dialogactions"><button data-hub="due" class="button pale">返回清单</button></div></div>','revision')
}
function reanswer(k){
 const r=repeatQuestion,s=r.s
 let ok,why
 if(s.type==='write'){
    const text=$('retrytext').value
    if(!text.trim())return
    ok=norm(text).trim()===s.want;why=ok?s.why:s.miss
 }else if(s.content){ok=k===Number(s.content[2]);why=s.content[3]}
 else{ok=!!s.answers[k]?.ok;why=s.answers[k]?.why}
 track(r.lesson.id,r.j,ok);persist()
 $('retryfeedback').innerHTML='<div class="micro-feedback '+(ok?'positive':'repair')+'"><strong>'+ic(ok?'pass':'hint')+(ok?'这一次答对了':'先把这个地方想清楚')+'</strong><p>'+rich(why)+'</p>'+(ok?'':btn('retryAgain','再想一次','again','link'))+'</div>'
 for(const b of document.querySelectorAll('[data-reanswer]')){b.disabled=true;if(+b.dataset.reanswer===k)b.classList.add(ok?'correct':'incorrect')}
 if($('retrytext')){$('retrytext').disabled=true;$('modal').querySelector('[data-do=retryAnswer]').disabled=true}
 $('retryfeedback').scrollIntoView({block:'nearest'})
}
function challengeAt(i){
 if(busy)return toast('等当前代码运行结束后再进入挑战。')
 const c=challenges[i]
 if(!c)return
 const n=course.findIndex(x=>x.id===c.link)
 pause();close();focusMode=false;document.body.classList.remove('focus','trace-open')
 $('expand').innerHTML=ic('expand')
 screen='exercise';lessonStage=2;document.body.dataset.screen=screen
 switchTo(n,'work',true,c);room()
 $('roomBar').innerHTML=btn('home','课程首页','prev','plain tohome')+'<div class="challenge-title">'+ic('lab')+sectionName(c.ch)+'独立挑战　·　'+esc(c.title)+'</div><button data-hub="challenge" class="plain tonext">全部挑战 '+ic('right')+'</button>'
 $('lesson').scrollTop=0;ed.view.requestMeasure();syncMentor()
}
function studioSearch(){
 modal('查找知识点','<input type="search" aria-label="查找课程" id="findCourse" placeholder="例如　循环、String、异常、日期、线程、项目"><div id="findWords"></div><div id="matches"></div>','revision')
 function update(){
  const value=$('findCourse').value.toLowerCase().trim()
  const words=lexicon.filter(x=>!value||[x.name,x.meaning,x.example].join(' ').toLowerCase().includes(value))
    $('findWords').innerHTML=words.length?'<button id="jumpWords" class="link">'+ic('text')+'知识词典 · '+words.length+' 个相关词条'+ic('right')+'</button>':''
    if($('jumpWords'))$('jumpWords').onclick=()=>vocabulary(idx,true,value)
    const found=course.map((c,i)=>{
    const main=[c.id,c.title,c.short,c.goal,chapters[c.ch-1],c.ref?.group||'',c.words?.map(w=>w[0]).join(' ')||''].join(' ').toLowerCase()
    const s=units[i].steps.findIndex(x=>(x.title+' '+x.body).toLowerCase().includes(value))
    if(value&&!main.includes(value)&&s<0)return null
    const step=!value||main.includes(value)?0:s
    return {c,i,step,rank:!value?0:main.includes(value)?1:2}
  }).filter(Boolean).sort((a,b)=>a.rank-b.rank)
  $('matches').innerHTML=found.length?found.map(({c,i,step})=>'<button class="lookup" data-openstep="'+i+'|'+step+'"><b>'+esc(c.id)+'</b><div><strong>'+esc(c.title)+'</strong><small>'+esc(value?units[i].steps[step].title:c.goal)+'</small></div>'+ic('right')+'</button>').join(''):'<p>没找到这组文字。可以试试更短的关键词。</p>'
 }
 $('findCourse').oninput=update;update();$('findCourse').focus()
}

function compareView(index){
 if(!last?.test||!last.runs[index])return
 const run=last.runs[index],t=q.cases[index],ok=mark(run,t)
 const mismatch=failure(run)
 function lines(target,received){
   const a=norm(target).split('\n'),b=norm(received||'').split('\n')
   const end=Math.max(a.length,b.length)
   const fmt=v=>v===undefined?'<span>缺少这一行</span>':v===''?'<span>（空行）</span>':esc(v)
   let rows=''
   for(let i=0;i<Math.min(end,120);i++){
     rows+='<tr class="'+(a[i]!==b[i]?'difference':'')+'"><th>'+(i+1)+'</th><td>'+fmt(a[i])+'</td><td>'+fmt(b[i])+'</td></tr>'
   }
   return '<div class="diff-scroll"><table><thead><tr><th>行</th><th>期望</th><th>实际</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+(end>120?'<small>仅展示前 120 行。请核对程序是否重复打印。</small>':'')
 }
 const cases=q.cases.map((x,j)=>'<button data-comparecase="'+j+'" class="case '+(last.runs[j]?(mark(last.runs[j],x)?'pass':'fail'):'')+(index===j?' chosen':'')+'" '+(last.runs[j]?'':'disabled')+'>'+ic(!last.runs[j]?'info':mark(last.runs[j],x)?'pass':'fail')+'用例 '+(j+1)+'</button>').join('')
 const insight=clue(q,run,t,ed.text())
 modal('用例对照 · '+esc(q.title),'<div class="casebar">'+cases+'</div><div class="compare-main"><h3>'+esc(t.what)+'</h3><h4>完整输入</h4><pre>'+esc(t.input||'无需输入')+'</pre>'+
   (mismatch?feedback(mismatch):'<h4>控制台输出</h4>'+lines(t.out,run.out))+
   (t.file!=null?'<h4>'+(t.textFile?'mydata.txt 文件内容':'inventory.txt 存档')+'</h4>'+lines(t.file,t.textFile?run.lessonText:run.file):'')+
   (mismatch?'':'<div class="micro-feedback '+(ok?'positive':'repair')+'"><strong>'+esc(insight.title)+'</strong><p>'+esc(insight.text)+'</p></div>')+
   '<div class="dialogactions">'+btn('takeInput','复制到输入区','input','button pale')+btn('caseReplay','用这组数据回放','trace','button royal')+'</div></div>','compare-dialog')
 $('modal').dataset.pick=index
}

// Show a focused, course-linked explanation over the editor. Never replace the learner's buffer.
const related=inClass?[
  [/unclosed string|unclosed character|illegal character|';' expected|reached end of file|illegal start/,'1.1',2],
  [/cannot find symbol[\s\S]*Scanner|InputMismatchException|NoSuchElementException/,'1.6',1],
  [/cannot find symbol[\s\S]*(?:getTeam|baseLabel)/,'5.7',3],
  [/cannot find symbol[\s\S]*(?:ArrayList|NoSuchElementException|JOptionPane)|package .*does not exist/,'3.6',3],
  [/already defined|not have been initialized|cannot find symbol/,'1.3',0],
  [/recursive constructor invocation/,'4.7',3],
  [/before supertype constructor|first statement in constructor/,'4.6',6],
  [/cannot inherit from final|assign a value to final|overridden method is final/,'5.1',0],
  [/overridden method does not throw/,'7.8',3],
  [/not within bounds|type argument/,'8.7',5],
  [/lossy conversion|incompatible types/,'1.10',0],
  [/ArithmeticException/,'7.1',1],
  [/no suitable constructor|constructor .* cannot be applied/,'2.6',0],
  [/missing return|unexpected return/,'2.4',0],
  [/private access|weaker access/,'3.2',1],
  [/non-static/,'3.4',0],
  [/does not override/,'4.4',0],
  [/ClassCastException/,'5.8',0],
  [/abstract|cannot be instantiated/,'6.1',0],
  [/unreported exception|already been caught|never thrown/,'7.3',0],
  [/NumberFormatException/,'7.4',0],
  [/ConcurrentModificationException/,'8.5',6],
  [/IndexOutOfBounds|NegativeArraySizeException/,'8.1',6],
  [/NullPointerException/,'8.2',0],
  [/NotSerializableException|ObjectInputStream/,'9.4',0],
  [/FileNotFoundException|IOException/,'9.2',0],
  [/SQLException|SQLSyntaxErrorException|SQLIntegrityConstraintViolationException/,'9.6',6]
]:[
 [/unclosed string|unclosed character|illegal character|empty character/,'1.1',1],
 [/';' expected|reached end of file|illegal start/,'1.1',3],
 [/cannot find symbol[\s\S]*Scanner|NoSuchElementException|InputMismatchException/,'2.1',3],
 [/cannot find symbol[\s\S]*print/,'1.1',1],
 [/already defined|not have been initialized|cannot find symbol/,'1.3',1],
 [/cannot be converted to boolean/,'3.1',1],
 [/ArrayIndexOutOfBoundsException/,'5.3',4],
 [/StringIndexOutOfBoundsException/,'6.2',3],
 [/IndexOutOfBoundsException|UnsupportedOperationException/,'8.1',2],
 [/missing return|unexpected return/,'6.4',2],
 [/cannot be applied|ambiguous/,'6.5',4],
 [/private access/,'7.3',1],
 [/NullPointerException/,'7.4',4],
 [/non-static/,'7.5',3],
 [/final variable/,'7.5',4],
 [/does not override|weaker access/,'8.4',2],
 [/NumberFormatException/,'9.1',2],
 [/unreported exception|never thrown|already been caught/,'9.2',4],
 [/IOException|FileNotFoundException|NoSuchFileException/,'9.3',4],
 [/AssertionError/,'9.5',2],
 [/should be declared in a file named|does not exist/,'9.6',5],
 [/DateTimeParseException/,'11.5',5],
 [/ArithmeticException[\s\S]*decimal/,'11.6',5],
 [/ArithmeticException/,'2.3',1],
 [/StackOverflowError/,'12.2',2],
 [/ExecutionException|InterruptedException/,'12.5',4],
 [/lossy conversion|incompatible types/,'5.2',3]
]
function linkCoach(input){
 const row=related.find(([pattern])=>pattern.test(input||''))
 if(!row)return ''
 const i=course.findIndex(c=>c.id===row[1])
 if(!units[i]?.steps?.[row[2]])return ''
 return '<button class="link peek" data-peek="'+i+'|'+row[2]+'">'+ic('book')+'重看 '+row[1]+' · '+esc(units[i].steps[row[2]].title)+'</button>'
}
function peek(value){
 const [i,j]=value.split('|').map(Number),s=units[i]?.steps[j]
 if(!s)return
 let figure=s.show?.views?guideArtifact(s.show.views[0][1]):s.show==='@scene'||s.show==='@main'||s.show==='@flow'?guideArtifact(course[i].example.src):s.show?guideArtifact(s.show):''
 modal('回看知识点 · '+esc(course[i].id),'<div class="peek-body"><h2>'+esc(s.title)+'</h2>'+para(s.body)+figure+'<div class="another-way"><h4>'+ic('hint')+'换个角度</h4><p>'+rich(s.help)+'</p></div><div class="dialogactions">'+btn('close','回到当前代码','prev','button royal')+'</div></div>','revision')
}

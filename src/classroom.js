const stages=['跟着学','运行例程','动手练习','课后自测']
const overviews=inClass?textbookIntro:['从一句欢迎语开始，认识程序的顺序和变量。','把顾客给出的数字变成程序能用的数据。','把现实里的规则翻译成清楚的判断。','用几行代码，处理一组又一组订单。','分清数值的范围与精度，按行列分析一周的经营数据。','把文本拆成字段，把业务拆成便于测试的方法。','让商品、库存与购物车各自维护自己的状态。','用集合汇总数据，用可替换的策略结算订单。','从无效输入中恢复，验证存档，组织多份源文件。','完成一个能入库、售货、统计、保存和恢复的程序。','用类型、排序、数据流、日期和金额处理真实报表。','分析成本，理解并发，测试并交付独立应用。','用双端队列、优先队列、排序、树、图和动态规划解决新问题。','从文本和字节走到注解、反射、组合设计与日志工具。','使用内存数据库查询、更新与回滚，完成可验收的选课系统。','理解请求与响应，校验真实 JSON，交付本机可调用的预约接口。']
const chapterIcon=inClass?['code','braces','settings','bracket','scroll','list','bug','braces','file','panel']:['code','input','braces','again','bracket','text','braces','list','file','coffee','settings','cap','list','braces','save','out']
let screen='home',slide=0,point=0
let expanded=new Set([0])
let lessonStage=0
const doneNumber=()=>core.filter(completed).length
const percent=()=>Math.round(doneNumber()*100/core.length)
const totalTime=course.reduce((sum,item)=>sum+item.time,0)
const mins=(n)=>n>=60?Math.floor(n/60)+' 小时 '+n%60+' 分钟':n+' 分钟'
function sectionList(n,compact=false){
  return course.map((c,i)=>{
    if(c.ch!==n+1)return ''
    const done=completed(c),half=db.done[c.id]
    const badge=ic(done?'pass':half?'done':compact?'show':'play')
    const header=c.ref?.group?'<div class="part-heading">'+esc(c.ref.group)+'</div>':''
    return header+'<button class="entry '+(done?'finished ':'')+(compact&&idx===i?'here':'')+'" data-course="'+i+'"><i>'+badge+'</i><em>'+c.id+'</em><span>'+esc(c.title)+'</span>'+(compact?'':activityBadge(i)+'<small>'+(done?'已完成':half?'待自测':c.time+' 分钟')+'</small>'+ic('right'))+'</button>'
  }).join('')
}
function home(){
  if(busy)return toast('当前代码正在运行，结束后即可返回。')
  pause();$('pop').hidden=true
  document.body.classList.remove('focus','trace-open','notes-open')
  screen='home';document.body.dataset.screen=screen
  const hasStarted=Number.isInteger(db.visited)&&!!course[db.visited]
  const allDone=doneNumber()===core.length
  const next=hasStarted?course[db.visited]:course[0]
  const action=allDone?'回顾课程':hasStarted?'继续学习':'开始学习'
  const before=$('home').scrollTop
  $('home').innerHTML=`<div class="home-shell">
    <section class="hero">
      <div class="hero-art"><div class="lattice"></div><img draggable="false" src="course-cover.png" alt="蓝色 Java 教材、咖啡和铅笔"></div>
      <div class="covertext">
        <div class="kicker"><span>${ic('book')}${label}</span><i></i>${inClass?'全中文讲解':'零基础可学'}</div>
        <h1>${inClass?'<strong>Java</strong> 面向对象编程':'从零开始学 <strong>Java</strong>'}</h1>
        <p>${inClass?'从看懂第一行代码，到自己设计相互协作的类。<br>从真实问题出发，边写边看对象与数据的变化。':'从第一句欢迎语，到独立交付带数据库的预约服务。<br>读懂原理，亲手编程，再用测试验证你的判断。'}</p>
        <div class="covermeta"><span>${ic('text')}${inClass?'9 讲 + GUI 配套课 · '+course.length+' 节':chapters.length+' 章 · '+course.length+' 节'}</span><span>${ic('braces')}${units.reduce((n,t)=>n+t.steps.filter(s=>s.type==='lab').length,0)} 次随堂编程</span><span>${ic('coffee')}课程可离线</span></div>
        <div class="coverbuttons">${btn('begin',action+ic('arrow'),'','button royal')}${inClass?btn('sources','按主题找课','book','button ghostplay'):btn('debugDemo','体验调试示例','show','button ghostplay')}</div>
      </div>
    </section>
    <div class="overview">
      <div class="syllabus"><header><h2>课程大纲</h2><div class="grow"></div>${btn('future','学习路线','pin','plain roadmap-shortcut')}${btn('courseSearch','查找课程','search','plain')}${btn('openAll',expanded.size===chapters.length?'全部收起':'全部展开','scroll','plain')}</header>
      <div class="outline">${chapters.map((chapter,n)=>{
        const set=course.filter(c=>c.ch===n+1),m=set.reduce((a,b)=>a+b.time,0)
        const open=expanded.has(n)
        return '<section class="unit '+(open?'open':'')+'"><button class="unitmain" data-unit="'+n+'" aria-expanded="'+open+'"><i class="unit-icon tint'+n+'">'+ic(chapterIcon[n])+'</i><span><b>'+(inClass?(n===9?chapter:sectionName(n+1)+'　'+chapter):'第 '+(n+1)+' 章　'+chapter)+'</b><small>'+overviews[n]+'</small></span><small class="unitstat">'+set.length+' 节　·　'+mins(m)+'</small>'+ic('down')+'</button>'+(open?'<div class="unitlist">'+sectionList(n)+'</div>':'')+'</section>'}).join('')}</div></div>
      <div class="course-aside">
        <section class="meter-card"><header><h3>学习进度</h3>${btn('record','详情'+ic('right'),'','link')}</header>
        <div class="meter-row"><div class="meter" style="--percent:${percent()}%"><b>${percent()}<small>%</small></b></div>
        <div><b>${inClass?'主线':'学完'} ${doneNumber()} / ${core.length} 节</b>${inClass?'<small class="elective-status">选学 '+course.filter(c=>c.ref.optional&&completed(c)).length+' / '+(course.length-core.length)+' 节</small>':''}<small class="guide-mini-progress">随堂活动已完成 ${units.reduce((sum,t,i)=>sum+t.steps.filter((_,j)=>db.guided?.[course[i].id]?.entries?.[j]?.ok).length,0)} / ${units.reduce((n,t)=>n+t.steps.length,0)}</small><p>${allDone?(inClass?'主线已经完成':'已完成全部课程'):(hasStarted?'上次学到':'从这里开始')+' · '+esc(next.title)}</p></div></div></section>
        <section class="pathcard"><h3>复习与独立挑战</h3><p>待复习 ${dueItems().filter(t=>t.memo.next<=Date.now()).length} 题　·　挑战已通过 ${challenges.filter(t=>db.done[t.id]).length} / ${challenges.length}</p><button data-hub="challenge" class="link">换一道新题 ${ic('arrow')}</button></section>
        <section class="pathcard mentor-card"><h3>${ic('spark')}AI 助教 <small>可选</small></h3><p>按课堂内容提问，也可以增加独立的编程练习。</p><div>${askBtn('toggle','随时提问','chat')}${askBtn('list','我的加练','lab')}</div></section>
        ${inClass?'<section class="future-course featured-book"><span class="tiny">第一讲 · 综合练习</span><h3>亲手写一张乘法表</h3><p>用两层循环决定每一行从何处开始，在哪一列结束。</p>'+btn('project','打开练习'+ic('right'),'','link')+btn('debugDemo','体验分支回放','trace','link')+'</section>':`<section class="outcome"><div class="slip"><div class="ticket"><i>${ic('coffee')}</i><span></span><span></span><span></span><b>¥ 100</b></div></div><div><span class="tiny">首个阶段项目</span><h3>自助收银台</h3><p>读入价格，算出优惠，<br>打印一张结算单。</p>${btn('project','查看项目'+ic('arrow'),'','link')}</div></section>`}
        <section class="future-course"><h3>项目作品</h3><p>${inClass?'追踪舞台灯光对象、定位矩形、移动圆心，再到访客数组和对象文件。':'从收银台、库存和图书借还，走到数据库选课与 HTTP 预约。'}</p><button class="link" data-hub="projects">打开项目清单 ${ic('arrow')}</button></section><section class="future-course"><h3>Java 版本对照</h3><p>同一份需求，两代写法。已练习 ${versionCount()} / ${versionPairs.length} 组。</p>${btn('versionList','进入选学实验'+ic('arrow'),'','link')}</section><section class="future-course"><h3>学习路线与手册</h3><p>${inClass?'按学习目标或课号查找课程，弄懂关键术语与例题。':'学会核对边界、验证错误修复、交付能被重建的项目。'}</p><div class="open-materials">${btn('lexicon','知识词典','text','plain')}${btn('manual','学习手册','book','plain')}${btn('workshop','工程实验','open','plain')}</div>${btn('future','查看六阶段学习路线'+ic('arrow'),'','link')}</section><section class="future-course"><h3>${otherLabel}</h3><p>两条学习路线分别保存进度、作业和笔记。</p>${btn('tracks','切换课程'+ic('arrow'),'','link')}</section>
      </div>
    </div>
  </div>`
  $('home').scrollTop=before;syncMentor()
}

// Each card changes a single concept. It shows a model before the learner runs the full example in Java.
const walk=[
 {intro:'同一句指令，换一句话',note:'点下面的文字，看双引号里面发生了什么。',name:'店门口的显示屏',options:['早上好','欢迎光临','明天见'],view:(s)=>['System.out.println("'+s+'");',s,'程序把双引号里的内容送到屏幕上。'],style:'sign'},
 {intro:'换行发生在哪里？',note:'切换第一条语句，对比两次输出的位置。',name:'取餐显示屏',options:['用 print','用 println'],view:(s,i)=>['System.out.'+(i?'println':'print')+'("订单");\nSystem.out.println(12);','订单'+(i?'\n':'')+'12',i?'第一句已经换行，编号被送到了第二行。':'第一句输出后还在原地，编号紧跟在文字后面。'],style:'sign'},
 {intro:'变量里的数会改变',note:'选择不同的用量，留意 stock 的新值。',name:'当前库存',options:['用掉 1 个','用掉 3 个','用掉 8 个'],view:(s,i)=>{let n=[1,3,8][i];return ['int stock = 8;\nstock = stock - '+n+';',8+'  →  '+(8-n),'先算出 8 − '+n+'，再把 '+(8-n)+' 写回 stock。']}},
 {intro:'输入像一列等待取走的数字',note:'交换输入顺序，再看变量分别拿到了什么。',name:'两次读取后',options:['3  5','5  3','1  9'],view:s=>{const [a,b]=s.split('  ');return ['int drinks = in.nextInt();\nint snacks = in.nextInt();','drinks = '+a+'\nsnacks = '+b,'第一次读取的是 '+a+'，接着才是 '+b+'。']}},
 {intro:'这笔费用应该加几次？',note:'同样两杯饮品，比较括号带来的区别。',name:'应付金额',options:['整单加 3 元','每杯加 3 元'],view:(s,i)=>['int cups = 2;\nint total = '+(i?'cups * (9 + 3)':'cups * 9 + 3')+';',i?'¥ 24':'¥ 21',i?'先加后乘，两杯都收了附加费。':'先乘后加，整笔订单只收一次附加费。']},
 {intro:'装满几袋，还剩几个？',note:'每袋 5 个。选择面包数量，观察商和余数。',name:'分装结果',options:['4 个','10 个','17 个'],view:(s)=>{const n=parseInt(s);return ['int bread = '+n+';\nint bags = bread / 5;\nint left = bread % 5;',Math.floor(n/5)+' 袋　余 '+n%5+' 个',n+' = 5 × '+Math.floor(n/5)+' + '+n%5+'。']}},
 {intro:'刚好够，也算够吗？',note:'一次需要 3 件。把库存调到临界值试试。',name:'订单状态',options:['2 件','3 件','4 件'],view:(s,i)=>['int stock = '+parseInt(s)+';\nboolean ok = stock >= 3;',i?'可以下单':'库存不足',parseInt(s)+' >= 3 的结果是 '+!!i+'。']},
 {intro:'缺一个条件会怎样？',note:'换一位顾客，观察优惠条件。',name:'领券资格',options:['会员 · 18 元','会员 · 20 元','非会员 · 28 元'],view:(s,i)=>['boolean ok =\n    member == 1 && amount >= 20;',i===1?'符合条件':'不符合条件',['会员没达到金额门槛。','两个判断都成立。','金额够了，但需要会员身份。'][i]]},
 {intro:'只进入第一个命中的分支',note:'切换配送距离，观察落入哪个区间。',name:'配送范围',options:['3 千米','5 千米','9 千米'],view:(s,i)=>['if (km <= 3)     { /* 近 */ }\nelse if (km <= 8){ /* 中 */ }\nelse             { /* 远 */ }',['近','中','远'][i],['第一个条件就成立。','先排除 3 千米以内的情况，再判断第二个条件。','前两个判断都不成立，最后进入 else。'][i]]},
 {intro:'循环的最后一轮',note:'固定 n = 3，查看不同轮次的判断结果。',name:'当前动作',options:['i = 1','i = 3','i = 4'],view:(s,i)=>['while (i <= 3) {\n    System.out.println(i);\n    i++;\n}',i===2?'退出循环':'输出 '+[1,3][i],['条件为真，打印后把 i 加 1。','相等时仍会执行这一轮。','4 大于 3，不再进入循环。'][i]]},
 {intro:'每一轮，都在上一次的结果上累加',note:'查看每轮结束后保存的总数。',name:'本轮累加',options:['第一轮','第二轮','第三轮'],view:(s,i)=>['int sum = '+[0,2,6][i]+';\nint i = '+(i+1)+';\nsum += 2 * i;',[0,2,6][i]+' + '+2*(i+1)+' = '+[2,6,12][i],'这一步把 sum 更新成 '+[2,6,12][i]+'，下一轮从这里继续。']},
 {intro:'处理了几笔，有几笔达标？',note:'按顺序读入 30、12、45，只有满 30 才计数。',name:'已达标数量',options:['第一笔','第二笔','第三笔'],view:(s,i)=>['if (price >= 30) {\n    count++;\n}',[1,1,2][i]+' / '+(i+1)+' 笔','价格为 '+[30,12,45][i]+'。'+(i===1?'没有达到门槛，计数不变。':'达到门槛，计数加 1。')]},
 {intro:'先汇总，再结算',note:'先看配送费示例。选择一笔订单，比较原价与实付。',name:'订单结算',options:['10 + 14 元','10 + 20 元','20 + 30 元'],view:(s,i)=>['int due = total;\nif (total < 30) {\n    due += 5;\n}','¥ '+[29,30,50][i],i===0?'总价 24 元，不满 30 元，另加 5 元配送费。':'这笔订单已经满 30 元，不再收配送费。']}
]
function paintCode(code){
  const reg=/("(?:[^"\\]|\\.)*"|\/\*.*?\*\/|\b(?:int|if|else|while|boolean|for|public|static|void|class|import|new|return)\b|\d+|\b\w+(?=\()|[><=+!%&|*\/-]+)/g
  return code.split(reg).map((part,i)=>i%2?'<span class="tok'+(part.startsWith('"')?'str':part.startsWith('/*')?'com':/^\d/.test(part)?'num':/^[><=+!%&|*\/-]/.test(part)?'op':/^(?:nextInt|print|println|main|Scanner)$/.test(part)?'fn':'key')+'">'+esc(part)+'</span>':esc(part)).join('')
}
function scene(){
  const art=activeStep()?.show
  const demo=art?.views?{options:art.views.map(v=>v[0]),name:art.name,view:(_,i)=>art.views[i].slice(1)}:walk[idx],e=$('scene')
  if(!e)return
  const [code,result,detail]=demo.view(demo.options[slide],slide)
  e.innerHTML=`<div class="visual">
    <div class="livecode"><div class="viz-label">${ic('code')}${art?.views?'对照演示':'关键代码'}</div><pre>${paintCode(code)}</pre><div class="switches">${demo.options.map((v,i)=>'<button data-slide="'+i+'" aria-pressed="'+(slide===i)+'">'+esc(v)+'</button>').join('')}</div></div>
    <div class="picture ${demo.style||''}"><div class="floating-screen"><small>${ic(demo.style?'coffee':'trace')}${demo.name}</small><strong>${esc(result)}</strong><i></i></div></div>
    </div><div class="scene-foot">${ic('hint')}<span>${esc(detail)}</span></div>`
}
function inlinePoint(){
  const d=q.points[point],snippet=q.example.src.split('\n')[d.line-1].trim()
  $('anatomy').innerHTML=`<div class="anatomy-tabs">${q.points.map((p,i)=>'<button data-point="'+i+'" class="'+(i===point?'selected':'')+'">'+p.title+'</button>').join('')}</div><div class="focusline"><code>${esc(snippet)}</code><p>${esc(d.desc)}</p></div>`
}
function sidebar(){
  return `<aside class="reader-nav scroll"><div class="railhead"><h3>课程目录</h3><span>${doneNumber()}/${core.length}</span></div><div class="rail-progress"><i style="width:${percent()}%"></i></div>${chapters.map((name,n)=>'<details '+(q.ch===n+1?'open':'')+'><summary><em>'+String(n+1).padStart(2,'0')+'</em>'+esc(name)+ic('down')+'</summary>'+sectionList(n,true)+'</details>').join('')}</aside>`
}
function readPage(){
  if(screen==='read')return renderTutor()
  const lastCore=inClass&&q.id==='9.4'
  const lastInChapter=(!(inClass&&q.id==='9.6')&&course[idx+1]?.ch!==q.ch)||lastCore
  const electives=lastCore?'<section class="option-steps"><b>主线到这里结束</b><p>接下来可以选学数据库或 Swing。两部分单独记录，不影响主线完成情况。</p><div>'+btn('record','核对主线进度','pass','link')+'<button class="link" data-course="'+course.findIndex(c=>c.id==='9.5')+'">数据库选学 '+ic('right')+'</button><button class="link" data-course="'+course.findIndex(c=>c.id==='10.1')+'">Swing 配套课 '+ic('right')+'</button></div></section>':''
  const challenge=challenges[q.ch-1]
  const action=lastInChapter&&challenge&&completed(q)?'<section class="cross-check"><div><h3>'+ic('lab')+'本'+sectionKind+'独立挑战 · '+esc(challenge.title)+'</h3><p>'+(db.done[challenge.id]?'已通过，你也可以换一种写法再做一次。':'换一个场景，先不看原来的代码，试试自己解决。')+'</p></div><button class="button" data-challenge="'+(q.ch-1)+'">进入挑战 '+ic('arrow')+'</button></section>':''
  $('reader').innerHTML=sidebar()+'<div class="paper-scroll scroll"><article class="paper">'+
    '<div class="paper-top"><span>'+esc(q.id)+'　 /　'+esc(q.short)+'</span><small>'+ic('time')+q.time+' 分钟</small></div>'+
    '<h1>再想一步</h1><p class="paper-lead">'+esc(q.goal)+'</p>'+question(true)+
    '<div class="finish"><div>'+ic(db.done[q.id]?'pass':'code')+'<b>'+(db.done[q.id]?'编程练习已通过':'还有一道练习等你完成')+'</b></div>'+btn('practice',db.done[q.id]?'回看代码':'去做练习','pencil','button pale')+'</div>'+action+electives+
    '<div class="paper-tail">'+btn('explain','回看原理','prev','plain')+btn('next',(idx===course.length-1?'学习总结':lastCore?'选学数据库':'下一节')+ic('arrow'),'','button royal')+'</div></article></div>'
  $('reader').querySelector('.reader-nav .entry.here')?.scrollIntoView({block:'nearest'})
}
function room(){
  if(screen==='home')return
  const i=lessonStage
  $('roomBar').innerHTML='<div class="path-steps">'+stages.map((s,n)=>'<button class="'+(i===n?'now':'')+'" data-stage="'+n+'"><i>'+(n+1)+'</i>'+s+'</button>').join('<span></span>')+'</div>'+btn('home','课程首页','prev','plain tohome')+btn('next',idx===course.length-1?'课程总结':(inClass&&q.id==='9.4'?'进入选学':'下一节')+ic('right'),'','plain tonext')
  const l=document.querySelector('.lesson')
  let b=$('practiceTabs')
  if(!b){b=document.createElement('div');b.id='practiceTabs';l.prepend(b)}
  b.innerHTML=btn('taskTab',isLesson()?'例程导读':'练习要求',isLesson()?'book':'pencil','tab-button')+btn('traceTab','执行回放','trace','tab-button')
  document.querySelector('.replay .bar').innerHTML=btn('taskTab',isLesson()?'例程导读':'练习要求',isLesson()?'book':'pencil','tab-button')+btn('traceTab','执行回放','trace','tab-button')+'<span id="stepNo"></span>'
  controls()
}
function toStage(n,step=0){
  if(busy){toast('代码正在运行，稍等一下或点击停止。');return}
  if(n<0||n>=course.length){recordPage();return}
  pause();close();focusMode=false
  document.body.classList.remove('focus','trace-open')
  $('expand').innerHTML=ic('expand')
  screen=['read','example','exercise','review'][step]
  lessonStage=step;document.body.dataset.screen=screen
  slide=0;point=0
  if(q.challenge||n!==idx||mode!==['learn','learn','work','quiz'][step])switchTo(n,['learn','learn','work','quiz'][step])
  else lesson()
  db.visited=n;db.phase=step;persist();room()
  if(step===0||step===3)readPage()
  else{ flashMentor()
    $('lesson').scrollTop=0
    ed.view.requestMeasure()
    if(step===1){ed.jump(q.points[0].line,'focus');if(!last)bottom()}
    if(step===2&&q.oop&&q.edits?.length&&q.starter.split('\n').length>=12&&ed.text()===q.starter)ed.jump(q.edits[0],'focus')
  }
  syncMentor()
}
function openTrace(open=true){
  document.body.classList.toggle('trace-open',!!open)
  if(!open)pause()
  controls()
}
function recordPage(){
  modal('学习进度','<div class="course-head"><div><em>Java 程序设计</em><h2>学完 '+doneNumber()+' / '+core.length+' 节'+(inClass?'主线':'')+'</h2><p>每节的编程练习和课后自测都通过，才计入完成进度。</p>'+btn('future','学习路线','pin','link')+'</div>'+btn('begin','继续学习'+ic('arrow'),'','button royal')+'</div><div class="progress-list">'+course.map((c,i)=>'<button data-course="'+i+'"><b>'+esc(c.id)+'</b><span>'+esc(c.title)+'</span><small>随堂 '+units[i].steps.filter((_,j)=>db.guided?.[c.id]?.entries?.[j]?.ok).length+'/'+units[i].steps.length+'</small><small>'+ic(db.done[c.id]?'pass':'code')+'编程</small><small>'+ic(db.quiz[c.id]===+c.review[2]?'pass':'help')+'自测</small>'+ic('right')+'</button>').join('')+'</div>')
}
function notebook(n=idx){
  if(!db.notes)db.notes={}
  const c=course[n],data=db.notes[c.id]||''
  modal('我的笔记','<div class="notegrid"><div class="note-list scroll">'+course.map((item,i)=>'<button class="'+(n===i?'here':'')+'" data-notenum="'+i+'">'+esc(item.id+'　'+item.short)+(db.notes[item.id]?ic('pencil'):'')+'</button>').join('')+'</div><div class="note-draft"><h3>'+esc(c.title)+'</h3><textarea id="memoText" maxlength="8000" placeholder="这节课，你想记住什么？">'+esc(data)+'</textarea><div class="note-last"><small>自动保存到本机</small>'+btn('close','完成','ok','button royal')+'</div></div></div>','notes')
  $('memoText').oninput=e=>{db.notes[c.id]=e.target.value;persist()}
  $('memoText').focus()
}
function futurePage(){
  modal('按目标选择学习内容','<div class="roadmap">'+chapters.map((name,i)=>'<div><button class="link" data-course="'+course.findIndex(c=>c.ch===i+1)+'"><b>'+String(i+1).padStart(2,'0')+'　'+esc(name)+'</b>'+ic('right')+'</button><p>'+overviews[i]+'</p></div>').join('')+'</div>')
}

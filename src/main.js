
function setTrace(r,isTest){
  pause();trace=r?.steps?.length?r:null;frame=0
  if(trace&&isTest){
    const c=clue(q,r,q.cases[selected],ed.text())
    frame=c?.step??Math.max(0,trace.steps.length-1)
    if(!c?.step&&c?.line){
      const i=trace.steps.findIndex(s=>s.line===c.line)
      if(i!==-1)frame=i
    }
  }
  renderTrace()
}
function controls(){
  const len=trace?.steps.length||0
  $('seek').disabled=!len;$('seek').max=Math.max(len-1,1);$('seek').value=frame
  $('seek').style.setProperty('--progress',(len>1?frame/(len-1)*100:0)+'%')
  $('back').disabled=!len||frame===0;$('forward').disabled=!len||frame>=len-1
  $('play').disabled=len<2;$('play').innerHTML=playing?ic('pause')+'暂停':frame===len-1&&len>1?ic('again')+'重播':ic('play')+'播放'
  $('stepNo').textContent=len?'第 '+(frame+1)+' / '+len+' 步':''
}
function pause(){clearTimeout(timer);playing=false;controls()}
function play(){
  if(playing){pause();return}
  if(!trace)return
  if(frame===trace.steps.length-1)frame=0
  playing=true;renderTrace()
  function tick(){
    if(!trace||!playing)return
    if(frame<trace.steps.length-1){frame++;renderTrace()}
    if(frame>=trace.steps.length-1){pause();return}
    timer=setTimeout(tick,1050/db.speed)
  }
  timer=setTimeout(tick,1050/db.speed)
}
function seek(n){
  if(!trace)return
  openTrace();pause();frame=Math.min(Math.max(0,n),trace.steps.length-1);renderTrace()
}
function renderTrace(){
  controls();flashMentor()
  const el=$('trace')
  if(!trace){
    if(isLesson()&&!busy&&!last?.runs){
      el.innerHTML=question(false)+btn('run','运行验证','play','button teal full predictRun')
      return
    }
    el.innerHTML='<div class="empty"><div class="empty-drawing">'+ic('trace')+'</div><strong>'+(busy?'正在记录执行过程':'运行后查看执行过程')+'</strong><p>'+(busy?'正在采集代码行和变量值':'逐行高亮代码，观察变量和输出的变化。')+'</p></div>'
    return
  }
  const d=describe(trace,frame,ed.text())
  ed.jump(d.s.line,'step')
  const keys=Object.keys(d.vars)
  let body='<div class="current"><div class="lineinfo"><button data-line="'+d.s.line+'">'+ic('goto')+'第 '+d.s.line+' 行</button><span>'+esc(d.label)+'</span></div>'+
    '<div class="expression">'+compact(d.expression,120)+'</div><p>'+esc(d.note)+'</p></div>'
  if(d.s.file&&ed.text().includes('// file: '))body+='<div class="stack">源文件　'+esc(d.s.file)+' · 第 '+d.s.localLine+' 行</div>'
  if(d.s.thread&&(d.s.thread!=='main'||trace.steps.some(s=>s.thread&&s.thread!=='main')))body+='<div class="stack">当前线程　'+esc(d.s.thread)+'</div>'
  if(d.s.stack.length>1)body+='<div class="stack">'+esc(d.s.stack.slice().reverse().join(' → '))+'</div>'
  body+='<div class="watch"><h3>变量状态<small>'+(d.next&&d.s.stack.join()!==d.next.stack.join()?'切换前的栈帧':'本步执行后')+'</small></h3>'
  if(keys.length)body+='<div class="vars">'+keys.map(k=>{
    const val=d.vars[k],change=val!==d.before[k],big=val.length>7||k.length>8
    return '<div class="var '+(change?'changed ':'')+(big?'big':'')+'"><label>'+esc(k)+'</label><b>'+(change&&d.before[k]!==undefined?'<del>'+compact(d.before[k],24)+'</del>'+ic('arrow'):'')+compact(val,256)+'</b></div>'
  }).join('')+'</div>'
  else body+='<p class="muted">'+(q.ch===1&&idx<2?'这一段只输出内容，没有声明变量。':'这一步没有可显示的局部变量。')+'</p>'
  const refs=Object.create(null)
  for(const k of keys){const tag=d.vars[k].match(/^(?:[\w$]+ )?(#\d+)\s/);if(tag)(refs[tag[1]]??=[]).push(k)}
  for(const [name,group] of Object.entries(refs))if(group.length>1)body+='<div class="alias-flag">'+ic('braces')+' '+esc(group.join('、'))+' 指向同一对象 '+esc(name)+'</div>'
  body+='</div>'
  const pathKey=['sum','total','stock','count','i','n',d.delta].find(k=>Object.hasOwn(d.vars,k)&&/^-?\d+$/.test(d.vars[k]))
  if(pathKey){
    const vals=[]
    for(let k=0;k<=frame;k++){
      const s=trace.steps[k+1]||trace.steps[k],v=s.vars[pathKey]
      if(v!==undefined&&v!==vals.at(-1)?.v)vals.push({v,j:k})
    }
    if(vals.length>1){
      body+='<div class="history"><h3>'+esc(pathKey)+' 的变化<small>点击回看</small></h3><div class="chain">'+(vals.length>5?'<span>…</span>':'')+vals.slice(-5).map(({v,j},i)=>(i?ic('arrow'):'')+'<button data-jump="'+j+'" title="回到第 '+(j+1)+' 步">'+esc(v)+'</button>').join('')+'</div></div>'
    }
  }
  body+='<div class="stdout"><h3>'+ic('terminal')+'当前输出</h3><pre class="'+(d.out?'':'muted')+'">'+(d.out?compact(d.out.trimEnd()||'↵',500):'尚未输出')+'</pre></div>'
  el.innerHTML=body
}
function diagBody(){
  if(!diag.length)return '<div class="message row">'+ic('info')+'<div><b>'+($('compile').className==='ok'?'编译通过':'编译检查')+'</b><p>使用已连接的 JDK 检查 Main.java。按 F9 可以随时重新编译。</p></div>'+btn('compile','重新编译','code','button pale')+'</div>'
  return diag.map(d=>'<div class="message row">'+ic(d.kind==='ERROR'?'fail':'warn')+'<div><b>'+esc(d.help)+'</b>'+(d.file&&d.localLine!==d.line?' <code>'+esc(d.file)+' 第 '+d.localLine+' 行</code>':'')+' '+(d.line>0?'<button data-line="'+d.line+'" class="link">第 '+d.line+' 行，第 '+d.col+' 列 '+ic('out')+'</button>':'')+'<pre>'+esc(d.msg)+'</pre>'+linkCoach(d.msg)+(d.kind==='ERROR'?askBtn('diagnose','让助教分析','chat','link diag-ask'):'')+'</div></div>').join('')
}
function diskView(){
  const current=db.shelf?.[key]
  const latest=last?.runs?.[selected]
  const display=(t)=>typeof t==='string'?'<pre>'+esc(t||'（空文件）')+'</pre>':'<p class="muted">这次没有保存该文件。</p>'
  const demo=last?.test&&latest?'<h3>用例 '+(selected+1)+' · 实际写入</h3>'+display(latest.file)+(q.cases[selected]?.file!=null?'<h3>用例期望文件</h3>'+display(q.cases[selected].file):''):''
  modal('练习文件 · inventory.txt','<div class="disk-view">'+demo+'<h3>'+esc(q.title)+' · '+(isLesson()?'例程':'练习')+'的个人存档</h3>'+display(current)+'<p>每次运行都会创建独立的练习目录，恢复这一页上次成功运行留下的文件。程序结束后，保留不超过 24,000 字节的 UTF-8 文本。例程和练习各存一份，提交检测不修改个人存档。</p><div class="dialogactions">'+(typeof current==='string'?btn('clearFile','清空个人存档','reset','button pale'):'')+btn('close','回到代码','prev','button royal')+'</div></div>')
}
function bottom(){
  $('disk').hidden=!q.disk
  $('compare').hidden=!last?.test||!last.runs?.[selected]||tab!=='result'||busy
  const el=$('bottom')
  const l=last,err=diag.filter(d=>d.kind==='ERROR')
  $('diagCount').textContent=diag.length?String(diag.length):''
  $('resultLabel').textContent=l?.test?'检测结果':'运行结果'
  for(const b of document.querySelectorAll('[data-tab]'))b.classList.toggle('active',b.dataset.tab===tab)
  const passed=l?.test?q.cases.filter((t,i)=>mark(l.runs[i],t)).length:0
  $('summary').innerHTML=busy?ic('busy')+'处理中':l?.test?'<span class="'+(passed===q.cases.length?'good':'count')+'">'+ic(passed===q.cases.length?'pass':'scan')+passed+' / '+q.cases.length+' 组通过</span>':err.length?'<span class="bad">'+err.length+' 处编译错误</span>':''
  if(tab==='input'){
    el.innerHTML='<div class="inputbox"><textarea id="stdin" spellcheck="false" placeholder="无需输入的程序请留空" aria-label="标准输入">'+esc(activeInput())+'</textarea><div><p>运行使用这里的数据。提交时按题目用例逐组检测。</p>'+btn('sample','恢复样例输入','reset','plain')+btn('run','运行','play','button teal')+'</div></div>'
    $('stdin').oninput=e=>inputValues.set(key,e.target.value);return
  }
  if(tab==='diagnostic'){el.innerHTML=diagBody();return}
  if(busy){el.innerHTML='<div class="message row">'+ic('busy')+'<div><b>正在运行你的 Java 代码</b><p>执行完成后，可以回看每一步的变量变化。</p></div></div>';return}
  if(l?.error){el.innerHTML='<div class="message row">'+ic('fail')+'<p>'+esc(l.error)+'</p></div>';return}
  if(!l){
    if(err.length){el.innerHTML=diagBody();return}
    el.innerHTML='<div class="message row welcome">'+ic(isLesson()?'lab':'terminal')+'<div><b>'+(isLesson()?'先想一想结果，再运行例程':'准备好后，提交代码检测')+'</b><p>当前输入　<code>'+esc(activeInput()||'无需输入')+'</code>　'+btn('input','修改','pencil','link')+'</p></div><small>Ctrl + Enter 运行</small></div>';return
  }
  const r=l.runs[selected],t=l.test?q.cases[selected]:null
  if(!r){el.innerHTML='<div class="message">本次执行提前停止。</div>';return}
  const f=failure(r),all=l.test&&passed===q.cases.length&&!l.pattern
  if(!t){
    const longOutput=[l.input,r.out].some(v=>norm(v||'').length>28||norm(v||'').includes('\n'))
    el.innerHTML='<div class="simple-result'+(longOutput?' detailed-output':'')+'"><div><h4>输入数据 '+btn('input','修改','','link')+'</h4><pre>'+esc(l.input||'无需输入')+'</pre></div><div><h4>实际输出</h4><pre>'+esc(r.out||'（无输出）')+'</pre></div>'+
      (f?feedback(f):'<div class="feedback"><b class="good">'+ic('pass')+'运行结束</b><p>'+(isLesson()?'对照预测结果。可以在左侧逐步回放，或修改例程再运行。':'这是一次试运行。点击“提交检测”检查题目的所有用例。')+'</p>'+(r.err?'<h4>标准错误流 · System.err</h4><pre>'+esc(r.err)+'</pre>':'')+'</div>')+'</div>'+actualArtifact(r)
    return
  }
  let info=clue(q,r,t,ed.text())
  if(l.pattern)info={title:"输出一致，还要检查实现方式",text:l.pattern}
  if(all)info={title:'全部测试通过',text:q.challenge?q.insight:'你已经完成了这道练习。换个条件，检验一下是否理解了背后的原理。'}
  const longOutput=[t.input,t.out,r.out].some(v=>norm(v||'').length>14||norm(v||'').includes('\n'))
  el.innerHTML='<div class="testbox'+(longOutput?' detailed-output':'')+'"><div class="casebar">'+q.cases.map((c,i)=>{
    const result=l.runs[i],ok=mark(result,c)
    return '<button data-case="'+i+'" class="case '+(result?ok?'pass':'fail':'')+(i===selected?' chosen':'')+'" title="'+esc(c.what)+'">'+ic(result?ok?'pass':'fail':'info')+'用例 '+(i+1)+'</button>'
  }).join('')+'<span>'+esc(t.what)+'</span></div><div class="case-row"><div class="eval"><div><h4>输入</h4><pre>'+esc(t.input||'无')+'</pre></div><div><h4>期望输出</h4><pre>'+esc(t.out)+'</pre></div><div><h4>实际输出</h4><pre class="'+(mark(r,t)?'good':'bad')+'">'+esc(r.out||'（无输出）')+'</pre></div></div>'+
    feedback(info,mark(r,t)&&!l.pattern,all)+'</div></div>'+actualArtifact(r)
}
function feedback(c,ok=false,all=false){
  return '<div class="feedback '+(ok?'positive':'')+'"><header>'+ic(ok?'pass':'hint')+'<b>'+esc(c.title)+'</b>'+(c.line?'<button class="link" '+(c.step!==undefined?'data-jump="'+c.step+'"':'data-line="'+c.line+'"')+'>第 '+c.line+' 行 '+ic('out')+'</button>':'')+(all?(q.versionTask?btn('versionList','版本对照'+ic('arrow'),'','link'):q.full?btn('fromFull','回到课堂'+ic('arrow'),'','link'):q.extra?askBtn('list','我的加练'+ic('arrow')):q.challenge?btn('examList','挑战清单'+ic('arrow'),'','link'):btn('quiz','课后自测'+ic('arrow'),'','link')):'')+'</header><p>'+esc(c.text)+'</p>'+(!ok&&!all?'<div class="mistake-tools">'+askBtn('diagnose','分析代码','chat')+askBtn('similar','换题巩固','lab')+'</div>':'')+(c.raw?linkCoach(c.raw)+'<details><summary>原始异常信息</summary><pre>'+esc(c.raw)+'</pre></details>':'')+'</div>'
}

function modal(title,content,cls=''){
  const m=$('modal');pause()
  m.className=cls
  m.innerHTML='<header><h2>'+title+'</h2>'+btn('close','','close','square plain','aria-label="关闭"')+'</header><div class="modalbody">'+content+'</div>'
  if(!m.open)m.showModal()
  m.querySelector('.modalbody').scrollTop=0
}
function close(){$('modal').close()}
function ask(title,msg,fn){
  confirmFn=fn
  modal(title,'<p>'+esc(msg)+'</p><div class="dialogactions">'+btn('close','取消','','button pale')+btn('confirm','确认','','button teal')+'</div>','small-dialog')
}
function catalog(summary=false){
  const total=course.filter(completed).length
  modal(summary?'课程总结':'课程目录','<div class="course-head"><div><em>Java 研习室</em><h2>从第一行输出到独立交付</h2><p>'+progressTxt+'　·　'+course.filter(c=>db.done[c.id]).length+' 道练习已通过</p></div>'+
    btn('continue',total===course.length?'重新浏览':'继续学习'+ic('arrow'),'','button teal')+'</div>'+
    '<div class="chapter-grid">'+chapters.map((chapter,n)=>'<section><h3><span>'+String(n+1).padStart(2,'0')+'</span>'+chapter+'</h3>'+course.map((c,i)=>c.ch===n+1?'<button class="courseitem '+(idx===i?'active':'')+'" data-course="'+i+'">'+ic(completed(c)?'pass':db.done[c.id]?'done':idx===i?'show':'book')+'<b>'+esc(c.id)+'</b><span>'+esc(c.title)+'</span>'+ic('right')+'</button>':'').join('')+'</section>').join('')+
    '</div>','catalog')
}
function help(){
  const items=[['Alt + I','向 AI 助教提问，支持选中片段'],['Ctrl + Enter','运行当前代码'],['Ctrl + Shift + Enter','提交配套练习'],['F9','编译检查'],['F8 / Shift + F8','回放前进 / 后退'],['Ctrl + S / O','保存 / 打开 Java 文件'],['Alt + /','代码补全'],['Alt + Shift + F','格式化代码'],['Ctrl + F / H','查找和替换'],['Ctrl + /','行注释'],['Ctrl + Z / Y','撤销 / 重做'],['Ctrl + G','跳转到行'],['F11','切换专注编辑']]
  modal('Java 研习室 · 使用指南','<div class="open-materials">'+btn('manual','学习与项目手册','book','button pale')+btn('workshop','打开工程实验','open','button pale')+'</div><div class="help">'+(inClass?'<h3>按主题学习</h3><p>基础精讲路线有 79 节主线课程。数据库 2 节和 Swing 6 节为选学，分别记录进度。点击首页“按主题找课”或课堂里的章节按钮，可以查找课号、术语和目标。</p><p>切换到“项目实战”能继续使用原有记录。两条路线的笔记、进度和草稿分别保留。文件课每次使用新的练习目录，查看本次运行的文本、二进制大小或 Java 绘图预览，请在结果区点“展开查看”。真实的交互窗口在工程实验中。</p>':'')+'<h3>第一次学 Java</h3><p>在首页点“开始学习”。先跟着每一步想一想，可以随时点“我没听懂，换个讲法”，也可以在左侧选想学的步骤。随堂代码只需补全当前要求的部分，展开“完整程序”即可查看上下文。点“完整编辑器”能把片段送入独立草稿，使用补全和真实回放。到了“运行例程”再读完整程序。需要向程序提供输入时，先在底部的“输入数据”里填好内容。</p>'+
    '<h3>边写边调试</h3><p>“运行例程”和“动手练习”分别保存代码。点击讲解可跳到例程对应行。运行后播放回放，按行观察变量与输出。提交后点击失败用例，可用同一份输入重新运行并回看过程。</p>'+
    '<div class="shortcuts">'+items.map(([k,s])=>'<div><span>'+s+'</span><kbd>'+k+'</kbd></div>').join('')+'</div>'+
    '<h3>AI 助教</h3><p>首页与课堂右上方都能接入。默认离线，不用密钥也能完成整套课。按 Alt + I 打开助教，勾选想分享的内容并点预览。生成的加练须核对后收录，按保存的用例判题。模型回答可能出错，只运行你理解的代码。</p><h3>不同 JDK 的写法</h3><p>“Java 版本对照”提供 '+versionPairs.length+' 组可选练习，左侧从 JDK 8 起可用，右侧根据当前安装版本决定能否直接编译。两份作业分别保留。</p><div class="open-materials">'+btn('versionList','打开版本对照','coffee','button pale')+'</div><h3>本地编程环境</h3><p>使用 JDK '+esc(version)+'，离线运行。练习入口是 Main.java，可用文件导航编译并导出多份源文件。检查以实际输出为基础，忽略行尾空白和末尾空行。指定的文件与绘图题还会检查生成物。提交通过后再答对自测，即完成本节。</p>'+
    '<p>回放记录前 160 个不同的行与变量状态，按源代码行显示，复杂表达式可能在同一步完成。首次运行约有数秒准备时间。仅运行自己编写或信任的代码。草稿和进度由这台电脑的当前用户保存。</p></div>')
}
function preferences(){
  modal('练习室设置','<div class="settings"><div><b>AI 助教</b>'+askBtn('config','模型与 API','spark','button pale')+'</div><div><b>代码字号</b><div class="stepper">'+btn('smaller','−','','button pale')+'<strong id="size">'+db.size+' px</strong>'+btn('larger','+','','button pale')+'</div></div>'+
    '<div><label for="live"><b>自动编译检查</b><p>输入停顿后显示编译提示</p></label><input id="live" type="checkbox" '+(db.live?'checked':'')+'></div>'+
    '<div><b>草稿与进度</b>'+btn('backup','导出记录','download','button pale')+btn('restore','导入记录','open','button pale')+'</div></div><p class="smallprint">自动保存于当前 Windows 用户的数据目录。更换设备时，请导出记录并在新设备上导入。</p>','small-dialog')
  $('live').onchange=e=>{db.live=e.target.checked;persist();clearTimeout(checking);checkSoon(200)}
}
function fileLocations(){
  const items=[['Main.java',1]]
  for(const m of ed.text().matchAll(/^\/\/ file: ([A-Za-z][A-Za-z0-9_]{0,49}\.java)[ \t]*$/gm)){
    items.push([m[1],ed.text().slice(0,m.index).split('\n').length+1])
  }
  return items
}
function syncFileMenu(){
  const count=fileLocations().length
  $('sourceFiles').innerHTML=ic('coffee')+(count>1?count+' 个源文件':'Main.java')+ic('down')
}
function projectNav(){
  const fs=fileLocations()
  modal('源文件与项目导出','<p>当前编辑区包含 '+fs.length+' 份源文件。点击文件名跳到对应位置。</p><div class="src-list">'+fs.map(([name,line])=>'<button class="source-jump" data-fileline="'+line+'">'+ic('file')+esc(name)+'<small>第 '+line+' 行</small>'+ic('right')+'</button>').join('')+'</div><p>第一份默认为 Main.java。其他文件用单独一行 <code>// file: Price.java</code> 标明边界，不加缩进。最多 16 个文件，使用未命名包。</p><p>导出会按当前草稿创建一个新目录，包含源码、样例、检查程序、构建与运行脚本。请先检查代码，再在自己的终端运行。</p><div class="dialogactions">'+btn('exportProject','导出当前项目','download','button royal')+'</div>')
}
async function exportProject(useAnswer=false){
  const asExample=isLesson()&&!useAnswer
  const source=useAnswer?q.answer:ed.text()
  const data={source,id:q.id,title:q.id+' '+q.title,brief:asExample?(q.goal+' 这是课堂例程，cases/01.in 是初始输入，期望输出对应未修改的例程。'):q.brief+'\n\n'+q.format,
    cases:asExample?[{input:q.example.input,out:q.example.output,what:'原始示例'}]:q.cases,disk:q.disk}
  const result=await studio.project(data)
  if(!result)return
  if(result.error)return modal('导出未完成','<p>'+esc(result.error)+'</p>')
  modal('项目已导出','<p>已在以下新目录创建独立项目。</p><pre class="export-path">'+esc(result.folder)+'</pre><p>先阅读 README.md。Windows 命令提示符中用 check.cmd 验证样例，run.cmd 运行程序，build.cmd 生成 App.jar。源码来自'+(useAnswer?'参考解法。':'当前编辑区，若做过修改，期望输出仍以原题为准。')+'</p>'+btn('close','回到课堂','ok','button royal full'))
}
function showTools(){
  const pop=$('pop')
  if(!pop.hidden){pop.hidden=true;return}
  const r=$('tools').getBoundingClientRect()
  pop.style.right=(innerWidth-r.right)+'px';pop.style.top=r.bottom+5+'px'
  const cmds=[['undo','撤销','Ctrl Z'],['redo','重做','Ctrl Y'],['complete','代码补全','Alt /'],['goto','跳转到行','Ctrl G'],['wrap','切换自动换行',''],['sourceFiles','文件导航与导出项目','','download'],['open','打开 Java 文件','Ctrl O'],['save','另存为 Main.java','Ctrl S'],['compile','编译检查','F9','code'],['advanced','高级编译','javac','cli']]
  pop.innerHTML=cmds.map(([k,t,s,i])=>btn(k,t+'<small>'+s+'</small>',i||k,'menuitem')).join('')
  pop.hidden=false
}
let javacArgs='-encoding UTF-8 -Xlint:all -g',directory=''
function advanced(){
  modal('高级编译 · javac','<div class="cli"><p>直接使用当前 JDK 的 javac。这里仅编译，不提交判题。请只使用可信的路径和参数，带空格的路径用双引号包住。</p>'+
    '<label>工作目录</label><div class="pathline"><input id="directory" readonly placeholder="临时目录，结束后清理" value="'+esc(directory)+'">'+btn('folder','选择','','button pale')+btn('temp','清空','','plain')+'</div>'+
    '<label for="args">编译参数</label><textarea id="args" rows="3" spellcheck="false">'+esc(javacArgs)+'</textarea>'+
    '<label class="check"><input type="checkbox" id="addmain" checked> 同时编译编辑区中的全部源文件</label>'+
    '<small>可以指定 -d 目录保留编译产物，或在参数中添加其他源文件。工作目录下的文件可能会被编译器写入。</small>'+
    '<div class="dialogactions">'+btn('cliHelp','查看帮助','','button pale')+btn('cliX','查看 -X','','button pale')+btn('cliGo','执行编译','code','button teal')+'</div><pre id="cliResult">javac '+esc(version)+'</pre></div>','advanced')
}
async function cliRun(k){
  javacArgs=$('args').value
  const params=k==='cliHelp'?'-help':k==='cliX'?'-X':javacArgs
  const box=$('cliResult')
  box.textContent='正在编译…'
  const buttons=Array.from($('modal').querySelectorAll('.dialogactions button'))
  buttons.forEach(b=>b.disabled=true)
  const result=await studio.javac(ed.text(),params,directory,k==='cliGo'&&$('addmain').checked)
  buttons.forEach(b=>b.disabled=false)
  box.textContent=result.error||((result.exit===0?'执行成功':'编译未通过')+(result.text?'\n'+result.text:''))
}
async function loadCode(){
  if(busy)return
  const s=await studio.open('java')
  if(!s&&s!=='')return
  if(s.error)return toast(s.error)
  if(s.length>64000)return toast('文件超过了编辑区的长度限制。')
  ask('载入 Java 文件','将替换当前编辑区，其他例程和练习保持不变。练习运行时需要 Main 类。',()=>ed.replace(s.replaceAll('\r','')))
}
async function format(){
  if(fileLocations().length>1)return toast('多文件项目保留各文件的原始排版。请在导出后单独格式化。')
  const original=ed.text()
  try{
    const s=await prettier.format(original,{parser:'java',plugins:[javaPlugin],tabWidth:4,printWidth:88,trailingComma:'none'})
    if(original===ed.text()){
      if(s.trimEnd()!==original)ed.replace(s.trimEnd())
      toast('代码格式已整理')
    }
  }catch{toast('格式化未完成。请先检查语法，原代码已保留。');check(true)}
}
async function restore(){
  const str=await studio.open('json')
  if(!str)return
  try{
    if(str.error)throw Error(str.error)
    const d=JSON.parse(str)
    if(d.version!==1||!d.data)throw Error()
    if((d.track||'extended')!==trackID)return modal('请选择对应的课程','<p>这份备份属于另一条学习路线。请先在首页切换课程，再从设置导入。当前记录未改动。</p>'+btn('tracks','选择课程','book','button royal'))
    if(!course[d.data.idx])throw Error()
    const clean={revisit:cleanRevisit(d.data.revisit),shelf:{},guided:cleanGuide(d.data.guided),draft:{},quiz:{},pred:{},done:{},notes:{},passedCode:{},idx:d.data.idx,mode:d.data.mode,visited:d.data.idx,phase:[0,1,2,3].includes(d.data.phase)?d.data.phase:0}
    clean.extras=cleanExtras(d.data.extras,course)
    for(const c of [...course,...challenges,...clean.extras,...fullItems,...versionExercises]){
      if(typeof d.data.passedCode?.[c.id]==='string'&&d.data.passedCode[c.id].length<=64000)clean.passedCode[c.id]=d.data.passedCode[c.id]
      if(typeof d.data.notes?.[c.id]==='string')clean.notes[c.id]=d.data.notes[c.id].slice(0,8000)
      for(const ext of ['.exercise','.example']){
        const key=c.id+ext,val=d.data.draft?.[key]
        if(c.disk&&typeof d.data.shelf?.[key]==='string'&&new TextEncoder().encode(d.data.shelf[key]).length<=24000)clean.shelf[key]=d.data.shelf[key]
        if(typeof val==='string'&&val.length<=64000)clean.draft[key]=val
      }
      for(const k of ['pred','quiz'])if([0,1,2].includes(d.data[k]?.[c.id]))clean[k][c.id]=d.data[k][c.id]
      if(d.data.done?.[c.id]===true)clean.done[c.id]=true
    }
    if(!['work','learn','quiz'].includes(clean.mode))clean.mode='learn'
    ask('导入学习记录','当前设备上的草稿和进度将被这份记录替换。已导入的代码不会自动执行。',()=>{mentorThreads.clear();Object.assign(db,clean);key='';buffers.clear();inputValues.clear();switchTo(clean.idx,clean.mode,true);home()})
  }catch{toast('无法识别这份记录，请使用练习室导出的 JSON 文件。')}
}
function expand(){
  focusMode=!focusMode;document.body.classList.toggle('focus',focusMode)
  $('expand').innerHTML=ic(focusMode?'shrink':'expand');ed.view.requestMeasure()
}
async function command(k){
  if(k!=='tools')$('pop').hidden=true
  if(['attempt','stepPrev','stepNext','faq','simpler','demonstrate','judgeValue','againStep','runLab','stopLab','resetLab','focusLab','seeModel'].includes(k))return guideCommand(k)
  switch(k){
    case 'run':case 'test':return execute(k)
    case 'stop':return stop()
    case 'compile':return check(true)
    case 'reset':return ask('恢复初始代码','当前草稿会被替换，之后仍可用 Ctrl + Z 撤销。',()=>{ed.replace(baseCode());inputValues.delete(key);bottom()})
    case 'format':return format()
    case 'search':case 'undo':case 'redo':case 'complete':case 'wrap':case 'goto':return ed.action(k)
    case 'help':return help()
    case 'words':return vocabulary(idx)
    case 'lexicon':return vocabulary(idx,true)
    case 'fullLab':return openFullLab()
    case 'fromFull':return returnToGuide()
    case 'pullFull':return refreshFull()
    case 'deepRun':return runDeep()
    case 'deepNext':return demoStep((demoRun?.frame||0)+1)
    case 'deepBack':return demoStep((demoRun?.frame||0)-1)
    case 'jdk':return jdkDialog()
    case 'pickFolder':return changeJdk(-1)
    case 'rescan':return jdkDialog(true)
    case 'home':return home()
    case 'openAll':expanded=expanded.size===chapters.length?new Set():new Set(chapters.map((_,i)=>i));return home()
    case 'begin':{
      close()
      const pos=Number.isInteger(db.visited)&&course[db.visited]?db.visited:0
      if(completed(course[pos])){const next=course.findIndex(c=>!c.ref?.optional&&!completed(c));return toStage(next<0?0:next,0)}
      return toStage(pos,db.phase||0)
    }
    case 'notebook':return notebook()
    case 'record':return recordPage()
    case 'future':return learningPath()
    case 'versionList':return modernPanel(versionIndex())
    case 'project':return toStage(projectIndex,0)
    case 'tracks':return trackDialog()
    case 'switchCourse':return changeTrack()
    case 'windowLab':{
      if(!ready)return jdkDialog()
      toast('正在用所选的 JDK 启动独立 Swing 实验。')
      const response=await studio.swingExample()
      return toast(response?.error||'已启动矩形实验。关闭实验窗口即可回到课堂。')
    }
    case 'sources':return topicIndex(screen==='home'?0:q.ch-1)
    case 'lessonLocate':return $('modal').querySelector('.sheet-item.sel')?.click()
    case 'debugDemo':return showDebug()
    case 'example':return toStage(idx,1)
    case 'taskTab':return openTrace(false)
    case 'traceTab':return openTrace(true)
    case 'catalog':return catalog()
    case 'settings':return preferences()
    case 'manual':case 'workshop':{
      const r=await studio.materials(k==='manual'&&!inClass?'extended':k)
      if(r?.error)modal('打开资料', '<p>'+esc(r.error)+'</p>')
      return
    }
    case 'courseSearch':return studioSearch()
    case 'examList':return hub('challenge')
    case 'retryAnswer':return reanswer()
    case 'retryAgain':return retry(repeatQuestion.id)
    case 'close':return close()
    case 'confirm':close();return confirmFn?.()
    case 'continue':close();return toStage(Math.max(0,course.findIndex(c=>!c.ref?.optional&&!completed(c))),0)
    case 'freshProject':
      if(q.project)ask('从空白开始实现','会用一个只有入口的空程序替换这份项目草稿。可以用 Ctrl + Z 撤销，最近通过的版本也会留在练习要求中。',()=>ed.replace('import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        // 根据需求组织你的程序\n    }\n}'))
      return
    case 'first':return showDebug()
    case 'prev':return toStage(idx-1,0)
    case 'next':return toStage(idx+1,0)
    case 'practice':return toStage(idx,2)
    case 'quiz':return toStage(idx,3)
    case 'explain':return toStage(idx,0)
    case 'hint':hints=(hints+1)%(q.hints.length+1);lesson(true);$('lesson').querySelector('.tipbox').scrollIntoView({block:'nearest',behavior:'smooth'});break
    case 'lastPass':return modal('上一次通过的代码','<pre class="solution">'+esc(db.passedCode?.[q.id]||'')+'</pre><div class="dialogactions">'+btn('close','保留当前草稿','','button pale')+btn('useLast','恢复这份代码','reset','button royal')+'</div>')
    case 'useLast':{const savedCode=db.passedCode?.[q.id];close();if(savedCode)ed.replace(savedCode);break}
    case 'solution':return modal('参考解法','<p>'+esc(q.hints.at(-1))+'</p><pre class="solution">'+esc(q.answer)+'</pre><p>关掉这份参考，回到自己的代码里试着写一遍。</p>')
    case 'input':tab='input';bottom();$('stdin').focus();break
    case 'viewArtifact':return showArtifact()
    case 'disk':return diskView()
    case 'compare':return compareView(selected)
    case 'takeInput':{
      const c=q.cases[Number($('modal').dataset.pick)]
      if(c)inputValues.set(key,c.input)
      close();tab='input';bottom();return
    }
    case 'caseReplay':{
      const i=Number($('modal').dataset.pick);close();document.querySelector('[data-case="'+i+'"]')?.click();return
    }
    case 'clearFile':return ask('从空目录开始','只清空当前例程或练习的 inventory.txt。草稿与其他课程的文件都会保留。',()=>{if(db.shelf)delete db.shelf[key];last=null;clearRun();bottom();toast('下次运行将从空目录开始')})
    case 'sample':inputValues.delete(key);bottom();break
    case 'play':return play()
    case 'back':return seek(frame-1)
    case 'forward':return seek(frame+1)
    case 'speed':db.speed=speedList[(speedList.indexOf(db.speed)+1)%speedList.length];settings();persist();break
    case 'tools':return showTools()
    case 'expand':return expand()
    case 'advanced':return advanced()
    case 'folder':{const res=await studio.folder();if(typeof res==='string')$('directory').value=directory=res;break}
    case 'temp':$('directory').value=directory='';break
    case 'cliGo':case 'cliHelp':case 'cliX':return cliRun(k)
    case 'sourceFiles':return projectNav()
    case 'exportProject':return exportProject()
    case 'open':return loadCode()
    case 'save':case 'backup':{
      if(k==='save'&&fileLocations().length>1)return exportProject()
      const b=k==='backup',r=await studio.save(b?JSON.stringify({version:1,track:trackID,data:db},null,2):ed.text(),b?'练习记录.json':'Main.java')
      if(r)toast(r.error||'已保存');break
    }
    case 'restore':return restore()
    case 'larger':case 'smaller':db.size=Math.max(12,Math.min(24,db.size+(k==='larger'?1:-1)));$('size').textContent=db.size+' px';settings();persist();break
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.id!=='tools')$('pop').hidden=true
  if(!b||b.disabled)return
  const d=b.dataset
  if(d.do){command(d.do);return}
  if(d.syllabus!==undefined)return topicIndex(+d.syllabus)
  if(d.edition!==undefined)return modernPanel(+d.edition,d.whole==='1')
  if(d.versionlab!==undefined)return openVersionLab(d.versionlab)
  if(d.jdk!==undefined)return changeJdk(+d.jdk)
  if(d.comparecase!==undefined)return compareView(+d.comparecase)
  if(d.peek)return peek(d.peek)
  if(d.hub)return hub(d.hub)
  if(d.retry!==undefined)return retry(d.retry)
  if(d.reanswer!==undefined)return reanswer(+d.reanswer)
  if(d.returnlearnt!==undefined){const old=repeatQuestion;toStage(+d.returnlearnt,old.j==='quiz'?3:0);if(!busy&&Number.isInteger(old.j))changeStep(old.j);return}
  if(d.openstep!==undefined){const [n,j]=d.openstep.split('|').map(Number);toStage(n,0);if(!busy)changeStep(j);return}
  if(d.challenge!==undefined)return challengeAt(+d.challenge)
  if(d.work!==undefined)return toStage(+d.work,2)
  if(d.lessonstep!==undefined)return changeStep(+d.lessonstep)
  if(d.guidechoice!==undefined){if(!busy)respond(activeStep().answers[+d.guidechoice].ok,+d.guidechoice);return}
  if(d.stage!==undefined)return toStage(idx,+d.stage)
  if(d.unit!==undefined){
    const n=+d.unit
    if(expanded.has(n))expanded.delete(n);else expanded.add(n)
    home()
    if(expanded.has(n))$('home').querySelector('[data-unit="'+n+'"]').parentElement.scrollIntoView({block:'nearest',behavior:'smooth'})
    return
  }
  if(d.slide!==undefined){slide=+d.slide;scene();return}
  if(d.point!==undefined){point=+d.point;inlinePoint();return}
  if(d.notenum!==undefined)return notebook(+d.notenum)
  if(d.mode)return toStage(idx,d.mode==='learn'?1:d.mode==='work'?2:3)
  if(d.tab){tab=d.tab;bottom();return}
  if(d.anchor!==undefined){
    const at=Number(d.anchor),base=q.starter.split('\n'),now=ed.text().split('\n')
    let bestLine=at,bestScore=-1
    if(ed.text()!==q.starter){
      for(let j=0;j<now.length;j++){
        let score=0
        for(let h=-3;h<=3;h++){
          const old=base[at-1+h]?.trim()
          if(!old||old==='}'||old==='{')continue
          if(old===now[j+h]?.trim())score+=h===0?6:4-Math.abs(h)
        }
        score-=Math.min(1,Math.abs(at-j-1)*.02)
        if(score>bestScore){bestScore=score;bestLine=j+1}
      }
      if(bestScore<1){bestLine=Math.min(at,now.length);toast('代码结构已改变，按初始行号定位。')}
    }
    ed.jump(bestLine,'focus',true)
    return
  }
  if(d.fileline!==undefined){close();ed.jump(+d.fileline,'focus',true);return}
  if(d.line){
    pause()
    if(b.classList.contains('point')&&ed.text()!==baseCode()){toast('当前例程已修改，行号按初始代码标注。')}
    ed.jump(+d.line,'focus',true);return
  }
  if(d.course!==undefined){close();return toStage(+d.course,0)}
  if(d.jump!==undefined){openTrace();return seek(+d.jump)}
  if(d.case!==undefined){
    if(busy||!last?.test)return
    openTrace();selected=+d.case
    if(last.runs[selected]?.steps?.length){setTrace(last.runs[selected],true);bottom()}
    else execute('case',selected)
  }
  if(d.choice!==undefined){
    const review=mode==='quiz'
    ; (review?db.quiz:db.pred)[q.id]=+d.choice
    track(q.id,review?'quiz':'pred',+d.choice===Number((review?q.review:q.predict)[2]))
    persist();lesson(true)
    if(review){
      const scroll=$('reader').querySelector('.paper-scroll'),y=scroll.scrollTop
      readPage();$('reader').querySelector('.paper-scroll').scrollTop=y
      $('reader').querySelector('.answer')?.scrollIntoView({block:'nearest',behavior:'smooth'})
    }else{
      const area=b.closest('#trace')?'trace':'lesson'
      renderTrace();$(area).querySelector('.answer')?.scrollIntoView({block:'nearest',behavior:'smooth'})
    }
  }
})
$('seek').oninput=e=>seek(+e.target.value)
initMentor()
document.addEventListener('keydown',e=>{
  if(e.target.closest('#mentor'))return
  if(!$('modal').open&&e.ctrlKey&&e.key.toLowerCase()==='k'){e.preventDefault();e.stopPropagation();studioSearch();return}
  if($('modal').open||screen==='home'||screen==='read'||screen==='review')return
  if(e.key==='Escape'){$('pop').hidden=true;if(focusMode)expand();return}
  const k=({F9:'compile',F11:'expand',F8:e.shiftKey?'back':'forward'})[e.key]||
    (e.ctrlKey&&!e.altKey?({s:'save',o:'open',enter:e.shiftKey?'test':'run'})[e.key.toLowerCase()]:null)
  if(k){e.preventDefault();e.stopPropagation();command(k)}
},true)

ed=editor($('editor'),'',edited,command)
settings();switchTo(idx,mode,true);home()
async function jdkDialog(refresh=false){
  if(busy)return toast('请先停止当前运行。')
  const r=await studio.versions(refresh)
  if(r.error)return toast(r.error)
  const current=r.current
  const rows=r.list.map((e,i)=>{
    const active=current?.dir===e.dir
    return '<button class="jdkitem '+(active?'active':'')+'" data-jdk="'+i+'" '+(active?'disabled':'')+'><div class="jdkbadge">'+ic('coffee')+e.major+'</div><div><strong>JDK '+esc(e.version)+'　<span>'+esc(e.vendor)+'</span></strong><small>'+esc(e.dir)+'</small>'+(e.problem?'<small class="bad">'+esc(e.problem)+'</small>':'')+'</div><div class="end">'+(active?ic('pass')+' 当前使用':esc(e.source)+' '+ic('right'))+'</div></button>'
  }).join('')
  modal('Java 开发环境','<p>自动识别到 '+r.list.length+' 套 JDK。选择其中一套，会先试编译，再将它记为这台电脑的首选。切换不会改动系统配置。</p><div class="edition-access">'+btn('versionList','查看当前 JDK 能运行的版本对照练习','book','link')+'</div><div class="jdkitems">'+rows+'</div><p id="jnotice"></p><div class="dialogactions">'+btn('rescan','重新检测','again','button pale')+btn('pickFolder','选择其他 JDK','open','button teal')+'</div>','jdkdialog')
}
async function changeJdk(i){
  if(busy)return
  clearTimeout(checking);pause()
  const box=$('jnotice')
  if(box)box.textContent='正在用所选版本试编译…'
  const options=[...$('modal').querySelectorAll('button')]
  for(const b of options)if(!b.disabled){b.disabled=true;b.dataset.verifying='yes'}
  const v=await studio.pick(i)
  for(const b of options)if(b.dataset.verifying){b.disabled=false;delete b.dataset.verifying}
  if(!v||v.error){if(box)box.textContent=v?.error||'';return}
  close();last=null;clearRun();diag=[];ed.diagnostics([]);tab='result';bottom();connect(v);check(true)
  toast('已切换至 JDK '+version+'，当前代码已保留')
}
function connect(v){
  activeMajor=v.major
  version=v.version;ready=true;studio.run('api').then(r=>{if(version===v.version)updateAPI(r.types)}).catch(()=>{})
  $('environment').innerHTML='<span class="dot live"></span>JDK '+esc(v.major)+ic('down')
  $('environment').title=String(v.vendor)+' '+version+'\n'+v.dir+'\n点击查看或切换 JDK'
}
$('environment').disabled=true
async function start(){
  try{
    const v=await studio.init()
    if(!v.ready)throw Error(v.error||'JDK 未就绪')
    connect(v)
    if(queuedAction){const a=queuedAction;queuedAction=null;await a()}
    else if(!busy)check(false)
  }catch(e){status('off');$('environment').textContent='选择 JDK';last={error:e.message};bottom()}
  finally{$('environment').disabled=false}
}
start()

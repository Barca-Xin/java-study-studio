// Explanatory diagrams have their own, resettable state. Executable predictions still use the JDK.
function teachingGraphic(id,n){
  if(!inClass)return ''
  if(id==='1.14'&&n===0)return '<div class="oop-viz" id="bitModel"></div>'
  if(id==='8.2'&&n===0)return '<div class="oop-viz" id="arrayModel"></div>'
  if(id==='8.8'&&n===0)return '<div class="oop-viz" id="maxModel"></div>'
  if(id==='7.3'&&n===0)return '<div class="oop-viz" id="exceptionModel"></div>'
  if(id==='5.6'&&n===0)return '<div class="oop-viz" id="bindingModel"></div>'
  if(id==='4.2'&&n===0)return '<div class="oop-viz" id="studentModel"></div>'
  if(id==='2.2'&&n===0)return '<div class="oop-viz" id="staffModel"></div>'
  if(id==='2.8'&&n===0)return '<div class="oop-viz" id="lampModel"></div>'
  if(id==='3.7'&&n===0)return '<div class="oop-viz" id="circleModel"></div>'
  if(id==='2.9'&&n===0)return '<div class="oop-viz" id="rectModel"></div>'
  return ''
}
function bindGraphics(){
 if(!inClass)return
 if($('bitModel'))bindBitModel()
 if($('arrayModel'))bindArrayModel()
 if($('maxModel'))bindMaxModel()
 if($('exceptionModel'))bindExceptionModel()
 if($('bindingModel'))bindBindingModel()
 if($('studentModel'))bindStudentModel()
 if($('staffModel'))bindStaffModel()
 if($('lampModel'))bindLampModel()
 if($('circleModel'))bindCircleModel()
 if($('rectModel'))bindRectModel()
}
function bindBitModel(){
 const root=$('bitModel')
 let value=26,pos=3
 function draw(){
  const mask=1<<pos,selected=value&mask,bit=selected>>>pos
  root.innerHTML='<div class="viz-title">'+ic('braces')+'查看一个整数的低 8 位'+btn('clearBits','恢复初始值','reset','link')+'</div>'+
   '<p>点上排切换某一位，点下排选择要检查的位置。右边第一位的编号是 0。</p>'+
   '<div class="bit-board">'+[7,6,5,4,3,2,1,0].map(i=>'<div class="'+(i===pos?'at':'')+'"><small>'+(1<<i)+'</small><button data-bit="'+i+'" aria-label="切换第 '+(i+1)+' 位" aria-pressed="'+!!(value&(1<<i))+'">'+((value>>i)&1)+'</button><button data-index="'+i+'" title="选中右起第 '+(i+1)+' 位" aria-pressed="'+(i===pos)+'">位 '+i+'</button></div>').join('')+'</div>'+
   '<div class="bit-summary"><section><small>当前数</small><b>'+value+'</b></section><section><small>掩码 1 &lt;&lt; '+pos+'</small><b>'+mask+'</b></section><section><small>按位与</small><b>'+value+' &amp; '+mask+' = '+selected+'</b></section><section><small>右移 '+pos+' 位</small><b>'+bit+'</b></section></div>'
 }
 root.onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    if(b.dataset.bit!=null)value^=1<<Number(b.dataset.bit)
    if(b.dataset.index!=null)pos=Number(b.dataset.index)
    if(b.dataset.do==='clearBits'){value=26;pos=3}
    draw()
 }
 draw()
}
function bindLampModel(){
 const root=$('lampModel')
 const states=[
  ['开场设置','int target = 35;','main','入口准备就绪','前灯是甲，背景灯是乙。调节之前，目标数字与两盏灯的实际亮度均单独保存。'],
  ['拿一份整数试算','board.testLevel(target);','testLevel','value = 35','形参收到了整数副本。名字 target 仍在入口方法中。'],
  ['给副本增加 10','value += 10;','testLevel','value = 45','试算得到 45。没有给 main 中的 target 赋值。'],
  ['试算结束','// testLevel 返回','main','局部 value 已离开','target 依然是 35。要采用试算结果，需要 return 并在调用处接收。'],
  ['临时接入前灯','board.trySpare(front);','trySpare','lamp → 甲','局部 lamp 和入口 front 此刻能找到同一盏前灯。'],
  ['试用备用设备','lamp = new Lamp("排练", 10);','trySpare','lamp → 丙','另建一盏排练灯，只有局部 lamp 改了目标，front 仍指向甲。'],
  ['调亮备用灯','lamp.setLevel(100);','trySpare','lamp → 丙','改变的是备用灯。返回后，如果没有别处保留引用，丙就不再可达。'],
  ['接入背景灯','board.raise(back);','raise','lamp → 乙','现在局部 lamp 和 back 都能找到乙。甲的亮度从未改变。'],
  ['沿同一引用调整','lamp.setLevel(70);','raise','lamp → 乙','没有给局部引用换目标。修改的是乙的亮度字段，从 back 也能看见 70。'],
  ['回到控制台核对','// target、front、back','main','三个调用均返回','目标仍为 35，前灯仍为 20，背景灯亮度已经变成 70。']
 ]
 let frame=0
 function draw(){
   const [name,code,fn,local,note]=states[frame]
   const light=(id,label,level,selected,retired=false)=>
     '<div class="heap-cell '+(selected?'focus-object ':'')+(retired?'inactive':'')+'"><b>'+id+'</b>　'+label+'　<strong>'+level+'</strong>'+(retired?' · 已不可达':'')+'<meter min="0" max="100" value="'+level+'"></meter></div>'
   root.innerHTML='<div class="viz-title">'+ic('trace')+'舞台调光与引用传递 <small>图解　'+(frame+1)+' / '+states.length+'</small></div>'+
     '<div class="memory-step"><b>'+esc(name)+'</b><code>'+esc(code)+'</code></div>'+
     '<div class="memory-graph"><div><small>调用栈 · 本轮变量</small><div class="stack-slot '+(fn==='main'?'ghost':'')+'">'+esc(fn)+'　'+esc(local)+'</div>'+
     '<div class="stack-slot base">main　target = 35<br>front → 甲　back → 乙</div></div>'+
     '<div><small>对象 · 各自保存的亮度</small>'+light('甲','前灯',20,frame===4)+light('乙','背景灯',frame>=8?70:50,frame>=7)+
     (frame>=5?light('丙','排练灯',frame===5?10:100,frame===5||frame===6,frame>6):'')+'</div></div>'+
     '<p class="memory-explain" aria-live="polite">'+esc(note)+'</p><div class="memory-nav"><button class="plain" data-move="-1" '+(frame?'':'disabled')+'>'+ic('left')+'上一幕</button><div>'+
     states.map((x,i)=>'<button data-frame="'+i+'" class="'+(i===frame?'here':'')+'" aria-label="'+esc(x[0])+'">'+(i+1)+'</button>').join('')+
     '</div><button class="plain" data-move="1">'+(frame===states.length-1?'从头看':'下一幕')+ic('right')+'</button></div>'
 }
 root.onclick=e=>{const b=e.target.closest('button');if(!b)return;frame=b.dataset.frame!=null?+b.dataset.frame:(frame+Number(b.dataset.move)+states.length)%states.length;draw()}
 draw()
}

function bindRectModel(){
 const root=$('rectModel')
 const params=[['原点横坐标',0,7,2],['原点纵坐标',0,4,1],['宽度',1,5,5],['高度',1,4,3]]
 root.innerHTML='<div class="viz-title">'+ic('bracket')+'移动矩形，核对面积与位置'+'</div><div class="geo-pair"><div id="geoView"></div><div>'+params.map(([title,a,b,c],i)=>'<label>'+title+'<output></output><input type="range" min="'+a+'" max="'+b+'" value="'+c+'"></label>').join('')+'</div></div><p class="geometry-note"></p>'
 function update(){
    const [x,y,r,h]=[...root.querySelectorAll('input')].map(node=>{node.previousElementSibling.value=node.value;return Number(node.value)})
    const a=v=>19+v*24,b=v=>213-v*24
    const point=(x,y,color)=>'<circle cx="'+a(x)+'" cy="'+b(y)+'" r="5" stroke="white" stroke-width="2" fill="'+color+'"/>'
    const fig='<rect x="'+a(x)+'" y="'+b(y+h)+'" width="'+r*24+'" height="'+h*24+'" rx="2" stroke-width="2" stroke="#345ada" fill="#d9e6ff" fill-opacity=".72"/>'+point(x,y,'#3356d8')
    $('geoView').innerHTML='<svg viewBox="0 0 330 240" role="img" aria-label="几何关系示意"><defs><pattern id="smallgrid" x="19" y="21" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 24V0H24" fill="none" stroke="#d6e0f1"/></pattern><clipPath id="plot"><rect x="19" y="21" width="288" height="192"/></clipPath></defs><rect x="19" y="21" width="288" height="192" fill="url(#smallgrid)"/><g clip-path="url(#plot)">'+fig+'</g><path d="M19 15V213H314" fill="none" stroke="#8494b3" stroke-width="1.5"/>'+point(x,y,'#3356d8')+'<g fill="#61779c" font-size="11">'+Array.from({length:7},(_,j)=>'<text x="'+a(j*2)+'" y="230" text-anchor="middle">'+j*2+'</text>').join('')+Array.from({length:4},(_,j)=>'<text x="9" y="'+(b(2*j+2)+4)+'" text-anchor="middle">'+(2*j+2)+'</text>').join('')+'</g></svg>'
    root.querySelector('.geometry-note').textContent='原点为 ('+x+', '+y+')。面积 = '+r+' × '+h+' = '+r*h+'。只移动原点不会改变面积。'
 }
 root.oninput=update;update()
}

function bindStaffModel(){
 const root=$('staffModel'),people=[['Ray',35,8000],['Flora',40,9000]],ages=[35,40]
 let who=0
 root.innerHTML=`<div class="viz-title">${ic('braces')}一张类图，两份职员记录<button class="link" data-restore>恢复初始值</button></div>
 <div class="uml-box">
   <div class="uml-card"><b>Staff</b><div>− name : String<br>− age : int<br>− salary : int</div><div>+ getName() : String<br>+ getAge() : int<br>+ setAge(n : int) : void<br>+ getSalary() : int</div></div>
   <div class="uml-instances">${people.map(([name,age,salary],i)=>`<button data-staff="${i}"><b>${i?'b':'a'} : Staff</b><span>name = "${name}"<br>age = <em>${age}</em><br>salary = ${salary}</span></button>`).join('')}</div>
 </div>
 <p>点选右侧的一份记录，拖动滑块调用它的 setAge。左侧的类定义和另一份记录保持原样。</p>
 <div class="uml-edit"><label>年龄<input aria-label="职员的年龄" type="range" min="18" max="65" step="1" value="35"></label><code aria-live="polite"></code></div>`
 const slider=root.querySelector('input')
 function render(){
   root.querySelectorAll('[data-staff]').forEach((b,i)=>{
     b.setAttribute('aria-pressed',String(i===who))
     b.querySelector('em').textContent=ages[i]
   })
   const id=who?'b':'a'
   slider.value=ages[who]
   root.querySelector('code').textContent=id+'.setAge('+ages[who]+');   '+id+'.getAge() → '+ages[who]
 }
 root.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.hasAttribute('data-restore')){who=0;ages[0]=35;ages[1]=40}
   if(b.dataset.staff!=null)who=Number(b.dataset.staff)
   render()
 }
 slider.oninput=()=>{ages[who]=Number(slider.value);render()}
 render()
}

function bindCircleModel(){
 const root=$('circleModel')
 const scenes=[['边界上的点',1,2,3,4,2],['移动圆心后',5,6,3,6,7],['检查另一点',5,6,3,10,11]]
 const labels=['圆心 x','圆心 y','半径 r','测试点 x','测试点 y']
 root.innerHTML=`<div class="viz-title">${ic('bracket')}移动圆心和测试点</div>
 <div class="circle-presets">${scenes.map(([s],i)=>'<button class="plain" data-case="'+i+'">'+s+'</button>').join('')}</div>
 <div class="geo-pair"><div id="geoView"></div><div>${labels.map((s,i)=>'<label>'+s+'<output></output><input type="range" min="0" max="'+(i===2?7:12)+'" value="'+scenes[0][i+1]+'"></label>').join('')}</div></div>
 <p class="geometry-note" aria-live="polite"></p>`
 const knobs=Array.from(root.querySelectorAll('input'))
 const x=v=>19+(v+3)*15,y=v=>217-(v+2)*15
 function update(){
   const [a,b,r,c,d]=knobs.map(k=>{k.previousElementSibling.value=k.value;return Number(k.value)})
   const dist=(c-a)**2+(d-b)**2,ok=dist<=r*r,color=ok?'#087e6a':'#bd571b'
   for(const n of root.querySelectorAll('[data-case]'))n.setAttribute('aria-pressed',String(scenes[+n.dataset.case].slice(1).every((v,i)=>Number(knobs[i].value)===v)))
   $('geoView').innerHTML=`<svg viewBox="0 0 300 250" role="img" aria-label="圆心 (${a}, ${b})，半径 ${r}，测试点 (${c}, ${d})"><defs><pattern id="smallgrid" x="4" y="7" width="15" height="15" patternUnits="userSpaceOnUse"><path d="M0 15V0H15" fill="none" stroke="#d7e2f3"/></pattern></defs><rect x="4" y="7" width="285" height="225" fill="url(#smallgrid)"/>
     <path d="M4 ${y(0)}H289 M${x(0)} 7V232" stroke="#99a7c2" fill="none"/>
     <circle cx="${x(a)}" cy="${y(b)}" r="${r*15}" stroke="#4269d6" stroke-width="2" fill="#d6e2ff" fill-opacity=".55"/>
     <path d="M${x(a)} ${y(b)} L${x(c)} ${y(b)} L${x(c)} ${y(d)}" fill="none" stroke="#7188ba" stroke-dasharray="3 3"/>
     <path d="M${x(a)} ${y(b)} L${x(c)} ${y(d)}" stroke="#3259b7" stroke-width="1.5"/>
     <circle cx="${x(a)}" cy="${y(b)}" r="5" stroke="white" stroke-width="2" fill="#3054bd"/>
     <circle cx="${x(c)}" cy="${y(d)}" r="5" stroke="white" stroke-width="2" fill="${color}"/>
     <g fill="#586b8e" font-size="10">${Array.from({length:7},(_,j)=>'<text x="'+x(2*j)+'" y="245" text-anchor="middle">'+2*j+'</text><text x="8" y="'+(y(2*j)+4)+'">'+2*j+'</text>').join('')}</g></svg>`
   root.querySelector('.geometry-note').textContent=`圆心 (${a}, ${b})，测试点 (${c}, ${d})。距离平方为 (${c} − ${a})² + (${d} − ${b})² = ${dist}，半径平方为 ${r*r}。${dist===r*r?'点恰好在圆周上':ok?'点在圆内':'点在圆外'}，contains 返回 ${ok}。`
 }
 root.onclick=e=>{const t=e.target.closest('[data-case]');if(t){knobs.forEach((k,i)=>k.value=scenes[+t.dataset.case][i+1]);update()}}
 root.oninput=update;update()
}

function bindStudentModel(){
 const root=$('studentModel')
 const choices=[['getName()','name','"Nina"','Member'],['getAge()','age','22','Member'],['getTeam()','team','"Tide"','Creator'],['name','name','编译不通过','Member']]
 root.innerHTML=`<div class="viz-title">${ic('trace')}一个创作者对象与两个类</div>
 <div class="circle-presets">${choices.map(([fn],j)=>'<button class="plain" data-member="'+j+'">s.'+fn+'</button>').join('')}</div>
 <div class="uml-box">
    <div class="uml-inheritance">
      <div class="uml-card" data-decl="Member"><b>Member</b><div>− name : String<br>− age : int</div><div>+ getName() : String<br>+ getAge() : int</div></div>
      <svg width="90" height="36" viewBox="0 0 90 36" aria-label="箭头指向父类"><path d="M20 36V14M11 14H29L20 1Z" fill="none" stroke="#536e9b" stroke-width="1.6"/><text x="35" y="25" font-size="12" fill="#536e9b">继承</text></svg>
      <div class="uml-card" data-decl="Creator"><b>Creator</b><div>− team : String</div><div>+ getTeam() : String</div></div>
    </div>
    <div class="uml-card"><b>s → Creator</b><div>${choices.slice(0,3).map(([,field,v])=>'<span data-field="'+field+'">'+field+' = '+v+'</span>').join('')}</div>
      <div class="value-of"></div></div>
 </div><p class="geometry-note" aria-live="polite"></p>`
 function show(k){
   const [name,field,v,where]=choices[k]
   root.querySelectorAll('[data-member]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===k)))
   root.querySelectorAll('[data-decl]').forEach(c=>c.classList.toggle('current-uml',c.dataset.decl===where))
   root.querySelectorAll('[data-field]').forEach(c=>c.classList.toggle('current-uml',c.dataset.field===field))
   root.querySelector('.value-of').textContent='s.'+name+' → '+v
   root.querySelector('p').textContent=k===3?'姓名仍在创作者对象中。Main 不能直接读取 Member 的私有字段 name，可以调用继承来的 getName()。':name+' 在 '+where+' 中定义。这次调用的接收者是 s 指向的创作者，方法从这个对象读出 '+field+'。'
 }
 root.onclick=e=>{const b=e.target.closest('[data-member]');if(b)show(+b.dataset.member)}
 show(0)
}

function bindBindingModel(){
 const root=$('bindingModel')
 const labels=['变量声明类型','实际创建的对象','要调用的方法']
 const options=[['Member','Creator','Object'],['Creator','Member','Illustrator'],['badge()','getTeam()','toString()']]
 root.innerHTML=`<div class="viz-title">${ic('trace')}选择一个调用，分两步检验</div>
   <div class="dispatch-select">${labels.map((t,i)=>'<label>'+t+'<select>'+options[i].map(s=>'<option>'+s+'</option>').join('')+'</select></label>').join('')}</div>
   <div class="dispatch-example"></div><div class="dispatch-route" aria-live="polite"></div>
   <p>图中 Illustrator 继承 Creator，Creator 继承 Member。两种介绍各有实现，团队查询从创作者开始提供。Member 还实现了 toString，后两层沿用它。</p>`
 function show(){
   const [variable,actual,call]=Array.from(root.querySelectorAll('select'),el=>el.value)
   const order=['Object','Member','Creator','Illustrator'],decl=order.indexOf(variable),real=order.indexOf(actual)
   const need=call==='toString()'?0:call==='badge()'?1:2
   const assign=real>=decl,legal=assign&&decl>=need
   const compile=!assign?actual+' 对象不能直接赋给 '+variable+' 变量。':!legal?variable+' 没有可用的 '+call+'。':variable+' 允许请求 '+call+'。'
   let body='编译未通过，不会运行。',output='本次没有输出'
   if(legal){
     const owner=call==='toString()'?'Member':real>=2?'Creator':'Member'
     body='从 '+actual+' 查找，使用 '+owner+'.'+call+'。'
     output=call==='getTeam()'?'Tide':call==='toString()'?'Nina':owner==='Creator'?'创作者 Nina Tide':'人员 Nina'
   }
   root.querySelector('.dispatch-example').textContent=variable+' p = new '+actual+'();\nSystem.out.println(p.'+call+');'
   root.querySelector('.dispatch-route').innerHTML='<div class="'+(legal?'':'invalid')+'"><small>1　编译时检查</small>'+esc(compile)+'</div><div><small>2　运行时选择</small>'+esc(body)+'</div><div><small>控制台</small><b>'+esc(output)+'</b></div>'
 }
 root.onchange=show;show()
}

function bindExceptionModel(){
 const root=$('exceptionModel')
 const rows=[
 ['main','try { calculate(text); }','发起调用，等待 calculate 完成。'],
 ['calculate','int d = Integer.parseInt(text);','把输入文字转为整数。'],
 ['calculate','int q = 100 / d;','执行整数除法。'],
 ['calculate','System.out.println(q);','成功得到商，打印它。'],
 ['catch','catch (ArithmeticException e)','本层处理整数除以零。'],
 ['finally','System.out.println("清理");','离开本层 try 结构之前完成清理。'],
 ['calculate','System.out.println("本层继续");','本层没有待传播的异常，继续处理。'],
 ['main','catch (NumberFormatException e)','本层没有匹配处理，外层接住数字格式异常。'],
 ['main','System.out.println("结束");','处理完毕，入口继续执行。']]
 const states=[
 ['输入 4 · 正常计算',[[0],[1],[2],[3,'25'],[5,'清理'],[6,'本层继续'],[8,'结束']]],
 ['输入 0 · 本层捕获',[[0],[1],[2,'','除数为零，发出 ArithmeticException，商的赋值没有完成。'],[4,'除数为零'],[5,'清理'],[6,'本层继续'],[8,'结束']]],
 ['输入 1.5 · 向外传播',[[0],[1,'','出现 NumberFormatException。本层的算术异常处理不匹配。'],[5,'清理','本层先执行清理，再把异常交回入口，跳过“本层继续”。'],[7,'不是整数'],[8,'结束']]]]
 let route=0,index=0
 function draw(){
   const path=states[route][1],[line,,note]=path[index],prints=path.slice(0,index+1).map(s=>s[1]).filter(Boolean)
   const action=rows[line]
   root.innerHTML=`<div class="viz-title">${ic('trace')}跟着执行路线看输出 <small>第 ${index+1} / ${path.length} 步</small></div>
      <div class="circle-presets">${states.map(([label],i)=>'<button class="plain" aria-pressed="'+(i===route)+'" data-route="'+i+'">'+label+'</button>').join('')}</div>
      <div class="except-grid"><div>${rows.map(([where,code],i)=>{
         const pos=path.findIndex(s=>s[0]===i)
         return '<div class="'+(i===line?'current':pos<0?'notrun':pos<index?'ran':'')+'"><small>'+esc(where)+'</small><code>'+esc(code)+'</code></div>'
      }).join('')}</div><div><small>当前已输出</small><pre>${esc(prints.join('\n')||'（尚无输出）')}</pre></div></div>
      <p class="geometry-note" aria-live="polite">${esc(note||action[2])}</p>
      <div class="memory-nav"><button class="plain" data-delta="-1" ${index?'':'disabled'}>${ic('left')}上一步</button><div>${path.map((s,j)=>'<button data-exstep="'+j+'" class="'+(index===j?'here':'')+'" aria-label="'+esc(rows[s[0]][1])+'">'+(j+1)+'</button>').join('')}</div><button data-delta="1" class="plain">${index+1===path.length?'从头看':'下一步'}${ic('right')}</button></div>`
 }
 root.onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    if(b.dataset.route!=null){route=Number(b.dataset.route);index=0}
    else if(b.dataset.delta)index=(index+Number(b.dataset.delta))%states[route][1].length
    else if(b.dataset.exstep!=null)index=Number(b.dataset.exstep)
    draw()
 }
 draw()
}

function bindArrayModel(){
 const root=$('arrayModel')
 let list=[null,null,null],i=0,no=0,last='Guest[] a = new Guest[3];'
 function show(){
  const values=[...new Set(list.filter(x=>x))]
  root.innerHTML=`<div class="viz-title">${ic('bracket')}三格访客数组 <button data-array="reset" class="link">重置</button></div>
   <p>点选 a[0]、a[1] 或 a[2]，再选择下方的操作。选择后两个位置时，可以直接复制 a[0] 的引用。</p>
   <div class="array-cells">${list.map((v,j)=>'<button data-slot="'+j+'" aria-pressed="'+(i===j)+'"><small>a['+j+']</small>'+(v?'→ 访客 '+v.id:'null')+'</button>').join('')}</div>
   <div class="circle-presets"><button class="plain" data-array="create">放入新访客</button><button class="plain" data-array="copy" ${i&&list[0]?'':'disabled'}>引用第一格的访客</button><button class="plain" data-array="rename" ${list[i]?'':'disabled'}>改名为 Lin</button><button class="plain" data-array="empty">清空这一格</button></div>
   <div class="dispatch-example">${esc(last)}</div>
   <div class="array-targets">${values.map(v=>'<div><b>访客 '+v.id+'</b>　'+esc(v.name)+'<small>'+list.map((x,j)=>x===v?'a['+j+']':'').filter(Boolean).join('、')+' 正在引用</small></div>').join('')}</div>
   <p aria-live="polite">长度始终为 3。当前有 ${list.filter(Boolean).length} 个非空位置，能通过数组找到 ${values.length} 个不同的访客对象。</p>`
 }
 root.onclick=e=>{
    const b=e.target.closest('button');if(!b)return
    if(b.dataset.slot!=null)i=Number(b.dataset.slot)
    const target='a['+i+']'
    switch(b.dataset.array){
      case 'reset':list=[null,null,null];i=no=0;last='Guest[] a = new Guest[3];';break
      case 'create':list[i]={id:++no,name:'Guest '+i};last=target+' = new Guest("Guest '+i+'");';break
      case 'copy':list[i]=list[0];last=target+' = a[0];';break
      case 'rename':list[i].name='Lin';last=target+'.setTag("Lin");';break
      case 'empty':list[i]=null;last=target+' = null;';break
    }
    show()
 }
 show()
}
function bindMaxModel(){
 const root=$('maxModel')
 const scenes=[['Integer',[14,22,17,31,25]],['Character',['a','c','j','h']],['全为负数',[-8,-3,-5,-3]]]
 let group=0,k=0
 function render(){
  const values=scenes[group][1]
  let best=0
  for(let j=1;j<k;j++)if(values[j]>values[best])best=j
  const prev=best,changed=k&&values[k]>values[best]
  if(changed)best=k
  const description=k?'候选 '+values[k]+' 与已知最大值 '+values[prev]+' 比较。'+(changed?'返回正数，改用 '+values[k]+'。':values[k]===values[prev]?'返回零，保留原先的位置。':'返回负数，仍是 '+values[prev]+'。'):'先取第一项 '+values[0]+' 作为已知最大值。之后从下标 1 开始比较。'
  root.innerHTML=`<div class="viz-title">${ic('trace')}逐项核对最大值 <small>已读 ${k+1} / ${values.length} 项</small></div>
    <div class="circle-presets">${scenes.map(([kind],i)=>'<button class="plain" data-series="'+i+'" aria-pressed="'+(i===group)+'">'+kind+'</button>').join('')}</div>
    <div class="array-cells">${values.map((best,i)=>'<button data-maxstep="'+i+'" aria-pressed="'+(k===i)+'" class="'+(i===best?'best':'')+'"><small>readings['+i+']</small>'+best+'</button>').join('')}</div>
    <div class="dispatch-example">${k?'if (readings['+k+'].compareTo(best) &gt; 0) best = readings['+k+'];':'T best = readings[0];'}   // best = ${values[best]}</div>
    <p aria-live="polite">${description}${k===values.length-1?' 已读完整组，交回 '+values[best]+'。':''}</p>
    <div class="memory-nav"><button class="plain" data-maxprev ${k?'':'disabled'}>${ic('left')}上一步</button><b>当前最大值　${values[best]}</b><button class="plain" data-maxnext>${k===values.length-1?'重新比较':'下一项'}${ic('right')}</button></div>`
 }
 root.onclick=e=>{const b=e.target.closest('button');if(!b)return
   if(b.dataset.series!=null){group=+b.dataset.series;k=0}
   else if(b.dataset.maxstep!=null)k=+b.dataset.maxstep
   else if(b.hasAttribute('data-maxnext'))k=(k+1)%scenes[group][1].length
   else if(b.hasAttribute('data-maxprev'))k=Math.max(0,k-1)
   render()
 }
 render()
}

function actualArtifact(r,full=false){
 if(!r)return ''
 const png=typeof r.preview==='string'&&r.preview.length<530000&&/^[A-Za-z0-9+/=]+$/.test(r.preview)
 const text=typeof r.lessonText==='string'
 const bytes=Number.isSafeInteger(r.binaryBytes)
 if(!png&&!text&&!bytes&&!r.previewError)return ''
 return '<div class="program-artifact'+(full?' wide-artifact':'')+'">'+
   (png?'<figure><figcaption>本次 Java 绘图　'+Number(r.imageWidth)+' × '+Number(r.imageHeight)+'</figcaption><img src="data:image/png;base64,'+r.preview+'" alt="这次 Java 代码生成的画面"></figure>':'')+
   (text?'<figure><figcaption>本次写入 · mydata.txt</figcaption><pre>'+esc(r.lessonText||'（空文件）')+'</pre></figure>':'')+
   (bytes?'<figure><figcaption>本次写入 · mydata.bin</figcaption><b>'+r.binaryBytes+' 字节</b><small>二进制对象流，控制台显示的是读回后的值。</small></figure>':'')+
   (r.previewError?'<p>'+esc(r.previewError)+'</p>':'')+
   (full?'':btn('viewArtifact','展开查看','expand','link'))+'</div>'
}
function showArtifact(){
 const r=last?.runs?.[selected]
 if(!r)return
 modal('运行生成的内容',actualArtifact(r,true)+'<p class="smallprint">预览取自该次运行的练习目录。再次运行将使用新的临时目录。</p>','artifact-dialog')
}

function windowLink(all){
 return '<div class="swing-link">'+btn('windowLab','打开 Swing 交互实验','out','link')+
   (all?'<span>在独立窗口中亲手改名和移动矩形。当前代码的绘制预览仍在课堂内查看。</span>':'')+'</div>'
}

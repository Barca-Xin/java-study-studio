'use strict'
const $=id=>document.getElementById(id)
const lesson=[
 ['先查询，确认时段是空的','预期 200。找出正文中的 taken，判断有没有人预约。','GET','/slots/1','LIN'],
 ['登记第一位学员','预期 201。观察上方的时段状态有没有随着回复改变。','POST','/slots/1','LIN'],
 ['用另一个名字重复预约','保持同一时段，换成 BO。预期 409，已存在的预约必须保留。','POST','/slots/1','BO'],
 ['故意提交一个不合格的名字','时段 2 仍空闲。预期 400，检查错误之后它是否还可用。','POST','/slots/2','lin'],
 ['取消刚才那份预约','预期 204。响应中不应该有 JSON 正文，时段 1 恢复空闲。','DELETE','/slots/1','LIN'],
 ['再取消一次','预期 404 和 EMPTY。路径依旧存在，只是已经没有预约可删。','DELETE','/slots/1','LIN'],
 ['独立检查方法与路径','先按原样发送 PUT，预期 405。再选 /slots/9 重试，为什么变成 404？','PUT','/slots/1','LIN']
]
const notes={
  200:['查询成功','GET 只观察。taken 的布尔值来自 SlotStore 查询到的 learner 是否为 NULL。'],
  201:['预约已建立','带空位条件的 UPDATE 正好改变了一行。现在尝试把姓名改成 BO，再请求同一时段。'],
  204:['本次预约已取消','服务已经释放预约。204 表示成功且无正文，客户端不需要解析 JSON。'],
  400:['正文未通过校验','检查 JSON 是否只包含 student，且它是 1 到 8 位大写英文字母的字符串。不会写入数据库。'],
  404:['目标没有找到','PATH 说明路径不符合约定。EMPTY 说明这个时段存在，但当前没有可取消的预约。'],
  405:['方法不受支持','接口识别了路径，但不能按这个动作处理。请查看上方 Allow 明确列出的可用方法。'],
  409:['预约冲突','请求通过了类型与格式检查，数据库却没有找到符合要求的空位。已有预约保持不变。'],
  413:['正文过大','本机实验将请求正文限制在 8192 字节以内。请缩小后再试。'],
  415:['媒体类型不支持','本实验只在 POST 时接收 application/json。类型正确之后才会解析字段。'],
  500:['服务内部未能完成处理','请查看启动终端里出现的第一条报错，先核对控制台版的输入和测试。']
}
let step=0,locked=false
const history=[]
function fields(){
 const active=$('verb').value==='POST'
 for(const el of [$('payload'),$('media'),$('fill')])el.disabled=!active||locked
 $('hint').textContent=active?'仅练习用。student 使用 1 到 8 位大写英文字母。':'当前动作不发送正文。可以在上方切换成 POST。'
 for(const el of document.querySelectorAll('[data-slot]'))el.classList.toggle('picked',$('path').value==='/slots/'+el.dataset.slot)
}
function apply(o){
 $('verb').value=o.method;$('path').value=o.path;$('payload').value=o.payload;$('media').value=o.media;fields()
}
function guide(i){
 step=i
 const [goal,tip,method,path,name]=lesson[step]
 $('stage').textContent=(i+1)+' / '+lesson.length
 $('goal').textContent=goal
 $('task').textContent=tip
 $('next').textContent=step===lesson.length-1?'回到第一步':'下一步 →'
 $('back').disabled=!step
 apply({method,path,payload:JSON.stringify({student:name}),media:'application/json'})
}
async function getState(){
 try{
    for(const id of [1,2]){
      const r=await fetch('/slots/'+id,{cache:'no-store'})
      const x=await r.json()
      if(r.status!==200||x.slot!==id||typeof x.taken!=='boolean')throw Error()
      const b=$('s'+id)
      b.classList.toggle('taken',x.taken)
      b.querySelector('strong').textContent=x.taken?'已预约':'空闲'
    }
    $('conn').textContent='本机服务已连接'
 }catch{
    $('conn').textContent='状态读取失败'
    for(const el of document.querySelectorAll('.slots strong'))el.textContent='未知'
 }
}
function showHistory(){
 const box=$('history');box.replaceChildren()
 if(!history.length){
   const p=document.createElement('p');p.textContent='还没有手动发送的请求。';box.append(p)
 }
 for(const x of history){
   const b=document.createElement('button')
   for(const detail of [x.method,x.path,String(x.status)]){
     const span=document.createElement('span');span.textContent=detail;b.append(span)
   }
   b.onclick=()=>{if(locked)return;apply(x);$('verb').scrollIntoView({behavior:'smooth',block:'center'})}
   box.append(b)
 }
}
async function send(){
 if(locked)return
 locked=true
 const x={method:$('verb').value,path:$('path').value,media:$('media').value,payload:$('payload').value}
 for(const el of document.querySelectorAll('button,select,textarea'))el.disabled=true
 $('send').textContent='发送中…'
 try{
   const post=x.method==='POST'
   const r=await fetch(x.path,{method:x.method,headers:post?{'Content-Type':x.media}:{},body:post?x.payload:undefined,cache:'no-store',redirect:'error'})
   const body=await r.text()
   const explain=notes[r.status]||['查看状态码','先检查请求路径与方法，再阅读正文。']
   $('status').textContent=r.status+' '+r.statusText
   $('status').className=r.ok?'ok':'warn'
   $('length').textContent=new TextEncoder().encode(body).length+' bytes'
   const headers=['Content-Type','Allow'].filter(key=>r.headers.has(key)).map(key=>key+': '+r.headers.get(key))
   $('meta').textContent=headers.join('\n')||'本次没有正文类型'
   try{$('response').textContent=JSON.stringify(JSON.parse(body),null,2)}
   catch{$('response').textContent=body||'（无正文）'}
   $('result').textContent=explain[0];$('why').textContent=explain[1]
   history.unshift({...x,status:r.status});history.splice(30);showHistory()
   await getState()
 }catch{
   $('status').textContent='连接未完成';$('status').className='warn'
   $('meta').textContent='没有拿到完整回复';$('response').textContent='';$('length').textContent='—'
   $('result').textContent='先确认本地服务仍在运行'
   $('why').textContent='如已关闭启动窗口，请重新启动并打开新的本机地址。未收到回复时，不要直接推断写入没有完成。'
   await getState()
 }finally{
   locked=false
   for(const el of document.querySelectorAll('button,select,textarea'))el.disabled=false
   $('send').textContent='发送请求　→'
   $('back').disabled=step===0;fields()
 }
}
$('verb').onchange=fields;$('path').onchange=fields
$('back').onclick=()=>guide(Math.max(0,step-1))
$('next').onclick=()=>guide((step+1)%lesson.length)
$('repeat').onclick=()=>guide(step)
$('clear').onclick=()=>{history.length=0;showHistory()}
$('fill').onclick=()=>{$('payload').value='{"student":"LIN"}'}
for(const slot of document.querySelectorAll('[data-slot]'))slot.onclick=()=>{$('path').value='/slots/'+slot.dataset.slot;fields()}
$('send').onclick=send
guide(0);getState()

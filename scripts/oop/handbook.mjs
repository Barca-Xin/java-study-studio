import {course,books} from '../../src/oop/index.js'
import {challenges} from '../../src/oop/challenges.js'
import {classVersions} from '../../src/oop/versions.js'
import fs from 'node:fs'
import path from 'node:path'
const dest=path.resolve(process.argv[2]||'dist/JavaLab')
const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const rich=s=>escape(s).replace(/~([^~]+)~/g,'<code>$1</code>')
const ordinal=i=>i===9?'配套课':('第 '+(i+1)+' 讲')
const title=book=>book.title.replace('配套课 · ','')
const ids=course.map(c=>c.id),required=course.filter(c=>!c.ref.optional)
const terms=course.flatMap(c=>c.words)
const prompts=[
 '先试一张只有一行的乘法表，再试 5 行。哪一格的乘积第一次有了两位数？你怎样让后续各列仍然对齐？',
 '画出 target、front、back 和形参。方法中写的是 lamp = new Lamp(...)，还是 lamp.setLevel(70)？在图上只移动真正改变的那一条箭头。',
 '同时保存相框原点和信标中心。移动相框与信标以后，之前保存的引用各自能看到什么？',
 '先定位同类构造委托，再沿 super 找父类的初始化。把一条输出放在每个构造的最后，核对打印顺序是否符合你的预测。',
 '写下 Member p = new Creator(...)。先核对通过 p 能调用哪些方法，再找运行时实际进入哪一份方法体。',
 '给可绘制列表增加一种新图形。先试着保留遍历代码不动，只实现新的行为。说说什么时候还需要一个有状态的抽象父类。',
 '为输入 4、0 和 1.5 分别列出正常语句、捕获分支和清理动作。交换两条 catch 后，哪些组合根本无法通过编译？',
 '选择全为负数的一组输入，再用只有一个字符的数组。说明为什么最大项不能简单从零起步，空数组该怎样处理。',
 '对同一个圆做两次往返。文字版本怎样找出三个字段？对象流版本怎样检查两条引用的共享关系？最后的 JDBC 小节单独选学。',
 '在独立窗口里把矩形移到边界，试着继续向外移动，再取消一次改名。观察哪些数据应当保持不变。'
]
const intro=`<header id="start">
  <span class="section-no">Java 研习室　/　3.0　中文开源版</span>
  <h1>从读懂第一条语句<br>到独立写出一个程序</h1>
  <p>这份离线手册可以用来查术语、看完整示例、整理自查清单。编写、提交、看报错和逐步回放，请在同一目录中的 <b>Java 研习室.exe</b> 进行。这里无需登录，也不会连接模型。</p>
  <div class="stats"><span><b>${required.length}</b> 主线课</span><span><b>${course.length-required.length}</b> 选学课</span><span><b>${course.flatMap(c=>c.guide.steps).filter(s=>s.type==='lab').length}</b> 随堂编程</span><span><b>${terms.length}</b> 术语条目</span></div>
</header>
<section id="how"><div class="kicker">第一次打开</div><h2>从自己能验证的一小步开始</h2>
<div class="startgrid"><div><span>01</span><h3>先让第一行工作</h3><p>完整解压后启动程序。右上方显示已识别的 JDK，必要时点开选择。点“开始学习”，在 1.1 找出引号里的文字，把分号错误修好后运行。</p></div>
<div><span>02</span><h3>把预测和输出分开</h3><p>遇到结果推演，先独立写下输出，再用 JDK 验证。回放中留意下一步高亮、同一个变量前后的值、输出实际增加的内容。</p></div>
<div><span>03</span><h3>亲手完成整份练习</h3><p>“运行”只试输入区的内容。“提交检测”会检查多组用例。点击失败的一组，沿着输出差异回看。通过编程并答对课后自测，就计入完成进度。</p></div></div>
<div class="aside"><b>已经有想学的问题</b><p>在首页点击“按主题找课”。输入 2.8 可以查看调光台的引用关系，输入 instanceof 可以搜到对象类型与转型的练习。需要查阅更完整的内容时，使用工具栏的搜索。</p></div>
<p>基础精讲以 9 讲为主线，第 9 讲后两节数据库为选学。另有 6 节 Swing 配套课。全部可按自己的进度分次完成。课时是建议值，第一次学时可以在中间的随堂题处暂停。</p></section>`
const item=c=>{
 const guide=c.guide,ref=c.ref
 return `<details id="lesson-${c.id}" class="lesson" data-order="${c.id.split('.')[1]}">
   <summary><b>${c.id}</b><strong>${escape(c.title)}</strong><span>${c.cases.length} 组检查</span><small>${ref.optional?'选学　':''}${c.time} 分钟</small></summary>
   <div class="inner"><p>${rich(c.goal)}</p>
   <h4>沿着本节的七步学</h4><ol class="steps">${guide.steps.map(s=>'<li>'+escape(s.title)+'</li>').join('')}</ol>
   <h4>核心词与用法</h4>${c.words.map(([name,why,code])=>`<div class="term"><b>${escape(name)}</b><p>${rich(why)}</p><pre>${escape(code)}</pre></div>`).join('')}
   <details class="notes example"><summary>看课堂例程和一次输入输出</summary><p>请先自己预测，再进入 Java 研习室运行。例程可以修改，手册中保留最初的版本。</p><pre><code>${escape(c.example.src)}</code></pre><h4>输入</h4><pre>${escape(c.example.input||'无需输入')}</pre><h4>本次正常输出</h4><pre>${escape(c.example.output)}</pre></details>
   <div class="exercise"><h4>独立任务</h4><p>${escape(c.brief)}</p><p class="quiet">${escape(c.format)}</p>
   <h4>检查这些情况</h4><p>${c.cases.map(t=>escape(t.what)).join('　·　')}</p></div>
   <h4>合上代码试着解释</h4><p>${escape(guide.reflect)}</p>
   <details class="notes"><summary>对照你的解释</summary><p>${rich(guide.model)}</p></details>
   <h4>还有疑问时</h4>${guide.faq.map(([q,a])=>`<details class="notes"><summary>${escape(q)}</summary><p>${rich(a)}</p></details>`).join('')}
   </div>
  </details>`
}
const content=books.map((b,i)=>{
 const group=course.filter(c=>c.ch===i+1)
 const exam=challenges[i]
 return `<section class="book" data-book="${i}" id="book-${i+1}">
  <div class="kicker">${ordinal(i)}　·　${group.length} 节</div><h2>${escape(title(b))}</h2>
  <p>${escape(b.description)}</p>
  ${group.map(c=>(c.ref.group?'<h3 class="part">'+escape(c.ref.group)+'</h3>':'')+item(c)).join('')}
  <div class="aside"><b>独立挑战　·　${escape(exam.title)}</b><p>${escape(exam.brief)}</p><p><strong>做完以后</strong>　${escape(prompts[i])}</p></div>
 </section>`
}).join('')
const labs=[
 ['10-分包几何','3.6','核对 Main.java 的导入与 graphics 下两个公开类型的源码位置。'],
 ['11-泛型比较','第八讲挑战','只实现一次泛型最大值算法，再用全负数、只有一项和字符串前缀检查。'],
 ['12-文件与对象','9.3 与 9.4','先检查 mydata.txt 的文字，再观察对象流恢复的两个覆盖区域是否共用同一份位置对象。'],
 ['13-数据库','9.5 与 9.6','先用随附 HSQLDB 内存练习。若已有自己的本机 MariaDB 和对应 Connector/J，请看 02-MariaDB对照 中的说明。'],
 ['14-绘图与窗口','10.4 至 10.6','第一个工程用实际像素核对画布。第二个工程可打开真实窗口，用按钮移动矩形和输入姓名。']
]
const more=`<section id="work"><div class="kicker">离开例程以后</div><h2>把一份工程交给另一个人</h2>
<p>在“工程实验”里选择下方的课程文件夹，先复制到自己可以写入的目录。保留整份目录，包括 lib 和 cases。使用独立脚本时请确认终端可以调用同一个 JDK 的 java、javac 与 jar。程序里选定的 JDK 不会修改系统 PATH。</p>
${labs.map(([dir,sec,tip])=>`<h3><a href="工程实验/${dir}/">${dir}</a></h3><p><b>${sec}</b>　${tip}</p>`).join('')}
<div class="aside"><b>第一次构建时</b><p>先阅读对应的 README。在工程目录打开 PowerShell，输入 <code>.\\check.cmd</code> 比较给出的样例。起步工程特意保留了待完成的部分。完成后再试 <code>.\\run.cmd</code> 输入自己设计的数据。独立工程会写出当前程序所指定的文件，请用单独的工作目录。</p></div>
<p>学习工具中还能从编辑区的文件菜单导出当前代码与配套样例。直接运行本课文件练习时，每次使用独立临时目录。请只运行自己写过或核对过的程序，不要反序列化不明文件。关于这一风险可进一步查看 <a href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/ObjectInputStream.html">Oracle 的对象输入流说明</a>。</p>
<p>数据库课的内存练习不要求联网。搭建本机服务时可对照 <a href="https://www.apachefriends.org/faq_windows.html">XAMPP 的 Windows 说明</a> 与 <a href="https://mariadb.com/docs/connectors/mariadb-connector-j/about-mariadb-connector-j">MariaDB Connector/J 官方说明</a>。只有你主动打开外部资料时才需要联网。</p>
<p>要继续学数据结构、并发、JDBC 事务和本机 HTTP 服务，在程序首页选择“切换课程”并进入项目实战。工程实验的 01–09 对应这条路线。<a href="项目实战手册.html">打开项目实战手册</a></p></section>
<section id="version"><div class="kicker">按机器选择练习</div><h2>Java 版本对照</h2>
<p>安装包使用学习者电脑上已经装好的完整 JDK 8 或更高版本。右上角先看实际选中的版本。主课按兼容写法编排，版本对照的右列只在对应 JDK 上开放提交。下表中的课堂编号指向本手册内的关联节。</p>
<div class="versions">${classVersions.map(v=>`<a href="#lesson-${v.link}"><span>JDK ${v.level}+</span><strong>${escape(v.title)}</strong><b>${v.link}</b></a>`).join('')}</div>
<p>可对照 <a href="https://docs.oracle.com/javase/specs/jls/se8/html/index.html">Java 8 语言规范</a> 与 <a href="https://openjdk.org/jeps/513">Java 25 关于构造方法体的变更</a> 查看细节。因系统与 JDK 实现不同，组件外观、编译器原始消息或部分运行细节可能有差异。</p></section>
<section id="mentor"><div class="kicker">随时提问与增加练习</div><h2>把助教用在具体的一步</h2>
<p>可以在课上按 Alt + I。模型接入可选。先在配置页选择 DeepSeek 或其他兼容服务，按你拥有的服务填写模型标识和自己的密钥。测试连接并保存后，发送前先预览准备分享的内容。连接测试和发送消息都可能产生服务商费用。程序不会把密钥放进课程备份。</p>
<ul><li>在第 2.8 节，先画出三次调光操作中的箭头，再请助教只指出哪条箭头移动错了。</li><li>在第 7.4 节，附上出现问题的三行输入，请助教解释为什么第三行没有机会执行。</li><li>在第 8.8 节，请它给一组会揭露错误初值的输入，要求暂时不提供完整答案。</li></ul>
<p>生成加练后，先核对题面、测试输入和预期值，确认收录后再作答。模型也可能算错，新的题目由本机 JDK 运行，并依照你核准的用例评分。核对过的错题可以在不连接模型时继续练习。不要把密钥、私人资料或没有授权的内容写进提问和源码。</p></section>
<section id="records"><div class="kicker">换电脑与分发</div><h2>保留自己的学习过程</h2>
<p>基础精讲与项目实战分别保存进度、代码、随堂记录、笔记与加练。在设置中导出当前路线的备份，若两条都在学，请切换并分别导出为不同的文件。恢复时先选择对应课程。旧版无路线标记的备份在项目实战中导入。</p>
<p>与同学分享请使用原始 ZIP。接收方完整解压后运行 Java 研习室.exe。请保留 app、工程实验和两份手册。个人编程目录和备份文件不需要随程序转发。</p><a href="#start">返回开头 ↑</a></section>`
const style=`*{box-sizing:border-box}html{scroll-padding-top:22px}body{background:#f4f6fb;color:#1a3154;font:16px/1.82 "Microsoft YaHei UI","PingFang SC",sans-serif;margin:0}a{color:#2854c7;text-decoration:none}a:hover{text-decoration:underline}main{max-width:1180px;padding:28px 26px 90px;margin:auto;display:grid;grid-template-columns:222px minmax(0,1fr);gap:28px}nav{position:sticky;top:24px;max-height:calc(100vh - 48px);overflow:auto;padding:14px 8px;align-self:start}nav b{display:block;font-size:20px;letter-spacing:-.5px;margin-bottom:12px}nav h4{font-size:12px;color:#6b7f9e;letter-spacing:2px;font-weight:600;margin:20px 0 5px}nav a{display:block;padding:6px 0;font-size:14px;color:#1b385b}nav a i{color:#7082a1;display:inline-block;width:32px;font:14px Consolas}article{min-width:0}section,header,.filter{background:white;border:1px solid #dde6f4;border-radius:18px;margin:0 0 20px;padding:32px 38px}header{padding:45px 40px 36px;background:linear-gradient(115deg,#132e62,#2857be);color:white}header h1{font-size:clamp(30px,3.6vw,44px);line-height:1.38;letter-spacing:.5px;margin:18px 0}header p{max-width:670px;color:#eef5ff}.section-no,.kicker{font-size:13px;font-weight:700;letter-spacing:1px}.kicker{color:#325dc2;letter-spacing:.3px}.stats,.startgrid{display:grid;gap:16px;grid-template-columns:repeat(4,1fr)}.stats{margin-top:26px;border-top:1px solid #ffffff50;padding-top:18px;color:#e0eaff;font-size:14px}.stats b{display:block;color:#fff;font:600 26px/1.5 Consolas}.startgrid{grid-template-columns:repeat(3,1fr);font-size:15px}.startgrid span{color:#2959ca;font:600 15px Consolas}.startgrid h3{margin-top:3px}.startgrid p{margin-top:0}.aside,.exercise{background:#f2f6ff;border-radius:12px;padding:16px 20px;margin-top:18px}.aside p,.exercise p{margin:5px 0 0}.exercise{background:#eef8f6}.quiet{color:#557274;font-size:14px}h2{color:#10274a;font-size:27px;line-height:1.42;margin:5px 0 15px}h3{font-size:17px;margin:18px 0 6px}p{margin:8px 0 12px}h4{margin:14px 0 6px}.lesson{border-top:1px solid #e2e9f4}summary{cursor:pointer;list-style:none}summary::-webkit-details-marker{display:none}.lesson>summary{display:grid;grid-template-columns:50px minmax(0,1fr) 110px 109px;align-items:baseline;padding:13px 4px;position:relative}.lesson>summary b{color:#2e58c6;font:600 15px Consolas}.lesson>summary span,.lesson>summary small{font-size:13px;text-align:right;color:#657696}.lesson>summary strong{font-size:15px}.lesson[open]>summary,.lesson>summary:hover{color:#254ec2;background:#eff4ff}.inner{padding:10px 16px 25px}.inner>p{color:#3c5172}.steps{padding-left:25px}.steps li::marker{color:#3261cb}.steps li{padding-left:6px}.term{padding:8px 0;font-size:15px}.term b{color:#284fb5}pre,code{font:14px/1.65 Consolas,"Microsoft YaHei",monospace;overflow-wrap:anywhere;white-space:pre-wrap}pre{background:#1d3252;padding:12px 16px;border-radius:9px;color:#f1f6ff;margin:4px 0}code{background:#e5eeff;color:#254faf;padding:2px 4px}.notes.example{margin:14px 0}.notes.example pre code{color:inherit;background:none;padding:0}.notes.example pre{max-height:44vh;overflow:auto}.notes summary{color:#2b55c0;font-size:15px}.notes summary::before{content:'＋ ';font-weight:bold}.notes[open] summary::before{content:'− '}.notes p{background:#f6f8fc;border-radius:6px;padding:10px 14px;font-size:15px}.filter h2{font-size:22px}.filter>div{display:flex;gap:12px;flex-wrap:wrap}.filter label{flex:1;font-size:14px}.filter input,.filter select,button{width:100%;font:inherit;border:1px solid #c9d5ea;background:white;color:#1a365e;border-radius:8px;padding:8px 10px}.filter label:first-child{min-width:180px;flex:2}.filter button{width:auto;align-self:end;font-size:14px;background:#244ec0;color:white;cursor:pointer}.filter output{display:block;color:#4d658c;font-size:14px;margin-top:14px}.versions a{display:grid;grid-template-columns:100px 1fr 55px;align-items:center;gap:8px;border-bottom:1px solid #dce5f4;padding:10px 0}.versions a span{color:#546f98;font:14px Consolas}.versions a b{text-align:right}.part{color:#3d5278}button:focus-visible,a:focus-visible,summary:focus-visible,input:focus-visible{outline:3px solid #e0a315;outline-offset:2px}
@media(max-width:940px){main{display:block;padding:15px}nav{position:static;max-height:none;display:flex;flex-wrap:wrap;gap:6px 16px}nav h4{display:none}nav b{width:100%}section,header,.filter{padding:24px}.lesson>summary{grid-template-columns:48px 1fr}.lesson>summary span{text-align:left;grid-column:2}.lesson>summary small{grid-column:2;text-align:left}.stats{grid-template-columns:repeat(2,1fr)}.startgrid{display:block}.inner{padding:8px 4px 16px}.versions a{grid-template-columns:75px 1fr 40px}.filter input{min-width:80px}}
@media print{nav,.filter,button{display:none}main{display:block;padding:0}header,.stats,header p,.stats b{color:#12345b;background:white}header,section{padding:16px 8px;border:0}section.book{break-before:page}h2,h3,h4,summary{break-after:avoid}pre,.term{break-inside:avoid}body{font-size:11pt;background:white}}`

const finder=`<div class="filter" id="seek"><h2>在手册里找一节课</h2><div>
<label>章节<select id="book">${books.map((b,i)=>'<option value="'+i+'">'+ordinal(i)+' · '+escape(title(b))+'</option>').join('')}</select></label>
<label>第几节<input id="sectionnum" type="number" min="1" max="22" value="1"></label><button type="button" id="locate">找到对应课次</button></div>
<label>或搜索编号、术语、代码与题目<input id="term" type="search" placeholder="例如 2.8、引用副本、instanceof"></label><output id="status" aria-live="polite">共 87 节。展开课名可以查看学习步骤、核心术语和自查问题。</output></div>`
const localJS=`'use strict'
const byId=id=>document.getElementById(id),boxes=Array.from(document.querySelectorAll('.book')),items=Array.from(document.querySelectorAll('.lesson'))
const book=byId('book'),page=byId('sectionnum'),search=byId('term'),status=byId('status')
function visible(list){
 let found=0
 for(const [i,b] of boxes.entries()){
  let n=0
  for(const row of b.querySelectorAll('.lesson')){row.hidden=!list.has(row);if(!row.hidden)n++}
  b.hidden=!n;found+=n
  for(const extra of b.querySelectorAll('h3.part,.aside'))extra.hidden=list.size!==items.length
 }
 status.textContent='找到 '+found+' 节。'+(found?'点击课名展开，回到程序按对应编号练习。':'可以改用较短的词语或编号。')
}
function reset(){search.value='';visible(new Set(items))}
function show(el){
 if(!el)return
 reset()
 if(el.matches('.lesson')){
  el.open=true
  book.value=el.closest('.book').dataset.book
  page.max=el.closest('.book').querySelectorAll('.lesson').length
  page.value=el.dataset.order
  status.textContent='已定位 '+el.querySelector('b').textContent+'　'+el.querySelector('strong').textContent
 }
 el.scrollIntoView({block:'start'})
}
function locate(){
 const n=Number(page.value),b=boxes[Number(book.value)]
 const el=Number.isInteger(n)&&Array.from(b.querySelectorAll('.lesson')).find(row=>Number(row.dataset.order)===n)
 if(!el){status.textContent='请输入 1 到 '+page.max+' 的课次编号。';return}
 show(el)
 page.value=n
 if(location.hash!=='#'+el.id)history.replaceState(null,'','#'+el.id)
}
byId('locate').onclick=locate
page.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)locate()}
book.onchange=()=>{const b=boxes[Number(book.value)];page.max=b.querySelectorAll('.lesson').length;page.value=1;status.textContent=b.querySelector('.kicker').textContent}
const keys=new Map(items.map(x=>[x,(x.textContent+' '+x.closest('.book').querySelector('.kicker').textContent).toLowerCase()]))
search.oninput=()=>{
 const word=search.value.trim().toLowerCase()
 const exact=items.find(el=>el.id==='lesson-'+word)
 visible(exact?new Set([exact]):new Set(items.filter(el=>keys.get(el).includes(word))))
}
document.addEventListener('click',e=>{
 const anchor=e.target.closest('a[href^="#"]')
 if(!anchor)return
 const target=byId(anchor.hash.slice(1));if(!target)return
 e.preventDefault();history.replaceState(null,'',anchor.hash);show(target)
})
if(location.hash)show(byId(location.hash.slice(1)))
`
const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; connect-src 'none'">
<title>Java 研习室 · 基础精讲手册</title><style>${style}</style></head><body><main>
<nav><b>Java 研习室</b><a href="#start">使用方法</a><a href="#seek">按课号找课</a><h4>课程目录</h4>
${books.map((b,i)=>'<a href="#book-'+(i+1)+'"><i>'+String(i+1).padStart(2,'0')+'</i>'+escape(title(b))+'</a>').join('')}
<h4>学习支持</h4><a href="#work">独立工程</a><a href="#version">不同 JDK 的写法</a><a href="#mentor">助教与加练</a><a href="#records">分发与备份</a><a href="项目实战手册.html">项目实战手册 ↗</a></nav>
<article>${intro}${finder}${content}${more}</article></main>
<script>${localJS}</script></body></html>`
fs.writeFileSync(path.join(dest,'学习与项目手册.html'),html)
console.log('OOP course companion',ids.length,terms.length,html.length)

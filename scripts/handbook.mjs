import {course,chapters} from '../src/course.js'
import {units} from '../src/guide.js'
import {challenges} from '../src/challenge.js'
import fs from 'node:fs'
import path from 'node:path'
const dest=path.resolve(process.argv[2]||'dist/JavaLab')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const h=[
 ['程序为什么能显示一段文字？','辨认代码与输出，盖住例子，独立写出两行欢迎信息，再说明删掉分号会发生什么。','若写成了变量名本身，回到 1.1，比较有引号和没引号时的含义。'],
 ['怎样把不断变化的输入交给同一个程序？','给自己设计三笔订单，用纸笔先算结果。用新输入验证找零、单价乘数量、整组和剩余量。','若只有第一组通过，检查有没有写死金额，或把固定费用算了多次。'],
 ['要求里哪个词决定边界是否算在内？','只看业务要求写出判断，再给每个门槛设计低一档、恰好相等和高一档的输入。','若多个分支都打印了，回看 3.3 的独立 if 与 else if。'],
 ['循环能否按要求结束？','写一个能正确处理空订单、单件和多件的收银器。解释循环体为什么只读一件商品，优惠为什么放在外面。','如果漏掉最后一个数，回放到最后一次条件判断。若总价只有最后一笔，检查初始化的位置。'],
 ['程序里每个数字各自代表什么？','独立完成周报和分店小计。换成空数据、全部为负、并列和不等长记录，逐一说明结果。','把下标和日期分两行写。算式结果若异常，先标记每一步的类型。'],
 ['方法接收什么、交回什么？','从一条文本单据拆字段、验证、计价、打印。给其中一个方法单独写三组检查。','定位最早出错的中间值。若字符串没有被更新，检查方法返回的结果有没有接住。'],
 ['什么状态属于商品，什么状态属于购物车？','画出两个购物车共享一件商品的引用关系。验证连续操作后，失败的请求没有破坏之前的数量。','看回放中的对象编号。同号表示指向同一个实例，换掉箭头与改字段有不同结果。'],
 ['什么数据需要保留次序、去重或按键查询？','做一个多商品购物车，先把代号和金额核对正确，再添加一个只改变优惠的实现类。','若行数或顺序有误，回看集合种类。若实付不对，先检查是否把整单优惠按行重复计算。'],
 ['程序怎样在坏输入之后继续工作？','分别验证一条坏记录、空文件、重复代号、保存再载入和原有状态保护。用失败版本确认测试确实能抓住错误。','检查 catch 的范围。读取候选记录全部验证后再替换原表。'],
 ['一个真实用户怎样独立使用你的库存程序？','从空仓到交易，再保存并重启。交付源文件、测试、README，说明价格单位、命令顺序和限制。','不要先重写整个项目。记录第一处实际值偏离期望的命令，通过 SHOW 和 REPORT 缩小范围。'],
 ['规则改变后，新写法还和旧逻辑一致吗？','把同一份报表分别用普通循环和 Stream 实现。比较并列结果、闰日与两笔半分金额的结算差异。','先给中间数据标注单位。检查排序的第二规则、舍入时点和日期区间端点。'],
 ['离开例程以后，还能实现并验证自己的程序吗？','完成二分与递归的边界推演，解释并发的共享状态。最后不看参考实现完成借还终端，导出并独立复测。','若用例通过但解释不了，设计一组会推翻错误写法的反例。能重现、修复、复测才算走完一轮。'],
 ['为什么相同的数据，换一种结构会更容易处理？','分别用队列组织站点、用堆保留候选、用表记录最优结果。独立完成包装清单并核对物品总数。','先写出每一个中间变量的含义。若结果刚好对但过程说不清，换成空集合、并列、不可达或已排序的输入。'],
 ['怎样让变更只出现在真正需要改变的地方？','实现日志读取、字段校验、过滤规则和分组统计。用同一个接口分别向控制台和列表交付。','先固定一行测试解析，再把合法的一条单独送给 Stats。最后用多个路径核对相同键累加和独立性。'],
 ['一次操作由几张表共同完成，如何防止只留下半笔？','完成选课、退课和余量查询，将重复报名放在最后一席上验证。给每次拒绝补一条后续查询。','核对 UPDATE 实际影响行数、连接是否共享、commit 或 rollback 的位置。比较报名人数加余量与总容量。'],
 ['一个程序怎样向另一个程序稳定地提供服务？','交付本机预约接口，核对路径、方法、JSON、状态码与数据库记录。再从真实客户端观察冲突和取消。','先在课堂复现输入，接着用 check-http.cmd 发出真实请求。区分连接没有完成、明确的错误状态和收到不符合契约的正文。']
]
const topics=chapters.map((name,i)=>{
 const group=course.map((q,n)=>({...q,n})).filter(q=>q.ch===i+1)
 const minutes=group.reduce((n,c)=>n+c.time,0)
 const lists=group.map(q=>`<tr><td>${q.id}</td><td><b>${esc(q.title)}</b><small>${esc(q.goal)}</small></td><td>${units[q.n].steps.length} 步</td><td>${q.time} 分</td></tr>`).join('')
 return `<section id="c${i+1}"><label>第 ${i+1} 章　·　建议预留 ${minutes} 分钟</label><h2>${esc(name)}</h2><p class="lead">${h[i][0]}</p><table><tbody>${lists}</tbody></table>
 <h3>独立挑战 · ${esc(challenges[i].title)}</h3><p>${esc(challenges[i].brief)}</p><aside><b>离开这一章前</b><p>${h[i][1]}</p><p>${h[i][2]}</p></aside></section>`
}).join('')
const count=units.flatMap(x=>x.steps)
const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Java 研习室 · 项目实战手册</title>
<style>
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:#f4f6fb;color:#1f3154;font:16px/1.85 "Segoe UI","Microsoft YaHei UI",sans-serif}main{margin:auto;max-width:1130px;padding:34px 26px 90px;display:grid;grid-template-columns:225px 1fr;gap:28px}nav{position:sticky;top:24px;max-height:93vh;overflow:auto;align-self:start;display:grid;gap:4px;padding:8px 0}nav strong{font-size:20px;color:#2c4bcc;letter-spacing:-.5px;margin:0 10px 10px}a{color:#264ecc;text-decoration:none}a:hover{text-decoration:underline}nav a{color:#495f80;font-size:14px;padding:5px 10px;border-radius:8px}nav a:hover{background:#e9efff;color:#2348bb;text-decoration:none}section,header{padding:32px 39px;margin-bottom:23px;border:1px solid #e6eaf2;background:white;border-radius:18px;scroll-margin-top:20px}header{background:linear-gradient(128deg,#1f3058,#3555bd);color:#fff;padding:44px 40px}h1,h2,h3,h4,p{margin:0 0 10px}h1{font-size:38px;letter-spacing:-1px;line-height:1.4}h2{font-size:25px;color:#142448;line-height:1.3}h3{font-size:17px;color:#17357c;margin:20px 0 6px}p{color:#445773}header p,header label{color:#e0e8ff}header b{display:block;margin-top:18px;font-size:14px}label{display:block;color:#3b5ed1;font-weight:600;font-size:13px;margin-bottom:9px}.lead{font-size:17px;color:#34528b}table{width:100%;border-collapse:collapse;font-size:15px;margin:18px 0}td{padding:10px 6px;border-bottom:1px solid #e7ecf4}td:first-child,td:nth-child(3),td:last-child{white-space:nowrap;color:#526b99;font-family:Consolas,"Microsoft YaHei UI",monospace;font-size:13px;padding-right:12px}small{display:block;color:#62728b;font-size:14px}aside{background:#eff4ff;padding:15px 19px;border-radius:11px}aside p{font-size:15px;margin:6px 0}ul,ol{padding-left:1.4em}li{margin:6px 0}pre,code{font:14px/1.7 Consolas,"Microsoft YaHei UI",monospace;background:#edf3fc;color:#284376;border-radius:5px;padding:2px 6px}pre{padding:14px 17px;border-radius:12px;white-space:pre-wrap}article{min-width:0}
@media(max-width:820px){main{display:block;padding:15px}nav{position:static;max-height:none;display:flex;flex-wrap:wrap;margin-bottom:12px}nav strong{width:100%}section,header{padding:22px}h1{font-size:28px}td{padding:8px 3px!important}}
@media print{nav{display:none}main{display:block;padding:0}body,header{background:#fff}header,header p,header label{color:#233c6d}section{break-before:page;border:none;padding:8mm;margin:0}tr,aside,h3{break-inside:avoid}}
</style></head><body><main><nav><strong>Java 研习室</strong><a href="#start">学习方法</a><a href="#assistant">接入 AI 助教</a><a href="#examples">怎样提问与加练</a>${chapters.map((n,i)=>'<a href="#c'+(i+1)+'">'+String(i+1).padStart(2,'0')+'　'+esc(n)+'</a>').join('')}<a href="#lab">独立工程</a><a href="#review">交付与复盘</a><a href="#sources">官方延伸阅读</a></nav>
<article><p><a href="学习与项目手册.html">查看基础精讲手册</a></p><header id="start"><label>Java 研习室 · 项目实战</label><h1>从第一行 Java 到可调用的预约服务</h1><p>打开同一文件夹里的 Java 研习室.exe，在首页点“切换课程”，选择“项目实战”后开始。第一次运行时会自动识别已有的 JDK。学到后期，可用这份手册来检查自己能否独立处理一个新问题。</p><b>${chapters.length} 章　·　${course.length} 个学习单元　·　${count.length} 个引导步骤　·　${count.filter(s=>s.type==='lab').length} 次随堂编程</b></header>
<section><h2>给自己安排一轮完整学习</h2>
<p>各节标注的建议用时合计约 ${Math.round(course.reduce((sum,c)=>sum+c.time,0)/60)} 小时，包含阅读与基础动手，独立挑战和返工另计。它是排课参考。刚学编程时，亲自写成一条语句，往往比连续翻完一章更有用。</p>
<ol><li><b>跟着学。</b>看完一小段，暂停。把当前的变量、下一条语句和预期输出写在纸上。真的说不清时，点“我没听懂，换个讲法”。</li>
<li><b>运行例程。</b>先预测，然后只改一处数据或条件。再点运行，看看与你的预测第一次不同的是哪一步。把一条复杂语句拆成几行，回放会更清楚。</li>
<li><b>动手练习。</b>先读输入范围和输出格式。手算正常、边界、异常三份输入。提交失败时先打开具体用例，定位最早的差异，再考虑第二层提示。</li>
<li><b>课后自测。</b>做完自测仍不确定，就合上示例，用自己的话说一遍原因。自我解释可以本人对照，也可以主动请助教点评。助教不决定课程成绩。</li>
<li><b>隔开一段时间再做。</b>“复习与挑战”里可以重答易错题。换成该章独立挑战时，先不看原题提示。草稿单独保存。</li></ol>
<aside><b>怎样知道可以进入下一阶段</b><p>先独立通过这章的新题。再让自己解释一个错误案例，并列出一个没出现在样例里的边界。若答案是从参考代码改来的，隔一天从空白重写最关键的方法。</p></aside>
<h3>六段学习安排</h3>
<p>第 1–4 章先做出最小的收银台。第 5–8 章用数组、方法、对象和集合重做同一类业务。第 9–10 章处理失败、存档和多文件交付。第 11–12 章再处理精度、日期、算法和并发，独立迁移到图书借还。第 13–14 章将数据结构、算法与可维护的代码组织带入日志分析。第 15–16 章以 SQL 与 HTTP 构建选课系统和本机预约服务。</p>
<h3>练同一件事的两种写法</h3><p>单击右上角 JDK，进入“Java 版本对照”。九组题的左侧是 JDK 8 起可用的写法，右侧按当前版本决定能否直接提交。先读关键片段，再切换到完整源码，挑一个合适的版本动手。两边使用相同的数据和预期，分别存稿。选学练习不影响主线完成度。</p>
<p>建议先学完关联主课再做对照。第 1.1 节可比较 JDK 25 的简化入口，第 7.2 节看记录类怎样保留构造与访问逻辑，第 12.3 节检查使用虚拟线程时为何仍要等它完成。可参阅 <a href="https://docs.oracle.com/en/java/javase/25/language/java-language-changes-release.html">Oracle 按版本整理的语言变化</a>和<a href="https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html">虚拟线程说明</a>。</p>
<h3>程序没有按预期工作时</h3>
<ul><li>编译失败先看第一条报错。行号附近都没问题时，向前检查上一条语句是否结束。</li><li>程序执行中断，记录异常类型与自己的第一个代码位置。重新使用相同输入才容易验证修复。</li><li>能运行但判题失败，把期望值、实际值和第一次变化不符合预期的变量写在一起。某些题也检查文件内容和实现方式。</li><li>课堂回放只保留有限的调试状态。特别长的程序先用最小失败输入。多线程的某次顺序不代表所有允许的调度。</li></ul></section>
<section id="assistant"><label>可选工具 · 连接之前</label><h2>把 AI 助教带进当前课堂</h2>
<p class="lead">右上角点“AI 助教”或按 Alt + I。没有开通任何模型，也可以学完所有课、使用知识词典、编译和提交。</p>
<h3>DeepSeek</h3><p>准备自己的 API Key。打开“接入模型”，选择 DeepSeek。保留官方地址 <code>https://api.deepseek.com</code> 和默认模型 <code>deepseek-flash</code>，或按平台可用范围填写 <code>deepseek-v4-pro</code>。密钥栏只填实际密钥。点“测试连接”，收到回复再“保存并使用”。模型名和费用以后可能变化，以 <a href="https://api-docs.deepseek.com/zh-cn/">DeepSeek 官方说明</a>和自己的账户为准。</p>
<h3>通义千问 · 百炼</h3><p>在模型服务中选择通义千问。基础地址填写和你的密钥、业务空间、地域对应的兼容接口地址，通常以 <code>/compatible-mode/v1</code> 结尾。模型 ID 按自己拥有权限的可用名称填写。参见<a href="https://help.aliyun.com/zh/model-studio/compatibility-of-openai-with-dashscope">百炼兼容接口说明</a>。</p>
<h3>本机 Ollama 与自定义服务</h3><p>需要事先准备自己的服务和模型。选择 Ollama 后保留本机地址 <code>http://127.0.0.1:11434/v1</code>，把模型 ID 改成你已在本机准备好的名称，只访问本机服务时密钥可留空。是否会连接云端由你运行的服务和模型决定。参考 <a href="https://docs.ollama.com/api/openai-compatibility">Ollama 兼容接口</a>。</p>
<p>其他模型选“自定义兼容接口”，服务须支持 Chat Completions。填服务商的 Base URL 和模型 ID，研习室会补上 <code>/chat/completions</code>。远程地址用 HTTPS，本机回环地址允许 HTTP。不支持流式输出时可取消“流式回答”。部分模型使用 <code>max_completion_tokens</code> 作为输出上限，按平台说明选用。</p>
<aside><b>费用与隐私</b><p>测试连接会发送一条简短测试请求。提问与出题会将你选定的材料交给指定服务，可能按量付费。程序不提供共享账户。密钥默认只存于本次运行，勾选记住后由 Windows 当前用户加密保存。同账号运行的其他应用仍可能访问数据。只在可信设备上保存密钥，不要把它写入代码和笔记。</p>
<p>发送前点“预览”，核对目的地址与勾选内容。可单独选择课堂、代码、答案、选区、运行结果和学习摘要。上一轮回复可能提到材料里的细节，不想继续分享时请取消“上文”或清空本节会话。学习摘要不含姓名、个人笔记、完整代码和原始作答，只列常规课程的进度与最多五项曾经误答的题名和次数。</p></aside>
<h3>常见连接问题</h3><ul><li>401 或 403 时检查密钥是否与平台、区域及模型授权相符。402 或 429 时检查余额、请求频率与额度。</li><li>404 时检查基础地址与模型名称，确认接口支持 Chat Completions。遇到跳转会中止，请直接使用正确的服务地址。</li><li>普通问答正常，出题却失败时，检查模型能否一次返回完整的 JSON。可以缩小题目、切换模型，或按其协议调整自定义连接的 JSON 选项。程序不会把格式无法识别的题加入题库。</li><li>连接本机模型失败时，检查相应服务、端口与已安装的模型名。即使模型临时不可用，已经保存的加练也能本地重做。</li></ul></section>
<section id="examples"><label>随堂实践</label><h2>让追问解决一个具体困难</h2>
<h3>1　从一句没读懂的代码开始</h3><p>在第 4.2 节选中判断条件，按 Alt + I。可以先问“我算到 i 等于 n 时总少一个数，请只带我手算最后两轮，不要公布解法”。送出前看一眼“预览”。已经有自己的代码时，可以只带选区。</p>
<h3>2　把失败的输入变成一条证据</h3><p>点击失败用例，回放到你第一次拿不准的位置。点“分析代码”，确认是否允许附带代码和运行结果。问“哪一行开始让这个变量偏离了我的预计？给一组能区分两种写法的小输入”。修改以后用提交检测重新验算。</p>
<h3>3　生成可提交的变式题</h3><p>选择“加一道编程题”或“换题巩固”，按需要选择巩固基础、同级变式、综合挑战。可以写“我想练带边界的条件判断，换一个场景，必须包含差一、相等、多一的测试”。核对每组输入、期望与手算原因，删改不合理的用例。点击“保存并练习”进入独立编辑器。</p>
<p>随堂题、独立练习和 AI 加练各自存稿。模型可以提出错误的期望，确认题目后 JDK 根据保留的输入执行你编写的代码，输出比较只能说明与这些用例相符。模型回复不会被自动当作程序执行。题面若需修改，进入“我的加练”点“核对题目”。修订后重新提交，原有代码仍保留。</p>
<h3>4　检查一次学习效果</h3><p>在“用自己的话讲一次”里写下自己的想法，点“请助教点评”。在“学习路线”中可让助教按内置课程进度规划三次短复习。仅保留有用的讲解到“我的笔记”。关闭程序、更换服务或清空后，未保存的对话不会留在笔记里。题目需要主动保存才会留在题库。</p></section>
${topics}
<section id="lab"><label>课外工程</label><h2>脱离研习室再运行一遍</h2>
<p>打开根目录中的“工程实验”。课内讲解、编程与判题均可离线。除可选的第 05 组外，工程自带所需课用库，请选择各文件夹标注的完整 JDK。使用命令提示符前先在当前工程目录里运行以下两条命令，确认系统能找到它们。</p><pre>java -version
javac -version</pre><p>应用内能找到 JDK，不代表命令行的 PATH 一定配置好。若有多套 JDK，可以在本次命令提示符窗口临时将正确的 bin 放到 PATH 开头。把下面路径替换为自己界面右上角显示的 JDK 根目录，仅影响当前终端。</p><pre>set "JAVA_HOME=C:\\你的JDK目录"
set "PATH=%JAVA_HOME%\\bin;%PATH%"</pre>
<h3>01　分包与报价</h3><p>用 app.Main 调用 shop.Price，核对编译输出目录，再试一次打包和修改价格的实验。重点是分清“源码已经改过”和“用户正在运行的 JAR 已经更新”。</p>
<h3>02　库存与销售</h3><p>先复制“起步工程”到个人目录，再打开 README.md。先试 NEW、SHOW 和 REPORT，接着加入交易，最后验证存档与坏文件保护。初始项目故意没有实现全部要求，第一次运行检查出现失败是预期现象。</p>
<h3>03　图书借还</h3><p>第一次可以使用“起步工程”完成四个类。第二次只复制需求和 cases，在空目录中重新搭建。给例程另加一条“先拒绝非法日期，再合法归还”的输入。比较两种方案各自把责任放到了哪里。</p>
<h3>04　现代语法对照</h3><p>用同一份报价规则比较 JDK 8 写法、JDK 17 可使用的 record 与 switch 表达式，以及 JDK 21 的虚拟线程。挑选环境支持的版本。题面的共同部分可以用同一套输入和输出核验。</p>
<h3>05　Maven 与 JUnit（选学）</h3><p>需要 JDK 17 和 Maven 3.9，首次获取依赖通常要联网。先跑一遍六个单元检查，再按说明人为制造一次边界缺陷。理解断言的意义后再添加新用例。这个实验不参与主线进度。</p>
<h3>06　包装方案</h3><p>自己实现动态规划表和回溯，检查不可达、空目标、重复选择和并列次序。用装 6 件和规格 1、3、4 验证为什么每次只拿最大箱不可靠。</p>
<h3>07　日志汇总</h3><p>按路径分组，正确排除异常输入。用两条路径和一条坏记录生成验收样例，再改变耗时门槛，只允许慢请求数量随之改变。</p>
<h3>08　选课系统</h3><p>按每位学员的一次申请划分事务。在最后一席时重复申请、退出别人的课、连续换课，再确认余量与报名表。启动工程需要随附的 lib 目录。每次运行都创建新内存数据库。</p>
<h3>09　本机预约接口</h3><p>独立完成第 16.6 节后，先运行 <code>check.cmd</code>，再用 <code>check-http.cmd</code> 发送 15 次真实 HTTP 请求。运行 <code>serve.cmd</code> 打开浏览器交互实验。启动时由系统分配端口，只监听本机。按 Enter 停止服务。若要使用自己导出的工程，保留课程规定的四份文件名和主要方法签名。</p><p>可以从“参考实现”先观察一次，再复制“起步工程”独立完成。仅供本机练习，使用虚构学员代号。数据在服务退出时清空。部分旧 JDK 的内置服务会对 204 自动追加零长度头，检查程序会如实提示 NOTE。对照 RFC 9110 第 8.6 节和本机接口实验说明理解版本差异。</p>
<aside><b>只在自己检查过的源码上运行脚本</b><p>在项目副本里工作。存档默认使用工作目录的 inventory.txt。不要把重要文件放入用于练习的项目目录。build.cmd 生成输出，run.cmd 启动，check.cmd 比较预期结果。命令提示符可使用 check.cmd，PowerShell 请写 .\\check.cmd。</p></aside></section>
<section id="review"><label>独立验收</label><h2>把一份需求从头做到尾</h2><p>完成多少节是进度，独立面对新需求时的行为才更适合判断目前掌握了多少。以下清单可打印，逐项写下文件名、输入和结果。</p>
<ol><li><b>需求。</b>不用打开参考答案，写清一份项目的输入格式、状态变化和异常规则。能指出一条原需求的歧义并作出明确约定。</li>
<li><b>建模。</b>画出对象之间的引用和职责。说明哪些字段必须持久保存，哪些数值应在读取时推算。</li>
<li><b>实现。</b>从空白目录或给定骨架建立程序。能解释一次方法调用怎样返回、一次失败的操作为何不改变旧状态。</li>
<li><b>验证。</b>除了通过给定检查，再自己准备五类测试：正常路径、门槛相等、空集合、错误后继续、两笔连续操作。先手算期望，再输入代码。</li>
<li><b>调试。</b>保留一份能够重现错误的最短输入。修改后，原失败例子必须通过，以前正常的用例也要保持通过。</li>
<li><b>交付。</b>另一份干净目录能构建和运行。确认入口、版本、工作目录、文件编码、样例与使用说明一致。</li>
<li><b>迁移。</b>把“单本图书”改为“一书多册”，或把“固定单价”改为“按成交日价格”。先写一条能让旧实现失败的测试，再调整模型。</li></ol>
<h3>如果目前仍然需要提示</h3><p>定位自己卡住的最小一步。若不能手算，回到原理；能手算却写不出，先练方法骨架；输出正确却无法重建工程，就对照第 12.6 节一步一步检查终端。下次练习只减少一项辅助，直到可以独立完成。</p>
<p>课程覆盖核心 Java、控制台应用、SQL 和基础 HTTP 服务。本机示例仅演示约定场景下的业务逻辑。真实多人业务还要独立验证账号权限、并发、可恢复存储、监测与部署。</p></section>
<section id="sources"><label>需要联网的可选材料</label><h2>用官方文档回答具体问题</h2>
<p>建议先对一个行为作出预测，再带着问题查对应页面，最后回到研习室写一个最小验证。新旧版本的 API 不完全相同，先核对右上角的 JDK。</p>
<ul><li>第 1–4 章　<a href="https://docs.oracle.com/javase/tutorial/java/nutsandbolts/index.html">Oracle 语言基础</a>。沿着变量、表达式与控制流检查自己最容易混淆的一种写法。</li>
<li>第 5–8 章　<a href="https://docs.oracle.com/javase/tutorial/java/javaOO/index.html">类与对象</a>、<a href="https://docs.oracle.com/javase/tutorial/java/IandI/index.html">接口与继承</a>、<a href="https://docs.oracle.com/javase/tutorial/collections/index.html">集合教程</a>。自定义对象作键时，核对 <a href="https://docs.oracle.com/javase/8/docs/api/java/lang/Object.html">Object 的 equals 与 hashCode 约定</a>。</li>
<li>第 9–10 章　<a href="https://docs.oracle.com/javase/tutorial/essential/exceptions/tryResourceClose.html">自动关闭资源</a> 与 <a href="https://docs.oracle.com/javase/tutorial/essential/io/file.html">文件读写</a>。把保存规则和读档失败时机画成一张表。</li>
<li>第 11 章　<a href="https://docs.oracle.com/javase/tutorial/java/generics/index.html">泛型</a>、<a href="https://docs.oracle.com/javase/8/docs/api/java/util/stream/Stream.html">Stream</a>、<a href="https://docs.oracle.com/javase/8/docs/api/java/time/LocalDate.html">LocalDate</a>、<a href="https://docs.oracle.com/javase/8/docs/api/java/math/BigDecimal.html">BigDecimal</a>。各找一个返回类型和异常说明，预测边界输入。</li>
<li>第 12 章　<a href="https://docs.oracle.com/javase/tutorial/essential/concurrency/index.html">并发教程</a>、<a href="https://docs.oracle.com/javase/8/docs/api/java/util/concurrent/ExecutorService.html">ExecutorService 的生命周期</a>、<a href="https://docs.oracle.com/javase/tutorial/deployment/jar/appman.html">JAR 的启动入口</a>。先搞清楚任务结束、关闭入口、结果可见性分别依赖什么。</li>
<li>第 13 章　<a href="https://docs.oracle.com/javase/8/docs/api/java/util/ArrayDeque.html">双端队列</a>和<a href="https://docs.oracle.com/javase/8/docs/api/java/util/PriorityQueue.html">优先队列</a>。核对迭代次序能否直接用作出队顺序。</li>
<li>第 14 章　<a href="https://docs.oracle.com/javase/8/docs/api/java/util/regex/Matcher.html">文本匹配</a>、<a href="https://docs.oracle.com/javase/8/docs/api/java/io/InputStream.html">字节流</a>、<a href="https://docs.oracle.com/javase/tutorial/reflect/member/methodInvocation.html">反射调用方法</a>。</li>
<li>第 15 章　<a href="https://hsqldb.org/doc/2.0/guide/running-chapt.html">HyperSQL 运行模式</a>、<a href="https://docs.oracle.com/javase/tutorial/jdbc/basics/prepared.html">参数绑定</a>和<a href="https://docs.oracle.com/javase/tutorial/jdbc/basics/transactions.html">事务边界</a>。核对测试数据为什么不会跨进程保留。</li>
<li>第 16 章　<a href="https://www.rfc-editor.org/rfc/rfc9110.html">HTTP 语义</a>、<a href="https://www.rfc-editor.org/rfc/rfc8259.html">JSON 格式</a>及 <a href="https://github.com/google/gson">Gson</a>。查看 204 与 405 分别要求哪些响应行为。</li>
<li>后续自学　<a href="https://dev.java/learn/">Dev.java 教程目录</a>、<a href="https://maven.apache.org/guides/introduction/introduction-to-the-lifecycle.html">Maven 的构建阶段</a>、<a href="https://docs.junit.org/5.11.4/user-guide/index.html">JUnit 5.11.4 文档</a>。按你准备开发的项目选择工具。</li></ul></section>
</article></main></body></html>`
fs.writeFileSync(path.join(dest,'项目实战手册.html'),html.replace('五类测试：正常路径','五类测试，涵盖正常路径').replaceAll('；','。'))

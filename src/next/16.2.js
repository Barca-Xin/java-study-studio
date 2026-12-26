import {U,C,W,R,B,L,P,T,D,J} from './academy.js'

export default U(
['16.2','从请求到响应，接口双方各自要说清什么','HTTP 方法与状态码',66,'能读懂一条 HTTP 请求的主要部分，区分不同动作和失败原因，用可重复的输入验证路由与响应规则。'],
[
 ['请求与响应','客户端发出请求，说明动作、目标、有关说明和可能存在的正文。服务端返回状态码、响应说明与可能存在的正文。一来一回形成一次交互。','请求　GET /rooms/2\n响应　200，正文给出这个房间的状态。'],
 ['路由','根据请求方法和路径，选择负责处理的代码。路径存在但不允许当前方法，与根本不存在这个路径需要分别判断。','GET /rooms/2  查询\nDELETE /rooms/2  取消已存在的预订'],
 ['Content-Type','说明所传内容的媒体类型。例如 application/json 表示双方按 JSON 结构理解正文。仅写上这个头字段不代表内容一定符合语法。','Content-Type: application/json']
],
[
C('从一次查询中认出客户端和服务端',
'桌面研习室请求 AI 助教时，它扮演客户端，向模型服务说明这次要问什么。现在我们把角色倒过来，自己写一段接收请求的 Java 逻辑，希望让另一个程序能查询和预订一个自习室时段。双方事先约好的输入与回复，就构成了程序之间的接口。|以常见的 HTTP/1.1 文字示意来读。第一行包含请求方法、目标以及协议版本，接下来由头字段传递说明，例如主机或正文格式。头部结束后可能有正文。HTTP 也有其他传输形式，本章重点研究这些信息的含义。|下面第一行的 GET 说明希望取得当前信息。/slots/2 是请求目标，Host 表明主机。Accept 描述客户端希望得到哪类内容。这里先使用纸面请求，不连接任何外部服务。',
`GET /slots/2 HTTP/1.1
Host: example.org
Accept: application/json`,
'将要查询的时段由 2 改成 1，最应该改变什么？','目标路径中的编号','资源换了，查询动作 GET 保持不变。','把 GET 改成 DELETE','这会换掉动作，和只查询不同。','把 Accept 改成 1','Accept 表示希望收到的媒体类型，不是资源编号。','分别用“想做什么”“对谁做”“希望怎样接收结果”解释这三部分。'),
W('同一个路径，动作不同会发生什么',
'我们为课堂制定一份小协议。~GET /slots/1~ 查询当前状态，不改变预约。~POST /slots/1~ 尝试在这个时段创建一条预约，需要提供学员信息。~DELETE /slots/1~ 删除当前预约，使时段重新空闲。这里是在设计自己的练习规则，实际接口也可能为预约单设置独立路径。|服务端用三位数字概括结果。200 表示这次查询成功，201 用来表示创建成功，204 表示动作成功但没有响应正文。409 用于当前状态冲突，例如时段已被预订又收到创建请求。状态码的作用是让客户端不用先读完一段自然语言就能采取下一步。|下面先假定所有请求体都有效，而且时段 1 确实存在。每次成功操作会改变接下来可以得到的结果。请按时间顺序逐条推演，不要让失败的申请覆盖已有预约。',
T(['操作','操作前','操作后'],['GET','空闲','空闲'],['POST','空闲','已占用'],['POST','已占用','已占用'],['DELETE','已占用','空闲'],['GET','空闲','空闲']),
'按表格这五次请求的顺序写出状态码，用一个空格隔开。','200 201 409 204 200','先正常查询，首次创建成功，第二次与已有预订冲突。删除成功不需要正文，最后还能正常查到空闲时段。','第三次是重复创建，第四次是删除成功。不要把“空闲状态”误当成时段不存在。','用一个布尔值表示有没有预约。GET 只读，POST 只在 false 时改为 true，DELETE 在有预约时改回 false。'),
R('把方法与路径放进同一个选择过程',
'先把 HTTP 服务器中最核心的选择动作单独写成 Java 方法。输入一个 method 和一个 path，返回相应的状态。我们只提供 /slots/1 这个已知路径，允许 GET 查询。对无关路径返回 404，对路径已知但使用其他方法的请求返回 405。|为什么先查路径？假设收到 POST /unknown，这个路径根本不存在，无法断言它本来支持哪一种方法。对真正的 405 响应还要给出 Allow 头字段，列出这个资源允许使用的方法。当前方法只演练状态选择，稍后补响应信息。|把处理逻辑从网络端口中独立出来以后，即使没有网络，也可用同样的测试反复验证。最后一个工程实验再将通过验证的业务逻辑接到真实的本机 HTTP 通道。',
J('System.out.println(route("GET", "/slots/1"));\nSystem.out.println(route("POST", "/slots/1"));\nSystem.out.println(route("POST", "/other"));',`static int route(String method, String path) {
    if (!"/slots/1".equals(path)) return 404;
    if (!"GET".equals(method)) return 405;
    return 200;
}`),
'200\n405\n404','第一个请求命中路径和动作。第二个找到路径，但这版程序只支持 GET。第三个在路径检查就已返回 404。','注意这里的代码只实现查询，上一张协议表中的创建操作还没有接入。','先把三个路径圈出。通过路径检查以后才判断 GET，第一条拒绝就不再向下走。'),
L('让合法路径支持查询和创建',
'输入为方法和路径，合法路径有 /slots/1 与 /slots/2。GET 返回 200，POST 返回 201，其他动作对于合法路径返回 405，不存在的路径统一 404。这个小方法只验证选择过程，暂时不处理正文和状态冲突。|请用精确的路径比较。若简单使用 startsWith("/slots/1")，编号 10 也会错误命中。写拒绝条件时留意“不等于 1 号且不等于 2 号”与“或者”的区别。',
`static int route(String method, String path) {
    if (⟦!path.equals("/slots/1")¦!path.equals("/slots/1") && !path.equals("/slots/2")⟧) return 404;
    if (method.equals("GET")) return 200;
    ⟦// 接入创建动作¦if (method.equals("POST")) return 201;⟧
    return 405;
}`,
[['GET /slots/1','200'],['POST /slots/2','201'],['PUT /slots/2','405'],['GET /slots/10','404'],['PATCH /other','404']],
'两个已知路径都不相等时才拒绝。在最后的 405 之前加入 method.equals("POST") 的分支。','路由只回答应该交给谁。正文是不是有效、业务能否完成，还需要后面的处理去决定。',
J('System.out.println(route(in.next(), in.next()));','__EDIT__'),'只写 route 方法'),
C('请求有问题时，给出能指导下一步的回复',
'客户端提交创建请求，可能路径写错，方法不支持，正文采用了服务不接受的媒体类型，或者正文语法无法理解。把全部问题都写成 ERROR，学员就不知道接下来应该修改哪一项。约定不同的状态码可以减少这种猜测。|本章将缺少必要数据或错误 JSON 归入 400，不存在的资源归入 404，已知路径上的不支持动作归入 405。正文类型不满足本接口的要求时返回 415，格式完全正确却与已有预约冲突时返回 409。真实服务还要区分权限、超时、服务端故障等情况。|请记住每个代码对应的处理阶段更有用。若状态为 415，先看 Content-Type 和实际交付的格式。若状态为 409，即使完全相同的请求再次发送，已有冲突也可能继续存在。',
T(['现象','本课回复','先检查'],['没有 /slots/9','404','资源路径'],['该资源不支持 PATCH','405','方法与 Allow'],['POST 传去 text/plain','415','正文媒体类型'],['JSON 缺姓名','400','请求字段'],['已有其他预约','409','现有资源状态']),
'时段已占用，客户端的 JSON 和路径都正确，最应先检查什么？','读取当前状态，确认能否改选另一个时段','冲突来自当前业务条件，原样重发未必能解决。','把有效 JSON 随意改成普通文本','这只会引入另一个媒体类型问题。','删除别人的预约来让自己成功','课堂只演练接口状态。真实场景还需要明确身份与操作权限，不能擅自改变别人的记录。','把问题归到地址、方法、格式或当前状态四列，看看哪一列发生了变化。'),
B('分清正文语法和媒体类型',
'一条 POST 已经命中合法路径。输入三个单词，依次是简化的媒体类型、正文有效标记和是否已占用，后两个用 1 或 0 表示。此练习只允许与 application/json 忽略大小写相等的单独类型值，不含参数。先检查类型，再检查正文，最后判断占用。|依次输出一个结果，类型不支持为 415，数据无效为 400，已占用为 409，创建成功为 201。模板只模拟“JSON 是否有效”，下一节会用真正的 JSON 解析库替换这个标记。',
`String media = in.next();
boolean valid = in.nextInt() == 1;
boolean taken = in.nextInt() == 1;
int status;
⟦if (taken) status = 409;
else if (!valid) status = 400;¦if (!"application/json".equalsIgnoreCase(media)) status = 415;
else if (!valid) status = 400;
else if (taken) status = 409;⟧
else status = 201;
System.out.println(status);`,
[['text/plain 0 1','415'],['application/json 0 1','400'],['application/json 1 1','409'],['Application/JSON 1 0','201']],
'先用 equalsIgnoreCase 识别本题允许的类型，再依次检查 !valid 和 taken。','同一请求可能同时存在多个问题。明确的判断顺序既让调用者知道先改哪一项，也能使自动验收具有确定结果。'),
R('响应的内容长度为什么要按字节算',
'如果服务端使用已知长度发送一段 UTF-8 文本，长度需要对应实际要交给网络的字节数。不能拿 Java 的 String.length() 直接当作 Content-Length。第 14 章的字节流知识现在就派上了用场。|下面只是用 Java 打印一个简化响应的状态、媒体类型和字节长度，真实 HTTP 的头部分隔和传送由服务器库处理。成功且没有正文的 204 响应不允许再塞一段文字，也不能在该响应里发送 Content-Length 字段。|输入的示例正文只有两个常见汉字。先确定 String 的长度，再按 UTF-8 数一遍字节。对比程序中真正用于长度字段的数。接口双方必须对字节和字符的区别有共同理解。',
`String body = "成功";
byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
System.out.println(body.length());
System.out.println("Content-Length: " + bytes.length);
System.out.println(new String(bytes, StandardCharsets.UTF_8));`,
'2\nContent-Length: 6\n成功','两个汉字在此处各占一个 UTF-16 单元，各自编码为三个 UTF-8 字节。实际响应长度按 6 个字节说明。','第二行是完整文字字段。冒号后有一个普通空格，数量应按发送的字节数组计算。','先想想“茶”在上一章存入记录时用了几字节，再乘以两个字。'),
L('让重复查询不会意外预约',
'输入命令条数 n（0 到 20）及 n 个动作，全部对应一个已有时段，初始空闲。GET 返回 FREE 或 TAKEN，不改变状态。POST 空闲时预订并回复 201，占用时回复 409。DELETE 在有预约时取消并回复 204，没有预约时回复 404。其他方法一律 405。每次回复单独一行。|GET 的两种返回文字只是用来观察完整状态，正式 HTTP 还会有 200 状态码。请检查失败的 POST 是否保持已占用，重复 DELETE 是否仍保留空闲。',
`String handle(String op) {
    if (op.equals("GET")) return taken ? "TAKEN" : "FREE";
    if (op.equals("POST")) {
        ⟦// 创建预约¦if (taken) return "409";
        taken = true;
        return "201";⟧
    }
    if (op.equals("DELETE")) {
        ⟦// 释放已有预约¦if (!taken) return "404";
        taken = false;
        return "204";⟧
    }
    return "405";
}`,
[['5 GET POST GET DELETE GET','FREE\n201\nTAKEN\n204\nFREE'],['4 POST POST DELETE DELETE','201\n409\n204\n404'],['3 GET PATCH GET','FREE\n405\nFREE'],['2 DELETE POST','404\n201']],
'POST 先判断 taken，DELETE 则先判断 !taken。只有通过后才改变字段并交回成功代码。','同一条操作重复时可能得到不同的响应码。GET 始终只观察。重复 DELETE 即使第二次回复 404，资源最终仍然是未预约。',
J('int n = in.nextInt();\nSlot slot = new Slot();\nfor (int i = 0; i < n; i++) System.out.println(slot.handle(in.next()));','','class Slot {\n    boolean taken;\n    __EDIT__\n}'),'只写 Slot 的 handle 方法'),
C('客户端没有等到回复，能确定服务没有执行吗',
'请求送到服务后，程序可能已经写入数据库，只是客户端在收到成功回复之前断开。此时客户端知道的是“我没有拿到最终答复”，不能仅凭超时断言对方完全没有处理过。|若同一个动作做一次或多次，对服务端目标资源产生的预期效果相同，就称这个方法在该语义下是幂等的。GET 应当保持查询行为，DELETE 删除同一个已有目标一次以后，再删仍然保持目标不存在，响应码却允许不同。POST 通常不能单靠方法名就认为能够放心重复。|本课的预约接口会拒绝重复占用。真实应用还要考虑调用者身份、同一个请求如何识别、怎样查询当前结果等问题。收到不确定结果时，先核对状态或使用已有的明确重试协议，避免再次提交产生第二笔业务。',
T(['动作','第一次后','再次相同动作后'],['GET','未改变','仍未改变'],['DELETE（本节）','空闲','仍然空闲'],['新增付款式 POST','可能新增一笔','可能再新增一笔']),
'首次 DELETE 返回 204，第二次返回 404，在本节模型里是否仍可能是幂等的？','可能，目标资源两次操作结束后都保持未预约','幂等讨论的是预期效果，不强制两份回复逐字相同。','不可能，响应码必须完全一样','第二次明确说明已不存在，资源状态仍可相同。','所有返回 4 开头状态的操作都是幂等的','响应分类和方法预期效果不是同一维度。','只比较两次操作完成后的预约表，再去看两条回复文字。')
],
['从一次查询到一次创建，为什么既要看路径、方法，又要区分状态与正文？','路径定位资源，方法表达希望执行的动作，正文携带输入或结果。状态让客户端先判断这次执行属于成功、输入问题、冲突或其他故障。不同动作也有不同的重复执行含义。',['会读请求的主要字段','能区分 400、404、405、409、415','理解幂等效果与相同回复的差别'],
[['是不是每个 POST 成功都只能返回 201？','201 对应本例创建出一份新资源的语义。其他 POST 可能表达处理或异步接受等任务，应依照明确的接口契约选择状态。'],['课堂为什么直接调用 Java 方法？','先独立验证路由、状态和结果，能把业务问题与端口或网络问题分开。最后的本机实验会用真实 HTTP 服务复用这些处理逻辑。']]],
[J(`String method = in.next();
String path = in.next();
if (!"/slots/1".equals(path)) {
    System.out.println(404);
} else if ("GET".equals(method)) {
    System.out.println(200);
    System.out.println("FREE");
} else {
    System.out.println(405);
    System.out.println("Allow: GET");
}`),'POST /slots/1','405\nAllow: GET',
[['equals(path)','先看目标','此版本只有一个已有时段。'],['equals(method)','判断动作','已知目标支持 GET。'],['Allow: GET','告诉调用者可以做什么','方法不允许时明确列出允许动作。']],
['换成 GET /other，输出哪一个状态？',['200','404','405'],1,'路径不存在，先由目标检查回复 404。'],'使用相同路径分别传 GET 和 POST，再用同一个 GET 修改路径，区分两层判定。'],
['实现一份简化请求处理器。只有 /rooms/1 路径。GET 返回 200。POST 必须使用 application/json 类型（忽略大小写），数据有效标记为 1，且房间空闲。成功回复 201。已占用回复 409，格式无效回复 400，类型错误回复 415。路径不存在回复 404，其他方法回复 405。','输入方法、路径、媒体类型、数据有效标记、已占用标记五项，两个标记均为 0 或 1。先判断路径，再判断方法。POST 依次检查类型、有效标记、占用情况。GET 不需要正文检查。只输出一行状态码。',
J('String method = in.next();\nString path = in.next();\nString type = in.next();\nboolean valid = in.nextInt() == 1;\nboolean used = in.nextInt() == 1;\nSystem.out.println(reply(method, path, type, valid, used));',`static int reply(String method, String path, String type, boolean valid, boolean used) {
    ⟦return 200;¦if (!"/rooms/1".equals(path)) return 404;
    if ("GET".equals(method)) return 200;
    if (!"POST".equals(method)) return 405;
    if (!"application/json".equalsIgnoreCase(type)) return 415;
    if (!valid) return 400;
    if (used) return 409;
    return 201;⟧
}`),
[['POST /rooms/1 application/json 1 0','201','创建成功'],['GET /rooms/1 text/plain 0 1','200','只读查询'],['POST /rooms/2 text/plain 0 1','404','资源优先'],['PATCH /rooms/1 text/plain 0 1','405','方法不支持'],['POST /rooms/1 text/plain 0 1','415','类型优先'],['POST /rooms/1 application/json 0 1','400','数据无效'],['POST /rooms/1 APPLICATION/JSON 1 1','409','有效却冲突']],
['先处理路径不存在。已知路径上 GET 可以直接成功，其他非 POST 的动作返回 405。','只有 POST 路线才检查正文的类型与格式。类型使用 equalsIgnoreCase。','先判断 !valid 再判断 used。两条失败路径都排除以后才返回 201。'],
['创建请求超时，客户端最准确的判断是什么？',['服务肯定没有执行','服务肯定已经成功','最终结果尚不确定，需要按协议核对'],2,'服务端可能已经执行，答复未能完整到达。'] ]

)

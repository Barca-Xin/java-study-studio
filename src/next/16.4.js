import {U,C,W,R,B,L,P,T,D,J} from './academy.js'
import {student,replyClass} from './booking-code.js'
export default U(
['16.4','在真实修改之前，先守好输入边界','接口校验与状态管理',72,'把路径、方法、媒体类型、JSON 结构和状态冲突分层处理，形成确定的错误回复，并用连续操作证明拒绝没有副作用。'],
[
 ['接口契约','调用双方共同遵守的请求、响应和状态变化规则。要说明合法输入，也要说明错误先后、重复调用和资源不存在时的处理。','POST /slots/1 只接受 {"student":"LIN"} 这样的对象，成功后时段已占用。'],
 ['校验顺序','当同一请求同时存在多个问题时，先处理哪一个是接口的一部分。通常先验证能否识别操作，再验证数据，然后考虑业务状态。','路径 → 方法 → 媒体类型 → 正文 → 是否冲突 → 写入。'],
 ['响应对象','将 HTTP 状态和要传输的正文分别保存，等处理完成后再由外层传输。课堂输出把二者拼成一行，真实服务会分别写入相应位置。','new Reply(204, "")   // 本次成功，没有剩余正文']
],
[
C('把自然语言需求写成程序能核对的表',
'自习室希望为每个时段保留一个预约。我们先只在内存里管理两个时段。查询需要回答它是否已经占用，创建需要提供学员代号，取消只会释放已经存在的预约。时段本身始终存在，取消不会把时段从目录里删除。|约定地址只有 /slots/1 与 /slots/2。学生的代号使用 1 到 8 位大写英文字母。为了让字段校验容易观察，本接口还规定 POST 对象必须恰好只有这一个 student 成员。一个请求可能存在多处问题，失败时只回复最先遇到的一类。|课堂使用虚构代号，不涉及实际身份和授权。下面的取消只是对状态变化的教学模型。将项目用于实际多人环境以前，需要独立设计用户身份、预约归属和访问控制。',
T(['动作','先决条件','成功回复','状态变化'],['GET','时段存在','200','无'],['POST','合法且空闲','201','空闲变为占用'],['DELETE','存在预约','204','占用变为空闲']),
'删除时段 1 的预约成功以后，再查询这个时段该怎样回复？','200，状态为空闲','时段仍在目录中，只清除了预约内容。','404，时段已经完全消失','删除的是一条预约，时段不是本次操作要删掉的对象。','409，此后不能再查询','释放以后查询仍然合法，下一人也可以尝试申请。','把可用时段清单和已经提交的预约分开写，两张清单在哪一次动作中改变？'),
R('让响应状态与正文各自有明确的位置',
'上一节打印一行 JSON 作为程序结果。要接入 HTTP，还需要把响应状态与正文分开。定义 ~Reply~，其中 status 是整数，body 是已经准备好的一段文字。这样业务逻辑只决定返回什么，课堂控制台或真正的网络服务器负责怎样把它送给对面。|下面 ~Reply.state~ 会创建结构清楚的时段对象，~Reply.error~ 会给错误一个稳定的英文代号。~line()~ 只是一种专门为课堂准备的展示方式，当 body 为空时不追加多余空格。|请依次读三种回复。204 表示没有正文，直接打印状态。错误文本也交给 JsonObject 构造。这样即使以后改成不同输出目标，方法内也不需要到处改 println。',
J('System.out.println(Reply.state(200, 2, false).line());\nSystem.out.println(Reply.error(409, "TAKEN").line());\nSystem.out.println(new Reply(204, "").line());','',replyClass),
'200 {"slot":2,"taken":false}\n409 {"error":"TAKEN"}\n204','200 后有一个对象，布尔值 false 没有引号。409 后是固定错误代号。204 后不附任何正文，line 方法只返回状态数字。','请按 addProperty 的添加顺序打印。字符串 TAKEN 有双引号，false 是实际布尔值。','先写出三行的数字。再问哪一条有实际结果、哪一条有错误信息、哪一条没有正文。'),
L('补齐一个统一的错误构造方法',
'主程序接收一个状态码和一个没有空格的英文错误代号。请用 JsonObject 建立只含 error 属性的响应，返回 Reply 对象。主程序已经负责单行展示。|请勿自己在方法里打印。若同时返回结果又打印一次，调用者的响应就会出现两份内容。只传出对象还能让实际网络服务器自己决定如何设置状态和正文。',
`static Reply error(int status, String reason) {
    JsonObject data = new JsonObject();
    ⟦return new Reply(200, reason);¦data.addProperty("error", reason);
    return new Reply(status, data.toString());⟧
}`,
[['400 INPUT','400 {"error":"INPUT"}'],['404 PATH','404 {"error":"PATH"}'],['415 TYPE','415 {"error":"TYPE"}'],['409 TAKEN','409 {"error":"TAKEN"}']],
'用 data.addProperty("error", reason) 保存文字。把原始 status 与 data.toString() 一起交给 Reply 的构造方法。','响应构造统一以后，错误分支就专心选择正确的状态与代号。不会出现一处把错误当成功返回、另一处又漏掉字段名的情况。',
J('int status = in.nextInt();\nString code = in.next();\nSystem.out.println(Reply.error(status, code).line());','',replyClass.replace(/    static Reply error[\s\S]*?\n    }/,'    __EDIT__')),'只写 Reply.error 方法'),
C('在判定冲突以前先检查正文',
'现在时段 1 已被占用，新请求又给了一个小写英文代号。它同时存在输入问题和业务冲突。若先返回 TAKEN，提交者换一个时段时才发现原来的输入一直不合法。我们约定 POST 先检查类型和正文，只有得到合格的 student 才判断能否登记。|将读取 JSON 的职责放到 ~student(body)~ 方法。它只负责将合法的输入整理成一个代号，失败时返回 null。这个约定可行，是因为此处不允许 null 代表真实学员。判断输入期间不读取也不改动预约表。|下面按顺序列出同一个已占用时段收到三种申请。第一条连媒体类型都不符合，第二条字段内容不合格，第三条信息完整。明确这条先后，其他程序才能按错误原因决定怎样修正。',
T(['类型','正文','第一道不满足的条件'],['text/plain','无关','类型'],['application/json','{"student":"lin"}','代号'],['application/json','{"student":"LIN"}','状态冲突']),
'三条 POST 依次应该返回哪组状态？','415、400、409','先排除媒体类型问题，随后处理字段错误。只有有效记录才能进入冲突判断。','409、409、409','这样会在验证请求之前就给出业务状态，违反本题约定。','400、415、200','第一条媒体类型不符合，第三条也不可能在已占用时再次成功。','每行从左往右走，找到第一个要求不满足的位置就停止。'),
L('实现只接受一个 student 成员的解析器',
'输入一整行。顶层必须是 JSON 对象，只能有 student 一个成员。值必须是 1 至 8 位大写英文字母组成的真实字符串。合格返回代号，其余情况返回 null。入口会把 null 统一显示为 INVALID。输入约定不含重名成员。|请检查对象大小、成员是否存在、是否为真正的字符串，然后再看内容范围。若只调用 getAsString，其他类型可能被转换为文本，偏离事先声明的接口。语法错误已由给定的 catch 处理。',
student.replace('obj.size() != 1 || value == null','⟦value == null¦obj.size() != 1 || value == null⟧').replace('return name.matches("[A-Z]{1,8}") ? name : null;','⟦return name;¦return name.matches("[A-Z]{1,8}") ? name : null;⟧'),
[['{"student":"LIN"}','LIN'],['{"student":"lin"}','INVALID'],['{"student":"B","other":1}','INVALID'],['{"student":null}','INVALID'],['{"student":"ABCDEFGHI"}','INVALID'],['[]','INVALID'],['bad','INVALID']],
'要求对象成员数恰为 1，且必须能取到 student。确认它是字符串后，用 [A-Z]{1,8} 整体匹配。','本节比上一节的请求更严格，不允许多余字段。可复用的是解析技术，具体契约需要重新读清楚。',
J('String value = student(in.nextLine());\nSystem.out.println(value == null ? "INVALID" : value);','__EDIT__','','com.google.gson.Gson com.google.gson.GsonBuilder com.google.gson.Strictness com.google.gson.JsonElement com.google.gson.JsonObject com.google.gson.JsonParseException'),'只写 student 方法'),
R('把状态保存到两个独立位置',
'只用一个 boolean 能描述一个时段是否被占用，却不能同时描述两门独立预约。可以使用 Map，把合法的时段号当键，学员代号作为值。课程里只有两个已有时段，Map 记录的是已创建的预约，键不存在只说明这个合法时段仍然空闲。|~putIfAbsent~ 尝试在键还没有有效值时插入，并返回原来与这个键关联的值。由于我们不允许储存 null 学员，返回 null 表示原先没有记录。这里使用普通 HashMap，并明确只由一个线程访问，不能因此把它当成多线程抢票系统。|下面先加入 LIN，随后 BO 尝试同一时段。再把 BO 放在另一个时段。请确认同一键上的失败动作不会偷偷替换已经登记的人。最后删除时段 1，观察键 2 是否仍在。',
`Map<Integer, String> taken = new HashMap<>();
System.out.println(taken.putIfAbsent(1, "LIN"));
System.out.println(taken.putIfAbsent(1, "BO"));
taken.putIfAbsent(2, "BO");
System.out.println(taken.get(1));
taken.remove(1);
System.out.println(taken.containsKey(2));`,
'null\nLIN\nLIN\ntrue','首次加入前没有旧值，所以返回 null。第二次尝试返回已有 LIN 而不改写它，随后仍能查出 LIN。删除键 1 不会影响键 2。','前两次打印的是原有值。第二次不会将原来那个人替换成发起请求的新学员。','每次 putIfAbsent 都先看对应格子原来是谁。如果已有姓名就保留，只有空格才写入。'),
L('完成创建与拒绝，两条路径只写一次',
'输入两个学员代号，按次序提交到同一个时段。两人都满足格式要求。空闲时创建成功并以 201 回复，已经存在则返回 409 和 TAKEN。最后打印真正占有时段的学员代号。|请使用仅在缺少时写入的方式。特别检查失败后持有人仍是第一位。有些写法会先 put 取得旧值，然后才报告冲突，这时原预约已被覆盖，即使返回了正确的 409 也不符合需求。',
`static Reply reserve(Map<Integer, String> map, int id, String name) {
    String before = map.⟦put¦putIfAbsent⟧(id, name);
    if (before != null) return Reply.error(409, "TAKEN");
    return Reply.state(201, id, true);
}`,
[['LIN BO','201 {"slot":1,"taken":true}\n409 {"error":"TAKEN"}\nLIN'],['A A','201 {"slot":1,"taken":true}\n409 {"error":"TAKEN"}\nA'],['KAI ZHOU','201 {"slot":1,"taken":true}\n409 {"error":"TAKEN"}\nKAI']],
'先想一想 put 返回旧值之前做了什么。如果旧记录不能被改变，请使用 putIfAbsent。','只核对响应状态时，错误实现同样会给出 409。最后查询实际持有人才能发现它是否无声地改错了数据。',
J('Map<Integer, String> map = new HashMap<>();\nSystem.out.println(reserve(map, 1, in.next()).line());\nSystem.out.println(reserve(map, 1, in.next()).line());\nSystem.out.println(map.get(1));','__EDIT__',replyClass),'只写 reserve 方法'),
W('画一条能够区分实现好坏的请求序列',
'验证单条请求时，我们只能看见这一步的回复。若想判断每条拒绝是否真的没有修改状态，就需要安排另一条与它紧密相关的请求。先让 1 号时段被预约，再给 2 号时段发一条无效申请，随后分别查询。|同一份错误的实现可能产生两种症状。它可能在验证失败之前就把 2 号写成了占用，也可能把所有时段共用一份状态，导致查询 1 和 2 总是同时变化。只有一次查询很难分辨。|后面再次取消 1 号，检查 2 号是否仍然空闲。把这些观察整理成一张核对表，之后把内存容器换成真实数据库时可以继续沿用它。',
T(['动作','结果','时段 1','时段 2'],['初始','无','空','空'],['POST 1 合法','201','占用','空'],['POST 2 无效','400','占用','空'],['查询两处','200、200','？','？'],['删除 1','204','空','空']),
'先写两个查询当时的 taken，再写删除 1 以后两处的 taken。每行两个布尔值，用空格分隔。','true false\nfalse false','2 号收到的是无效申请，不产生登记。删除前只有 1 号被占用，删除后都为空闲。','不要把无效的 POST 算作成功。第一次查询发生在删除之前。','分别画两格，每次只在已通过校验的 POST 或 DELETE 才擦写一个格子。'),
C('把与存储无关的规则留在接口层',
'即将把内存中的 Map 换成数据库。如果路径检查、字符串解码和 JSON 格式判断都写在 SQL 方法里，换一种输入方式就要重复修改数据访问。相反，如果接口层直接拼写每一条 SQL，任何表结构变化又会影响网络代码。|一种可执行的分工是让接口只处理 method、path、type、body，再把已经确定的时段号和学员名交给存储对象。存储对象只回答该时段是否已经占用、尝试创建是否成功、取消是否真的删除了预约。最后由接口层把这些结果翻译成稳定的 HTTP 回复。|这种分工还有一个直接收益。在课堂里用几行文本模拟请求，在真实工程里从网络接收请求。两者都可以调用同一个 handle，因而能使用同一份业务代码进行验证。',
T(['组件','应该了解'],['传输适配','请求头、路径、正文实际字节'],['接口处理','校验顺序、状态码、回复格式'],['存储操作','时段号、学员名和数据更新条件']),
'把 Map 换成数据库后，哪条测试最应该继续原样通过？','同一时段第二次合法预约会得到 409 且原记录不变','存储改变以后，已对外承诺的行为仍应保持可观察的一致性。','HashMap 内部有几个桶','它属于某种实现的内部细节，不能约束下一种存储。','必须仍然调用 putIfAbsent','数据库可以使用带条件的更新实现同样的业务结果。','把自己想成只通过接口发消息的使用者，哪些性质是你能直接看见的？')
],
['怎样保证一次错误请求既给出准确原因，又不会偷偷修改时段？','先按路径、方法、媒体类型与字段检查请求，合法之后才尝试有条件写入。冲突要保留已有预约。检查完回复还要用下一次查询或读出实际持有人验证状态。',['能独立写 JSON 校验','会封装状态与错误回复','能构造连续请求检验副作用'],
[['为什么不直接把预约人名字放进每一次 GET？','当前接口只需要公开时段是否占用。响应只提供完成这个任务所需的信息，使用虚构代号练习，无需额外公开姓名。'],['同一人重复创建一定要返回 409 吗？','这是练习选定的重复处理规则。其他系统可以按明确的请求标识或幂等协议处理，接口双方必须先达成一致。']]],
[J(`Map<Integer, String> taken = new HashMap<>();
int n = Integer.parseInt(in.nextLine());
for (int i = 0; i < n; i++) {
    String value = student(in.nextLine());
    if (value == null) System.out.println(Reply.error(400, "INPUT").line());
    else if (taken.putIfAbsent(1, value) != null) {
        System.out.println(Reply.error(409, "TAKEN").line());
    } else System.out.println(Reply.state(201, 1, true).line());
}`,student,replyClass),'3\n{"student":"LIN"}\n{"student":"bad"}\n{"student":"BO"}','201 {"slot":1,"taken":true}\n400 {"error":"INPUT"}\n409 {"error":"TAKEN"}',
[['String value = student','先校验本次内容','合法学生代号才会进入后面的业务分支。'],['putIfAbsent','尝试单次登记','若已有记录则不覆盖。'],['Reply.error(409','给出状态冲突','合法数据仍可能被当前占用状态拒绝。']],
['如果第三条也改为小写姓名，会收到什么？',['400','409','201'],0,'正文校验发生在查看是否占用之前。'],'将第二条与第一条交换，再运行。确认错误的第一次申请不会阻止后面的合法请求。'],
['完成单时段的 POST 验证。每一行是媒体类型、一个空格、完整 JSON 文本。只允许 application/json，忽略类型大小写。正文必须恰好有一个 student 字段，值为 1 到 8 位大写英文字母字符串。先判断媒体类型、再看正文、最后判断是否已占用。第一条成功后，后续合格申请一律冲突。','首行 n（1 至 20），之后 n 行。每次按顺序输出 415 TYPE、400 INPUT、409 TAKEN 或 201 OK 中的一种，正文不含重复键。最后单独打印实际保留的学员代号，未成功过则打印 NONE。使用真实 JSON 解析。',
J(`int n = Integer.parseInt(in.nextLine());
String saved = null;
for (int i = 0; i < n; i++) {
    String[] fields = in.nextLine().split(" ", 2);
    ⟦// 依次校验、判冲突，再写入¦if (!"application/json".equalsIgnoreCase(fields[0])) {
        System.out.println("415 TYPE");
        continue;
    }
    String name = student(fields[1]);
    if (name == null) System.out.println("400 INPUT");
    else if (saved != null) System.out.println("409 TAKEN");
    else {
        saved = name;
        System.out.println("201 OK");
    }⟧
}
System.out.println(saved == null ? "NONE" : saved);`,student),
[['2\napplication/json {"student":"A"}\napplication/json {"student":"B"}','201 OK\n409 TAKEN\nA','保留第一位'],['2\ntext/plain bad\napplication/json {"student":"bad"}','415 TYPE\n400 INPUT\nNONE','类型在语法之前'],['3\napplication/json {}\nAPPLICATION/JSON {"student": "TU"}\napplication/json []','400 INPUT\n201 OK\n400 INPUT\nTU','保留内部空白与校验优先级'],['1\napplication/json {"student":"C","extra":0}','400 INPUT\nNONE','严格要求成员数'],['2\napplication/json {"student":"D"}\ntext/plain {"student":"D"}','201 OK\n415 TYPE\nD','已占用时先查类型']],
['把媒体类型错误处理为第一种提前继续的情况。split(" ", 2) 保留了整个正文。','调用给定的 student(fields[1])，它返回 null 时回复 400。','只有合法且 saved 仍为空时才保存姓名，其他合法请求回复 409 且保持原值。'],
['如何验证处理冲突时有没有把旧预约覆盖？',['只看第二次的状态码','检查冲突后的实际持有人','只确认 JSON 能解析'],1,'在返回 409 之前仍有可能误改数据，所以还应核对原持有人。'] ]

)

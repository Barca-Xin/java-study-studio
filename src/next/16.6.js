import {U,C,W,R,B,L,P,T,D,J} from './academy.js'
import {db,SQ} from './db.js'
import {initSql,storeClass,replyClass,pieces,bookingTemplate} from './booking-code.js'
const tests=[
['4\nGET /slots/1 -\nPOST /slots/1 application/json {"student":"LIN"}\nGET /slots/1 -\nGET /slots/2 -','200 {"slot":1,"taken":false}\n201 {"slot":1,"taken":true}\n200 {"slot":1,"taken":true}\n200 {"slot":2,"taken":false}','创建后查询与独立时段'],
['3\nPOST /slots/2 application/json {"student": "BO"}\nPOST /slots/2 application/json {"student":"LIN"}\nGET /slots/2 -','201 {"slot":2,"taken":true}\n409 {"error":"TAKEN"}\n200 {"slot":2,"taken":true}','重复申请不覆盖'],
['4\nPOST /slots/1 application/json {"student":"X"}\nDELETE /slots/1 -\nDELETE /slots/1 -\nGET /slots/1 -','201 {"slot":1,"taken":true}\n204\n404 {"error":"EMPTY"}\n200 {"slot":1,"taken":false}','取消与再次取消'],
['3\nPATCH /slots/1 -\nGET /slots/10 -\nPOST /bad text/plain broken','405 {"error":"METHOD"}\n404 {"error":"PATH"}\n404 {"error":"PATH"}','方法与路径判断'],
['5\nPOST /slots/2 text/plain xxx\nPOST /slots/2 application/json {"student":"bo"}\nPOST /slots/2 application/json []\nPOST /slots/2 application/json bad\nGET /slots/2 -','415 {"error":"TYPE"}\n400 {"error":"INPUT"}\n400 {"error":"INPUT"}\n400 {"error":"INPUT"}\n200 {"slot":2,"taken":false}','错误输入保持空闲'],
['4\nPOST /slots/1 APPLICATION/JSON {"student":"A"}\nPOST /slots/1 application/json {"student":7}\nPOST /slots/1 text/plain hi\nPOST /slots/1 application/json {"student":"B"}','201 {"slot":1,"taken":true}\n400 {"error":"INPUT"}\n415 {"error":"TYPE"}\n409 {"error":"TAKEN"}','已有预约时的错误先后'],
['4\nPOST /slots/1 application/json {"student":"A","more":1}\nPOST /slots/1 application/json {"student":null}\nPOST /slots/1 application/json\nPOST /slots/1 application/json {"student":"ABCDEFGA"}','400 {"error":"INPUT"}\n400 {"error":"INPUT"}\n400 {"error":"INPUT"}\n201 {"slot":1,"taken":true}','严格成员、空正文与姓名上限'],
['5\nPOST /slots/1 application/json {"student":"X"}\nPOST /slots/2 application/json {"student":"Y"}\nDELETE /slots/2 -\nPOST /slots/2 application/json {"student":"Z"}\nGET /slots/1 -','201 {"slot":1,"taken":true}\n201 {"slot":2,"taken":true}\n204\n201 {"slot":2,"taken":true}\n200 {"slot":1,"taken":true}','取消后重新预约']
]
export default U(
['16.6','把预约规则交付成一个真正能调用的接口','独立作品 · 时段预约服务',98,'将数据表、参数化修改、JSON 校验和 HTTP 回复接成一个可复测的应用，先验证业务逻辑，再用本机客户端检查真实传输。'],
[
 ['传输适配','把输入来源的格式转换成一组业务方法能使用的参数，再把处理结果交回对应渠道。控制台和 HTTP 服务器可以共同使用同一个 SlotApi。','控制台一行或 HTTP 请求 → handle(method, path, type, body) → Reply'],
 ['条件更新','把改变状态的必要前提写进同一条 UPDATE。用实际影响行数决定本次是否成功，能清楚表达从空闲到占用的单行转移。','UPDATE slot SET learner = ? WHERE id = ? AND learner IS NULL'],
 ['端到端验收','从外部调用者能够使用的入口发出真实输入，检查响应与接下来的可观察状态。它能发现跨文件、配置、序列化和传输之间的差异。','先 GET 确认空闲，POST 创建，再次 GET 核对占用。最后 DELETE 清理并重新查询。']
],
[
C('接到预约需求，先划出资源与状态的边界',
'一间自习室开放 1、2 两个时段，每个时段只允许一个预约。使用者要能查看有没有空位，提交一份申请，也要能在课程实验中取消现有申请。我们继续使用虚构姓名，按顺序处理请求，不接入任何真实的教务账号。|表里应该有两行还是只在有人预约时才写一行？本次选择每个已有时段从开店起就有一行，学员字段为 NULL 表示空闲，有合法代号就表示占用。这样“没有这个时段”和“有这个时段但无人预约”可以分别通过行与列的存在性判断。|对外的查询只展示 slot 和 taken。观察者需要知道是否可用，不需要拿到其他人的姓名。已有预约的明细留在存储层，测试时可以通过专门的内部查询核对。先画出时段、学员值、对外可见状态三列。',
T(['数据库事实','查询结果','业务含义'],['1 号，learner 为 NULL','200 与 taken=false','可以申请'],['2 号，learner 为 LIN','200 与 taken=true','已有预约'],['没有 9 号这一行','404 与 PATH','路径不存在']),
'一条成功的取消操作应该怎样改变表？','让目标那一行的 learner 重新变为 NULL','保留原来的时段，之后还可以继续查询和接受新的申请。','删掉整个时段的行','时段将不再存在，无法继续作为一个可以使用的资源。','把字符串 "NULL" 存进 learner','那是一段真实文字，会被当成已有值，和 SQL 的空值不同。','看看课程表里无人报名的课程为什么依旧存在，判断这里应该消失的是时段还是预约。'),
R('把两种相反的修改写成明确条件',
'现在把 Map 换成真实的内存数据库。创建表时只给两行写入 id，learner 允许为空，因而两个时段初始都空闲。第一条更新用 ~AND learner IS NULL~ 限制只能在空位上写入，第二条取消则要求 ~AND learner IS NOT NULL~。|这里的两个修改都只涉及一行。前提与写入在同一条 SQL 中完成。若先查询再无条件写入，普通的单线程示例也许能给出相同结果，但这个前提就没有写在真正改变数据的地方。我们让每个写操作返回更新行数，并且要求恰好是 1 才确认成功。|观察下面连续三次操作。第一次由 LIN 尝试登记，第二次 BO 指向相同时段，第三次取消。请特别看第二次失败前后数据库中保存的真实姓名，再比较最后一次查询。',
db(`try (PreparedStatement p = db.prepareStatement(
        "UPDATE slot SET learner = ? WHERE id = 1 AND learner IS NULL")) {
    p.setString(1, "LIN");
    System.out.println(p.executeUpdate());
    p.setString(1, "BO");
    System.out.println(p.executeUpdate());
}
try (ResultSet r = sql.executeQuery("SELECT learner FROM slot WHERE id = 1")) {
    r.next();
    System.out.println(r.getString(1));
}
System.out.println(sql.executeUpdate(
        "UPDATE slot SET learner = NULL WHERE id = 1 AND learner IS NOT NULL"));
try (ResultSet r = sql.executeQuery("SELECT learner FROM slot WHERE id = 1")) {
    r.next();
    System.out.println(r.getString(1) == null);
}`,initSql),
'1\n0\nLIN\n1\ntrue','第一次成功修改一行。第二次没有空位，更新零行，原来的 LIN 保留。第三次在已有预约的行上成功释放，最后 getString 读到 Java 的 null。','第一、二、四行是受影响的行数。第三行才是具体持有人，最后一行是是否为空的布尔判断。','在每条 SQL 后给 learner 写一个当前值。先是 null，再是 LIN，第二次登记没有改变它。'),
SQ('核对失败申请会不会覆盖已有姓名',
'在初始两行空位中，入口先给时段 1 登记 LIN。随后输入时段号 1 或 2 与一个有效学员代号。请只在空闲时写入，第一行打印受影响行数，接着按时段号顺序逐行打印实际持有人。没有人时用 FREE。|测试既要检查命中几行，又要检查原始持有人是否还在。单独用相同姓名试两次，可能看不出错误覆盖，因为两个写入内容完全相同。这里还会使用同一时段、不同姓名的一组输入。',
`int id = in.nextInt();
String name = in.next();
String q = "UPDATE slot SET learner = ? WHERE id = ?⟦¦ AND learner IS NULL⟧";
try (PreparedStatement p = db.prepareStatement(q)) {
    p.setString(1, name);
    p.setInt(2, id);
    System.out.println(p.executeUpdate());
}
try (ResultSet r = sql.executeQuery("SELECT learner FROM slot ORDER BY id")) {
    while (r.next()) {
        String saved = r.getString(1);
        System.out.println(saved == null ? "FREE" : saved);
    }
}`,initSql+'\nsql.executeUpdate("UPDATE slot SET learner = \'LIN\' WHERE id = 1");',
[['1 BO','0\nLIN\nFREE'],['2 BO','1\nLIN\nBO'],['1 LIN','0\nLIN\nFREE'],['2 Q','1\nLIN\nQ']],
'在 id = ? 后面保留一个空格并接上 AND learner IS NULL。没有满足全部条件的行，executeUpdate 就返回 0。','把时段号和空闲条件都写在修改语句中。仅检查某个时段是否存在还不够，因为存在的行可能已经有人。'),
C('为四份源文件分别安排一项职责',
'独立作业会展开成 Main、SlotApi、SlotStore、Reply 四个源文件。Main 建立一份运行期间共享的连接，读取本次命令，然后将四个字段交给 SlotApi。SlotApi 知道路径、方法、正文规则与错误先后。SlotStore 把已确认的时段号与学员代号送给数据库。Reply 则把状态和正文保存在一起。|如果每来一个请求就在处理方法里面新建一份独立的临时数据库，那它就没有办法观察上一个请求留下的状态。如果多个测试组共用同一个没有清理的服务，又可能让前一组的预约影响后一组。两种生命周期都需要说清楚。|课堂规定同一组命令共享一份库，下一组重新开始。工程实验中，同一轮启动期间共享状态，退出后不会保留到下一次。在这样的约定下，重复验证才能每次知道初始值。',
T(['要回答的疑问','优先查看的文件'],['为什么取错了正文','Main.java'],['路径是否合法','SlotApi.java'],['旧预约为什么被覆盖了','SlotStore.java'],['状态与 JSON 格式如何显示','Reply.java']),
'若读取一行文字时把 JSON 内部的空格也全部切开了，首先应检查哪里？','Main 中把一行输入分为四部分的代码','传给业务方法之前，数据已经被错误地拆开。','先去修改数据库列名','数据库还没有机会接收一份完整请求。','把所有回复状态都改为 200','错误的输入仍然没有被正确交付。','把一条带空格的 JSON 打印在进入 handle 前后，先比较收到的文字是否完整。'),
B('控制台模拟器只拆开前三个分隔位置',
'每个课堂请求按“方法 路径 类型 正文”写在一行。前三项之间恰好一个空格。没有类型时用横杠占位，正文可以完全省略。输入一行，将方法、路径、类型和完整正文逐行打印。没有正文的第四行使用 EMPTY。|下面用了 split。若不给第二个参数，JSON 里的空格也会被当成其他字段的边界。我们要的是最多四部分，第四项从前三次分隔以后一直保留到行尾。这只是课堂输入约定。真实 HTTP 服务器会从请求头、路径对象和输入流分别取得这些字段。',
`String text = in.nextLine();
String[] parts = text.split(" "⟦¦, 4⟧);
System.out.println(parts[0]);
System.out.println(parts[1]);
System.out.println(parts[2]);
String body = parts.length == 4 ? parts[3] : "";
System.out.println(body.isEmpty() ? "EMPTY" : body);`,
[['POST /slots/1 application/json {"student": "BO"}','POST\n/slots/1\napplication/json\n{"student": "BO"}'],['GET /slots/2 -','GET\n/slots/2\n-\nEMPTY'],['POST /slots/1 text/plain two  words','POST\n/slots/1\ntext/plain\ntwo  words']],
'写成 text.split(" ", 4)。最后一部分含有单个或连续空格时，都不会再次被拆分。','这个约定使带空格的正文可以被完整交给 JSON 解析器。读取指令的方法、路径和类型则不需要猜测 JSON 内部的字符。'),
W('在同一张表上决定每一次失败的优先级',
'协议首先检查路径。只接受 /slots/1 与 /slots/2，其他路径返回 404 PATH。路径合法后识别方法，未知动作返回 405 METHOD。GET 直接返回 200 状态，DELETE 没有预约时返回 404 EMPTY。POST 只有在媒体类型为 application/json、对象中恰好只有一个有效 student 后才进入数据库。|正文要求是 1 到 8 位大写英文字母的字符串。媒体类型不符合时用 415 TYPE，输入内容不合格时用 400 INPUT。时段已经占用才是 409 TAKEN。错误不会改变状态。|现在假设时段 1 已归 LIN。下面几项都不可能创建新预约，但失败原因并不相同。请只写数字，先预测，随后可以在独立练习里用真实 Reply 对照。',
T(['方法','路径','类型与内容'],['POST','/slots/9','text/plain 且内容无效'],['POST','/slots/1','text/plain 且内容无效'],['POST','/slots/1','application/json 且姓名为小写'],['POST','/slots/1','application/json 且姓名为 BO'],['PUT','/slots/1','无正文']),
'这五次依次得到什么状态码？用一个空格分隔。','404 415 400 409 405','第一条路径就不对。第二条媒体类型不支持。第三条已经拿到 JSON 却未通过字段校验。第四条才有资格尝试登记，数据库发现占用。第五条方法不支持。','按每一行最先出现的不合格条件决定。PUT 不是 POST，不需要先查看正文类型。','用五张卡片写路径、方法、类型、正文、状态。每条请求依次经过它们，到第一处失败就停下。'),
L('把删除结果变成正确的状态码',
'输入一个时段号 1 或 2。起初只有时段 1 被 LIN 预约。连续对指定时段执行两次取消，最后打印它是否仍被占用。取消成功打印 204，不带任何正文。目标已经空闲时打印 404 和错误 JSON。|store.cancel 返回是否真的改动了一行。不要把第二次操作也一律报告为成功，虽然最终状态仍为空闲，我们的协议还要求调用者能区分哪次实际释放了预约。请展开完整程序核对数据库条件。',
`static Reply remove(SlotStore store, int id) throws SQLException {
    ⟦store.cancel(id);¦if (!store.cancel(id)) return Reply.error(404, "EMPTY");⟧
    return new Reply(204, "");
}`,
[['1','204\n404 {"error":"EMPTY"}\nfalse'],['2','404 {"error":"EMPTY"}\n404 {"error":"EMPTY"}\nfalse']],
'只调用一次 store.cancel(id)，马上判断它交回的布尔值。false 表示没有已占用的目标行。','动作完成后的状态相同，不等于中途两条回应必须相同。返回 204 时不应该另编一份成功 JSON。',
db(`sql.executeUpdate("UPDATE slot SET learner = 'LIN' WHERE id = 1");
int id = in.nextInt();
SlotStore store = new SlotStore(db);
System.out.println(remove(store, id).line());
System.out.println(remove(store, id).line());
System.out.println(store.taken(id));`,initSql,'__EDIT__',storeClass+'\n'+replyClass),'只写 remove 方法'),
R('完整走一次创建、冲突和释放',
'现在把接口层和数据库层接在一起，不再用手填的布尔值模拟正文是否合法。为了让路线清楚，下面只使用时段 2，直接给 handle 传入四项参数。先看查询，再传入两次完整但学员不同的申请。第二次不允许偷偷换人。|方法检查到时段以后才解析路径中的数字。store.book 在 SQL 里确认它仍然空闲。响应工厂用 JsonObject 保留真正的布尔类型。最后 DELETE 清除持有人，再用 GET 核对当前事实。|完整代码比前几步长。第一遍只读 main 中请求的顺序，第二遍顺着其中一次 POST 追到 SlotApi，第三遍再看 SlotStore 中的问号和受影响行数。回放只展示部分执行步骤，最后的实际输出仍由全部代码运行得到。',
db(String.raw`SlotApi api = new SlotApi(new SlotStore(db));
String path = "/slots/2";
System.out.println(api.handle("GET", path, "-", "").status);
System.out.println(api.handle("POST", path, "application/json", "{\"student\":\"AN\"}").status);
System.out.println(api.handle("POST", path, "application/json", "{\"student\":\"BO\"}").status);
System.out.println(api.handle("DELETE", path, "-", "").status);
System.out.println(api.handle("GET", path, "-", "").line());`,initSql,'',pieces),
'200\n201\n409\n204\n200 {"slot":2,"taken":false}','最初能查询。AN 第一次登记成功，BO 冲突。取消以后 slot 表的那一行依旧存在，所以最后能继续查到时段，只是 taken 变为 false。','前四次只取 .status，最后一次才取 .line()。因此只有最后一行包含 JSON。','每次写下状态以后给时段 2 标一个姓名或空值。第一次 GET 与最后一次 GET 应看见相同的空闲结果。'),
C('接上真实 HTTP 传输时要替换哪一层',
'完成控制台版以后，打开工程实验中的“本机预约接口”。其中保留了 SlotApi、SlotStore 和 Reply，把原先读取文本的入口换为 Java 自带的 HttpServer。监听地址固定在 127.0.0.1，端口由操作系统在启动时选择。只在这个练习运行期间提供本机访问。|服务器从交换对象中分别读取方法、原始路径、媒体类型和请求字节。回复 204 时不写正文，其他状态按 UTF-8 写入 JSON。遇到 405 时还要提供 Allow 说明支持哪些方法。客户端再用上一节的方式分别获取状态与响应流。|工程实验带有可重复的客户端自测。先执行自动测试，再打开交互实验。如果底层服务没有启动或端口抄错，客户端连接失败，此时根本没有 HTTP 状态。这与服务正常返回 PATH 或 EMPTY 是不同层次的现象。',
P('String[] parts = line.split(" ", 4);\nReply r = api.handle(parts[0], parts[1], parts[2], body);','String method = exchange.getRequestMethod();\nString path = exchange.getRequestURI().getRawPath();\nReply r = api.handle(method, path, type, body);',['课堂控制台读取','本机 HTTP 适配']),
'业务契约相同时，换成真实 HTTP 以后应优先保留哪些代码？','原有的路由校验、存储和回复构造','替换接收与发送的入口即可继续验证同一份核心行为。','把 SQL 改写成 HTTP 请求头','数据访问是服务内部工作，调用者不应该负责写服务内部的语句。','在每次 GET 时重建空数据库','会使查询无法观察先前创建的记录。','列出四份源文件，找出真正依赖文字输入的那一份。'),
C('从交付者的角度安排最后一次验收',
'写好参考实现只能证明这份实现能运行。请在自己的工程里增加一次独立改动，例如加入第 3 个时段。先为它写一组在原程序中会失败的请求，再修改初始化数据和路径验证。只改数据库会得到 404，只改路径会让程序找到一条没有数据的路径。两项共同完成后，再检查旧时段还能独立工作。|试着在没有打开研习室的另一份目录中从源码重新构建，先跑控制台用例，再跑真实 HTTP 往返。向接手的人说明初始数据库的位置与寿命、如何重新启动、为什么本地实验不验证身份，以及哪些输入属于约定范围之外。|完成这次验收后，再回到复习与挑战，独立写一个不同用途的接口。能够解释某个错误由哪一层负责、自己补出有区分力的测试，并让旧行为保持可靠，才是这套练习希望你在新项目里继续使用的能力。',
T(['验收层次','成功证据'],['方法','输入被准确验证，失败不改状态'],['控制台','同组请求共享状态，跨组重新建立'],['网络','真实状态、头字段、JSON 和空正文符合约定'],['交接','新目录能按说明构建并重跑测试']),
'只新增时段 3 的数据库行，接口仍然返回 404 PATH，首先查看哪一处？','SlotApi 的已知路径判断','请求还没进入数据库就被拒绝，先确认路由是否允许这个资源。','先替换所有 JSON 字段名','GET 的路径还没被接受，改名无法改变第一层判断。','把客户端超时改长','已有明确状态回复，说明这次问题不是没有等到结果。','顺着请求进入的先后查，从第一道会产生 PATH 的地方开始。')
],
['如果把存储从内存数据库换成外部服务，你会保留哪些约定，又要补做哪些验证？','保持资源身份、方法、校验顺序、响应字段与失败后状态不变。更换存储实现后重新验证原有用例，还需按部署条件验证并发竞争、连接失败、访问权限、持久化和恢复。这里的单机课堂只证明已覆盖的行为。',['能从请求追踪到 SQL 和最终回复','能写出证明拒绝没有副作用的操作序列','能构建并用真实客户端复验本机接口'],
[['为什么 404 有时是 PATH，有时是 EMPTY？','前者表示没有这个时段路径。后者表示要取消的预约并不存在，时段仍可查询。错误正文让客户端区分两种原因。'],['这个服务能直接部署给真实学生预约吗？','这是顺序执行、使用虚构代号、数据随进程结束的本机实验。真实多人系统需要另行完成身份认证与授权、并发设计、持久化、输入限制、监测和恢复验证。不要对公网开放教学程序。'],['想做下一个独立项目，可以怎样增加难度？','先让固定时段由课程表动态建立，再加入日期和一人每天只能预约一次的限制。先明确冲突优先级，写出验收样例，最后再设计事务。']]],
[db(`SlotStore store = new SlotStore(db);
int n = in.nextInt();
for (int i = 0; i < n; i++) {
    int id = in.nextInt();
    String name = in.next();
    boolean saved = store.book(id, name);
    System.out.println(saved ? "CREATED" : "TAKEN");
}
System.out.println(Reply.state(200, 1, store.taken(1)).line());
System.out.println(Reply.state(200, 2, store.taken(2)).line());`,initSql,'','// file: SlotStore.java\n'+storeClass+'\n\n// file: Reply.java\n'+replyClass),'2 1 LIN 1 BO','CREATED\nTAKEN\n200 {"slot":1,"taken":true}\n200 {"slot":2,"taken":false}',
[['SlotStore store','连接由入口传入','所有命令通过同一存储对象访问当次运行的状态。'],['store.book','每次只尝试一次写入','用布尔结果决定是否报告冲突。'],['AND learner IS NULL','在更新时检查','已有持有人就不改写。'],['Reply.state(200','只展示占用状态','对外不提供其他人的姓名。']],
['把第二条输入改成 2 BO，最后时段 2 的 taken 将是什么？',['true','false','null'],0,'两个不同的时段各有一行数据，都可以独立保存。'],'让第三次操作成为一次取消，使用 store.cancel(1)，并查看已释放的时段与另外一行是否互不影响。'],
['交付两个时段的预约接口。只允许 /slots/1、/slots/2，两者初始空闲。按路径、方法、类型、正文、业务状态的次序处理。GET 查询，POST 创建，DELETE 取消。每条请求恰好一行回复，所有命令共享本组状态。','首行 n（1 至 20），随后 n 行，每行“方法 路径 类型 [正文]”，前三项用单空格分隔。无类型用 -。合法路径外回复 404 PATH，未知方法 405 METHOD。GET 返回 200 和 slot、taken。DELETE 成功只输出 204，若本就空闲则 404 EMPTY。POST 只接受 application/json（忽略大小写），否则 415 TYPE。正文必须为只含 student 的 JSON 对象，字段为 1 到 8 位大写英文字母字符串，否则 400 INPUT。无重复成员名。已占用回复 409 TAKEN。成功返回 201 和 slot、taken。错误与状态都由现成的 Reply 工厂生成 JSON。不要改动失败请求的状态。',
bookingTemplate,[tests[1], tests[0], ...tests.slice(2)],
['先在 SlotApi.handle 用完整路径检查排除未知编号，再按 GET、DELETE、POST、其他方法分流。DELETE 根据 store.cancel 的返回值处理空预约。','在 POST 内先检查类型和 student(body) 的返回值。校验过关后只调用一次 store.book，失败交回 409。','在 SlotStore 的 UPDATE 里分别加上 AND learner IS NULL 与 AND learner IS NOT NULL。用 Reply.error 和 Reply.state 形成回复，204 的正文留空。'],
['要证明一次非法申请没有把空时段占用，最有用的一组连续操作是什么？',['先发非法 POST，再 GET 同一时段核对 taken','仅检查程序是否能编译','查询另一门课程的总数'],0,'错误回复和随后的状态查询提供两份不同证据。失败以后仍要确认状态未变。'] ],{project:true}

)

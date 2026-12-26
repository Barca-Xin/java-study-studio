import {U,C,W,R,B,L,P,T,D,J} from './academy.js'
const readBody=`static String read(HttpURLConnection c) throws IOException {
    int code = c.getResponseCode();
    InputStream data = code >= 400 ? c.getErrorStream() : c.getInputStream();
    if (data == null) return "EMPTY";
    try (BufferedReader reader = new BufferedReader(
            new InputStreamReader(data, StandardCharsets.UTF_8))) {
        String line = reader.readLine();
        return line == null ? "EMPTY" : line;
    }
}`
const stub=`class DemoConnection extends HttpURLConnection {
    private final int code;
    private final String data;
    DemoConnection(int code, String data) {
        super(null);
        this.code = code;
        this.data = data;
    }
    public void connect() {}
    public void disconnect() {}
    public boolean usingProxy() { return false; }
    public int getResponseCode() { return code; }
    private InputStream stream() {
        return new ByteArrayInputStream(data.getBytes(StandardCharsets.UTF_8));
    }
    public InputStream getInputStream() throws IOException {
        if (code >= 400) throw new IOException("HTTP " + code);
        return stream();
    }
    public InputStream getErrorStream() {
        return code < 400 || data.isEmpty() ? null : stream();
    }
}`
const label=`static String label(int code, String body) {
    if (code == 204) return "CANCELLED";
    if (code == 409) return "TAKEN";
    if (code != 200) return "HTTP " + code;
    try {
        Gson gson = new GsonBuilder().setStrictness(Strictness.STRICT).create();
        JsonElement root = gson.fromJson(body, JsonElement.class);
        if (root == null || !root.isJsonObject()) return "BAD_RESPONSE";
        JsonElement v = root.getAsJsonObject().get("taken");
        if (v == null || !v.isJsonPrimitive()) return "BAD_RESPONSE";
        if (!v.getAsJsonPrimitive().isBoolean()) return "BAD_RESPONSE";
        return v.getAsBoolean() ? "TAKEN" : "FREE";
    } catch (JsonParseException ex) { return "BAD_RESPONSE"; }
}`
export default U(
['16.5','把接口回复翻译给使用者','Java 客户端与失败处理',70,'能写出有连接和读取时限的 Java 客户端，按状态选择响应流，处理空正文、格式错误和不确定的失败结果。'],
[
 ['HttpURLConnection','Java 标准库中表示一次 HTTP 交互的连接对象。可以设置方法、请求头、连接时限和读取时限。配置后获取响应码或读写流会触发实际交互。','HttpURLConnection c = (HttpURLConnection) url.openConnection();\nc.setConnectTimeout(2000);\nc.setReadTimeout(3000);'],
 ['错误响应流','HTTP 已经返回了表示问题的状态时，错误说明可能在 getErrorStream() 中，也可能没有正文。它与网络根本没有返回状态不同。','InputStream body = status >= 400 ? c.getErrorStream() : c.getInputStream();'],
 ['读取超时','等待一次读取超过设定时限，可能抛出 SocketTimeoutException。读取时限不能自动保证整次请求一定在同样时长内结束。','连接上限 2 秒、读取上限 3 秒不等于整次操作固定在 5 秒内完成。']
],
[
C('为什么调用接口的程序也需要自己的测试',
'前两节一直扮演返回回复的服务端。现在写一份 Java 客户端，让它收到 ~200 {"slot":1,"taken":false}~ 时显示 FREE，收到 409 时告诉使用者已有预约。若只在控制台原样显示一长串技术文字，使用者很难决定下一步该做什么。|客户端不能假定对面一定按预期给出正常 JSON。有些响应根本没有正文，例如成功取消预约的 204。有些时候服务已经返回 404，但正文只有一行错误说明。还有一种情况是网络没有在规定时间内带回任何响应。|本节把传输动作和解释动作分开。我们用一个明确标注的测试替身提供可重复的响应，在课堂内检验解析和清理。完整工程实验会把它换成真正访问本机回环地址的连接，测试相同的处理逻辑。',
T(['情况','已经知道的信息','需要处理'],['200 与合法 JSON','有成功状态与描述','显示当前时段'],['204','成功且无正文','直接确认'],['409','服务已经回复冲突','按协议显示冲突'],['读取超时','没有完整结果','说明未知并核对']),
'对 204 响应，最应该先做什么？','按成功且没有正文处理','该状态已经有明确语义，不需要强行解析一个不存在的 JSON 对象。','强行调用 JSON 解析器','空正文没有可供当前对象解析的内容。','一律当作连接失败','若已收到 204，就已得到明确的响应状态。','回看上一节 Reply 的 line()，哪些状态没有附加一段正文？'),
W('建立一次真实请求之前要准备什么',
'JDK 8 可以通过 URL 和 HttpURLConnection 完成这件事。先准备由程序确定的目标，再设置 GET 或 POST 等方法，明确希望收到 JSON，配置连接与读取时限。这里用 URI 转换为 URL，方便和本章第一节的地址构造衔接。|若方法需要写入正文，要在交互开始前设置 doOutput 与 Content-Type，将 JSON 按 UTF-8 编码成字节，并按字节数告知长度。通过 try-with-resources 关闭写入流，再获取响应状态。不要在取得响应以后再尝试改变请求方法。|下面的片段展示工程实验中的真实准备顺序。这里假设 endpoint 是本机某个已启动的课堂服务地址。两种超时的单位都是毫秒。只阅读这段代码，课堂不会自动向地址发送任何资料。',
`URL url = URI.create(endpoint).toURL();
HttpURLConnection c = (HttpURLConnection) url.openConnection();
c.setRequestMethod("POST");
c.setConnectTimeout(2000);
c.setReadTimeout(3000);
c.setRequestProperty("Accept", "application/json");
c.setRequestProperty("Content-Type", "application/json");
c.setDoOutput(true);
byte[] data = "{}".getBytes(StandardCharsets.UTF_8);
c.setFixedLengthStreamingMode(data.length);
try (OutputStream out = c.getOutputStream()) {
    out.write(data);
}`,
'依次写出连接时限秒数、读取时限秒数和示例正文的字节数，单个空格分隔。','2 3 2','两项毫秒数各除以一千得到 2 秒和 3 秒。正文只有一对空花括号，按 UTF-8 编码是两个字节。','两个时限对应不同等待阶段。最后是 {} 实际的两个 ASCII 字节，不计 Java 字面量的双引号。','一秒为 1000 毫秒。把每个设置旁边的单位补齐，再计算。'),
R('成功和失败的文字，可能来自不同的输入流',
'Java 的 HttpURLConnection 在某些 HTTP 错误状态下，直接获取常规输入流可能抛出 IOException。先读取响应码，遇到 400 及以上时尝试错误响应流，如此才能保留服务端给出的原因。错误响应流可能为 null，需要单独处理。|下面的 DemoConnection 只从固定数组提供文字，没有网络访问。它继承 HttpURLConnection，让同一段读取方法既能用于测试，也能接收真实连接。请先看 main 调用 read 的两次位置，再顺着 read 观察状态和正文的对应关系。|为集中观察差别，本例约定正文仅有一行。完整工程会循环读完所有内容，且设置大小限制。无论哪条路径都应按约定关闭已打开的输入流。',
J(`System.out.println(read(new DemoConnection(200, "FREE")));
System.out.println(read(new DemoConnection(409, "TAKEN")));
System.out.println(read(new DemoConnection(404, "")));`,readBody,stub,'checked'),
'FREE\nTAKEN\nEMPTY','第一次从正常流读出 FREE，第二次从错误流读出 TAKEN。最后一次错误流没有数据，返回 EMPTY，并没有假设它一定可用。','方法交回的是正文，不是数字状态。最后一项的错误流为 null。','每一次先比较状态是否至少为 400，再看对应流有没有真实数据。'),
L('修复一次被丢掉的错误说明',
'输入一行状态码，第二行是一段非空的简短文字。课程用 DemoConnection 提供单行响应。200 系列给常规流，400 和 500 系列给错误流。若文字是一个横杠，表示没有正文。请返回正文或 EMPTY。|展开完整程序，确认测试替身的正常输入流在服务错误时会拒绝读取。请自己根据 getResponseCode 的值选择正确接口，判断 null，并在读完时关闭读取器。这里不用真正访问网络。',
readBody.replace('code >= 400 ? c.getErrorStream() : c.getInputStream()','⟦c.getInputStream()¦code >= 400 ? c.getErrorStream() : c.getInputStream()⟧').replace('if (data == null) return "EMPTY";','⟦// 处理没有正文的错误回复¦if (data == null) return "EMPTY";⟧'),
[['200\nOPEN','OPEN'],['409\nBUSY','BUSY'],['500\n-','EMPTY'],['200\n-','EMPTY'],['404\nnot found','not found']],
'先取得 code。错误时通过 getErrorStream，其他情况从 getInputStream 读。流为 null 直接返回 EMPTY。','取得了错误状态并不代表没有可解释的数据。即使没有正文也要提供清楚的返回值，避免再造成空指针异常。',
J('int code = Integer.parseInt(in.nextLine());\nString body = in.nextLine();\nSystem.out.println(read(new DemoConnection(code, body.equals("-") ? "" : body)));','__EDIT__',stub,'checked java.io.BufferedReader java.io.InputStreamReader'),'只写 read 方法，使用课堂测试替身'),
C('断线、HTTP 错误与坏 JSON 分别在哪一层处理',
'如果没有连接到服务，根本还没有 HTTP 状态码。此时应告诉调用者检查地址、服务和网络，不应该伪造一个从服务器收到的 404。相反，收到 404 已经说明有响应，只是服务没找到指定目标或记录。|另一种情况是 200 已经收到，但正文却不能解析成约定的数据。不要把“有一个 2 开头的状态”直接当成业务结果一定有效。先检查是期望的成功类型，再检查结构和字段，必要时报告协议内容有误。|不要用一个非常宽的 catch 同时隐藏传输问题、解析异常和程序代码自身的错误。下一次遇到差异时，你应该能据此决定是检查网络、检查调用参数，还是去对照数据契约。',
T(['输入证据','所属阶段','课堂显示'],['没有收到完整回复','传输','UNKNOWN'],['HTTP 409','明确业务拒绝','TAKEN'],['HTTP 200 配错误正文','响应内容','BAD_RESPONSE']),
'查询返回 200，但正文中没有必须的 taken 字段，程序该怎样回应？','报告响应内容不符合约定','缺少证据时不能凭空判断是否有预约。','自动补 false 让用户继续预约','这会把未知状态当作真实空闲。','显示无网络，因为状态无法解释','收到 200 这一事实与完全无法连接不同。','问自己，虽然现在有状态码，能否从已有数据准确推出时段是空还是满？'),
R('在收到结果后仍检查布尔值的实际类型',
'服务合同规定查询时段成功后正文是对象，字段 taken 一定是 JSON 布尔值。若对面传来文字 "false"，单纯转换为 Java 布尔值可能把它也认成 false，从而掩盖接口变化。这里我们保留严格检查，任何缺少或类型不符都输出 BAD_RESPONSE。|对于 204 和 409，本例只依赖这套特定协议约定的状态，不强求它们也包含 taken。若处理其他协议，必须按对方约定再设计对应分支。下面给三份预先写好的回复，分别测试成功、错误类型和无正文。|为了看清每一步的目的，先找到判断 204 和 409 的两行，再看什么时候才会调用 JSON 解析器。只有需要展示具体时段状态的响应才需要取这个字段。',
J(String.raw`System.out.println(label(200, "{\"taken\":false}"));
System.out.println(label(200, "{\"taken\":\"false\"}"));
System.out.println(label(204, ""));`,label),
'FREE\nBAD_RESPONSE\nCANCELLED','真实 false 转成 FREE。文字 "false" 没通过 isBoolean 的要求，归到 BAD_RESPONSE。204 在解析前已经返回。','第二次提供的是一个带双引号的字符串。不要只按它显示的字母判断。','先把三个输入按是否要读取正文分组，再分别查看其中需要解析的两项。'),
L('写一个能区分响应错误的显示方法',
'输入首行状态码，第二行是服务正文，横杠表示无正文。204 返回 CANCELLED，409 返回 TAKEN，非 200 的其他状态返回 HTTP 加空格和状态码。只有 200 才解析对象。taken 为布尔值时 true 表示 TAKEN，false 表示 FREE。缺失、类型不合法或解析失败都返回 BAD_RESPONSE。|请补充准确的类型判断。getAsBoolean 是取值动作，自身无法代替我们对协议的要求。对 204 也要提前返回，空正文不能用来判断时段状态。',
label.replace('if (code == 204) return "CANCELLED";','⟦// 无正文成功¦if (code == 204) return "CANCELLED";⟧').replace('if (!v.getAsJsonPrimitive().isBoolean()) return "BAD_RESPONSE";','⟦// 不接受布尔文字¦if (!v.getAsJsonPrimitive().isBoolean()) return "BAD_RESPONSE";⟧'),
[['200\n{"taken":false}','FREE'],['200\n{"taken":true}','TAKEN'],['200\n{"taken":"true"}','BAD_RESPONSE'],['204\n-','CANCELLED'],['409\n{}','TAKEN'],['200\nbad','BAD_RESPONSE'],['404\n-','HTTP 404']],
'先处理 code == 204。取到 v 且确认它是简单值后，检查 v.getAsJsonPrimitive().isBoolean()。','在外层按状态分流，在内层按契约读值。错误正文不能再被无条件“修正”为一个可能造成错误操作的正常值。',
J('int code = Integer.parseInt(in.nextLine());\nString body = in.nextLine();\nSystem.out.println(label(code, body.equals("-") ? "" : body));','__EDIT__','','com.google.gson.Gson com.google.gson.GsonBuilder com.google.gson.Strictness com.google.gson.JsonElement com.google.gson.JsonParseException'),'只写 label 方法'),
B('对未知结果给出可执行的下一步',
'我们为客户端设计一个保守的重试提示。输入方法 GET 或 POST，以及一个结果类别 TIMEOUT、CONFLICT 或 OK。成功显示 DONE，明确冲突显示 CHECK_STATE。查询超时时显示 RETRY_GET，创建操作超时时则显示 CHECK_STATE，让使用者先核对是否已经生效。|本题只选择提示，不实际反复访问服务。即使查询允许重试，真实应用也应限制总次数和等待时间，避免在服务故障期间不断增加压力。创建操作如果没有专门的去重协议，就不能从一次超时推出可以放心再发一次。',
`String method = in.next();
String result = in.next();
if (result.equals("OK")) System.out.println("DONE");
else if (⟦result.equals("TIMEOUT")¦result.equals("TIMEOUT") && method.equals("GET")⟧) {
    System.out.println("RETRY_GET");
} else System.out.println("CHECK_STATE");`,
[['GET TIMEOUT','RETRY_GET'],['POST TIMEOUT','CHECK_STATE'],['POST OK','DONE'],['GET CONFLICT','CHECK_STATE'],['POST CONFLICT','CHECK_STATE']],
'只有已知是 GET 的查询并且超时，才进入询问是否重试的分支。其他没有明确成功的情况先核对状态。','程序把是否获得确定结果与原操作含义结合起来考虑。这个客户端提示是一份业务约定，后续可配合服务端的请求标识增强。',
''),
C('一份可以带出课堂的客户端要完成哪些清理',
'把响应流放在 try-with-resources 中读取，能让它在正常路径和异常路径都被关闭。对 HttpURLConnection，使用结束时再在 finally 里 disconnect，向实现表明当前连接对象不再使用。与连接相关的复用细节交给底层处理，业务代码不要持有已经结束的那次会话继续发请求。|本地实验的响应规模很小，也要限定最多读取多少数据。若超出课堂约定，就报告内容异常并结束本次读取。真实程序还要分开考虑连接等待、每次读取、整体任务截止时间和取消行为。界面程序更不能在负责绘制界面的线程上长时间等待网络。|后面“工程实验”的客户端把可变端口从正在运行的课堂服务中取得，只连接本机地址。使用 JDK 11 及以后也可以学习 java.net.http.HttpClient，主线继续使用 Java 8 可用的代码，以便不同版本学员运行同一份实验。',
P('try (InputStream body = stream) {\n    // 限制长度，读取响应\n}','try {\n    // 发送与接收\n} finally {\n    connection.disconnect();\n}',['关闭本次响应流','释放连接对象']),
'为什么不能仅设置一次连接超时就断言整段读取一定不会过久？','建立连接成功以后，读取数据仍然需要等待','连接与读响应是不同的阶段，整体任务也可能含多个读取动作。','设置连接超时就能覆盖整个下载时间','建立完成并未说明全部正文已经到达。','只要用 JSON 就永远不需要等待','数据的格式和网络到达的速度没有这样的关系。','把请求划成建立连接、写出、等待响应、读取正文几个阶段，逐个检查哪个时限正在起作用。')
],
['如果查询出现 TIMEOUT、HTTP 404 和 HTTP 200 但缺字段，你分别知道什么，还不知道什么？','超时说明没有得到完整结果，实际是否执行还需要核对。404 是一份明确的 HTTP 回复，需检查请求目标。200 却缺字段意味着内容没有满足协议，不能据此断定时段空闲。',['能按状态选择流','能处理空正文与格式异常','能解释何时应该核对状态再行动'],
[['为什么不在每个练习里启动端口？','固定输入能稳定复现断线、错误正文和空流。随包工程实验另有真实 HTTP 服务和客户端，可以对比相同逻辑跨越网络时的行为。'],['连接被拒绝与 409 有何区别？','前者通常连 HTTP 状态都没有得到，需要检查本机目标、端口与服务。后者是已连接的服务明确报告业务冲突。']]],
[J('int status = Integer.parseInt(in.nextLine());\nString s = in.nextLine();\nHttpURLConnection c = new DemoConnection(status, s);\ntry {\n    String body = read(c);\n    System.out.println(label(c.getResponseCode(), body));\n} finally {\n    c.disconnect();\n}',readBody+'\n\n'+label,stub,'checked'),'200\n{"slot":2,"taken":true}','TAKEN',
[['DemoConnection(status','课堂传输替身','通过同一种连接接口取得预设状态，不会向外部发起请求。'],['getErrorStream','按返回码选择','错误说明与正常响应可能来自不同的流。'],['isBoolean','核对字段约定','响应的布尔值必须是正确类型。'],['c.disconnect','完成清理','即便解释响应时失败，外层也会执行 finally。']],
['改成 200 和 {"slot":2}，客户端会如何解释？',['FREE','BAD_RESPONSE','TAKEN'],1,'响应中缺少 taken，不能猜测时段是否已占。'],'分别输入 409 与任意一行文字、204 与横杠，观察为什么这些请求不会走到 taken 的读取。'],
['为离线记录的客户端会话做分类。每行包含一次查询或创建动作、一个状态和单行正文。TIMEOUT 表示没拿到完整回复，GET 提示 RETRY_GET，POST 提示 CHECK_STATE。其余状态按给定 label 规则判断。201 单独表示 CREATED。逐条输出结果，最后打印需要主动核对的次数，只计 CHECK_STATE 和 BAD_RESPONSE。','第一行 n（1 到 20），随后每行按“方法 状态 正文”给出，正文可能含空格。方法只会是 GET 或 POST。状态为 TIMEOUT、200、201、204、404 或 409。无正文用横杠。最后一行是 REVIEW 和数量。200 需要真实 JSON 布尔字段 taken。',
J(`int n = Integer.parseInt(in.nextLine());
int review = 0;
for (int i = 0; i < n; i++) {
    String[] fields = in.nextLine().split(" ", 3);
    String answer;
    if (fields[1].equals("TIMEOUT")) {
        answer = ⟦"RETRY_GET"¦fields[0].equals("GET") ? "RETRY_GET" : "CHECK_STATE"⟧;
    } else {
        int status = Integer.parseInt(fields[1]);
        answer = ⟦label(status, fields[2])¦status == 201 ? "CREATED" : label(status, fields[2])⟧;
    }
    System.out.println(answer);
    ⟦// 只有两种结果计入复核¦if (answer.equals("CHECK_STATE") || answer.equals("BAD_RESPONSE")) review++;⟧
}
System.out.println("REVIEW " + review);`,label),
[['3\nGET 200 {"taken": false}\nPOST TIMEOUT -\nGET 200 {}','FREE\nCHECK_STATE\nBAD_RESPONSE\nREVIEW 2','超时与坏回复'],['2\nPOST 201 {}\nPOST 409 {"error":"TAKEN"}','CREATED\nTAKEN\nREVIEW 0','创建结果'],['2\nGET TIMEOUT -\nGET 404 -','RETRY_GET\nHTTP 404\nREVIEW 0','查询超时与缺失'],['2\nGET 200 {"taken":"false"}\nGET 200 {"taken":true}','BAD_RESPONSE\nTAKEN\nREVIEW 1','检查字段类型'],['1\nPOST 204 -','CANCELLED\nREVIEW 0','按约定的无正文成功']],
['先判断 TIMEOUT，不能对这段文字直接执行 parseInt。','201 单独翻译成 CREATED。其他数字状态使用 label，保留 JSON 内的空格。','每条输出后用 || 判断是否为两种需要复核的结果之一，最后在循环外打印总数。'],
['HTTP 响应已拿到，但服务未提供 errorStream，应该怎样处理？',['仍能根据已知状态给出提示，正文可能为空','强行从 null 读取','认为可以忽略状态码'],0,'缺少错误正文不影响已经取得的数字状态，必要时可以使用默认说明。'] ]

)

import {U,C,W,R,B,L,P,T,D,J} from './academy.js'

export default U(
['16.3','读出 JSON 中的数据类型和层次','JSON 与 Gson',68,'能用真实解析库构造与读取 JSON 对象和数组，区分数字、字符串、空值与缺失字段，按协议验证输入。'],
[
 ['JSON 对象与数组','对象用花括号，按名称访问成员。数组用方括号，按先后位置访问元素。值可以是字符串、数字、布尔值、null、对象或数组。','{"title":"Java","seats":2,"open":true,"tags":["A","B"]}'],
 ['JsonElement','Gson 中表示任意 JSON 值的类型。先判断属于对象、数组、简单值还是 null，再按对应的方式读取。','if (root.isJsonObject()) {\n    JsonObject obj = root.getAsJsonObject();\n}'],
 ['序列化与反序列化','把结构转为可传递的文本或字节叫序列化。按格式规则解析回来则得到程序可以操作的结构。还需根据接口约定检查具体字段。','String text = gson.toJson(object);\nJsonElement value = gson.fromJson(text, JsonElement.class);']
],
[
C('接口里传来的 2 和 "2" 有什么不同',
'前面处理日志时，所有字段都先从一行文字切出来，再分别决定如何解析。JSON 则会在文本中明确区分数值、字符串、真假、空值和两种组织结构。即使它最终通过文字传输，解析以后仍能识别这些类型。|看下面两份请求。第一份人数是一个数字，可以按数字约定处理。第二份给它加了双引号，这一项变成了字符串。一个接口可以规定只接受真正的数字，另一个接口也可以允许把数字形式的文字转换为数量。关键在于写清规则，再让程序验证它。|对象中的成员名称用双引号括起来。字段之间用逗号隔开，每个名称和后面的值由冒号分隔。示例所有成员名都不同。读取一个对象时按字段名取值，不需要要求用户恰好采用同一书写顺序。',
P('{"name":"LIN","count":2,"open":true}','{"count":"2","open":"true","name":"LIN"}',['数字和布尔值','两项都成了文字']),
'接口明确要求 count 为 JSON 数字、open 为布尔值，哪份满足？','只有第一份','第一份的数字和布尔值都没有被双引号包围。字段排列次序不影响读值。','两份都满足','它们显示出来的字符接近，但第二份提供的是两段文字。','只有第二份','第二份虽然把 count 放在最前面，成员出现位置却不能改变它的类型。','把字段的值分别标成数字、文字、布尔值，暂时忽略先后次序。'),
R('交给解析器，先辨认最外层是什么',
'Java 标准教学环境里并不保证有统一的现成 JSON 对象解析器。这套课堂已经随包提供 Gson。~new GsonBuilder().setStrictness(Strictness.STRICT).create()~ 选用严格的 JSON 语法处理。然后通过 fromJson 把一段文字读成 JsonElement。|先判断最外层是否为对象，再取出名叫 tags 的字段。这里 tags 是一个数组，访问它使用 Java 的 get(0) 和 get(1)，下标从零开始。对象的 get 则按字段名字查询，不能用数组位置代替。|本例给出的一定是合格数据，因此可以聚焦在读取路线。真正接收不确定的输入时，稍后会在每一步增加验证。为了避免把 JSON 的引号和 Java 源码的引号混在一起，例子直接从标准输入读取一整行。',
`Gson gson = new GsonBuilder().setStrictness(Strictness.STRICT).create();
JsonElement root = gson.fromJson(in.nextLine(), JsonElement.class);
System.out.println(root.isJsonObject());
JsonObject record = root.getAsJsonObject();
System.out.println(record.get("name").getAsString());
JsonArray tags = record.getAsJsonArray("tags");
System.out.println(tags.size());
System.out.println(tags.get(1).getAsString());`,
'true\nLIN\n2\nSQL','最外层是对象，name 保存字符串 LIN。tags 是两个元素组成的数组，下标 1 是第二个元素 SQL。','getAsString 交给 println 的是 Java 字符串内容，输出时不会额外打印 JSON 的双引号。','画一个外层方框，在 name 旁写 LIN，在 tags 旁再画两格。沿着每个 get 所在的路径找到答案。','{"name":"LIN","tags":["Java","SQL"]}'),
B('把数组里的数量合成一个结果',
'输入一个正确的 JSON 对象，其中 items 是数组，内部每项都是具有 qty 数字字段的对象。数组至多 20 项，每个数量是 0 到 100 内整数。先打印项目条数，再打印全部 qty 的总和，两行输出。|请从外到内看，整个文档是一份对象，items 是数组，数组中的每一项又是对象，qty 才是整数。不要把所有项直接当数字，也不要在 for 外面只固定拿第一个元素。',
`Gson gson = new GsonBuilder().setStrictness(Strictness.STRICT).create();
JsonObject root = gson.fromJson(in.nextLine(), JsonObject.class);
JsonArray items = root.getAsJsonArray("items");
int total = 0;
for (JsonElement item : items) {
    total += ⟦1¦item.getAsJsonObject().get("qty").getAsInt()⟧;
}
System.out.println(items.size());
System.out.println(total);`,
[['{"items":[{"qty":2},{"qty":5}]}','2\n7'],['{"items":[]}','0\n0'],['{"items":[{"qty":0}]}','1\n0'],['{"items":[{"qty":7},{"qty":7},{"qty":1}]}','3\n15']],
'循环中的 item 代表一个对象。先 getAsJsonObject，再 get("qty")，最后 getAsInt。','本题预先保证字段和类型可靠，所以使用了较短的读取。空数组会执行零次循环并保留总和 0。'),
W('字段没有提交、提交了 null、提交了空文字',
'编辑个人资料时，一个人只想修改显示姓名，另一人想主动清除旧备注。如果约定省略 note 表示保持不动，显式传 null 表示清空，传字符串则替换成新文字，三种状态就不能被自动合并。|Gson 的 JsonObject.has("note") 询问字段是否出现。字段存在时，get("note") 才有对应的 JsonElement。JSON 的 null 在对象成员中由 JsonNull 表示，可以调用 isJsonNull 判断。完全缺少字段时 get 返回 Java 的 null，直接接上一个方法调用会出错。|下面四个例子都符合 JSON 语法。请按照约定推算 Java 代码选择哪个结果。空字符串依旧是一种已提交的字符串，它的长度为零，与清除指令分开。',
`// o 已知是含合法字段的对象
if (!o.has("note")) System.out.println("KEEP");
else if (o.get("note").isJsonNull()) System.out.println("CLEAR");
else System.out.println(o.get("note").getAsString().length());`,
'输入依次为 ~{}~、~{"note":null}~、~{"note":""}~、~{"note":"ok"}~。请分四行写出结果。','KEEP\nCLEAR\n0\n2','没有字段时保留，显式 null 触发清除，两个字符串各自交出 0 和 2。','空字符串依然会进入最后一个分支。只有 JSON 的 null 会触发 CLEAR。','先用 has 分开缺失的情况，再判断是否为 JsonNull，剩下两种才需要数长度。'),
B('分成五类，避免自动转换掩盖输入问题',
'输入一份合法 JSON 对象，检查 student。没有此成员输出 MISSING，值为 JSON null 输出 NULL，非字符串输出 TYPE，空字符串输出 EMPTY，其他字符串输出它本身。本题中的字符串不包含换行，空格作为实际内容保留。|如果直接调用 getAsString，某些数字和布尔值也能被表示成文字。要严格检查字符串类型，先确认 isJsonPrimitive，再看 getAsJsonPrimitive().isString()。若是数组或对象，第一关就应当排除。',
`Gson gson = new GsonBuilder().setStrictness(Strictness.STRICT).create();
JsonObject obj = gson.fromJson(in.nextLine(), JsonObject.class);
JsonElement v = obj.get("student");
if (v == null) System.out.println("MISSING");
else if (v.isJsonNull()) System.out.println("NULL");
else if (⟦!v.isJsonPrimitive()¦!v.isJsonPrimitive() || !v.getAsJsonPrimitive().isString()⟧) {
    System.out.println("TYPE");
} else {
    String name = v.getAsString();
    System.out.println(name.isEmpty() ? "EMPTY" : name);
}`,
[['{}','MISSING'],['{"student":null}','NULL'],['{"student":12}','TYPE'],['{"student":[]}','TYPE'],['{"student":""}','EMPTY'],['{"student":"12"}','12']],
'用 || 将两个拒绝条件连接起来。第一次确认值是简单值以后，才调用 getAsJsonPrimitive 检查它是不是字符串。','合法的数字并不自动是合法的姓名。拒绝路径写在安全取值之前，既能避免类型异常也能保留准确原因。'),
C('数据写得像 JSON，仍然可能无法解析',
'有些工具显示 Java 对象时会写成 ~{name=LIN, count=2}~。这是一种方便人在控制台阅读的显示方式，却不符合 JSON 对成员名、字符串和分隔符的写法。把它直接发给要求 JSON 的接口，接收方可能无法理解。|严格解析器解决的是语法。即使成功解析，也可能得到一个数组、一个数字或一个没有 student 的对象。接口还要定义顶层类型、必需字段、允许范围和错误时的响应。解析时需考虑空输入，某些库入口在没有数据时会返回 Java 的 null。|接下来固定两阶段。首先解析合法的 JSON，失败就报告 INVALID。再判断它是否具有我们需要的结构和类型。不要用一层笼统的 catch 将自己写错的数组访问也算成用户 JSON 错误。',
T(['输入','语法','满足“对象里有字符串 student”'],['{student=LIN}','不符合','无法继续'],['["LIN"]','符合','不符合'],['{"student":7}','符合','不符合'],['{"student":"LIN"}','符合','符合']),
'哪一种情况下需要在语法解析成功后继续做类型检查？','对方发来 {"student":7}','它是合法的 JSON 对象，字段却是数字。','输入少了闭合花括号','首先要处理语法不完整的问题。','只有成功收到 200 状态时才需要检查','状态与正文是否符合当前调用者的约定仍是两个问题。','先把语法合格的行留下，再逐行确认 student 后面是否是双引号包住的文字。'),
R('构造响应对象时，让库处理引号与反斜杠',
'程序返回一条标题，里面可能有英文引号、反斜杠或者换行。若自己用加号拼出一份 JSON，内部这些字符很容易被误当成边界。更直接的做法是建立 JsonObject，用 addProperty 传入实际类型的值，最后统一序列化。|下方先建立 title 和 count，再增加一个布尔值。为了清楚显示类型，先打印整个对象，第二次只读取还原后的标题，第三次检查 count 是否仍是数字。练习约定生成时按添加顺序展示字段，读取时通过名字访问，不能依赖对方写入的顺序。|请留意第一行是传送用的 JSON 文本，标题内部的双引号必须转义。第二行是终端直接显示的字符串，已经没有那层转义。',
String.raw`Gson gson = new GsonBuilder().setStrictness(Strictness.STRICT).create();
JsonObject data = new JsonObject();
data.addProperty("title", "A\"B");
data.addProperty("count", 2);
data.addProperty("ok", true);
String wire = data.toString();
System.out.println(wire);
JsonObject copy = gson.fromJson(wire, JsonObject.class);
System.out.println(copy.get("title").getAsString());
System.out.println(copy.get("count").getAsJsonPrimitive().isNumber());`,
'{"title":"A\\"B","count":2,"ok":true}\nA"B\ntrue','JSON 文本需要用反斜杠保护内部双引号。解析后字符串只剩 A、引号、B 三个字符。count 当初以整数加入，读取后仍是数字。','第一行 title 值的中间保留一条反斜杠，第二行中间只有引号。count 和 true 外面都没有引号。','把“按 JSON 规则写出的文字”和“程序实际拥有的内容”分别写在两行。'),
L('检查一份人数，拒绝被悄悄截短的小数',
'接口要求 count 必须是无小数点、无指数部分、范围 1 到 8 的 JSON 正整数。输入已经是合法 JSON 对象。缺字段、值为空、字符串形式的数字、带小数点或越界时，都返回 −1。|直接 getAsInt 可能把某些数字变成整数，不能代替检查原值是否符合本题的表示要求。先检查是数字类型，再取它的文字表示，本例明确限制为一个 1 到 8 的数字。这样的约定会拒绝 2.0，即使数学上等于 2。若业务允许等值形式，应改用数值的精确检查。',
`static int readCount(JsonObject obj) {
    JsonElement x = obj.get("count");
    if (x == null || !x.isJsonPrimitive()) return -1;
    ⟦return x.getAsInt();¦if (!x.getAsJsonPrimitive().isNumber()) return -1;
    String raw = x.getAsString();
    if (!raw.matches("[1-8]")) return -1;
    return Integer.parseInt(raw);⟧
}`,
[['{"count":2}','2'],['{"count":"2"}','-1'],['{"count":2.0}','-1'],['{"count":2.6}','-1'],['{"count":0}','-1'],['{"count":null}','-1'],['{}','-1'],['{"count":8}','8']],
'先确认 isNumber，再对 x.getAsString() 用 matches("[1-8]")，符合以后才将这一位解析成整数。','这里的校验与题目明确的数字写法相对应。若要求支持更大范围，要先考虑精度与溢出，不应让截断结果替代输入合法性。',
J('Gson gson = new GsonBuilder().setStrictness(Strictness.STRICT).create();\nJsonObject obj = gson.fromJson(in.nextLine(), JsonObject.class);\nSystem.out.println(readCount(obj));','__EDIT__','','com.google.gson.JsonElement'),'只写 readCount 方法'),
C('把输入和输出约定写成可供别人实现的表',
'一个接口如果只写“传一份 JSON”，接入方还不知道顶层到底是对象还是数组，字段名大小写是否固定，空值能否出现，多余字段是忽略还是拒绝。请把这些选择写在接口旁边，客户端与服务端都可以据此各自测试。|本课程自动判题逐行核对字符串。为了有稳定的结果，题目会明确规定展示的字段顺序、是否插入空格。真实 JSON 接口通常应按字段名和实际类型判断含义，不应把两个只改变对象成员顺序的文档误当成完全不同的数据。数组则保留位置顺序。|再添一条实际输入约定，成员名不重复。若上游可能交来同名键，普通对象树可能只保留其中一个值，需要在读取阶段明确处理重复规则。我们在这里不依靠被覆盖的旧值推断原始文档。',
T(['需要说明','本节预约示例的约定'],['顶层','对象'],['student','非空大写英文字母'],['count','1 至 8 的单个数字'],['未列出的成员','按题意决定是否接受']),
'两份 JSON 对象只把 student 和 count 的顺序互换，按字段名读取时应怎样理解？','字段值和类型相同时含义一致','对象按成员名字读取。课堂文本展示的顺序要求是为了稳定核对。','一定代表不同的学生','没有任何字段内容发生变化。','先出现的字段自动变成数组第 0 项','对象成员与数组位置是两套结构。','把两个对象都按字段名各取一次 student 和 count，比较最终值。')
],
['为什么严格解析通过还不能直接允许预约？','解析只建立 JSON 的结构。还要检查最外层类型、必需成员、真实类型、表示方式和取值范围。然后才能把可信的数据交给业务判断，例如时段是否还有空位。',['能逐层读取对象和数组','能区分 null、缺失和类型错误','能用库构造并验证响应'],
[['为什么不用简单的 split(",")？','字符串自身可以包含逗号，还可能存在嵌套对象、数组和转义。专用解析器能保留这些结构边界。'],['如何把 Java 的 null 确认成真正的 JSON 空值？','读取 JsonObject 时先查成员是否存在，再使用 isJsonNull 区分显式的 JSON null。生成时可以按接口约定使用 JsonNull.INSTANCE。']]],
[J(`Gson gson = new GsonBuilder().setStrictness(Strictness.STRICT).create();
JsonObject raw = gson.fromJson(in.nextLine(), JsonObject.class);
JsonArray requests = raw.getAsJsonArray("requests");
JsonObject reply = new JsonObject();
reply.addProperty("name", raw.get("name").getAsString());
reply.addProperty("total", requests.size());
System.out.println(reply);`),'{"name":"LIN","requests":[1,2,3]}','{"name":"LIN","total":3}',
[['fromJson','读成对象','本例输入保证符合结构。'],['getAsJsonArray','取得请求列表','数组内容根据出现顺序保留。'],['addProperty("total"','把结果写成数字','传入的是整数 size，而不是数字拼出的字符串。']],
['如果 requests 是空数组，total 的类型和值是？',['字符串 "0"','数字 0','null'],1,'size 返回整数，addProperty 接收整数后按 JSON 数字写出。'],'把名称改成含逗号的文字，再把 requests 改成 []。确认响应仍是一份完整 JSON。'],
['输入一份预约请求。必须是 JSON 对象且含有 student 与 count。student 为 1 到 8 位大写英文字母的字符串，count 为 JSON 数字且写法只允许 1 到 8 中的一位数字。其他成员忽略。有效时输出规范化对象，先写 student 再写 count，单行无额外空格。其他情况输出 BAD。','输入一行 JSON 或格式错误的文字，长度不超过 500，不含重复键。字符串形式的数量、2.0、空值和顶层数组都不接受。',
J(`Gson gson = new GsonBuilder().setStrictness(Strictness.STRICT).create();
try {
    JsonElement root = gson.fromJson(in.nextLine(), JsonElement.class);
    System.out.println(normalize(root));
} catch (JsonParseException ex) {
    System.out.println("BAD");
}`,`static String normalize(JsonElement root) {
    if (root == null || !root.isJsonObject()) return "BAD";
    JsonObject o = root.getAsJsonObject();
    JsonElement a = o.get("student"), b = o.get("count");
    if (a == null || b == null || !a.isJsonPrimitive() || !b.isJsonPrimitive()) return "BAD";
    ⟦return "BAD";¦if (!a.getAsJsonPrimitive().isString() || !b.getAsJsonPrimitive().isNumber()) return "BAD";
    if (!a.getAsString().matches("[A-Z]{1,8}") || !b.getAsString().matches("[1-8]")) return "BAD";
    JsonObject out = new JsonObject();
    out.addProperty("student", a.getAsString());
    out.addProperty("count", b.getAsInt());
    return out.toString();⟧
}`),
[['{"count":2,"student":"LIN"}','{"student":"LIN","count":2}','重新组织合格数据'],['{"student":"B","count":"2"}','BAD','数字字符串'],['{"student":"AN","count":2.0}','BAD','小数写法'],['{"student":"Li","count":4}','BAD','大小写'],['{"count":5}','BAD','缺少姓名'],['{"student":','BAD','语法错误'],['[]','BAD','顶层类型'],['{"student":"JAVA","count":8,"memo":null}','{"student":"JAVA","count":8}','上限与多余字段']],
['先区分对象、简单值以及真实类型。getAsString 之前应确认学生字段本来是字符串。','让 student 符合 [A-Z]{1,8}，数字形式符合 [1-8]。','新建 JsonObject 并按题面顺序添加两个属性。count 添加整数，不要把字符串当成数字输出。'],
['合法 JSON 中 student 的值是 null，和没有 student 字段怎样区分？',['两种情况下 has 都为假','先用 has 检查存在，再检查 isJsonNull','用字符串长度判断'],1,'缺失字段与显式空值保留的结构不同，需要分开判断。'] ]

)

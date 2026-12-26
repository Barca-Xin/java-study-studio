import {U,C,W,R,B,L,P,T,D,J} from './academy.js'
const rule='static final Pattern RULE = Pattern.compile("(GET|POST) (/[a-z]+) ([0-9]{3}) ([0-9]{1,6})ms");'
export default U(
['14.1','从一行日志提取可靠的字段','正则表达式与分组',58,'能区分整行匹配和逐段查找，掌握字符范围、重复、捕获组、转义和字段校验的先后关系。'],
[
 ['Pattern','编译完成的正则表达式规则。同一个 Pattern 可以为不同输入建立独立的 Matcher，适合重复检查相同格式的多行记录。','Pattern p = Pattern.compile("([A-Z]+)-([0-9]{2})");'],
 ['Matcher','一次使用某条规则检查某段文本的对象。matches 询问整体是否符合，find 从当前位置继续找下一段。取得 group 或起止位置前要有成功匹配。','Matcher m = p.matcher("AB-09");\nif (m.matches()) System.out.println(m.group(1));'],
 ['捕获组','正则中的普通圆括号标记要单独取出的部分。group(0) 代表本次匹配的整体，普通捕获组按左括号由左到右从 1 编号。','规则 ([A-Z]+)-([0-9]{2}) 作用在 AB-09 上，第一组为 AB，第二组为 09。']
],
[
C('整行必须正确，还是从中找出有用的信息',
'客服系统导出了一批文本。录入工单时，整个编号必须符合两位大写字母、一个横杠、三位数字。搜索顾客留言时，我们却想从一句话中找到这样的编号。面对“请查 AB-027 的进度”，这两个功能应该给出不同的结果。|第 6 章用过 String.matches。现在先把规则交给 ~Pattern.compile~，再调用 matcher 让它面对某段具体文字。~matches()~ 判断整个待检查区域，~find()~ 则寻找下一段符合格式的片段。方法的差别来自需求，规则本身可以保持不变。|写下你究竟要验证什么。如果输入框只接受一个工单编号，允许其中任意部分匹配就会让夹杂无关文字的表单也通过。',
P('Matcher a = p.matcher("请查 AB-027 的进度");\nboolean form = a.matches();','Matcher b = p.matcher("请查 AB-027 的进度");\nboolean search = b.find();',['登记表单','检索留言']),
'编号规则是 [A-Z]{2}-[0-9]{3}，上述两个布尔值各是什么？','false 和 true','整句话不是编号，其中确实包含一段匹配。','true 和 true','表单校验需要从头到尾符合，不能留下两端的其他文本。','false 和 false','find 能定位内部的 AB-027，周围的文字不阻止这次查找。','先分别设想两个输入框，一个旁边写着“编号”，另一个写着“全文搜索”。'),
R('逐个读出整段、分组和坐标',
'如果只知道出现了编号，还得再切一次字符串才能取得部门和流水号。正则可以在匹配时保留我们需要的字段。把字母部分与数字部分分别放进一对圆括号，横杠摆在两组之间。它参与匹配，却不属于任一单独字段。|~group()~ 与 ~group(0)~ 都表示本次匹配的整体。group(1) 取第一对普通括号的内容，group(2) 取第二对。Java 中 start 是包含的起点，end 是排除的终点，正好能直接交给 substring。|下面的前缀由两个点构成。下标从 0 起算。先画出 A 的位置，再计算到 7 的下一格。返回的数字组还是文本，所以左边的 0 会保留。',
`Pattern p = Pattern.compile("([A-Z]{2})-([0-9]{3})");
Matcher m = p.matcher("..AB-027!");
if (m.find()) {
    System.out.println(m.group(0));
    System.out.println(m.group(1));
    System.out.println(m.group(2));
    System.out.println(m.start() + " " + m.end());
}`,
'AB-027\nAB\n027\n2 8','A 在下标 2，完整编号有 6 个单元，结束位置是 8。匹配本身不包含前面的点和后面的叹号。两个分组也没有包含中间横杠。','第三行的 027 仍然是原始字符串，最后一行是左闭右开的两个下标。','把整体区间写成 [2,8)。第一组拿左边两个大写字母，第二组拿右边三位数字。'),
B('验证完整编号，再取出两个部分',
'输入一行文字，只有完整符合两位大写英文字母、横杠和三位普通数字时，才输出部门代号和流水号，中间一个空格。其他情况一律输出 BAD。不能修剪开头的多余空格，也不能把数字组转成整数。|请先调对匹配方式，再检查括号编号。调用 group 的前提是刚刚成功匹配过，不能在匹配失败时继续试图读取结果。',
`String line = in.nextLine();
Pattern p = Pattern.compile("([A-Z]{2})-([0-9]{3})");
Matcher m = p.matcher(line);
if (m.⟦find¦matches⟧()) {
    System.out.println(m.group(⟦0¦1⟧) + " " + m.group(2));
} else {
    System.out.println("BAD");
}`,
[['AB-007','AB 007'],['xAB-007','BAD'],['AB-007x','BAD'],['A-001','BAD'],['QQ-123','QQ 123'],[' AB-003','BAD']],
'表单需要 matches。只取部门名用第一组，整段包括横杠的结果是第零组。','通过用例时比较 AB-007 和 xAB-007。它们能区分“整行符合”与“里面有一段符合”。'),
C('一根反斜杠为什么在 Java 里常常要写两次',
'想用正则表示一批空白字符，可以写反斜杠和 s，再跟加号。可是这个模式是放在 Java 字符串里面的，编译器会先解释字符串的转义。想让 Pattern 最终看见一个反斜杠，Java 源码中需要两个连续的反斜杠。|例如 ~"\\\\s+"~，第一层得到包含反斜杠、s、加号的三个字符。第二层才由正则引擎把它读成“一个或多个匹配的空白”。类似地，普通点号在正则中通常能匹配一个字符。若只想匹配句点，可用 ~[.]~ 或把正则里的点号转义。|若分隔符来自外部配置，里面的点号、加号甚至括号都应该作为普通字符出现，可以交给 Pattern.quote 处理，避免让它们变成规则的一部分。',
P(String.raw`String digits = "\\d+";
Pattern p = Pattern.compile(digits);`,String.raw`String sep = ".+";
Pattern p = Pattern.compile(Pattern.quote(sep));`,['把正则写进字符串','按原样匹配分隔符']),
'只想精确搜索配置里的 .+ 两个字符，哪一种写法最直接？','Pattern.compile(Pattern.quote(sep))','quote 把整段内容视为普通文字。','Pattern.compile(".+")','点号和加号在正则中有特别含义，会选中许多不相同的文字。','先把分隔符的所有符号删除','这样会丢失实际要寻找的内容。','把 Java 字符串和正则表达式分成上下两层，先问第二层究竟应该看见字符还是指令。'),
R('一份规则可以反复用，匹配进度不能共用',
'读取一个工单可能只需要一次匹配。搜索一段日志时，可能有多次命中，每一次成功的 find 都会保存匹配所在的区域，下次继续向后走。要取得这一次的内容，必须在下一次查找之前读取 group。|Pattern 是编译后的规则，可以在许多行上复用。Matcher 同时关联了文本、当前进度和最近一次结果。给另一个输入重新调用 p.matcher，可以获得独立进度。在循环体里每次都重新对原文创建 matcher，反而可能让搜索永远回到第一处。|下面只查一位或多位连续数字。遇到非数字时一段匹配结束。请观察负号、编号前导零和英文前缀有没有进入这条规则指定的内容。',
`Pattern p = Pattern.compile("[0-9]+");
Matcher m = p.matcher("C07 price=32 delta=-4");
int count = 0;
while (m.find()) {
    System.out.println(m.group());
    count++;
}
System.out.println(count);`,
'07\n32\n4\n3','数字段是 07、32、4。负号不在字符范围内，最后一行统计命中的段数而非数字字符总数。','加号表示前面那类字符至少连续出现一次。07 会整体出现，−4 中只有 4 是数字。','先在文字中圈连续的普通数字，再数一共有几个圈。'),
B('从日志里提取每一次耗时',
'输入一行日志，约定需要统计的片段都由文字 ms= 紧跟 1 至 6 位非负整数组成，其他无关数字要忽略。每行至多 30 个耗时片段，不含更长的连续数位。第一行打印匹配次数，第二行打印毫秒总和。|把固定前缀也放进模式能帮助排除订单号，但交给 parseInt 的只应该是数字组。例如 ID=19 ms=007 ms=4 应该计 2 次，总和 11。',
`String line = in.nextLine();
Pattern p = Pattern.compile("ms=([0-9]{1,6})");
Matcher m = p.matcher(line);
int count = 0, total = 0;
while (m.⟦matches¦find⟧()) {
    count++;
    total += Integer.parseInt(m.group(⟦0¦1⟧));
}
System.out.println(count);
System.out.println(total);`,
[['ID=19 ms=007 ms=4','2\n11'],['no data 77','0\n0'],['ms=0','1\n0'],['ms=8 retry ms=9 done ms=10','3\n27']],
'使用 find 逐次找片段。group(0) 会连同 ms= 取出来，只有 group(1) 可直接转成整数。','先用前缀限定场景，再只读取数字组。该要求只处理约定范围，若可能出现超过六位的连续数字，还要规定怎样拒绝或标记。'),
W('可选字段没有出现时，和出现但留空一样吗',
'记录可以写成 ~A~ 或 ~A:note~。这次名称后面整段冒号和备注都可省略。模式中的 ~(?:...)~ 把几部分放在一起，但不额外占一个捕获组编号。紧接它的问号表示这整段可以出现零次或一次。|里面的 ~([a-z]*)~ 是普通捕获组，星号表示零次或多次。若输入只有 A，包含冒号的那一整段从未参与匹配，这个捕获组的结果是 null。若输入是 A 后面一个冒号，分组参与了匹配，却只取得空字符串。|这种区别常见于导入表单。没有提交某字段时保留旧备注，明确交来空备注时则可能表示要清空。程序必须按要求决定如何处理。下面的三行都能成功匹配。',
`Pattern p = Pattern.compile("([A-Z])(?::([a-z]*))?");
for (String text : new String[]{"A", "A:", "A:ok"}) {
    Matcher m = p.matcher(text);
    if (m.matches()) {
        String s = m.group(2);
        System.out.println(s == null ? "MISSING" : s.length());
    }
}`,
'请依次写出三行输出。','MISSING\n0\n2','没有冒号时第二组根本没出现。出现冒号但没有字母时拿到长度 0 的串，最后一项是两个字母。','第一个组是大写字母，未捕获的外层不另占编号，所以要观察第二个捕获组。','先不看字母，只找冒号是否出现。没有冒号和冒号之后没有文字是两种情况。'),
L('把格式检查和业务判断相接',
'一行接口日志形如 GET /items 200 18ms。方法必须是 GET 或 POST，路径只有一层小写字母，状态码必须为三位普通数字，耗时为 1 至 6 位普通数字加 ms。字段之间正好一个空格。先检查格式，再检查状态码是否落在 100 至 599。|格式不合格返回 FORMAT，状态越界返回 RANGE。其余回复方法、路径和耗时数值，各用一个空格连接。模板已经将规则编译好，观察分组位置，别把状态码误当成耗时。',
`static String parse(String row) {
    Matcher m = RULE.matcher(row);
    ⟦return "FORMAT";¦if (!m.matches()) return "FORMAT";
    int status = Integer.parseInt(m.group(3));
    if (status < 100 || status > 599) return "RANGE";
    int ms = Integer.parseInt(m.group(4));
    return m.group(1) + " " + m.group(2) + " " + ms;⟧
}`,
[['GET /items 200 018ms','GET /items 18'],['POST /a 599 0ms','POST /a 0'],['PUT /x 201 2ms','FORMAT'],['GET /a 099 11ms','RANGE'],['GET /a 600 1ms','RANGE'],['GET /a 20 1ms','FORMAT']],
'先 if (!m.matches()) return "FORMAT";。第三组是三位状态码，第四组排除了末尾的 ms。','规则能认出三位写法，却不能替你决定协议接受哪些数值。把两次验证分开还能给出各自准确的错误原因。',
J('System.out.println(parse(in.nextLine()));',rule+'\n__EDIT__','','java.util.regex.Matcher'),'只写 parse 方法，RULE 已声明'),
C('规则写到多复杂才应该停下来',
'正则适合识别稳定、局部的结构，例如“两个大写字母接三位数字”。如果还要求一个编号此前必须登记过，就要查集合或数据库。若文本中可能嵌套对象、包含转义后的引号与逗号，通用格式通常有更合适的专用解析器。第 16 章会直接交给 JSON 解析库。|工程上先定义可接受的输入长度和字段上限，再写清楚允许的字符和层次，常常比一条覆盖所有情况的超长表达式更容易核对。将 Pattern 放到循环外，给每行单独的 matcher，完成格式检查后再做数值与状态判断。|为此给解析器准备三类用例，完全正确、差一个字符、格式合法但业务不允许。每一类至少有一个样例，才能确认错误落在正确的处理层。',
T(['数据','应该在哪里判断'],['AB-003','编号格式'],['编号是否已经登记','业务状态'],['带对象和数组的 JSON 文档','专用解析器']),
'日志要求编号存在于系统中，哪种分工容易验证？','用模式检查编号形状，再查询已登记编号集合','格式与存在性依赖不同数据来源，独立验证时更好说明失败的原因。','只要编号格式合法就当作存在','例如不存在的 ZZ-999 也可能长得完全合法。','把所有未来可能出现的代号提前写进固定表达式','系统增加一条记录就要改代码，无法反映运行中的实际登记表。','设想两个使用同一编号格式的不同仓库，它们是否必然有同一批真实商品？')
],
['日志处理为什么通常先建立一次 Pattern，再逐行创建 Matcher，最后用 Java 检查范围？','Pattern 表示可复用的形状约定。Matcher 保存某一行的搜索进度与匹配结果。取到字符字段后还要按需求判断数值范围或状态，这些条件可能不能仅靠格式判断。',['能选择 matches 或 find','能解释 group(0) 和普通捕获组','能为格式与范围分别设计反例'],
[['为什么有时第一次 group 就报错？','创建 Matcher 本身还没完成任何查找。只有 matches、find 等操作成功之后，才有本次结果可以读取。'],['输入里有中文还能用 [A-Z] 吗？','[A-Z] 只指这段大写拉丁字母范围。若允许其他文字，需要先明确字符范围与长度单位，再选择合适的 Unicode 规则。']]],
[J(`String[] lines = {"GET /items 200 018ms", "POST /a 500 82ms", "OTHER"};
for (String text : lines) {
    Matcher m = RULE.matcher(text);
    if (!m.matches()) {
        System.out.println("BAD");
        continue;
    }
    System.out.println(m.group(2) + " " + m.group(3));
}`,rule),'','/items 200\n/a 500\nBAD',
[['Pattern.compile','固定格式','方法、路径、状态、耗时各保留为一个组。'],['RULE.matcher','为本行建立匹配器','每行从新进度开始。'],['!m.matches','隔离格式错误','失败时只跳过本行，不继续读取分组。'],['m.group(2)','取出字段','保留路径和状态，忽略暂时不需要的其他两项。']],
['把 GET 改成 get，现有规则会如何处理第一行？',['输出 BAD','自动转成大写','仍然识别 GET'],0,'规则没有开启忽略大小写。'],'尝试将第一行的耗时改成 7ms，再将状态码改成 700。注意本例只检查格式，后一个输入为何仍能通过。'],
['实现一份日志错误统计。输入的每行格式是 GET 或 POST、一个只含小写英文字母的单层路径、三位状态码、1 至 6 位毫秒数再接 ms，字段间为一个空格。状态必须是 100 到 599。拒绝非法行后，统计有效请求中状态为 400 到 599 的条数与这些请求的总耗时。','第一行 n（0 到 60），之后恰好 n 行。输出三行，依次为不合法记录数、有效错误请求数、有效错误请求耗时总和。空行属于非法记录。',
J(`int n = Integer.parseInt(in.nextLine());
int bad = 0, errors = 0;
long time = 0;
for (int i = 0; i < n; i++) {
    Matcher m = RULE.matcher(in.nextLine());
    ⟦// 检查整行、数值范围，最后只累加错误请求¦if (!m.matches()) {
        bad++;
        continue;
    }
    int status = Integer.parseInt(m.group(3));
    if (status < 100 || status > 599) {
        bad++;
    } else if (status >= 400) {
        errors++;
        time += Integer.parseInt(m.group(4));
    }⟧
}
System.out.println(bad);
System.out.println(errors);
System.out.println(time);`,rule),
[['4\nGET /a 200 20ms\nPOST /b 404 7ms\nERR\nGET /c 503 13ms','1\n2\n20','正常、错误与坏行'],['0','0\n0\n0','无记录'],['3\nGET /a 099 1ms\nPOST /a 600 5ms\nGET /a 399 1ms','2\n0\n0','码值范围'],['2\nGET /x 400 0001ms\nGET /y 599 999999ms','0\n2\n1000000','错误边界与前导零'],['3\n\nGET /a 200 1ms\nPATCH /t 401 4ms','2\n0\n0','空行与未知动作']],
['格式不合格就给 bad 加一并 continue，避免继续读分组。','第三组先转成整数。100 到 599 以外只能归到 bad。','只在合法且 status >= 400 时累计 errors 和第四组数字。留意 600 不能进入这个分支。'],
['模式已经匹配 GET /a 650 2ms，按协议应做什么？',['记为合法错误请求','记一条不合法记录','记为正常请求'],1,'三位数字只说明形式合法，650 不在本接口规定的有效范围内。'] ]

)

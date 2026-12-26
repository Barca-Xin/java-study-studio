import {U,C,W,R,B,L,P,T,D,J} from './academy.js'
const skeleton=`class Access {
    final String path;
    final int code, ms;
    Access(String path, int code, int ms) {
        this.path = path;
        this.code = code;
        this.ms = ms;
    }`
const access=skeleton+`
    private static final Pattern ROW = Pattern.compile(
            "(GET|POST) (/[a-z]+) ([0-9]{3}) ([0-9]{1,6})ms");
    static Access parse(String line) {
        Matcher m = ROW.matcher(line);
        if (!m.matches()) return null;
        int status = Integer.parseInt(m.group(3));
        if (status < 100 || status > 599) return null;
        return new Access(m.group(2), status, Integer.parseInt(m.group(4)));
    }
    boolean error() { return code >= 400; }
    boolean slow(int threshold) { return ms >= threshold; }
}`
const stats=`class Stats {
    int count, errors, slow;
    long total;
    void accept(Access a, int threshold) {
        count++;
        if (a.error()) errors++;
        if (a.slow(threshold)) slow++;
        total += a.ms;
    }
    String line() {
        return count + " " + errors + " " + slow + " " + total;
    }
}`
const project=`// file: Reporter.java
class Reporter {
    private final int threshold;
    private final Map<String, Stats> groups = new TreeMap<>();
    private int bad;
    Reporter(int threshold) { this.threshold = threshold; }
    void accept(String text) {
        Access a = Access.parse(text);
        ⟦// 拒绝坏记录，更新路径分组¦if (a == null) {
            bad++;
            return;
        }
        Stats group = groups.computeIfAbsent(a.path, key -> new Stats());
        group.accept(a, threshold);⟧
    }
    void print() {
        System.out.println("BAD " + bad);
        for (String path : groups.keySet()) {
            System.out.println(path + " " + groups.get(path).line());
        }
    }
}

// file: Access.java
${access}

// file: Stats.java
${stats.replace(/        count\+\+;[\s\S]*?total \+= a\.ms;/,'        ⟦// 更新四个字段¦count++;\n        if (a.error()) errors++;\n        if (a.slow(threshold)) slow++;\n        total += a.ms;⟧')}`
export default U(
['14.6','交付一个能解释坏数据的日志汇总器','项目 · 请求日志分析',78,'将读行、解析、判定慢请求和分组汇总分成可独立验证的类，能解释每个统计量来自哪一步，最终交付多文件工程。'],
[
 ['领域记录','用明确字段保存已经验证过的一项业务数据。原始文本在解析入口转换一次，其他类可以按字段含义使用，不必重复猜测格式。','new Access("/home", 200, 15) 表示一条已验证的记录。'],
 ['分组聚合','先为每个键维护独立的统计状态，再将属于该键的记录逐条合并。由已确认的原始量推导平均值等结果。','Map<String, Stats> groups = new TreeMap<>();'],
 ['统计口径','明确谁被统计、用什么单位、什么时候计数、临界值算不算。两个同名指标若统计范围不同，数字不能直接比较。','慢请求指耗时至少达到门槛的所有合法请求，错误请求也可能同时属于慢请求。']
],
[
C('先从别人拿到的报表反推需要记录的东西',
'运维同事给你几行请求日志，希望每天拿到一张可以复核的报表。第一行是格式或状态码不合法的记录数。随后按路径列出合法请求总数、其中错误数、其中慢请求数和累计毫秒。路径按字符串自然顺序显示。|同一请求可以同时返回 503 并耗时 900 毫秒。若约定慢请求是至少 500 毫秒，它既是错误也是慢请求。因此不要用 else if 强迫两个统计条件互斥。反过来，格式不合法的记录没有可信的路径或耗时，不能贡献任何一条业务统计。|先在纸上画一张表，每个路径一行，将每条有效请求分摊到对应行。整体坏行数只有一份，不属于某个特定路径。这份手算结果会在项目后面直接用作验收样例。',
T(['原始记录','请求数变化','错误数变化','慢请求变化'],['GET /a 200 100ms','+1','0','0'],['GET /a 503 500ms','+1','+1','+1'],['BAD','无','无','无']),
'门槛为 500，只看上表 /a 路径的四个数，依次是什么？','2 1 1 600','两条都合法。503 同时满足错误与慢条件，累计是 100 加 500。','2 1 0 600','这可能写成了互斥分支，或没有把恰好 500 算入慢请求。','3 1 1 600','BAD 单独计数，没有进入这个路径的汇总。','先只把两条合法记录圈出来，再给每条记录分别打错误和慢两个勾。'),
R('让解析器只交出可信记录',
'沿用第 14.1 节的行格式，用 Access 保存路径、状态和耗时。三个字段一旦建立就不会再写入。解析器在入口检查整行，无法理解时返回 null。成功时对已经限制为三位和六位以内的数字进行转换，确保状态码在 100 到 599 后才建立对象。|这里用 null 表示没有合法记录，是一种范围明确的简化约定。调用者必须先判空再访问字段。如果今后还要记录坏行详情，可以把返回值改成包含错误类型和行号的结果对象，不必让统计类去识别原始字符串。|下面用一条格式非法、一条状态越界和一条正确记录进行验证。请注意最后一行耗时原文有前导零，Access 对象里保留的是用于计算的整数。',
J(`for (String row : new String[]{"broken", "GET /a 700 4ms", "POST /b 404 008ms"}) {
    Access a = Access.parse(row);
    if (a == null) System.out.println("BAD");
    else System.out.println(a.path + " " + a.code + " " + a.ms);
}`,'',access),
'BAD\nBAD\n/b 404 8','第一行整段不匹配，第二行虽符合字符格式却超过有效码值。第三行的 008 被读成整数 8，方法本身没有擅自打印其他内容。','parse 返回 null 的两条路径原因不同，入口将它们统一翻译为 BAD。','把完整程序分成“取字段”“确认合法”“构造对象”三步，哪一步卡住都无法创建合法记录。'),
L('将纯判断写成两项独立查询',
'每行已通过解析，方法只接收一个状态和一个耗时。输入状态码 100 到 599、毫秒数 0 到 999999 和慢请求门槛 0 到 999999。分别打印错误与否、慢请求与否。错误为 400 起，慢请求包含恰好达到门槛的情形。|这两条判断都不修改字段。让它们成为小方法以后，测试可以直接用一条记录验证两个条件，无需构造整个目录和汇总器。先试 400、500、500 这组双重边界。',
`boolean error() { return code ⟦>¦>=⟧ 400; }
boolean slow(int threshold) {
    return ⟦!error() && ms > threshold¦ms >= threshold⟧;
}`,
[['400 500 500','true\ntrue'],['200 600 500','false\ntrue'],['404 49 50','true\nfalse'],['399 0 1','false\nfalse'],['200 0 0','false\ntrue']],
'error 只看状态码，slow 只看耗时。两处文字都包含“达到”，因此都要保留等于情况。','这个小测试覆盖四种真假组合，能检验条件是否错误地绑在一起。',
J('Access a = new Access("/x", in.nextInt(), in.nextInt());\nint threshold = in.nextInt();\nSystem.out.println(a.error());\nSystem.out.println(a.slow(threshold));','',skeleton+'\n    __EDIT__\n}'),'只写 Access 的 error 和 slow 两个方法'),
W('把单条事件逐步合并成一行统计',
'Stats 对象只负责一个路径。在每次 accept 中，先把总请求数增加 1，并将耗时纳入累计值。然后独立询问是否错误、是否缓慢。总耗时使用 long，便于以后把一天的日志扩大到更多记录。|一个容易引入的错误是在每个请求到达时都重新 new Stats。这样同一路径第二次出现时，前一笔积累就消失了。另一个相反的错误是所有路径指向同一个 Stats，导致 /a 和 /b 每行看起来都等于整体总数。|先不分路径，核对同一份统计被依次写入三次的结果。门槛固定为 100 毫秒。要求同时给出四个数字，其中时间的单位始终是毫秒，不能把错误请求的耗时排除。',
T(['输入顺序','状态','耗时','哪些指标增加'],['1','200','80','总数、耗时'],['2','500','100','总数、错误、慢、耗时'],['3','404','20','总数、错误、耗时']),
'写出最终的总请求数、错误数、慢请求数、累计毫秒，用一个空格隔开。','3 2 1 200','共三条，500 和 404 属于错误，只有耗时 100 的那一条达到慢门槛。全部耗时 80+100+20 为 200。','错误数与慢请求数允许重合，不能简单用相加得到请求总数。','把第二条记录的四项都打勾。第一条与第三条也都需要加上它们自己的耗时。'),
L('完成每一个分组的更新动作',
'输入门槛、n 和 n 对“状态码 毫秒数”。状态码已合法，n 为 0 到 30。所有记录都是同一个路径。请实现 Stats.accept，用一个对象持续累计四项指标。框架通过 line() 组织输出，数字用单个空格分隔。|方法体没有返回值，本次操作的结果保存在 Stats 的字段里。请避免另声明同名局部变量，让计数在两次调用之间消失。若没有记录，四个字段的默认值正好构成空报表。',
`void accept(Access a, int threshold) {
    count++;
    ⟦if (a.error()) errors++;
    else if (a.slow(threshold)) slow++;¦if (a.error()) errors++;
    if (a.slow(threshold)) slow++;
    total += a.ms;⟧
}`,
[['100 3 200 80 500 100 404 20','3 2 1 200'],['20 0','0 0 0 0'],['0 2 200 0 399 20','2 0 2 20'],['1 1 599 99','1 1 1 99']],
'总数和耗时无条件增加，两种计数各自单独使用 if。把 total 与 a.ms 合并而不要直接覆盖 total。','这个对象只了解如何接收一条已经验证的事件。它完全不依赖输入行格式，未来即使用 JSON 替换日志文字，这一段也可复用。',
J('int limit = in.nextInt();\nint n = in.nextInt();\nStats s = new Stats();\nfor (int i = 0; i < n; i++) s.accept(new Access("/a", in.nextInt(), in.nextInt()), limit);\nSystem.out.println(s.line());','',access+'\n'+stats.replace(/    void accept[\s\S]*?\n    }/,'    __EDIT__')),'只写 Stats.accept'),
R('按路径管理互相独立的统计对象',
'把多个路径组合起来时，最直接的数据结构是 ~Map<String,Stats>~。按题意要按路径自然顺序报告，因此选 TreeMap。每次接到一条记录先看路径是否已经存在，只在第一次出现时创建 Stats，随后一直更新同一份对象。|~computeIfAbsent~ 把“找不到才创建”的两步合成一次调用。参数中的 ~key -> new Stats()~ 是创建函数。模板不向映射存入 null，因此取到的就是一个可以立即接收记录的对象。|下面按 /z、/a、/z 的顺序到达，输出顺序和处理顺序不同。在预测之前先给每个路径各算四项，最后再按字母顺序抄到输出。两个 /z 都修改同一组，/a 拥有另一份状态。',
J(`Map<String, Stats> map = new TreeMap<>();
for (String s : new String[]{"GET /z 200 12ms", "POST /a 404 2ms", "GET /z 503 30ms"}) {
    Access item = Access.parse(s);
    Stats group = map.computeIfAbsent(item.path, key -> new Stats());
    group.accept(item, 20);
}
for (String path : map.keySet()) {
    System.out.println(path + " " + map.get(path).line());
}`,'',access+'\n'+stats),
'/a 1 1 0 2\n/z 2 1 1 42','/a 只有 404 那条，耗时 2 未到门槛。/z 有两条，其中 503 同时是慢请求，累计 42。TreeMap 先列出 /a。','第一项是路径。其余数字为总数、错误数、慢请求数与总毫秒。不要沿用输入顺序打印。','给 /a 和 /z 分别写一行空白计数表，每条输入只能改变其中一行。'),
L('让坏行占据自己的原始位置',
'本次练习只做坏行定位。第一行输入 n（0 至 20），随后恰好 n 行原文。请返回所有非法行的行号列表，第一条原始日志算第 1 行。坏行也要占原始行号，不能根据已经成功读取的行数推算。|主程序用 nextLine 读取首行并解析行数，避免混合 nextInt 与 nextLine 的结尾问题。遇到空行时也应该调用 parse 得到无效结论。记录失败后继续尝试下一条。',
`static List<Integer> rejected(List<String> lines) {
    List<Integer> bad = new ArrayList<>();
    for (int i = 0; i < lines.size(); i++) {
        ⟦// 记录人能直接找到的原始行号¦if (Access.parse(lines.get(i)) == null) bad.add(i + 1);⟧
    }
    return bad;
}`,
[['3\nBAD\nGET /x 200 1ms\nGET /b 601 7ms','[1, 3]'],['0','[]'],['2\nGET /a 200 2ms\nPOST /b 404 3ms','[]'],['3\n\nBAD\nPOST /a 201 4ms','[1, 2]']],
'当 Access.parse(lines.get(i)) == null，把 i + 1 放进 bad。不要删除原列表中的任何位置。','把诊断位置保留为原始行号，交接时操作人员才能在来源文件里找到那一行。列表本身依旧采用从零开始的下标。',
J('int n = Integer.parseInt(in.nextLine());\nList<String> lines = new ArrayList<>();\nfor (int i = 0; i < n; i++) lines.add(in.nextLine());\nSystem.out.println(rejected(lines));','__EDIT__',access),'只写 rejected 方法'),
C('跨文件出现一处错误，应该先修哪份文件',
'打开独立练习后，会看到 Main、Reporter、Access 和 Stats 四份源文件。入口负责读命令约定和原文。记录类负责识别一行。统计类维护一个路径的状态。汇总器把记录按路径交给各自的统计对象，最后统一形成报告。|假设同一个 503 请求在解析器中能正确得到路径和时间，打印的总数量也正确，但慢请求少算了 1。应先给 Stats.accept 一条同时满足两个条件的记录，看它有没有执行第二个 if。若单独检查都对，再追上层传入的 threshold 是否正确。|把问题缩到单条记录，会比连续修改整个工程更容易看出原因。修好以后，再回到完整输入重复验证。这就是小方法验证与完整程序验收的分工。',
T(['现象','先查哪一处'],['合法记录被判为坏行','Access.parse'],['只有同时错误又慢的请求少算','Stats.accept'],['/a 和 /b 的计数总是相同','Reporter 的分组创建'],['第一行日志总是空','Main 的读取方式']),
'只有多路径时结果混在一起，单条统计都正确，最值得先检查什么？','是不是所有键都放入了同一个 Stats 对象','发生问题的条件是分组数量改变，先看不同分组的对象是否真正独立。','把所有状态码统一写成 200','输入被改变以后问题可能暂时消失，却没有修复统计。','只改变输出字段的空格','内部数字混用与显示格式不是同一阶段的问题。','先做一份只有 /a 一条、/b 一条且耗时不同的最小输入。'),
C('向同事交付一份能重复核对的工程',
'交付时请明确记录三个约定。慢请求使用大于等于，错误状态是合法状态中的 400 到 599，非法行不参加任何路径的计数。再提供一份同时含这三类情况的输入，让接收者不需要阅读你的代码也能复核结果。|现在把慢请求门槛从 100 提到 200。没有一条记录应该因此改变合法性、路径、错误状态或原始耗时。只有慢请求计数有机会减少。把这个关系作为额外测试，能帮助发现你是否在筛选阶段就提前丢掉了较快的记录。|最后导出工程，在新的目录执行 check.cmd。对同一份数据，分别用练习室和独立工程核对。若一端使用了旧的 class 文件，重新构建后再比较，保留首次失败的输入作为下一次测试。',
T(['改变','可能改变的指标','应保持不变'],['提高慢门槛','慢请求数可能减少','总数、错误数、总耗时'],['追加一条 BAD','坏行数增加','各路径全部指标'],['追加一条合法错误','对应路径计数与时间','其他路径的数据']),
'同一批数据只调高慢请求阈值，某条路径的总耗时变小了，需要做什么？','检查是否把门槛错误地用于过滤整条记录','门槛只用来决定是否给慢数加一，不能让合法请求从总耗时消失。','接受变化，因为慢请求变少了','总耗时统计所有合法请求，不限慢请求。','不要再用大门槛','回避这种输入不能证明指标在其他门槛下正确。','对照两个报表，只遮住慢请求那一列，看看其他列是否完全一致。')
],
['为什么不直接把读取、格式判断、计数、排序和打印放在 main 的一个循环中？','这些步骤会因为不同原因改变。解析规则可以独立验证，Stats 可以只接收可信记录，Reporter 管分组和完整输出。入口负责组装。这样发现错行或总数异常时能先用小输入缩小故障范围。',['能按口径手算四个字段','会用独立对象维护每一组','能导出并复验多文件项目'],
[['为什么报表没有平均耗时？','现有 count 和 total 已经足够推算，新增展示时需要先约定小数位、舍入和空组的行为。不要存放多个容易失去一致性的中间统计。'],['海量日志也要一次读进列表吗？','主线汇总可以逐行处理，内存主要随不同路径数增长。只有特定教学练习为演示把文本先收成列表。真实大文件还应考虑路径基数、读取异常与输出分批。']]],
[J(`int n = Integer.parseInt(in.nextLine());
List<Integer> rejected = new ArrayList<>();
Map<String, Integer> totals = new TreeMap<>();
for (int i = 1; i <= n; i++) {
    Access a = Access.parse(in.nextLine());
    if (a == null) rejected.add(i);
    else totals.put(a.path, totals.getOrDefault(a.path, 0) + 1);
}
System.out.println(rejected);
System.out.println(totals);`,'',access),'4\nGET /s 200 4ms\nBAD\nPOST /b 400 80ms\nGET /s 201 2ms','[2]\n{/b=1, /s=2}',
[['Access.parse','按行解析','同一类维护对原始文字的全部约定。'],['rejected.add','保留错误位置','i 直接从 1 开始，每条原文各占一次。'],['totals.put','按路径统计','报表从这份合法请求计数开始，正式项目会把单个 Integer 扩成 Stats。']],
['把状态 400 改成 700，rejected 会是什么？',['[2]','[2, 3]','[3]'],1,'700 超过合法范围，原第 2 行仍不合法。'],'为同一路径再加一行 POST，先修改 n，观察报表是按路径还是按请求方法分组。'],
['交付请求日志报表。第一行输出 BAD 和无效行数。随后按路径的自然升序逐行输出路径、该路径请求数、错误数、慢请求数、累计毫秒。合法行中状态至少 400 算错误，耗时至少为门槛算慢，两项可同时发生。非法行不计入任何分组。','首行 n 和门槛（各为非负整数，n 至多 100，门槛至多 999999）。接下来 n 行。合法行为 GET 或 POST、路径 / 加一个或多个小写英文字母、三位 100 至 599 的状态码、1 到 6 位数字后接 ms，字段之间恰有一个普通空格。各行输出用单个空格分隔。',
J(`String[] header = in.nextLine().trim().split(" +");
int n = Integer.parseInt(header[0]);
Reporter report = new Reporter(Integer.parseInt(header[1]));
for (int i = 0; i < n; i++) report.accept(in.nextLine());
report.print();`,'',project),
[['4 100\nGET /s 200 40ms\nBAD\nPOST /b 500 100ms\nGET /s 404 120ms','BAD 1\n/b 1 1 1 100\n/s 2 1 1 160','重复路径、排序与双重计数'],['0 5','BAD 0','无记录'],['3 0\n\nGET /x 700 8ms\nPOST /b 200 0ms','BAD 2\n/b 1 0 1 0','零阈值与坏行'],['2 100\nGET /z 499 099ms\nPOST /z 399 100ms','BAD 0\n/z 2 1 1 199','门槛两侧'],['3 1\nOTHER\nGET /A 200 1ms\nGET /a 200 1000000ms','BAD 3','无合法分组'],['2 999999\nGET /a 100 999999ms\nPOST /a 599 999999ms','BAD 0\n/a 2 1 2 1999998','状态与耗时上限']],
['先在 Reporter.accept 用 Access.parse 处理记录。无效时 bad 增加并立即返回。','用 groups.computeIfAbsent(a.path, key -> new Stats()) 取得该路径独有的对象，再调用 accept。','在 Stats 内累计总数和总毫秒。两个独立的 if 检查 error 和 slow。TreeMap 负责路径输出顺序。'],
['同一路径一条 503 用时 100ms，门槛正好为 100，应增加哪几项？',['只加慢请求','只加错误请求','总数、错误数、慢请求数与累计耗时'],2,'分别检查两个条件后，同一请求可在两个维度上同时入选。'] ],{project:true}

)

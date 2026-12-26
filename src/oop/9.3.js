import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const file='File f = new File(System.getProperty("lab.dir", "."), "mydata.txt");'
const base=`class Coverage {
    private int x, y;
    private double radius;
    Coverage(int x, int y, double r) {
        this.x = x;
        this.y = y;
        radius = r;
    }
    double getRadius() { return radius; }
    @Override
    public String toString() {
        return "(Coverage " + x + " " + y + " " + radius + ")";
    }
}`
const simple=base.slice(0,-1)+`    static Coverage parse(String line) {
        String body = line.substring(1, line.length() - 1);
        try (Scanner s = new Scanner(body)) {
            s.useLocale(java.util.Locale.ROOT);
            if (!s.next().equals("Coverage")) throw new IllegalArgumentException("类型错误");
            int x = s.nextInt(), y = s.nextInt();
            double r = s.nextDouble();
            return new Coverage(x, y, r);
        }
    }
}`
export default teach('9.3',44,'用 (Coverage 12 45 16.0) 串起对象、文本文件与新对象，能写出与输出格式对应的静态解析方法，按顺序检查标签、坐标、半径和末尾内容。',
[
 ['文本表示 · Text representation','约定对象的哪些信息写成文字，以及用什么次序和分隔符排列。本课把圆写成标签、圆心两坐标、半径。','(Coverage 12 45 16.0)'],
 ['解析方法 · Parser','按已有的格式约定读取每个部分，核对它的类型与范围，再组合为程序所需的数据。','Coverage c = Coverage.parse(text);'],
 ['往返验证 · Round trip','把原对象转换为文字再读回，检查需要保留的字段是否一致。读回后通常是另一份实例。','Coverage restored = Coverage.parse(original.toString());']
],
[
C('打印一个圆，怎样才能让人核对它的位置',
'本例建立 ~new Coverage(12, 45, 16.0)~。它代表一块圆形的信号覆盖区，两个坐标定中心，最后一个数字定半径。如果没有专门的文字表示，控制台可能显示 Coverage@ 后面的一串十六进制数字。这个后缀与散列码有关，并不是 Java 承诺给你的内存地址，更没有直接告诉读者半径。|本例把表示改写为 ~(Coverage 12 45 16.0)~。左括号表示开始，Coverage 是当前记录的类型标签，接着每个普通空格分隔一项，两个整数为横纵坐标，最后一个 double 表示半径，右括号在末尾。|这一次我们把这串文字当作双方都遵守的简单文件格式。只要改动输出格式，就要一起核对读取代码是否仍能认出它。',
D('把一条记录拆成四项',['识别记录','(Coverage','类型为圆','假如以后也有 Square，就需要提前确认标签。'],['读取坐标','12 45','x 为 12，y 为 45','两个整数的先后不可颠倒。'],['读取尺寸','16.0)','半径为 16.0','结尾的右括号要与数字分开处理。']),
'在这份约定中，45 表达什么？','圆心的纵坐标','标签后面先放 x，再放 y，最后是半径。','圆的直径','格式中没有直接保存直径。','记录总数','这里描述的是单独一个圆。','将标签以后的三项按 x、y、radius 标出来。'),
R('先把 toString 交给已有的打印入口',
'为了把文本的结构看清楚，Coverage 直接用两个 int 坐标与一个 double 半径。它和第三讲使用 Site 的版本是两份独立的课堂程序。重写 toString 之后，打印一个非空的圆和显式打印它返回的字符串会得到相同的文字。|注意构造传进去的是半径 16，保存的字段是 double，与字符串拼接时得到通常的 16.0。圆括号属于格式的一部分，所以也需要出现在输出里。|最后一行根据数值算直径。这说明人读的文字与程序可以继续使用的对象状态是两种表示。',
J(`Coverage c = new Coverage(12, 45, 16);
System.out.println(c);
String text = c.toString();
System.out.println(text);
System.out.println(2 * c.getRadius());`,'',base),
'(Coverage 12 45 16.0)\n(Coverage 12 45 16.0)\n32.0','前两行都来自同一个 toString。第三行直接对数值半径做计算。','文字外面的括号是显式拼进去的。第三行只要求直径这个数。','先找 return 拼出的完整文本，再对照两次 println 的实参。'),
F('让写出的字段顺序与约定一致',
'输入给出圆心横坐标、纵坐标与半径。要把这三项写入一行约定格式，两个坐标用 int，半径为 double。初稿把 x 与 y 顺序写反。若只用圆心 (0, 0) 试，问题完全看不出来。|请修改 toString 里的拼接次序。标签 Coverage 大小写固定，左括号与标签之间没有空格，右括号紧跟半径。测试包含负坐标和带小数的半径。',
base.replace('x + " " + y','⟦y + " " + x¦x + " " + y⟧'),
[['12 45 16','(Coverage 12 45 16.0)'],['-2 8 1.5','(Coverage -2 8 1.5)'],['0 0 0','(Coverage 0 0 0.0)']],
'按约定先 x 后 y，再加一个空格与 radius。程序会把 double 自动连接成相应文字。','故意让横纵坐标不同，能发现写出位置接反的问题。',s=>J(`in.useLocale(java.util.Locale.ROOT);
Coverage c = new Coverage(in.nextInt(), in.nextInt(), in.nextDouble());
System.out.println(c);`,'',s),'修复 Coverage 的文字表示，输入 x、y 和半径'),
C('读回来时，为什么不直接问那段字符串的半径',
'当将覆盖区文件传给另一个程序时，接收者最初只有一行文字。String 没有 getRadius。要使用圆的行为，需要先取出类型标签和三个数值，然后执行一次对应的构造。|本例建议把这项工作写成静态方法。此时尚未有待恢复的圆，可以直接调用 ~Coverage.parse(line)~。也可以在其他设计中使用独立解析器，这里选静态入口便于把格式与 Coverage 的定义放在一起。|一种做法是先用 startsWith 和 endsWith 核对两侧括号，再用 ~substring(1, line.length() - 1)~ 去掉首尾字符。substring 的起点计入、终点不计入，这样 Scanner 得到的最后一项只是 16.0，不会夹着右括号。',
D('在读取前拆开标点',['原文','(Coverage 12 45 16.0)','两端已检查','先拒绝缺少外括号的记录。'],['移除外括号','line.substring(1, line.length() - 1)','Coverage 12 45 16.0','最后一个字段现在能作为数值读取。'],['逐项解析','s.next(); s.nextInt(); s.nextInt(); s.nextDouble();','Coverage、12、45、16.0','方法次序要和写出的约定匹配。']),
'若直接用默认按空白分隔的 Scanner 读取原文，最后一项为什么可能无法用 nextDouble 取得？','右括号和数字连在一起','在本题格式里要先处理末尾标点。','16.0 不属于小数','16.0 本身能按 double 读取。','字符串一定不能当作输入源','Scanner 可以接收一段字符串。','看最后一处空格之后到底有哪些字符。'),
R('静态入口把文本还原成另一份实例',
'下面使用一个只针对已知格式的简化静态方法。先取得去掉括号的正文，用 Scanner 依次取标签、两个整数和半径，最后返回 new Coverage。这里的输入就是程序刚刚按同一格式写出的正确文本。|另建出来的圆拥有相同字段值，打印的文字也一样。但这是另一次 new 得到的对象，所以两份引用直接用 == 比较时，应当得到不同于文字内容比较的结果。|注意本节并没有为 Coverage 定义内容相等的 equals，这一小步只比较两段字符串是否相同。',
J(`Coverage a = new Coverage(12, 45, 16);
String line = a.toString();
Coverage b = Coverage.parse(line);
System.out.println(b);
System.out.println(a == b);
System.out.println(a.toString().equals(b.toString()));`,'',simple),
'(Coverage 12 45 16.0)\nfalse\ntrue','b 是按文字创建的另一实例。引用身份不同，按本课格式写出来的字符串相同。','第二句话比较对象引用，第三句才比较文字。','数一数创建 a 与 parse 内部的 new Coverage。'),
F('在解析入口拦住错误标签和多出来的项',
'把外部输入视为可能有问题的数据。主程序已经检查首尾括号，并把内部文字交给 Scanner s。请让 read 接受完整的一条 Coverage 记录，若标签不对、数字缺失、半径为负或最后还有多余的单词，就交回 null。|使用 hasNextInt 与 hasNextDouble 在读取之前检查。double 还可能表示 NaN 或无穷大，题目要求有限半径，可用 Double.isFinite 确认。得到有效数据后再调用构造。|这样调用者就能在看到 null 时显示 INVALID，而不会继续向一个没有来源的目标请求面积。',
`static Coverage read(Scanner s) {
    if (!s.hasNext() || ⟦s.next().isEmpty()¦!s.next().equals("Coverage")⟧) return null;
    if (!s.hasNextInt()) return null;
    int x = s.nextInt();
    if (!s.hasNextInt()) return null;
    int y = s.nextInt();
    if (!s.hasNextDouble()) return null;
    double r = s.nextDouble();
    if (!Double.isFinite(r) || r < 0⟦¦ || s.hasNext()⟧) return null;
    return new Coverage(x, y, r);
}`,
[['(Line 12 45 16)','INVALID'],['(Coverage 12 45 16)','(Coverage 12 45 16.0)'],['(Coverage 0 2 5 extra)','INVALID'],['(Coverage 1 2 -1)','INVALID'],['(Coverage 1)','INVALID'],['(Coverage 0 0 NaN)','INVALID']],
'第一个单词必须 equals("Coverage")。取完三个值以后，若 s.hasNext() 仍然为真，就应拒绝多余内容。','只有标签、类型、数值与结束位置都满足格式，才创建真正的 Coverage。',s=>J(`String line = in.nextLine();
Coverage c = null;
if (line.startsWith("(") && line.endsWith(")")) {
    try (Scanner tokens = new Scanner(line.substring(1, line.length() - 1))) {
        tokens.useLocale(java.util.Locale.ROOT);
        c = read(tokens);
    }
}
System.out.println(c == null ? "INVALID" : c.toString());`,s,base),'输入一整行带括号的记录，只补全 read(Scanner s)'),
C('一旦圆心也写成对象，原来的读取顺序还能用吗',
'本例进一步提出 ~(Coverage (Location 12 45) 16.0)~。这里圆心又有自己的括号和类型标签。直接套用旧的 nextInt 会先碰到 (Location 这段文字，无法把它当成横坐标。|如果还要同时支持方形、点和多层嵌套，就应该明确描述每种记录如何开始、在哪结束、遇到新标签怎样选择相应解析规则。程序需要跟着层次完成解析，复杂度很快上升。|下一节会演示 Java 的对象流怎样恢复自己刚写出的嵌套结构。两种方式各有使用条件。人需要直接阅读或跨语言处理时，明确的文本格式仍然很有价值。',
P('(Coverage 12 45 16.0)','(Coverage (Location 12 45) 16.0)',['固定三个数值','圆心带自己的标签与边界']),
'为什么右边的记录不能直接交给只读原格式的简单解析器？','标签后出现嵌套的 Location 记录，后续结构不同','要先识别 Location，再处理它自己的边界。','因为半径 16.0 超出 int 上限','半径本来就用 double。','任何文字都不可能恢复对象','只要格式明确定义并正确解析，就能按资料重新创建。','先读 Coverage 后面的第一段文字。')
],
[J(file+`
Coverage first = new Coverage(12, 45, 16.0);
try (PrintWriter out = new PrintWriter(f, "UTF-8")) {
    out.println(first);
}
try (Scanner reader = new Scanner(f, "UTF-8")) {
    Coverage restored = Coverage.parse(reader.nextLine());
    System.out.println(restored);
    System.out.println("直径 " + 2 * restored.getRadius());
    System.out.println(first == restored);
}`,'',simple,'throws'),'','(Coverage 12 45 16.0)\n直径 32.0\nfalse',
[['out.println(first)','把对象写成约定的文字','PrintWriter 使用 Coverage.toString 取得记录。'],['Coverage.parse','从文件中的一行重建','静态方法拆出数值，再让构造方法初始化一份新对象。'],['first ==','最后核对身份','读回资料一致，实例本身不同。']],
['如果把创建时的半径改为 4.5，读回后的直径为多少？',['4.5','9.0','20.0'],1,'解析恢复 double，乘二得到 9.0。'],'把横纵坐标换成一正一负，再核对文件预览与控制台。如果故意把静态 parse 中的 x 和 y 调换，哪一行先出现差异？'],
['完成一次圆的文本往返。把输入创建成 Coverage，按 (Coverage x y radius) 写入 mydata.txt。关闭后重新读取一行，在 parse 里按相同顺序恢复。打印重建后的圆和它的直径。题中输入保证合法。','两个整数坐标和非负半径，半径为整数或半整数，数值绝对值不超过 100。文件中只保留一条圆记录。控制台第二行只打印直径。',
J(file+`
in.useLocale(java.util.Locale.ROOT);
Coverage c = new Coverage(in.nextInt(), in.nextInt(), in.nextDouble());
try (PrintWriter out = new PrintWriter(f, "UTF-8")) {
    out.println(c);
}
try (Scanner reader = new Scanner(f, "UTF-8")) {
    Coverage saved = Coverage.parse(reader.nextLine());
    System.out.println(saved);
    System.out.println(⟦saved.getRadius()¦2 * saved.getRadius()⟧);
}`,'',simple.replace('return new Coverage(x, y, r);','return new Coverage(⟦y, x¦x, y⟧, r);'),'throws'),
[['12 45 16','(Coverage 12 45 16.0)\n32.0','示例记录','保留 x 在 y 前。','(Coverage 12 45 16.0)'],['-4 2 1.5','(Coverage -4 2 1.5)\n3.0','负坐标与半整数','文件只要一行。','(Coverage -4 2 1.5)'],['0 0 0','(Coverage 0 0 0.0)\n0.0','半径为零','坐标与半径类型不同。','(Coverage 0 0 0.0)']],
['沿写入格式定位每项含义，坐标先 x 再 y。','parse 创建新圆时构造实参顺序与读取顺序保持一致。','用 2 * saved.getRadius() 计算直径，文件只写 c 这一项。'],
['为什么 parse 可以设计成 Coverage 的静态方法？',['必须先创建一个空圆才能接收请求','解析开始时只有文字，可以直接从类型入口构造出新对象','静态方法不能返回对象'],1,'类名调用不依赖已有 Coverage 实例。']],
['讲清楚从文件里的一行文字到一份可以调用 getRadius 的 Coverage 要经过哪些环节。','按编码读取整行，核对括号与 Coverage 标签，按次序解析两个 int 和一个 double，检查范围及末尾，再传入匹配的构造方法。得到非空对象后才可以调用它的查询。',['能让输出与解析使用同一格式','能处理外括号与字段类型','能区分资料一致与对象身份'],
[['所有 toString 都能自动反向解析吗？','不能。任意描述文字可能丢掉信息，也可能随展示需要改变。这里是专门约定好一套格式并自行提供相应解析。'],['为什么有时读文件的 Scanner 和拆字段的 Scanner 同时出现？','前者以文件为输入，负责按行取内容。后者只接收这一行去掉外括号后的文字，负责把它分成几个有类型的字段。']]],{textFile:true}
)

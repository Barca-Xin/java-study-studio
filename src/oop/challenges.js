import {challenge,J} from './kit.js'
import {swing} from './swing.js'
const maxCode=`interface Largest<T extends Comparable<T>> {
    T max();
}
class Scores<T extends Comparable<T>> implements Largest<T> {
    private ArrayList<T> values;
    Scores(ArrayList<T> values) { this.values = values; }
    @Override
    public T max() {
        T best = values.get(0);
        ⟦// 依次比较并维护最大项¦for (T x : values) {
            if (x.compareTo(best) > 0) best = x;
        }⟧
        return best;
    }
}`
export const challenges=[
challenge(1,'1.22','按行打印一张座位编号表',
'教室一共有 n 排，第 i 排有 i 个位置。按从前到后、每排从左到右的次序给位置连续编号，从 1 开始。输入还会给出一个暂时停用的编号，把这个位置显示为 X。它仍然占用原编号。最后另起一行输出可用座位总数。',
'输入 n（1 到 9）和停用号 k（0 到 60），0 或超出实际范围表示没有停用。每排一行，编号之间只有一个空格。最后一行只有可用数量。',
J(`int n = in.nextInt(), k = in.nextInt();
int number = 0, available = 0;
⟦// 先画出 n 为 3 的三排，再写两层循环。¦for (int row = 1; row <= n; row++) {
    for (int col = 1; col <= row; col++) {
        if (col > 1) System.out.print(" ");
        number++;
        if (number == k) System.out.print("X");
        else {
            System.out.print(number);
            available++;
        }
    }
    System.out.println();
}⟧
System.out.println(available);`),
[['3 3','1\n2 X\n4 5 6\n5','中间停用，后面不改编号'],['1 1','X\n0','唯一位置停用'],['1 0','1\n1','不安排停用'],['4 10','1\n2 3\n4 5 6\n7 8 9 X\n9','最后一项停用'],['2 8','1\n2 3\n3','超出范围'],['5 11','1\n2 3\n4 5 6\n7 8 9 10\nX 12 13 14 15\n14','两位数与行首停用']],
['在外层循环前准备两个不同的计数。总编号每格都增加，可用计数只在打印数字时增加。','外层控制排号，内层从 1 到当前排号。每排开始时，只重置列号。','在 col > 1 时先打印一个空格。内层结束后换行，所有排结束才输出可用总数。'],
'乘法表与座位表有相同的三角形结构。这次还要在两层循环之间区分哪些值应在每排重置，哪些必须跨排保留。'),
challenge(2,'2.8','安排两份会议日期，保留独立备份',
'两场会议最初共用同一天的日期对象。第一场通过现有日期引用改到新的一天，所以第二场也应看到这次修改。随后第二场单独换一份日期，第一场保留前一次改变。还需一份从头到尾不受影响的原日期备份。',
'输入原日、月、年、共同的新日、第二场最终的日，日期均有效且不跨月。第一行打印共同修改后的两场日期，空格隔开。第二行依次打印第一场、第二场、原备份，格式同为日-月-年。',
J(`int day = in.nextInt(), month = in.nextInt(), year = in.nextInt();
int sharedDay = in.nextInt(), secondDay = in.nextInt();
DateNote first = new DateNote(day, month, year);
DateNote second = ⟦new DateNote(day, month, year)¦first⟧;
DateNote backup = ⟦first¦new DateNote(day, month, year)⟧;
first.setDay(sharedDay);
System.out.println(first.text() + " " + second.text());
⟦second.setDay(secondDay);¦second = new DateNote(secondDay, month, year);⟧
System.out.println(first.text() + " " + second.text() + " " + backup.text());`,'',`class DateNote {
    private int day, month, year;
    DateNote(int d, int m, int y) { day = d; month = m; year = y; }
    void setDay(int day) { this.day = day; }
    String text() { return day + "-" + month + "-" + year; }
}`),
[['7 7 2027 22 5','22-7-2027 22-7-2027\n22-7-2027 5-7-2027 7-7-2027','共享后再分开'],['1 1 2026 1 22','1-1-2026 1-1-2026\n1-1-2026 22-1-2026 1-1-2026','第一次未变化仍须独立替换'],['3 6 2024 8 8','8-6-2024 8-6-2024\n8-6-2024 8-6-2024 3-6-2024','最后日期相同，原日期保留'],['29 2 2024 14 1','14-2-2024 14-2-2024\n14-2-2024 1-2-2024 29-2-2024','闰日备份']],
['先画两条箭头指向第一份对象，再单独画一份备份。','共同修改通过 first.setDay 影响同一个目标。备份必须在修改前创建。','最后给 second 重新赋一个新对象，不能继续通过它修改先前的共享记录。'],
'区分数组格子、对象字段、形参时，也可以先标出赋值左侧，再画出真正发生变化的那条箭头。'),
challenge(3,'3.7','给两个圆编号并检查覆盖范围',
'使用静态计数器依次给两个圆发号，从 1 开始。第一个圆只给半径，圆心在坐标原点。第二个圆给圆心和半径。对同一个目标点分别报告圆的编号、是否包含此点，最后输出两圆中有几个包含它。圆周也算。',
'六个整数，依次是第一个半径、第二个圆心 x 与 y、第二个半径、目标 x 与 y。半径非负，所有值绝对值不超过 1000。前两行每行编号和布尔值，最后一行数量。',
J(`Zone a = new Zone(in.nextInt());
Zone b = new Zone(in.nextInt(), in.nextInt(), in.nextInt());
int x = in.nextInt(), y = in.nextInt();
boolean left = a.contains(x, y), right = b.contains(x, y);
System.out.println(a.getId() + " " + left);
System.out.println(b.getId() + " " + right);
System.out.println((left ? 1 : 0) + (right ? 1 : 0));`,'',`class Zone {
    private static int next = 1;
    private int id, cx, cy, radius;
    Zone(int radius) {
        ⟦// 为坐标原点的圆补齐字段¦id = next++;
        this.radius = radius;⟧
    }
    Zone(int x, int y, int radius) {
        ⟦// 保存位置、半径和独立编号¦id = next++;
        cx = x;
        cy = y;
        this.radius = radius;⟧
    }
    int getId() { return id; }
    boolean contains(int x, int y) {
        ⟦return false;¦int dx = x - cx, dy = y - cy;
        return dx * dx + dy * dy <= radius * radius;⟧
    }
}`),
[['5 3 4 0 3 4','1 true\n2 true\n2','原点圆周与零半径圆心'],['1 5 6 3 6 7','1 false\n2 true\n1','只在第二个圆内'],['2 -4 0 1 2 0','1 true\n2 false\n1','只在第一圆周'],['1 2 3 1 10 10','1 false\n2 false\n0','两个圆都不含目标'],['0 0 0 0 0 0','1 true\n2 true\n2','重合原点']],
['两个构造中都让本圆的 id 领取 next 的当前号，再推进下一号。','单参数版本的两个中心坐标可保持 int 默认零值。显式的半径必须写到字段。','把目标相对本圆的两项差分别平方后相加，再与半径平方比较。'],
'共享编号、独立字段和重载构造各自负责不同信息。移动或换一个圆时，包含判断仍要从当前对象读取圆心。'),
challenge(4,'4.7','把工作证的三种创建方式合在一起',
'父类负责姓名和编号，子类增加团队。支持一份完全默认的 Visitor 0 Tide、一份给姓名和编号的默认 Tide，以及完整的三项资料。调用同一个 describe 方法输出三行，复用父类已经规定的编号格式。',
'输入姓名、整数编号、团队三个单词。每行按“[编号] 姓名 / 团队”显示，方括号和斜杠使用半角。',
J(`String name = in.next();
int id = in.nextInt();
String team = in.next();
Creator a = new Creator();
Creator b = new Creator(name, id);
Creator c = new Creator(name, id, team);
System.out.println(a.describe());
System.out.println(b.describe());
System.out.println(c.describe());`,'',`class Member {
    private String name;
    private int id;
    Member(String name, int id) { this.name = name; this.id = id; }
    public String describe() { return "[" + id + "] " + name; }
}
class Creator extends Member {
    private String team;
    Creator() { this(⟦"?", -1¦"Visitor", 0⟧); }
    Creator(String n, int id) { this(n, id, ⟦"?"¦"Tide"⟧); }
    Creator(String n, int id, String team) {
        super(n, ⟦0¦id⟧);
        ⟦// 保存团队¦this.team = team;⟧
    }
    @Override
    public String describe() {
        return ⟦team¦super.describe() + " / " + team⟧;
    }
}`),
[['Kai 21 East','[0] Visitor / Tide\n[21] Kai / Tide\n[21] Kai / East','三种入口'],['Nina 22 Tide','[0] Visitor / Tide\n[22] Nina / Tide\n[22] Nina / Tide','显式值等于默认值'],['陈 1 艺术','[0] Visitor / Tide\n[1] 陈 / Tide\n[1] 陈 / 艺术','中文字段']],
['按无参、两参、三参画出两条 this 委托。','给父类传入正确的姓名和编号，再保存本类团队。','使用 super.describe() 取得已有描述，再拼上带空格的斜杠和团队。'],
'构造委托确定每份数据从哪里获得。方法重写和 super 调用则安排哪些显示逻辑需要保留，哪些由创作者自己增加。'),
challenge(5,'5.8','给混合名册选择安全的查询路线',
'输入 n 份人员资料。P 表示普通成员，T 表示策划，S 表示创作者，G 表示插画师。按输入顺序输出每名成员的介绍和团队。只有创作者及插画师有团队，其他人员显示短横线。最后单独输出创作者和插画师的合计人数。',
'先是 n（0 至 20），接 n 组身份与姓名。每人一行，格式为“身份文字 姓名 团队”。S 的团队 Tide，G 的团队 North。零份资料只输出 0。',
J(`int n = in.nextInt(), total = 0;
for (int i = 0; i < n; i++) {
    Member p = make(in.next(), in.next());
    String place = "-";
    ⟦// 只向属于创作者的资料查询团队并计数¦if (p instanceof Creator) {
        Creator s = (Creator) p;
        place = s.team();
        total++;
    }⟧
    System.out.println(⟦p.name¦p.info()⟧ + " " + place);
}
System.out.println(total);`,`static Member make(String code, String name) {
    if (code.equals("G")) return new Illustrator(name);
    if (code.equals("S")) return new Creator(name, "Tide");
    if (code.equals("T")) return new Planner(name);
    return new Member(name);
}`,`class Member {
    protected final String name;
    Member(String name) { this.name = name; }
    public String info() { return "人员 " + name; }
}
class Creator extends Member {
    private final String place;
    Creator(String name, String place) { super(name); this.place = place; }
    String team() { return place; }
    @Override
    public String info() { return "创作者 " + name; }
}
class Illustrator extends Creator {
    Illustrator(String n) { super(n, "North"); }
    @Override
    public String info() { return "插画师 " + name; }
}
class Planner extends Member {
    Planner(String n) { super(n); }
    @Override
    public String info() { return "策划 " + name; }
}`),
[['4 P A S B G C T D','人员 A -\n创作者 B Tide\n插画师 C North\n策划 D -\n2','四条实际分支'],['0','0','空名单'],['2 G Bo S Bo','插画师 Bo North\n创作者 Bo Tide\n2','同名与不同层次'],['2 T Wu P Li','策划 Wu -\n人员 Li -\n0','全是其他人员']],
['共同的介绍直接发出 p.info 请求，避免自己重复一份类型判断树。','只有需要团队信息时才检查 p instanceof Creator。','通过判断后将 p 转为 Creator，再取得团队并增加总数。插画师也能通过这个检查。'],
'共同操作用动态绑定解决，专门操作再用明确的类型检查，能减少不必要的转型。'),
challenge(6,'6.6','为不同图形统一生成面积清单',
'共有圆和正方形两种图形。Measure 接口给出 area 约定，抽象 Shape 统一保存名称并提供不可重写的格式化方法。请给具体类补齐公式，再通过一个共同入口输出两行明细和一行总面积。使用原始面积先求和，再统一保留两位小数。',
'输入两个 0 至 100 的整数，先为圆的半径，再为正方形边长。输出“圆 数字”“正方形 数字”“合计 数字”各一行，数值保留两位小数。',
J(`Shape a = new Circle(in.nextInt());
Shape b = new Square(in.nextInt());
a.report();
b.report();
System.out.printf(java.util.Locale.ROOT, "合计 %.2f%n", ⟦0.0¦a.area() + b.area()⟧);`,'',`interface Measure {
    double area();
}
abstract class Shape implements Measure {
    private final String name;
    Shape(String name) { this.name = name; }
    public final void report() {
        System.out.printf(java.util.Locale.ROOT, "%s %.2f%n", name, area());
    }
}
class Circle extends Shape {
    private double r;
    Circle(double r) { super("圆"); this.r = r; }
    @Override
    public double area() { return ⟦0¦Math.PI * r * r⟧; }
}
class Square extends Shape {
    private double side;
    Square(double side) { super("正方形"); this.side = side; }
    @Override
    public double area() { return ⟦0¦side * side⟧; }
}`),
[['2 3','圆 12.57\n正方形 9.00\n合计 21.57','不同公式共用格式'],['0 5','圆 0.00\n正方形 25.00\n合计 25.00','零半径'],['3 0','圆 28.27\n正方形 0.00\n合计 28.27','零边长'],['1 1','圆 3.14\n正方形 1.00\n合计 4.14','单位面积']],
['共有的 report 已经能调用 area，不必在子类一遍遍重写输出。','圆面积为 Math.PI 乘半径平方。正方形面积为边长平方。','主程序直接相加两个 Shape 引用取得的 area 结果，把它交给已有的 printf 格式。'],
'接口给出共同请求，父类保存名称和控制显示流程，具体类各自回答面积。可以尝试再加入一个三角形。'),
challenge(7,'7.8','给报名批次制作逐条错误报告',
'每一项报名数量都必须是 1 到 30 的整数。不能解析为 int 时打印 FORMAT。可以解析但超出范围时抛出自定义的 SeatException，并从捕获位置打印 RANGE 和原值。正确时打印 OK 和数量。每项独立处理，最后打印完成总数和通过总数。',
'先输入条数 n（0 至 30），再输入 n 个不含空格的单词。每条结果一行，最后一行两个整数中间一个空格。',
J(`int n = in.nextInt(), finished = 0, accepted = 0;
for (int i = 0; i < n; i++) {
    String token = in.next();
    try {
        int size = parseSeats(token);
        System.out.println("OK " + size);
        ⟦// 更新成功次数¦accepted++;⟧
    } catch (NumberFormatException e) {
        ⟦// 提示格式问题¦System.out.println("FORMAT");⟧
    } catch (SeatException e) {
        ⟦// 报告超出范围的原值¦System.out.println("RANGE " + e.getMessage());⟧
    } finally {
        ⟦// 无论哪条路线都完成一份¦finished++;⟧
    }
}
System.out.println(finished + " " + accepted);`,`static int parseSeats(String text) throws SeatException {
    int n = Integer.parseInt(text);
    ⟦// 检查 1 到 30 的范围¦if (n < 1 || n > 30) throw new SeatException(n);⟧
    return n;
}`,`class SeatException extends Exception {
    SeatException(int invalid) { super(String.valueOf(invalid)); }
}`),
[['5 0 1 1.5 30 31','RANGE 0\nOK 1\nFORMAT\nOK 30\nRANGE 31\n5 2','两端边界与不同失败'],['3 -9 bad 2','RANGE -9\nFORMAT\nOK 2\n3 1','失败以后继续处理'],['0','0 0','空批次'],['2 2147483648 +07','FORMAT\nOK 7\n2 1','整数上溢与正号'],['2 1 30','OK 1\nOK 30\n2 2','最小与最大合法数量']],
['先解析字符串，不符合 int 表示时让 NumberFormatException 交给循环内部对应处理。','解析后再执行范围判断。SeatException(n) 已把出错数值保存为消息。','正常结果之后增加 accepted。每份输入各自的 finally 增加 finished。'],
'让每一条记录有自己的 try 和 catch，既能保证后续资料继续处理，又能把必做的统计放在统一的离开位置。'),
challenge(8,'8.8','一份泛型算法为两组资料找最大值',
'读取一组整数和一组小写英文字母单词，分别放入参数化列表。用同一份 Scores<T> 在每组中找最大项。整数按数值比较，单词按 String 的自然顺序比较。两组可以分别为空。空组显示 EMPTY。',
'先给整数个数 n 和 n 个有符号整数，再给单词个数 m 和 m 个单词。n、m 均为 0 到 50。第一行输出最大整数，第二行输出按自然顺序最大的单词。',
J(`int n = in.nextInt();
ArrayList<Integer> values = new ArrayList<>();
for (int i = 0; i < n; i++) values.add(in.nextInt());
int m = in.nextInt();
ArrayList<String> words = new ArrayList<>();
for (int i = 0; i < m; i++) words.add(in.next());
⟦// 分别判断空表，再把实际列表交给同一份实现¦if (values.isEmpty()) System.out.println("EMPTY");
else System.out.println(new Scores<Integer>(values).max());
if (words.isEmpty()) System.out.println("EMPTY");
else System.out.println(new Scores<String>(words).max());⟧`, '', maxCode),
[['5 14 22 17 31 25 4 a c j h','31\nj','采样值与字符'],['3 -8 -3 -5 2 zebra apple','-3\nzebra','全负数与首个单词'],['0 3 a aa aaa','EMPTY\naaa','前缀相同时由后续字符决定'],['2 40 4 0','40\nEMPTY','第二组为空'],['0 0','EMPTY\nEMPTY','两组均为空'],['1 -1 1 only','-1\nonly','各有一项']],
['对两个列表分别检查 isEmpty，没有首项时不要调用 max。','泛型实现已有第一个真实元素作起点。逐项比较，候选 compareTo(best) > 0 时替换。','两次调用分别使用 Scores<Integer> 和 Scores<String>，不必把整数当字符串来比较。'],
'同一份循环依赖 Comparable 的比较能力。注意单词按自然顺序比较，并非只看长度。把空输入放在调用前单独处理。'),
challenge(9,'9.4','把圆形测量记录写入文件再验收',
'将 n 份圆形测量资料按输入次序写入 UTF-8 文件 mydata.txt，每条使用 (Circle x y radius) 格式，半径按整数保存。关闭后从该文件读回，逐行打印真实的原始记录，最后打印记录数和半径总和。提交同时检查实际文件。只使用本次练习目录。',
'输入 n（0 到 8），接 n 组三个整数 x、y、r。坐标绝对值不超过 100，半径在 0 至 100 之间。文件中不加汇总。控制台最后一行输出记录数、空格、半径合计。',
J(`int n = in.nextInt();
File file = new File(System.getProperty("lab.dir", "."), "mydata.txt");
try (PrintWriter writer = new PrintWriter(file, "UTF-8")) {
    for (int i = 0; i < n; i++) {
        Circle c = new Circle(in.nextInt(), in.nextInt(), in.nextInt());
        ⟦// 让 writer 使用 c 的文字表示¦writer.println(c);⟧
    }
}
int count = 0, total = 0;
try (Scanner reader = new Scanner(file, "UTF-8")) {
    while (reader.hasNextLine()) {
        String line = reader.nextLine();
        Circle saved = Circle.parse(line);
        ⟦// 显示每条，并累计读回的半径¦System.out.println(line);
        count++;
        total += saved.radius;⟧
    }
}
System.out.println(count + " " + total);`,'',`class Circle {
    private int x, y;
    final int radius;
    Circle(int x, int y, int r) { this.x = x; this.y = y; radius = r; }
    @Override
    public String toString() {
        return ⟦"(Circle 0 0 0)"¦"(Circle " + x + " " + y + " " + radius + ")"⟧;
    }
    static Circle parse(String line) {
        try (Scanner fields = new Scanner(line.substring(1, line.length() - 1))) {
            fields.next();
            return new Circle(fields.nextInt(), fields.nextInt(), fields.nextInt());
        }
    }
}`,'throws'),
[['2 10 20 30 1 2 3','(Circle 10 20 30)\n(Circle 1 2 3)\n2 33','两条原始记录','文件只存两行圆。','(Circle 10 20 30)\n(Circle 1 2 3)'],['0','0 0','文件存在且为空','零条也应先创建文件。',''],['1 -2 0 4','(Circle -2 0 4)\n1 4','保留负坐标','半径为整数形式。','(Circle -2 0 4)'],['2 0 5 0 1 1 0','(Circle 0 5 0)\n(Circle 1 1 0)\n2 0','计数与半径和独立','两个半径均为零。','(Circle 0 5 0)\n(Circle 1 1 0)']],
['先组合 Circle.toString 的三项数字。这里按照题面约定半径是整数。','写入循环使用 writer.println(c)，不要误送给 System.out。','每读回一条，显示原始 line，增加 count 并把 saved.radius 加入 total。'],
'核对同一份记录的写出与读回方向。文件只保留原始资料，汇总是读取之后计算的展示结果。',{textFile:true}),
challenge(10,'10.6','让同一块面板响应两次登记',
'在事件派发线程上组装已有的主面板，保留一只按钮和两个标签。按钮每次接收当前输入。CANCEL 表示取消，BLANK 代表空白，二者都不改已有姓名与次数。合法输入将登记次数加一，并把标签刷新为当前姓名。连续测试两次，分别输出次数和姓名，初始姓名为“未登记”。',
'输入两个不含空格的姓名或标志，空格分隔。每次按钮动作后输出一行，次数与当前姓名之间一个空格。最后保留本次面板预览。',
swing(`JPanel panel = new JPanel(new FlowLayout(FlowLayout.CENTER, 14, 24));
JLabel count = new JLabel("0");
JLabel status = new JLabel("未登记");
JButton button = new JButton("登记");
panel.add(count);
panel.add(status);
panel.add(button);
button.addActionListener(e -> {
    String word = e.getActionCommand();
    ⟦// 忽略取消和空白，其余输入需要更新两份标签¦if (word.equals("CANCEL") || word.equals("BLANK")) return;
    int next = Integer.parseInt(count.getText()) + 1;
    count.setText(String.valueOf(next));
    status.setText(word);⟧
});
for (String word : names) {
    button.setActionCommand(word);
    button.doClick(0);
    System.out.println(count.getText() + " " + status.getText());
}
preview(panel, 390, 90);`,'','String[] names = {in.next(), in.next()};','names','String[] names'),
[['Alice Bob','1 Alice\n2 Bob','连续更新原标签'],['CANCEL Lin','0 未登记\n1 Lin','取消后仍可继续'],['Mei BLANK','1 Mei\n1 Mei','空输入不能抹去姓名'],['BLANK CANCEL','0 未登记\n0 未登记','两次没有有效输入'],['陈宁 陈宁','1 陈宁\n2 陈宁','同名也有两次有效动作']],
['判断当前 word 是否等于 CANCEL 或 BLANK，成立时直接从监听器返回。','从 count.getText() 得到字符串，转为 int 加一，再把结果转回字符串。','只修改当前 count 与 status 两个标签，让后一次操作能看到前一次的状态。'],
'控件是有状态的对象。事件处理每次使用已有标签，临时输入可以被拒绝，主要状态不必重新创建。',{previewFile:true})
]
for(const q of challenges)for(const [i,c] of q.cases.entries()){
 if(q.textFile){c.textFile=true;c.file=q.tests[i][4]}
 if(q.previewFile)c.previewFile=true
}

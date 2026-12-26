import {db} from './next/db.js'
import {J,variants} from './next/shared.js'
function task(ch,title,link,desc,format,body,cases,hints,insight){
 const [starter,answer]=variants(body)
 return {ch,id:'R'+ch,title,link,short:'独立挑战',time:ch<5?12:ch<10?25:35,goal:desc,brief:desc,format,starter,answer,hints,insight,cases:cases.map(([input,out,what])=>({input,out,what})),challenge:true}
}
export const challenges=[
task(1,'为自习室做一张余座牌','1.3','阅览室开始有 26 个空位，先来了 8 人，又离开 3 人。请用一个变量保存每次变化。第一行显示“空位”紧接最终数量，第二行显示“开放中”。','没有输入。用前面学过的输出方法控制行数，文字与数字之间不加空格。',
J(`int seats = 26;
⟦// 更新变量后，按指定格式打印¦seats = seats - 8;
seats = seats + 3;
System.out.print("空位");
System.out.println(seats);
System.out.println("开放中");⟧`),
[['','空位21\n开放中','更新顺序与换行']],
['有人来，空位减少。有人离开，空位增加。','只在第一次声明时写 int。','先 print 文字，再用 println 打印变量并换行。'],'试着把初始值改成 30。若你在最后一行写死了数字，结果就不会跟着变化。'),
task(2,'给录音切段','2.3','一段录音有 s 秒。按 60 秒一段切分，录音室按每个完整分钟收 3 元，剩余每秒收 1 角。分别计算完整分钟、剩余秒数、合计角数。','输入整数 s（0 到 100000）。分三行输出完整分钟、剩余秒数、总价（角）。1 元等于 10 角。',
J(`int seconds = in.nextInt();
⟦// 拆分时间，统一单位后计算¦int minutes = seconds / 60;
int part = seconds % 60;
System.out.println(minutes);
System.out.println(part);
System.out.println(minutes * 30 + part);⟧`),
[['125','2\n5\n65','完整分钟与余秒'],['60','1\n0\n30','恰好换一分钟'],['59','0\n59\n59','不到一分钟'],['0','0\n0\n0','没有录音'],['3600','60\n0\n1800','一小时']],
['先写出每个输出的单位。','分钟和余秒分别用除法和取余计算。','每分钟用 30 角计算，然后加余秒。'],'试试 59 秒和 60 秒，按这里的约定，价格跨过一分钟会突然变低。若这种定价不合理，需要先重新确认需求。'),
task(3,'分配晚上开放的机房','3.3','机房规定，预约者可以在 8 至 21 点进入。没有预约时，只有助教能在 8 至 17 点进入。其他情况输出 DENY。可进入时，18 点以前输出 DAY，18 点及以后输出 NIGHT。','三个整数，依次为小时 0 到 23、预约标记和助教标记。标记 1 表示是，0 表示否。两个区间均包含端点。',
J(`int hour = in.nextInt();
int reserved = in.nextInt();
int assistant = in.nextInt();
⟦// 先判断能否进入，再区分时段¦boolean normal = reserved == 1 && hour >= 8 && hour <= 21;
boolean extra = assistant == 1 && hour >= 8 && hour <= 17;
if (!(normal || extra)) System.out.println("DENY");
else if (hour < 18) System.out.println("DAY");
else System.out.println("NIGHT");⟧`),
[['18 1 0','NIGHT','夜间起点'],['17 0 1','DAY','助教最后一小时'],['18 0 1','DENY','无预约夜间'],['21 1 1','NIGHT','预约上界'],['7 1 1','DENY','提前到达'],['9 0 0','DENY','没有资格']],
['逐项列出预约和助教的可用时段。','能进入的条件是两项中的任意一项成立。','先处理不能进入的情形，再判断小时是否小于 18。'],'把“能否进入”和“显示哪种时段”分开。这样即使两种身份同时成立，也只产生一个结果。'),
task(4,'连续学习的最长纪录','4.3','输入若干天的阅读分钟数。每天达到 20 分钟才达标。求连续达标天数的最长纪录，遇到不达标的一天就中断连续计数。','先输入 n（0 至 100），再输入 n 个非负整数。只输出最长连续天数，没有达标日输出 0。',
J(`int n = in.nextInt();
int best = 0;
int current = 0;
for (int i = 0; i < n; i++) {
    int value = in.nextInt();
    ⟦// 更新这一次连续长度和历史最长长度¦if (value >= 20) current++;
    else current = 0;
    if (current > best) best = current;⟧
}
System.out.println(best);`),
[['7 20 22 8 30 40 21 0','3','中间最长'],['4 0 20 20 20','3','结尾最长'],['0','0','空数据'],['4 1 2 3 4','0','没有达标'],['5 21 0 21 0 22','1','间断']],
['current 表示到当前这一天为止的连续长度。','不达标时清空 current，不能同时清空 best。','每一轮更新 current 以后都要再检查 best，不要等下次中断。'],'只在中断时更新 best 会漏掉末尾那一段。检查输入按达标日结束的情况。'),
task(5,'比较相邻两天的变化','5.5','一周内的借阅量可能升也可能降。找出较前一天增长最多的那一天，输出日期编号与增长量。只考虑正增长，若并列保留最早的一天。','输入 n（0 至 31）及 n 个非负整数，不超过 100000。第 1 天没有前一天。用一个空格连接两个结果，若没有增长则输出 NONE。',
J(`int n = in.nextInt();
int[] a = new int[n];
for (int i = 0; i < n; i++) a[i] = in.nextInt();
⟦// 从第二项开始，记录最佳正差和日期¦int day = -1, best = 0;
for (int i = 1; i < n; i++) {
    int change = a[i] - a[i - 1];
    if (change > best) {
        day = i + 1;
        best = change;
    }
}
if (day == -1) System.out.println("NONE");
else System.out.println(day + " " + best);⟧`),
[['5 5 9 1 8 10','4 7','低谷后最大增长'],['3 2 6 10','2 4','并列最早'],['0','NONE','空数组'],['1 20','NONE','只有一天'],['4 8 7 7 1','NONE','没有正增长']],
['第一个可以和前一天比较的是下标 1。','增长量为 a[i] - a[i - 1]。','只有严格大于当前 best 才改写 day。'],'最高值和最大增长是两个问题。把原数据转换成相邻差值，再在差值里查找峰值。'),
task(6,'解析一条会议室标签','6.6','写一个 parse 方法，处理一行“楼号/房间号”。楼号必须是两个大写英文字母，房间号必须恰好三位英文数字。合法时输出例如 AB-007，其他情况输出 INVALID。','输入一行长度不超过 40，允许整个标签首尾有普通空格，内部不允许，保留前导零。请用方法处理校验。',
J('System.out.println(parse(in.nextLine()));',`static String parse(String input) {
    ⟦return "INVALID";¦String s = input.trim();
    if (s.length() != 6 || s.charAt(2) != '/') return "INVALID";
    for (int i = 0; i < 2; i++) {
        char c = s.charAt(i);
        if (c < 'A' || c > 'Z') return "INVALID";
    }
    for (int i = 3; i < 6; i++) {
        char c = s.charAt(i);
        if (c < '0' || c > '9') return "INVALID";
    }
    return s.substring(0, 2) + "-" + s.substring(3);⟧
}`),
[[' AB/007 ','AB-007','外部空格'],['ab/007','INVALID','楼号格式'],['AB/12','INVALID','缺一位'],['ZZ/0A2','INVALID','中间有字母'],['TT/999','TT-999','三位数字'],['Z','INVALID','先检查长度']],
['去掉首尾空格后，合法标签的总长度应该是多少？','先判断长度，再读位置 2。','逐位检查前两位字母和最后三位数字，不要把房间号转为 int。'],'若长度检查晚于 charAt，短输入会先触发越界。把便宜且能保护后续访问的条件放在前面。'),
task(7,'把积分转给另一张卡','7.3','甲乙两张卡的积分均需保持在 0 至 100。甲向乙转移 n 点。只有 n 为正、甲足够且乙不会超容量才整笔成功。失败时两张卡的积分都必须保持不变。','输入甲初始积分、乙初始积分和 n。初值合法，n 是 int。第一行打印 true 或 false，第二行用空格分隔转移后的甲、乙积分。',
J(`Card a = new Card(in.nextInt());
Card b = new Card(in.nextInt());
System.out.println(a.give(b, in.nextInt()));
System.out.println(a.get() + " " + b.get());`,'',`class Card {
    private int points;
    Card(int initial) { points = initial; }
    int get() { return points; }
    boolean give(Card other, int n) {
        ⟦return false;¦if (n <= 0 || n > points || n > 100 - other.points) return false;
        points -= n;
        other.points += n;
        return true;⟧
    }
}`),
[['40 35 15','true\n25 50','正常转移'],['30 99 2','false\n30 99','接收者容量不足'],['5 4 6','false\n5 4','转出不足'],['20 90 10','true\n10 100','刚好装满'],['6 30 -1','false\n6 30','负数'],['0 0 0','false\n0 0','零转移']],
['在任何字段变化之前先检查双方。','同一个 Card 类的方法可以访问另一张 Card 的私有字段。','成功之后 points -= n 并执行 other.points += n。'],'用转移前后两张卡的积分和做第二道核对。和不变不足以证明一切正确，但可以发现漏记一方。'),
task(8,'找出第一个只出现一次的代号','8.3','输入一组访客代号。请找出按输入顺序最早的一位只出现过一次的访客。若所有代号都重复或没有输入，打印 NONE。','输入 n（0 至 100）和 n 个区分大小写、不含空格的代号。输出一行。',
J(`int n = in.nextInt();
Map<String, Integer> counts = new LinkedHashMap<>();
for (int i = 0; i < n; i++) {
    String id = in.next();
    ⟦// 记录频次¦counts.put(id, counts.getOrDefault(id, 0) + 1);⟧
}
⟦System.out.println("NONE");¦for (Map.Entry<String, Integer> e : counts.entrySet()) {
    if (e.getValue() == 1) {
        System.out.println(e.getKey());
        return;
    }
}
System.out.println("NONE");⟧`),
[['6 B Z A B C A','Z','第一项后来重复'],['4 A B A B','NONE','全部重复'],['4 T t A T','t','区分大小写'],['0','NONE','无人'],['1 007','007','保留编号']],
['读到第一个新代号时还不能断定后面没有重复。','先用 LinkedHashMap 按首次顺序完成所有计数。','遍历 entrySet，第一个值为 1 的键就是答案，输出以后直接 return。'],'一趟收集事实，第二趟按题意作选择。Set 单独去重无法告诉你每位出现过几次。'),
task(9,'导入测量数据并保存小结','9.4','第一行给出记录数。其后每行尝试解析一个整数，允许首尾普通空格。0 到 100 的值记为有效，其余无效。把“有效数,无效数,有效合计”写进指定文件，再读回打印。','n 范围 0 到 30。文件 inventory.txt 用 UTF-8，三个整数用英文逗号连接，不能加其他文字。错误记录不能中止整批。',
J(`Path file = Paths.get(System.getProperty("lab.dir", "."), "inventory.txt");
int n = in.nextInt();
in.nextLine();
int ok = 0, bad = 0, sum = 0;
for (int i = 0; i < n; i++) {
    String row = in.nextLine().trim();
    ⟦// 逐条验证，分类后累计¦try {
        int v = Integer.parseInt(row);
        if (v < 0 || v > 100) bad++;
        else {
            ok++;
            sum += v;
        }
    } catch (NumberFormatException e) {
        bad++;
    }⟧
}
String text = ok + "," + bad + "," + sum;
Files.write(file, Arrays.asList(text), StandardCharsets.UTF_8);
System.out.println(Files.readAllLines(file, StandardCharsets.UTF_8).get(0));`,'','','throws'),
[['4\n10\nb\n100\n101','2,2,110','格式和业务范围'],['3\n\n 0 \n-2','1,2,0','空行与零'],['0','0,0,0','零条记录'],['3\n2147483648\n1\n2','2,1,3','转换范围']],
['保证每一轮都先消费一整行。','转换失败与超出业务范围都要增加一次 bad。','写入前检查 ok + bad 是否等于 n。'],'再做一次额外试验，把所有数据替换成空行。若程序失去同步，检查有没有混用 next 和 nextLine。'),
task(10,'批量出库，一笔都不能少','10.5','现有代号 A、B 的两种库存。一份批量出库单包含多条“代号 数量”，代号可以重复。只要某个总需求超出库存或任意一条数量不为正，整笔拒绝，两个库存均不得改变。','输入 A、B 初始库存（0 至 10000）和记录数 n（1 到 50），再给 n 对代号（只出现 A 或 B）和数量（−50 至 10000）。先输出 OK 或 REJECT，再输出一行剩余 A 与 B 的数量。',
J(`int a = in.nextInt(), b = in.nextInt(), n = in.nextInt();
int needA = 0, needB = 0;
boolean ok = true;
for (int i = 0; i < n; i++) {
    String code = in.next();
    int qty = in.nextInt();
    ⟦// 先验证并合并，不要立刻扣库存¦if (qty <= 0) ok = false;
    else if (code.equals("A")) needA += qty;
    else needB += qty;⟧
}
⟦System.out.println("REJECT");¦if (ok && needA <= a && needB <= b) {
    a -= needA;
    b -= needB;
    System.out.println("OK");
} else {
    System.out.println("REJECT");
}⟧
System.out.println(a + " " + b);`),
[['5 6 3 A 2 B 3 A 1','OK\n2 3','合并重复代号'],['3 9 2 A 2 A 2','REJECT\n3 9','单条都足够但合计不足'],['2 1 2 A 1 B 2','REJECT\n2 1','不能半笔成交'],['8 6 2 A -1 B 1','REJECT\n8 6','负需求'],['7 3 1 A 7','OK\n0 3','刚好售空']],
['把一笔订单的全部需求先存起来。','记录无效标志，即使发现错误也要读完输入。','只有所有条件都满足，才同时扣减 A 和 B。'],'这是从单商品事务迁移到多商品事务。检查每一条局部需求不够，还要先合并同代号的总数。'),
task(11,'按到期日选择本周任务','11.5','找出从给定起始日算起七个自然日内到期的任务，含起始日，含第 6 天，不含第 7 天。按到期日期从早到晚排列，同日按代号自然升序。每行只打印代号，空结果打印 NONE。','先给合法 ISO 日期 start 和记录数 n（0 到 30），之后是 n 对“代号 日期”。所有日期合法，代号为大写英文字母串。',
J(`LocalDate start = LocalDate.parse(in.next());
LocalDate end = start.plusDays(7);
int n = in.nextInt();
List<Task> list = new ArrayList<>();
for (int i = 0; i < n; i++) {
    String name = in.next();
    LocalDate d = LocalDate.parse(in.next());
    ⟦// 仅保存符合时间范围的任务¦if (!d.isBefore(start) && d.isBefore(end)) list.add(new Task(name, d));⟧
}
⟦// 排序后打印¦list.sort(Comparator.comparing((Task t) -> t.due).thenComparing(t -> t.id));⟧
if (list.isEmpty()) System.out.println("NONE");
for (Task t : list) System.out.println(t.id);`,'','class Task {\n    String id;\n    LocalDate due;\n    Task(String name, LocalDate d) { id = name; due = d; }\n}'),
[['2025-12-29 3 B 2026-01-02 A 2025-12-29 C 2026-01-05','A\nB','跨年与第七天'],['2024-02-28 3 Z 2024-02-29 B 2024-02-29 A 2024-03-05','B\nZ\nA','闰日与同日排序'],['2025-01-01 0','NONE','空任务表'],['2025-01-01 2 A 2024-12-31 B 2025-01-08','NONE','两个端点之外']],
['把要找的范围写成左闭右开。','!d.isBefore(start) 且 d.isBefore(end)。','用 Comparator.comparing((Task t) -> t.due).thenComparing(t -> t.id)。'],'用同一天的两项迫使次排序生效。跨年和闰日验证了日期计算不依赖手动假设的月长。'),
task(12,'发布一份可复现的查找工具','12.1','输入升序排列的一组整数，找到第一个大于等于目标值的位置。若所有元素都更小，返回数组长度。请写成单独的 Search.java 并用导出命令验证。','先输入 n（0 到 100）和整数目标，接着 n 个非递减整数。下标从 0 开始。建议使用二分查找，先确定空数组应返回几。',
J(`int n = in.nextInt(), target = in.nextInt();
int[] a = new int[n];
for (int i = 0; i < n; i++) a[i] = in.nextInt();
System.out.println(Search.lower(a, target));`,'',`// file: Search.java
public class Search {
    public static int lower(int[] a, int target) {
        int result = a.length;
        ⟦// binary search¦int lo = 0, hi = a.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] >= target) {
                result = mid;
                hi = mid - 1;
            } else {
                lo = mid + 1;
            }
        }⟧
        return result;
    }
}`),
[['5 4 1 3 5 7 9','2','目标夹在两项之间'],['4 2 2 2 3 4','0','相同值的最左位置'],['3 5 1 2 3','3','全部较小'],['0 1','0','空数组'],['4 -7 -3 1 2 8','0','目标小于全部元素']],
['result 从 length 开始，表示尚未找到候选。','若 a[mid] >= target，记录当前位置，再向左寻找更早的合格位置。','若中点值偏小就令 lo = mid + 1。返回时用 result。'],'导出工程，分别用 javac 编译、用 java -jar 运行。再加入一道最小输入，让别人可以复现你的边界处理。'),
task(13,'从两座补给站同时出发','13.5',
'社区有两个补给站，同时派出车辆。每段双向路用时相同。请计算每个站点到最近补给站所需的最少路段数。可以把两座补给站都作为第 0 层，一开始就排入同一个队列。不能到达的站点距离为 −1。',
'输入 n（2 到 40）、m（0 到 100），接着 m 对端点，最后是两个不同的补给站编号。站号均为 0 至 n−1，允许重复道路。按下标顺序输出距离数组，采用 Java 数组显示格式。',
J(`int n = in.nextInt(), m = in.nextInt();
List<List<Integer>> g = new ArrayList<>();
for (int i = 0; i < n; i++) g.add(new ArrayList<>());
for (int i = 0; i < m; i++) {
    int a = in.nextInt(), b = in.nextInt();
    g.get(a).add(b);
    g.get(b).add(a);
}
int[] dist = new int[n];
Arrays.fill(dist, -1);
Deque<Integer> q = new ArrayDeque<>();
for (int i = 0; i < 2; i++) {
    int source = in.nextInt();
    ⟦// 两处同时作为起点¦q.addLast(source);
    dist[source] = 0;⟧
}
while (!q.isEmpty()) {
    int u = q.removeFirst();
    for (int v : g.get(u)) {
        ⟦// 从最近已知位置推进¦if (dist[v] < 0) {
            dist[v] = dist[u] + 1;
            q.addLast(v);
        }⟧
    }
}
System.out.println(Arrays.toString(dist));`),
[['5 4 0 1 1 2 2 3 3 4 0 4','[0, 1, 2, 1, 0]','两端向中间相遇'],['3 0 0 2','[0, -1, 0]','完全无路'],['4 2 1 2 2 3 1 2','[-1, 0, 0, 1]','孤立节点'],['2 1 0 1 1 0','[0, 0]','全是起点'],['6 5 0 1 1 0 1 2 4 5 2 3 1 5','[1, 0, 1, 2, 1, 0]','重复边与不同连通部分']],
['给两个起点都设置距离 0 并入队，然后再开始循环。','每次取队首，邻居距离为 −1 时才需要登记。','dist[v] 等于 dist[u]+1。登记后立刻放入队尾，让本层所有站先扩展。'],
'同一层可以同时有多个起点。第一次发现一个新站时，各个方向的距离都已经按层组织，因此记录的是距最近起点的步数。'),
task(14,'整理每台设备最后一次有效读数','14.1',
'采集日志每行由设备编号、一个英文等号和读数组成。编号为两个大写英文字母和一位数字。读数为 1 到 4 位普通数字且数值不超过 4095。保持设备第一次产生合法记录的次序，每台只展示最后一次合法读数，之后出现的错误行不能覆盖它。',
'第一行 n（0 至 100），随后 n 行。先输出坏行总数，再按首次有效顺序逐行输出设备代号、一个空格和最终读数。行首、行尾的额外空格也视为格式错误。按整数显示读数。',
J(`int n = Integer.parseInt(in.nextLine());
Pattern rule = Pattern.compile("([A-Z]{2}[0-9])=([0-9]{1,4})");
Map<String, Integer> readings = new LinkedHashMap<>();
int bad = 0;
for (int i = 0; i < n; i++) {
    Matcher m = rule.matcher(in.nextLine());
    ⟦// 格式与范围都合法才保留读数¦if (!m.matches()) {
        bad++;
        continue;
    }
    int value = Integer.parseInt(m.group(2));
    if (value > 4095) bad++;
    else readings.put(m.group(1), value);⟧
}
System.out.println(bad);
for (String key : readings.keySet()) {
    System.out.println(key + " " + readings.get(key));
}`),
[['4\nBB2=7\nAA1=20\nBB2=0021\nAA1=4096','1\nBB2 21\nAA1 20','旧键更新不改变顺序'],['0','0','空日志'],['3\nBAD\nAB1=4095\nAB1=9999','2\nAB1 4095','合法边界'],['3\nAB1=0\nA11=90\nAB1=0001','1\nAB1 1','零值与格式'],['4\nBB2=5000\nAA1=3\nBB2=8\n XX1=4','2\nAA1 3\nBB2 8','错误输入不取得登记位置']],
['先匹配整行，没有匹配到时增加错误数并跳到下一条。','只对整个数字组解析一次，超过 4095 也记一次坏行。','在合法分支中把当前值 put 到 LinkedHashMap，已有键位置维持原样。'],
'观察输入顺序和最后显示值是两个相互独立的要求。合法值才会首次登记，后来的有效值可以替换原有数值。'),
task(15,'为所有仓库核对领用记录','15.4',
'仓库 A、B、C 都已登记。每笔领用记录包含一个仓库和有实际意义的非负数量。请按仓库代号升序，逐行输出仓库、领用记录条数、总领用件数。没有记录的仓库依然需要展示，条数与合计都显示 0。',
'输入 n（0 到 30）及 n 对“仓库代号 件数”。代号只可能为 A、B、C，件数在 0 到 100。各字段以空格分隔，输出固定三行。数据导入已提供，请完成一条分组查询。',
db(`int n = in.nextInt();
try (PreparedStatement p = db.prepareStatement("INSERT INTO take_log VALUES (?, ?)")) {
    for (int i = 0; i < n; i++) {
        p.setString(1, in.next());
        p.setInt(2, in.nextInt());
        p.executeUpdate();
    }
}
String q = "SELECT a.id, COUNT(⟦*¦t.qty⟧), COALESCE(SUM(t.qty), 0) "
        + "FROM area a ⟦JOIN¦LEFT JOIN⟧ take_log t ON a.id = t.aid "
        + "GROUP BY a.id ORDER BY a.id";
try (ResultSet r = sql.executeQuery(q)) {
    while (r.next()) {
        System.out.println(r.getString(1) + " " + r.getInt(2) + " " + r.getLong(3));
    }
}`,`sql.executeUpdate("CREATE TABLE area (id CHAR(1) PRIMARY KEY)");
sql.executeUpdate("CREATE TABLE take_log (aid CHAR(1) REFERENCES area(id), qty INT NOT NULL)");
sql.executeUpdate("INSERT INTO area VALUES ('A'), ('B'), ('C')");`),
[['3 B 5 A 1 B 4','A 1 1\nB 2 9\nC 0 0','多笔合并'],['0','A 0 0\nB 0 0\nC 0 0','所有仓库都为空'],['1 C 0','A 0 0\nB 0 0\nC 1 0','零件数记录仍算一次'],['3 C 3 B 2 A 1','A 1 1\nB 1 2\nC 1 3','稳定顺序'],['3 A 0 A 3 A 0','A 3 3\nB 0 0\nC 0 0','多笔零值']],
['从完整的 area 清单做 LEFT JOIN，这样没有领用的仓库也能出现在结果中。','COUNT(t.qty) 只统计真正有值的行。NULL 占位不计，数量 0 需要计。','合计没有记录时 SUM 得到 NULL，COALESCE(SUM(t.qty), 0) 将它转成这里约定显示的 0。'],
'无记录与领用 0 件的合计都为 0，只有同时查看条数才能辨认这两种不同事实。'),
task(16,'给工单查询器生成一份 JSON 回复','16.3',
'实现一个只读的工单查询接口。只认识 /tickets 路径且仅支持 GET。查询参数 id 要恰好出现一次，值为一个大写字母、一个加号和两位数字，原始请求中的加号要按表单规则编码。其他字段忽略。区分路径、动作和参数三种错误。',
'输入一行方法和完整相对地址，中间一个空格，保证 URI 与百分号编码合法，不含片段。先检查路径，错则输出 404。方法不对输出 405。缺少、重复或格式不对输出 400。成功输出 200、一个空格和仅含字符串属性 ticket 的紧凑 JSON 对象。无等号的 id 也算格式错误。',
J(`String method = in.next();
URI target = URI.create(in.next());
if (!"/tickets".equals(target.getRawPath())) {
    System.out.println(404);
    return;
}
if (!"GET".equals(method)) {
    System.out.println(405);
    return;
}
String raw = target.getRawQuery();
String id = null;
boolean valid = true;
if (raw != null) {
    for (String field : raw.split("&", -1)) {
        String[] pair = field.split("=", 2);
        if (!"id".equals(URLDecoder.decode(pair[0], "UTF-8"))) continue;
        ⟦if (pair.length == 2) id = pair[1];¦if (pair.length != 2 || id != null) {
            valid = false;
            break;
        }
        id = URLDecoder.decode(pair[1], "UTF-8");⟧
    }
}
if (⟦id == null¦!valid || id == null || !id.matches("[A-Z][+][0-9]{2}")⟧) {
    System.out.println(400);
} else {
    JsonObject result = new JsonObject();
    result.addProperty("ticket", id);
    System.out.println("200 " + result);
}`,'','','checked'),
[['GET /tickets?id=A%2B07','200 {"ticket":"A+07"}','百分号还原加号'],['GET /tickets?id=Z+03','400','原始加号按空格解释'],['GET /tickets?id=A%2B07&id=B%2B04','400','重复参数'],['GET /tickets','400','没有查询'],['POST /tickets?id=A%2B01','405','方法不支持'],['POST /other','404','路径先检查'],['GET /tickets?x=A%26B&%69d=C%2B09','200 {"ticket":"C+09"}','参数名解码与其他字段'],['GET /tickets?id=A%2B10&id','400','重复且缺少等号']],
['检查 getRawPath 之后，再按 getRawQuery 中真正的 & 和首个等号切分。','先解码参数名，遇到 id 后核对是否已经出现、是否有等号，再对值做一次解码。','解码后的值必须满足 [A-Z][+][0-9]{2}。用 JsonObject.addProperty 交给库输出。'],
'编译通过只能说明 Java 语法有效。这里要把方法、路径、重复参数、表单解码、类型与稳定输出逐层核对，才能交付一份可以复用的接口。')
]
for(const c of challenges){
 c.disk=c.ch===9
 if(c.disk)c.cases.forEach(t=>t.file=t.out)
 c.files=c.ch===12
}

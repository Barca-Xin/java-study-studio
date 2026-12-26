import {depth as D,J} from './model.js'
export const advanced=[
D('11.1',[
 ['枚举 enum','限定一组命名好的实例，适合表示数量有限、含义明确的状态。比较同一枚举类型中的常量可以用 ==，从文字转换仍需验证。','enum State { NEW, PAID, CLOSED }\nState s = State.PAID;'],
 ['枚举字段与构造','每个常量都能在声明时提供参数。实例字段可为它保留稳定的业务代号或其他数据。构造过程由枚举类型自己控制。','enum Level {\n    LOW(1), HIGH(2);\n    final int code;\n    Level(int code) { this.code = code; }\n}'],
 ['ordinal 与 name','ordinal() 返回声明顺序中的位置，起点为 0。name() 返回声明的标识符。调整顺序会影响前者，重命名会影响后者，长期存档应明确定义稳定代号。','Level.HIGH.ordinal() 得到 1\nLevel.HIGH.name() 得到 "HIGH"']
],[
'状态的名称、顺序和存档代号分别由谁决定',
'一个订单状态现在有 NEW、PAID、CLOSED。旧系统把整数 1 保存成“已付款”，原因只是 PAID 恰好处在下标 1。半年后新需求要求在付款前增加 REVIEW。插入一个常量后，PAID 的位置变成 2，旧文件的 1 就会被理解成另一件事。|给每个枚举常量显式指定一个独立代号。常量列表结尾的分号把常量区和字段、构造方法区分开来。构造参数按各自常量后的圆括号送入，声明顺序改变时，数字仍然跟着它所代表的业务含义。|请读懂 PAID 的三种表示。再考虑，如果美术要求界面把它显示为“已结算”，是否真的需要更换文件中保存的数字？展示名称、代码中的标识符、存档协议可以分别演进。',
J('Status s = Status.PAID;\nSystem.out.println(s.ordinal());\nSystem.out.println(s.name());\nSystem.out.println(s.code);','',`enum Status {
    NEW(10), REVIEW(15), PAID(20), CLOSED(30);
    final int code;
    Status(int code) { this.code = code; }
}`),
'2\nPAID\n20','声明顺序从零开始，PAID 在第三个位置。name 是源码中的 PAID，code 来自构造参数 20。只有最后这一项被本系统约定为固定协议代号。','不要把括号里的 20 当成 ordinal。ordinal 的值由前面已经声明了几个常量决定。','先把四个常量标上 0、1、2、3，再单独列出各自写在括号中的业务编号。'
],[
'从旧记录的稳定数字读回状态',
'订单在磁盘里使用代号 10、15、20、30。输入一个 int，返回对应的枚举常量，找不到时返回 UNKNOWN。主程序打印它的名字。请遍历 Status.values()，逐个比较 code，不要拿输入当数组下标。|本题约定 UNKNOWN 的代号为 −1，遇到 −1 或完全未知的数字都应给出 UNKNOWN。每次读取必须得到明确的结果，后面才能决定是否允许继续处理这笔订单。',
`static Status decode(int code) {
    ⟦// 找到业务代号匹配的常量¦for (Status s : Status.values()) {
        if (s.code == code) return s;
    }⟧
    return Status.UNKNOWN;
}`,
[['20','PAID'],['15','REVIEW'],['1','UNKNOWN'],['30','CLOSED'],['-1','UNKNOWN'],['10','NEW']],
'values() 提供所有枚举值。用增强 for 逐个比较 s.code，匹配时立即返回 s。','外部代号与声明顺序解开后，插入状态不会把旧订单读错。生产代码还应确保所有有效业务代号都唯一。',
J('System.out.println(decode(in.nextInt()).name());','__EDIT__','enum Status {\n    NEW(10), REVIEW(15), PAID(20), CLOSED(30), UNKNOWN(-1);\n    final int code;\n    Status(int code) { this.code = code; }\n}'),'只写 decode 方法'
]),
D('11.2',[
 ['类型参数 T','一处待填写的类型位置。声明类时把它作为字段、参数和返回值的共同类型，使用这个类时指定具体类型。','class Box<T> { T value; }\nBox<String> label = new Box<>();'],
 ['泛型不变性','Integer 是 Number 的子类型，List<Integer> 却不能直接作为 List<Number> 修改。否则调用者可能往只接受整数的列表中放入 Double。','List<? extends Number> source = Arrays.asList(1, 2);'],
 ['类型擦除','编译器利用泛型检查类型，再把类型参数按上界等规则处理。运行时实例通常不能仅凭自身的 Class 判断原先写的是 List<String> 还是 List<Integer>。','new ArrayList<String>().getClass().equals(new ArrayList<Integer>().getClass())']
],[
'为什么泛型能在编译时拦住错误，运行时却看起来一样',
'商品清单只接受字符串代号，销售数量只接受整数。将 ~List<String>~ 和 ~List<Integer>~ 明确写在变量上，编译器就能在把数字写入字符串清单时指出错误。取出数据时也能直接按各自的类型使用。|运行时实际创建了两个 ArrayList 对象。由于类型擦除，它们通常都由同一份 ArrayList 类的实现支持。~getClass()~ 回答对象的运行时类是什么，无法只靠这个结果区分两份列表声明里的元素类型。查看某一个实际元素的类则是另一个问题，如果清单为空，连第一个元素也没有。|下面先比较两个清单各自的类，再比较第一个实际元素的类。最后取出字符串并调用它的 length 方法，观察编译时保留下来的类型信息能怎样简化调用。',
`List<String> ids = new ArrayList<>();
List<Integer> counts = new ArrayList<>();
ids.add("A17");
counts.add(3);
System.out.println(ids.getClass().equals(counts.getClass()));
System.out.println(ids.get(0).getClass().equals(counts.get(0).getClass()));
System.out.println(ids.get(0).length());`,
'true\nfalse\n3','两个容器都是 ArrayList，运行时容器类相同。实际拿出来的元素分别是 String、Integer。编译器从 ids 的声明知道 get(0) 的返回值可以当作 String 使用。','第一条是在问容器，第二条是在问数据。两条 getClass 的接收对象并不相同。','给每条 getClass 前面的表达式画框，看看框里是整个列表，还是已经取出的一个元素。'
],[
'为两种数据共用一套保留类型的历史记录',
'程序读入一个不含空格的代号和一个 int 数量。分别用 History<String> 和 History<Integer> 保存两次数据。每次 put 保存新值并把旧的当前值变成上一次的记录。最后打印各自的上一条和当前值。|不要把字段改成 Object。使用类声明中的 T，将两种字段、put 参数、previous 和 now 的返回值关联起来。调用者只有在成功 put 两次之后才查询 previous，因此这次不需要另写无历史时的处理。',
`class History<T> {
    private T last;
    private T current;
    void put(T value) {
        ⟦current = value;¦last = current;
        current = value;⟧
    }
    T previous() { return last; }
    T now() { return current; }
}`,
[['AB 3','AB ABX\n3 4'],['K -1','K KX\n-1 0'],['J 0','J JX\n0 1'],['Z9 88','Z9 Z9X\n88 89']],
'每次 put 要先把旧的 current 交给 last，然后才用参数 value 覆盖 current。整个过程不用知道具体的 T 类型。','相同的字段和转移动作可以对多种类型成立。T 的作用是让编译器在使用时保证写入与取出的类型一致，而每个 History 对象仍独立拥有自己的两个字段。',
J('String code = in.next();\nint n = in.nextInt();\nHistory<String> names = new History<>();\nHistory<Integer> counts = new History<>();\nnames.put(code);\nnames.put(code + "X");\ncounts.put(n);\ncounts.put(n + 1);\nSystem.out.println(names.previous() + " " + names.now());\nSystem.out.println(counts.previous() + " " + counts.now());','','__EDIT__'),'只写 History<T> 类'
]),
D('11.3',[
 ['函数式接口','只需要提供一个抽象方法实现的接口，可以作为 Lambda 的目标类型。参数如何解释、要交回什么，来自目标方法签名。','Comparator<String> byLength = (a, b) -> Integer.compare(a.length(), b.length());'],
 ['比较器 Comparator','compare(a,b) 返回负数、零、正数，分别表示 a 排前面、按这套次序并列、a 排后面。只要求符号正确，不要求恰好是 −1 或 1。','Comparator<Integer> byNumber = Integer::compare;'],
 ['次要排序条件','thenComparing 只在前一个比较结果为 0 时接手。reversed 作用于调用它时已经组合完成的那一段比较器。','Comparator.comparingInt(String::length).reversed().thenComparing(Comparator.naturalOrder())']
],[
'列表排序与有序集合，都把比较结果为零理解成什么',
'会议名牌希望先把短名字排到前面。按长度写一个 Comparator，BA 和 AB 的长度都是 2，比较结果为 0。把这条规则交给有序列表做稳定排序，两项仍然都在，且长度相同时保留原先的相对位置。|同样的比较器交给 ~TreeSet~ 时，比较为 0 的两个元素会被它当作同一个排序位置。第二个名称因此可能无法加入。这里的“按规则并列”与 String 的 equals 内容相等并不一致。若要保留所有不同文字，可在长度相同时再按内容比较。|请特别留意顺序。先出现的是 BA，它决定了长度 2 那个位置最初保留了什么。对比结果后再问，报表只需要排序，还是确实想用一个集合去重？',
`List<String> names = new ArrayList<>(Arrays.asList("BA", "AB", "Z"));
Comparator<String> bySize = Comparator.comparingInt(String::length);
names.sort(bySize);
Set<String> grouped = new TreeSet<>(bySize);
grouped.addAll(names);
Set<String> full = new TreeSet<>(bySize.thenComparing(Comparator.naturalOrder()));
full.addAll(names);
System.out.println(names);
System.out.println(grouped);
System.out.println(full);`,
'[Z, BA, AB]\n[Z, BA]\n[Z, AB, BA]','List 的稳定排序保留两项并列名称的先后。第一张 TreeSet 认为它们在比较器下相同，只留下先进入的 BA。第二张增加自然顺序作为同长度时的区分，AB 与 BA 因而都保留。','注意区分“同长度”“内容相同”和“比较器返回零”。第二行比其他两行少一个元素。','分别问两遍 compare("AB","BA") 会得到什么符号。只比长度时是零，长度相同再比字母时为负。'
],[
'排一份名字越长越靠前的唯一名单',
'输入 n（0 到 30）和 n 个只含大写英文字母的单词。完全相同的名称只留一份。先按长度从长到短，同长度时按字母从小到大。输出 Java 集合的默认显示形式。|如果在整个组合的末尾调用 reversed，长度和字母都会反向。请把反转放到长度比较器刚建立好的位置，再接上自然顺序。把两个同长度的名称和一个重复名称同时放进表里核对。',
`int n = in.nextInt();
Comparator<String> order = Comparator.comparingInt(String::length)
        ⟦.reversed()¦.reversed()
        .thenComparing(Comparator.naturalOrder())⟧;
Set<String> names = new TreeSet<>(order);
for (int i = 0; i < n; i++) names.add(in.next());
System.out.println(names);`,
[['5 BA AB Z Z TOP','[TOP, AB, BA, Z]'],['3 C B A','[A, B, C]'],['0','[]'],['4 HI HI HI HI','[HI]'],['3 AAA ZZZ BB','[AAA, ZZZ, BB]']],
'先按 length 建立 comparingInt，立即 reversed。然后 thenComparing(Comparator.naturalOrder()) 处理长度并列的情况。','有序集合会用比较器决定哪个元素算重复。加入第二关键字后，只有同长度且内容相等的字符串才会合并。'
]),
D('11.4',[
 ['Stream 与集合','集合负责保存元素，Stream 表达一次数据处理。filter、map 等中间操作建立新处理阶段，终止操作触发所需的工作。一条流只用一次。','int count = (int) names.stream().filter(s -> !s.isEmpty()).count();'],
 ['归约 reduce','不断将两个值合成一个结果。带初值的归约需要选择合适的单位元素，例如求和用 0，连乘用 1。要能分组合并，还要检查结合律。','int product = numbers.stream().reduce(1, (a,b) -> a * b);'],
 ['Optional','用显式的空或一个非 null 值表示查询结果。get 在空结果上会抛异常，orElse 提供备用值，orElseGet 可以推迟备用值的计算。','String first = names.stream().findFirst().orElse("无");']
],[
'换一个操作顺序，筛选到的前三笔还一样吗',
'客服只想看最早的两笔合格订单，每笔至少 10 元。输入依次为 8、12、7、20、30。“取前两笔再筛”和“先筛再取前两笔”都有 filter 与 limit，单看方法名很难发现差异。现在按顺序读成两句中文。|先 ~limit(2)~ 时，后面的筛选最多拿到 8 和 12，因此只剩 12。先 ~filter~ 时，8 被挡掉，12 作为第一笔交给下游，7 被挡掉，20 成为第二笔。顺序流此时已经有足够的值，可能不需要再看 30。|请看第三次处理。用 ~reduce~ 将合格数值相加，初值 0 不改变求和，空流也有明确结果。每条计算都从原有列表重新开始，避免重复消费同一条流。',
`List<Integer> fees = Arrays.asList(8, 12, 7, 20, 30);
int a = fees.stream().limit(2).filter(x -> x >= 10)
        .reduce(0, Integer::sum);
int b = fees.stream().filter(x -> x >= 10).limit(2)
        .reduce(0, Integer::sum);
int c = fees.stream().filter(x -> x > 30)
        .reduce(0, Integer::sum);
System.out.println(a);
System.out.println(b);
System.out.println(c);`,
'12\n32\n0','第一条只有 12 通过，第二条拿到 12 和 20，第三条连 30 也不保留，只剩下求和初值 0。Integer::sum 在这里相当于 (x, y) -> x + y。','limit(2) 计数的是到达这个位置的元素。第一条和第二条的上游给它送来的内容不同。','把 limit 看作只有两个格子的结果纸。它位于筛选之前时，8 也会先占用一个格子。'
],[
'只统计按到达顺序出现的前三个不同正数',
'输入 n（0 到 50）和 n 个 −100 到 100 的整数。忽略非正数，同一个正数只认第一次，保留最早出现的三个不同正数，不足三个全部保留。第一行打印保留列表，第二行打印它们的乘积，空结果约定为 1。|先把文字顺序对应到流操作。去重与截取的顺序会影响同一个数能否占掉多个名额。最后用乘法归约时，为什么不能照抄求和的初始值？',
`int n = in.nextInt();
List<Integer> values = new ArrayList<>();
for (int i = 0; i < n; i++) values.add(in.nextInt());
List<Integer> first = values.stream()
        ⟦.limit(3).distinct().filter(x -> x > 0)¦.filter(x -> x > 0).distinct().limit(3)⟧
        .collect(Collectors.toList());
int product = first.stream().reduce(⟦0¦1⟧, (a, b) -> a * b);
System.out.println(first);
System.out.println(product);`,
[['7 0 3 3 -1 4 2 9','[3, 4, 2]\n24'],['0','[]\n1'],['4 7 7 7 7','[7]\n7'],['3 -5 0 -3','[]\n1'],['5 8 1 2 3 4','[8, 1, 2]\n16']],
'对正数先 filter，再 distinct，最后 limit(3)。连乘从 1 出发，这样第一项才会保留自己的值。','有序流的 distinct 保留最早出现的那份。这个题没有要求按数值大小排序。先核对列表，再核对乘积，能把筛选错误与归约错误分开。'
]),
D('11.5',[
 ['LocalDate 与 Instant','LocalDate 表示日历上的日期，本身没有具体钟点或时区。Instant 表示时间线上的一个时刻。把时刻换为某地日期需要指定时区。','LocalDate day = Instant.parse("2026-01-01T16:30:00Z")\n    .atZone(ZoneId.of("Asia/Shanghai")).toLocalDate();'],
 ['时区与偏移','固定偏移量给出与 UTC 相差的时分。地区时区还包含该地区随历史变化的偏移规则。同一时刻在不同地方的本地日期可以不同。','ZoneId.of("Asia/Shanghai")\nZoneOffset.ofHours(8)'],
 ['Period 与 Duration','Period 描述按年月日计算的日历间隔。Duration 描述按秒和纳秒表示的时间长度。跨月或当地时钟有调整时，两种问题不能直接互换。','Period.ofMonths(1)\nDuration.ofHours(24)']
],[
'两家门店收到同一笔订单，算哪一天的营业额',
'下单记录精确到了秒，结尾的 Z 表示 UTC 零偏移。上海门店按 UTC+08:00 结算，也就是在下面的 UTC 时间上加八小时。若只拿时间字符串的前十个字符当成日期，晚上收到的记录就可能被记到上海的前一天。|~Instant~ 代表这次真实发生的时刻。~atZone~ 选择观察同一个时刻的地区规则，~toLocalDate~ 再取当地日期。选择时区并没有重新安排订单发生时间，它只是改变了当地时钟如何表示这个时刻。|下面是跨年的例子。先按 UTC 算出日期，再把时钟向前走八个小时。最后将上海的带时区时间转回 Instant，与你最初记录的时刻比较。这里的 equals 比较的是两份时刻值。',
`Instant event = Instant.parse("2026-12-31T16:30:00Z");
ZonedDateTime local = event.atZone(ZoneId.of("Asia/Shanghai"));
System.out.println(event.atZone(ZoneId.of("UTC")).toLocalDate());
System.out.println(local.toLocalDate());
System.out.println(local.toInstant().equals(event));`,
'2026-12-31\n2027-01-01\ntrue','UTC 的 12 月 31 日 16:30，上海已经是次年 1 月 1 日 00:30。转换回 Instant 后仍是同一个时刻，所以最后为 true。','日期进位时别忘记年份变化。最后一句比较的是回到统一时间线后的时刻，和日期文字是否相同无关。','从 16:30 加到 24:00 还差 7 小时 30 分。加满八小时后，已经来到第二天 00:30。'
],[
'按门店当地日期生成取货截止日',
'输入一段以 Z 结尾的合法 UTC 时刻和一个 0 到 30 的整数，表示取货宽限天数。年份限定在 2020 到 2030。第一行打印上海当地下单日期，第二行打印加上宽限天数后的最后可取日期。按 ISO 形式打印，例如 2026-02-03。|先把时刻转换到正确时区，再提取日期，最后用 plusDays 计算。模板里故意给了两个不同的时区，请核对日界线附近的结果。输入不含空格的时间可以用 next 读取。',
`Instant event = Instant.parse(in.next());
int days = in.nextInt();
LocalDate day = event.atZone(ZoneId.of("⟦UTC¦Asia/Shanghai⟧")).toLocalDate();
System.out.println(day);
System.out.println(⟦day¦day.plusDays(days)⟧);`,
[['2024-02-28T16:00:00Z 1','2024-02-29\n2024-03-01'],['2026-12-31T16:30:00Z 0','2027-01-01\n2027-01-01'],['2025-01-01T15:59:59Z 3','2025-01-01\n2025-01-04'],['2026-06-30T01:00:00Z 2','2026-06-30\n2026-07-02']],
'先用 ZoneId.of("Asia/Shanghai") 观察时刻，再对得到的 day 调用 plusDays(days)。记得使用交回的新日期。','当地午夜前一秒与恰好午夜能测出选择时区和日界线的错误，闰日与跨年则用来检查是否按日历计算。'
]),
D('11.6',[
 ['精度与小数位','BigDecimal 的 precision 描述未缩放整数的有效数字位数，scale 描述小数点相对于未缩放值的位置，可为负数。通常金额展示会约定 scale 为 2。','new BigDecimal("12.30").precision() 得 4\nnew BigDecimal("12.30").scale() 得 2'],
 ['舍入策略','HALF_UP 在刚好一半时向远离零的方向舍入。HALF_EVEN 在正好一半时让保留位最后一位为偶数。业务双方必须明确采用哪种规则。','2.345 保留两位，HALF_UP 得 2.35，HALF_EVEN 得 2.34。'],
 ['比较数值','compareTo 的结果为零表示数值相等，equals 对 BigDecimal 还区分 scale。用作 Map 键以前要先决定 2.0 和 2.00 是否属于同一个业务值。','new BigDecimal("2.0").compareTo(new BigDecimal("2.00")) == 0']
],[
'一笔费用平分后少了一分钱，应该交给谁',
'三个人平分 10 元。如果每人都四舍五入为 3.33 元，最后账上只有 9.99 元。单次舍入的选择看起来合理，合在一起却不守恒。财务需要的不仅是每一项保留两位，还需要全部份额之和与原总额完全相同。|先把非负金额写成整数分，再使用第 2 章学过的整除和取余。1000 分除以 3，每人先分到 333 分，余下 1 分。本例明确约定按名单顺序给前面几个人各补一分。这样任意两人的份额最多相差一分。|~movePointRight(2)~ 将金额的小数点向右移动两位，~intValueExact()~ 在存在非零小数部分或超过 int 范围时会拒绝转换。最后用 ~BigDecimal.valueOf(part, 2)~ 把分表示回两位小数的元，按普通十进制形式输出。',
`BigDecimal amount = new BigDecimal("10.00");
int cents = amount.movePointRight(2).intValueExact();
int people = 3;
for (int i = 0; i < people; i++) {
    int part = cents / people;
    if (i < cents % people) part++;
    System.out.println(BigDecimal.valueOf(part, 2).toPlainString());
}`,
'3.34\n3.33\n3.33','余数为 1，只有下标 0 小于 1。第一人分到 334 分，其余两人各 333 分。相加重新得到 1000 分。','先按分来算，最后才把两位小数写回。名单从下标 0 起，余 1 只会多分给一个人。','把这笔钱换成 10 枚相同硬币。三人各拿 3 枚后，剩余 1 枚给第一人。'
],[
'让每笔分账相加都能回到原金额',
'输入 0.00 到 100000.00 之间恰好两位小数的人民币金额，再输入人数 1 至 8。平均分到最小单位分，余下的分按顺序从第一人起每人补一分。输出每人应得的元数，各占一行，必须有两位小数。|先考虑 0.02 元分给 3 个人。前两位都有 0.01 元，最后一位也应该打印 0.00 元。再考虑可以整除时，任何人都不应该多拿。请保留金额原始文本的十进制含义。',
`BigDecimal money = new BigDecimal(in.next());
int n = in.nextInt();
int cents = money.movePointRight(2).intValueExact();
for (int i = 0; i < n; i++) {
    int share = cents / n;
    ⟦// 按顺序分配余下的分¦if (i < cents % n) share++;⟧
    System.out.println(BigDecimal.valueOf(share, 2).toPlainString());
}`,
[['0.02 3','0.01\n0.01\n0.00'],['10.00 3','3.34\n3.33\n3.33'],['8.20 2','4.10\n4.10'],['0.00 2','0.00\n0.00'],['100000.00 1','100000.00'],['9.99 4','2.50\n2.50\n2.50\n2.49']],
'余数 r 总是小于 n。只给下标 0 到 r−1 的人把 share 增加 1。不要在每一轮重新修改总金额。','人数乘以每份的整数商，再加上余数，恰好是原分数。所有人都必须输出两位，实际金额为 0 也同样遵守格式。'
]),
D('12.1',[
 ['时间复杂度','用输入规模增长时工作量怎样增长来描述算法。O(n) 的顺序扫描和 O(log n) 的有序二分依赖不同前提。它们不直接给出真实运行秒数。','每轮排除约一半候选。1024 → 512 → 256 → … → 1。'],
 ['二分边界','维护半开区间 [lo, hi)。当 lo 等于 hi，待检查区间为空，这个共同位置仍可作为插入点返回，可能恰好等于数组长度。','int mid = lo + (hi - lo) / 2;'],
 ['下界与上界','在升序数组中，下界是第一个大于或等于目标的位置，上界是第一个严格大于目标的位置。若没有这样的位置，就返回数组长度。','[2,4,4,4,9] 查找 4，下界 1，上界 4，次数 4−1 等于 3。']
],[
'不逐个数重复值，怎样用两次定位得到次数',
'一份分数表已经按从小到大的顺序排列。我们想回答“恰好 70 分的人有多少”。最直接的办法是从左扫到右。如果要在同一份已经排好序的大表上反复问这个问题，可以利用相同分数必然连续的性质。|第一条分界线放在第一个大于或等于 70 的位置，第二条分界线放在第一个严格大于 70 的位置。它们之间的每一项都恰好等于 70。两条线重合时，说明表中没有这个数。右侧没有更大值时，把线放在最后一个元素之后。|下面第一个调用用 false 表示查找左边界，第二个用 true 表示查找右边界。遇到相等时，找右边界还要往右走，找左边界则必须继续保留当前候选。请用纸给每轮写下 lo、hi、mid。',
J('int[] a = {2, 4, 4, 4, 9};\nint lo = bound(a, 4, false);\nint hi = bound(a, 4, true);\nSystem.out.println(lo);\nSystem.out.println(hi);\nSystem.out.println(hi - lo);',`static int bound(int[] a, int key, boolean upper) {
    int lo = 0, hi = a.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < key || (upper && a[mid] == key)) {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    return lo;
}`),
'1\n4\n3','下标 1 是第一项 4，下标 4 是第一项大于 4 的值 9。半开区间 [1,4) 包含 1、2、3 三个位置，差正好为 3。','终点是第一个不再属于目标的下标，不是最后一个相等的位置。','给三个 4 外面画括号。左括号落在下标 1 前，右括号落在下标 4 前。'
],[
'找出第一个已经超过预算的商品',
'先输入 n（0 到 60）和预算 budget，随后是 n 个按非降序排列的单价，预算和单价都在 0 到 1000000 之间。返回第一个严格大于预算的下标。若所有商品都可购买，返回 n。|budget 相等时仍然买得起，所以下标 mid 应被放在已经排除的左侧。请使用二分法保持区间 [lo, hi)，并检查全空、全部能买、第一件就不能买三种情况。程序会用返回下标同时表示可以购买的价格记录数。',
`static int firstTooHigh(int[] prices, int budget) {
    int lo = 0, hi = prices.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (prices[mid] ⟦<¦<=⟧ budget) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}`,
[['5 4 2 4 4 4 9','4'],['0 8','0'],['3 1 2 3 6','0'],['3 9 4 6 9','3'],['4 2 2 2 2 2','4'],['1 0 0','1']],
'要找的是第一个大于预算的位置。已经确认价格小于或等于预算时，都可以把 lo 推到 mid + 1。','lo 是下标也是前面合格元素的个数。返回值可能为 n，直接读 prices[n] 就会越界。调用者应先检查是否存在超预算项。',
J('int n = in.nextInt();\nint budget = in.nextInt();\nint[] prices = new int[n];\nfor (int i = 0; i < n; i++) prices[i] = in.nextInt();\nSystem.out.println(firstTooHigh(prices, budget));','__EDIT__'),'只写 firstTooHigh 方法'
]),
D('12.2',[
 ['递归基线','在不调用自己的情况下就能直接回答的最小问题。每一条继续递归的路径，都必须在有限步后到达这样的情况。','if (index == data.length) return 0;'],
 ['递归深度','同一时刻尚未返回的调用层数。它决定活动栈帧的数量。总调用次数很多的算法，不一定每个调用同时留在栈中。','对左右两半先后调用时，处理右边前左侧已经返回。'],
 ['重复子问题','不同调用反复计算相同的小问题。可按输入缓存已求出的结果，或者按小问题依赖顺序排列成表。','求 f(5) 时 f(4) 与 f(3) 可能都会再次请求 f(2)。']
],[
'递归调用结束后，原来那一层还记得什么',
'需要从最后一笔订单倒着检查，却只能先读到第一笔。可以使用数组保存，再倒序遍历。也可以先借一个很小的例子理解递归里“暂时不做、回来再做”的顺序。|本次调用先从输入取走一个数，保存在自己的局部变量中。随后把读剩余记录的工作交给下一次调用。更深一层也有一个叫 value 的变量，但每次调用各占自己的栈帧，上层的变量并没有消失。等剩余数量为零时，就不再读取，直接返回。|把打印语句放在递归调用的后面，最深处的非空调用就会先得到继续执行的机会。请照着 3、2、1、0 四个 remaining 写出各层保留的数字，看看退出方向上的打印顺序。',
J('Scanner in = new Scanner(System.in);\nreverse(in, 3);',`static void reverse(Scanner in, int remaining) {
    if (remaining == 0) return;
    int value = in.nextInt();
    reverse(in, remaining - 1);
    System.out.println(value);
}`),
'9\n6\n4','四层调用从剩余 3 走到 0。保存的值依次是 4、6、9，最后一层不读取。开始返回后，从 9 所在的调用先打印，再逐层回到 6 和 4。','读取与输出位于递归语句的两侧，不能把读取顺序直接当作打印顺序。','给每个尚未打印的 value 画一张纸，依次放在上面。返回时先拿最上面那张。','4 6 9'
],[
'倒序输出一段记录，保留清楚的空输入路径',
'输入 n（0 到 20），再输入 n 个 int。使用递归方法从尾到头逐行输出全部数字，最后由主程序打印 END。n 为 0 时只打印 END。|请让每次递归都把尚未读取的数量减少 1。思考怎样保证不会在输入耗尽时额外读取。这里有意限制规模来观察调用栈，若可能输入几十万项，应改用合适的循环或显式容器。',
`static void printBack(Scanner in, int n) {
    if (n == 0) return;
    int value = in.nextInt();
    ⟦System.out.println(value);
    printBack(in, n - 1);¦printBack(in, n - 1);
    System.out.println(value);⟧
}`,
[['3 4 6 9','9\n6\n4\nEND'],['0','END'],['1 -5','-5\nEND'],['4 1 1 0 2','2\n0\n1\n1\nEND']],
'先保留当前值，调用 printBack(in, n - 1) 处理剩下的部分，返回时再打印 value。','等递归方法全部返回之后，入口才会打印 END。这个位置清楚标出了整段递归工作的终点。',
J('Scanner in = new Scanner(System.in);\nprintBack(in, in.nextInt());\nSystem.out.println("END");','__EDIT__'),'只写递归方法 printBack'
]),
D('12.3',[
 ['线程与任务','线程是一条执行路线，任务描述要做的工作。本例中 new Thread(...) 建立线程对象，start 请求新的执行路线，直接调用 run 只是普通的方法调用。','Thread t = new Thread(() -> doWork());\nt.start();'],
 ['join 与可见性','一个线程正常完成对另一个线程的 join 后，就能在这个位置观察到那个已终止线程在终止前的操作。它不保证两个工作线程彼此之间的执行次序。','left.start(); right.start();\nleft.join(); right.join();'],
 ['中断','interrupt 是发出协作式中断请求。等待中的某些方法会抛 InterruptedException。若当前层无法正确处理，通常需要向上交代或恢复中断状态。','catch (InterruptedException ex) {\n    Thread.currentThread().interrupt();\n}']
],[
'等待线程结束以后，哪些结果可以依赖',
'两个人各自整理一半数字，最后由主线程汇总。如果让两个线程都去更新同一个总数，读旧值和写新值之间可能彼此干扰。先让它们各写一格，主线程只在两条工作路线都完成后求和，问题就简单很多。|~start~ 决定一个线程可以开始执行，具体哪一个先完成由调度决定。~join~ 的作用是让调用者等到对应线程结束。正常等到结束之后，工作线程完成的写入对等候者可见。仅仅等待若干毫秒并不能给出同样的保证。|下面先等待 b，再等待 a。这个书写顺序是否意味着 b 必然先算完？请注意输出只发生在主线程里，因此无论谁先算完，结果都应该一致。回放记录的是某一次调度。',
J(`int[] result = new int[2];
Thread a = new Thread(() -> result[0] = 7 + 3);
Thread b = new Thread(() -> result[1] = 5 + 9);
a.start();
b.start();
b.join();
a.join();
System.out.println(result[0]);
System.out.println(result[1]);
System.out.println(result[0] + result[1]);`,'','','checked'),
'10\n14\n24','a 和 b 分别交出 10、14。两次 join 已经结束，主线程按固定的打印顺序读取两个位置，最后相加得到 24。等待哪一个在前并没有指定调度次序。','不要把 join 的顺序作为输出的顺序。只有最后三条语句在打印。','忽略线程启动的先后，先画两个有明确归属的格子，再画一条两次等待都成功完成的横线，输出只在横线后发生。'
],[
'让独立任务分别计算两段，再合并',
'输入四个 0 到 100 的整数。第一条工作线程负责前两数之和，第二条负责后两数之和。只在主线程打印两段之和，中间用一个空格，然后下一行打印两段总和。|模板有两类错误，一类让不同任务写到同一个位置，一类没有等第二条线程。先标出数组每个位置唯一的写入者，再按先启动两个、再等待两个的顺序完成。不要让工作线程直接打印。',
`int a = in.nextInt(), b = in.nextInt();
int c = in.nextInt(), d = in.nextInt();
int[] part = new int[2];
Thread left = new Thread(() -> part[0] = a + b);
Thread right = new Thread(() -> part[⟦0¦1⟧] = c + d);
left.start();
right.start();
left.join();
⟦// 等待另一半¦right.join();⟧
System.out.println(part[0] + " " + part[1]);
System.out.println(part[0] + part[1]);`,
[['1 4 2 7','5 9\n14'],['0 0 0 0','0 0\n0'],['100 50 25 75','150 100\n250'],['10 0 0 1','10 1\n11']],
'right 只写 part[1]。在第一次 println 前同时完成 left.join() 和 right.join()。','两条工作路线各写各的，不会彼此覆盖。主线程负责最后展示顺序。重复跑出一样的结果可以帮助检查，但仍要从读写位置解释为什么可以依赖它。',
J('Scanner in = new Scanner(System.in);\n__EDIT__','','','checked'),'只写 main 内语句，入口已声明异常'
]),
D('12.4',[
 ['临界区','共享状态的某段操作必须作为一个整体受到保护。多个入口只有使用同一把锁，才能阻止其他线程在关键步骤之间插入。','synchronized (lock) {\n    if (left > 0) left--;\n}'],
 ['原子更新','对一个变量的整个读改写操作没有被其他相同操作拆开的中间状态。AtomicInteger 提供递增、加值以及带条件的替换。','int before = used.getAndIncrement();\nint after = used.incrementAndGet();'],
 ['CAS 条件更新','compareAndSet(expected, value) 仅在当前值仍等于 expected 时执行替换，成功返回 true。失败时重新读取并按最新状态决定下一步。','boolean ok = stock.compareAndSet(1, 0);']
],[
'两次读到最后一件，怎样让第二次更新发现值已经过期',
'设库存是 1，两个窗口都先读到了 1。即使读和写各自使用原子变量，如果每个窗口都先 get 再独立 set，两份程序仍可能同时答应顾客。要保护的是“只有当前库存仍等于刚才读到的数量，才允许扣减”。|~compareAndSet~ 把比较与写入放进对同一个变量的一次原子操作。第一个参数是自己之前看到的值，第二个是希望写入的新值。第一个窗口完成更新后，第二个手上的旧记录就过期了。方法会明确告诉它没有写入成功。|为了让这种顺序每次都能复现，下面故意用一条线程模拟两个先读后写的窗口。实际并发程序还要考虑更新失败后是否重试。若同时维护库存和已售两个字段，单变量的原子替换也不足以直接解决全部约束。',
`AtomicInteger stock = new AtomicInteger(1);
int windowA = stock.get();
int windowB = stock.get();
System.out.println(stock.compareAndSet(windowA, 0));
System.out.println(stock.compareAndSet(windowB, 0));
System.out.println(stock.get());`,
'true\nfalse\n0','A 看到的 1 与当前值一致，写入 0 成功。B 仍想用旧的 1 当作预期，当前已经为 0，所以比较失败。失败没有写入任何数据。','B 手里的 windowB 是先前得到的整数。A 写入后它不会自动变成 0。','在第一行更新后先暂停。遮住 B 这一次希望写入的值，只比较它的预期值和实际库存。'
],[
'给两个窗口的售出票数使用原子计数器',
'输入两个 0 到 1000 的整数，表示两个窗口各自处理的已确认出票数。两条工作线程分别循环对应次数，每处理一张就给共享计数器增加 1。主线程等待两个窗口结束后，输出确认总数。|现在只维护一个独立计数，不涉及“库存够不够”的其他条件。请替换模板中分开的读取与写入。普通测试有可能恰好得到正确总数，请从操作能否被拆开来解释改动的必要性。',
`int first = in.nextInt();
int second = in.nextInt();
AtomicInteger counter = new AtomicInteger(0);
Thread a = new Thread(() -> {
    for (int i = 0; i < first; i++) ⟦counter.set(counter.get() + 1);¦counter.incrementAndGet();⟧
});
Thread b = new Thread(() -> {
    for (int i = 0; i < second; i++) ⟦counter.set(counter.get() + 1);¦counter.incrementAndGet();⟧
});
a.start();
b.start();
a.join();
b.join();
System.out.println(counter.get());`,
[['3 4','7'],['0 0','0'],['10 0','10'],['1000 1000','2000'],['27 19','46']],
'两个线程的循环体都要使用 counter.incrementAndGet() 或等价的原子加法。只替换一个窗口仍可能出现覆盖。','每次成功的原子自增贡献一个单位，总数才等于两个窗口次数的和。若要同时维护多个互相依赖的字段，还需保护更大的临界区。',
J('Scanner in = new Scanner(System.in);\n__EDIT__','','','checked java.util.concurrent.atomic.AtomicInteger'),'只写 main 内语句，已导入 AtomicInteger'
]),
D('12.5',[
 ['ExecutorService','把任务交给执行器安排，任务和线程不再一一对应。使用完毕后要明确执行 shutdown 等关闭操作，避免程序结束时还有长期等待的线程。','ExecutorService pool = Executors.newFixedThreadPool(2);'],
 ['Future','某次异步任务的结果凭据。get 会在需要时等待，成功时交回值，任务内部抛出的异常会由 ExecutionException 携带。','Future<Integer> f = pool.submit(() -> 2 + 3);\nint answer = f.get();'],
 ['取消与超时','带时限的 get 到达时限会抛出 TimeoutException，但不会自动让任务终止。cancel(true) 会尝试中断执行中的任务，任务也需要愿意响应。','try { f.get(1, TimeUnit.SECONDS); }\ncatch (TimeoutException e) { f.cancel(true); }']
],[
'已经提交的任务，出错的那条消息从哪里取回',
'批量导入时，第一份数据不一定合法。将字符串转换交给线程池后，~submit~ 通常很快把 Future 交给调用者。即便稍后任务转换失败，不能指望包住 submit 的格式异常捕获分支一定能看到它。|工作线程在另一条执行路线上抛出的异常被结果凭据记录。当调用者执行 get 时，出现的外层异常是 ~ExecutionException~。通过 ~getCause()~ 才能区分原来是格式问题、算术问题还是程序自身的其他错误。|下方把一条坏任务和一条好任务都交给同一个单线程执行器。先取坏任务的结果，针对它处理异常，再取好任务的结果。最后 finally 一定发出关闭请求。想一想，第一条失败为什么不应被翻译成“所有任务失败”？',
J(`ExecutorService pool = Executors.newSingleThreadExecutor();
try {
    Future<Integer> bad = pool.submit(() -> Integer.parseInt("X"));
    Future<Integer> good = pool.submit(() -> 7 * 6);
    try {
        System.out.println(bad.get());
    } catch (ExecutionException ex) {
        System.out.println(ex.getCause().getClass().getSimpleName());
    }
    System.out.println(good.get());
} finally {
    pool.shutdown();
}`,'','','checked'),
'NumberFormatException\n42','第一次 get 让调用者得到 ExecutionException，程序打印其中原始异常的简短类名。处理后继续获取第二个 Future，它独立保留 42。','先看被打印的是 ex 自己还是 ex.getCause()。第一条任务虽然没有结果，第二条仍然已经提交。','把两个 Future 分别当成两张回执，第一张记录了失败的原因，第二张记录了成功的计算值。'
],[
'只翻译预期内的格式失败',
'输入两个单词，交给两个独立的 Callable 转成 int。结果按输入顺序分行输出，无法转换的那一项输出 BAD，另一项仍要尝试获取。只有明确的 NumberFormatException 可以翻译成 BAD，其他任务异常继续向上传递。|主程序负责按顺序提交并在 finally 中关闭线程池。请实现 collect，在其中处理 get 时抛出的 ExecutionException，并查看真实原因。不要用 catch(Exception) 把中断和编程错误一起吃掉。',
`static String collect(Future<Integer> task) throws Exception {
    ⟦return String.valueOf(task.get());¦try {
        return String.valueOf(task.get());
    } catch (ExecutionException ex) {
        if (ex.getCause() instanceof NumberFormatException) return "BAD";
        throw ex;
    }⟧
}`,
[['X 17','BAD\n17'],['-6 q','-6\nBAD'],['20 22','20\n22'],['2147483648 fail','BAD\nBAD'],['004 +7','4\n7']],
'捕获 ExecutionException ex 后，检查 ex.getCause() instanceof NumberFormatException。没有匹配时 throw ex。','分别处理两个 Future 的结果，一个失败时仍能继续取下一个。中断或其他异常沿声明继续向上传播，同时 finally 依旧会关闭执行器。',
J('String a = in.next();\nString b = in.next();\nExecutorService pool = Executors.newFixedThreadPool(2);\ntry {\n    Future<Integer> x = pool.submit(() -> Integer.parseInt(a));\n    Future<Integer> y = pool.submit(() -> Integer.parseInt(b));\n    System.out.println(collect(x));\n    System.out.println(collect(y));\n} finally {\n    pool.shutdown();\n}','__EDIT__','','checked java.util.concurrent.ExecutionException'),'只写 collect 方法'
]),
D('12.6',[
 ['类路径 classpath','编译器和运行时用来查找类定义的目录和 JAR 列表。Windows 中多个位置以英文分号分开。目录要指向包结构的根，而不是包目录本身。','java -cp "out;lib/*" shop.Main'],
 ['资源与工作目录','按文件路径读相对文件时，起点通常是运行时工作目录。随程序分发的只读资源可以通过类加载路径访问。学员修改的数据应保存在另一个明确位置。','Main.class.getResourceAsStream("/catalog.txt")'],
 ['运行参数 args','启动类名或可执行 JAR 后面的命令行参数会作为字符串数组交给标准 main。它们与程序启动后从 System.in 读到的内容分开。','java -cp out Main report 5\nargs[0] 为 report，args[1] 为 5。']
],[
'交付给另一台电脑时，怎样让用户选择运行模式',
'在命令提示符里写 ~java -cp out Main report 5~，Java 启动器处理类路径和入口，位于 Main 后面的两个值才进入 main 的 args 数组。即使最后一个参数看起来是数字，它最初也还是字符串。直接访问 args[1] 以前，必须先确认用户给够了参数。|研习室常规输入区模拟的是标准输入，本次没有从命令行额外传入参数。为了无需打开另一个窗口就能核对协议，把“解释参数”拆成一个接收 String 数组的方法。main 负责模拟不同的启动方式。|下面明确区分没有参数、合法模式和未知模式。把选择逻辑单独拿出来后，同一套测试既能接收模拟数组，又能在导出程序中直接使用 main 收到的 args。',
J('System.out.println(mode(new String[]{}));\nSystem.out.println(mode(new String[]{"report", "5"}));\nSystem.out.println(mode(new String[]{"help"}));',`static String mode(String[] params) {
    if (params.length == 0) return "DEFAULT";
    if (params.length == 2 && "report".equals(params[0])) {
        return "LIMIT " + params[1];
    }
    return "USAGE";
}`),
'DEFAULT\nLIMIT 5\nUSAGE','空数组走默认模式，两个参数且首项是 report 时使用第二项，其他形式提示用法。这里还没有确认第二个参数真是可用的数量。','第一个数组长度是 0，第二个长度是 2。help 是一个真实参数，并非空数组。','将每种启动方式都先翻译成数组长度和第一项，长度不足就不要再去读取不存在的下标。'
],[
'给交付程序补上启动参数校验',
'为了在课堂内复现命令行，输入区用一个整数 k（0 到 4）和后续 k 个词组成模拟 args。没有参数时用 DEFAULT。若恰有 report 和 1 至 50 的整数两个参数，输出 LIMIT 加空格和规范化后的整数。其余输入输出 USAGE。|约定数量按 Integer.parseInt 解析，007 会以 7 输出。程序里模拟参数组装的部分已经写好。打包后真实参数直接来自 main，mode 方法无需改变。请展开完整程序分清两层职责。',
`static String mode(String[] params) {
    if (params.length == 0) return "DEFAULT";
    ⟦return "USAGE";¦if (params.length != 2 || !"report".equals(params[0])) return "USAGE";
    try {
        int n = Integer.parseInt(params[1]);
        if (n >= 1 && n <= 50) return "LIMIT " + n;
    } catch (NumberFormatException ex) {
        return "USAGE";
    }
    return "USAGE";⟧
}`,
[['0','DEFAULT'],['2 report 007','LIMIT 7'],['2 report 50','LIMIT 50'],['2 report 51','USAGE'],['2 report many','USAGE'],['1 report','USAGE'],['3 report 1 X','USAGE'],['2 load 4','USAGE']],
'先检查数组长度和命令名，再读下标 1。把解析放进 try，只处理数字格式的问题。','让参数错误都得到统一且可测试的用法提示。真实工程里通常还会给失败的命令设置不同的进程退出码，便于调用脚本识别。',
J('int k = in.nextInt();\nString[] simulated = new String[k];\nfor (int i = 0; i < k; i++) simulated[i] = in.next();\nSystem.out.println(mode(simulated));','__EDIT__'),'只写 mode 方法'
]),
D('12.7',[
 ['状态机','把允许的状态、可接受的操作及其后果分别列出来。可借与在借是两种状态。在借时的到期日用来推算是否逾期，未必要再储存一份会过时的逾期标记。','FREE → LEND 成功 → BORROWED → BACK 成功 → FREE'],
 ['查询日与结算日','查询日用于临时计算现在有哪些书逾期，未归还时不应提前累计费用。结算日是实际归还那天，收费和清除借阅记录在成功的归还操作中完成。','到期 4 月 8 日，4 月 10 日查询时逾期两天。4 月 11 日归还才收取三天的费用。'],
 ['验收矩阵','把业务动作、初始状态、边界条件、期望回复和之后允许的状态组合起来。实现以后再用几条相邻命令验证它们之间的联系。','借出 → 过早归还失败 → SHOW 仍为在借 → 合法归还 → 再次归还失败。']
],[
'交付后遇到续借需求，先改哪张表',
'项目完成后，图书馆提出一种新操作 RENEW。每次借阅只准续借一次，最迟在当前到期日当天申请。续借从原到期日起延长 7 天，不能从申请日重新计算。这个新要求会影响哪些旧命令？先不用修改主项目，单独把日期规则和状态变化演练清楚。|假设 2024 年 2 月 15 日借出，14 天后刚好是闰年的 2 月 29 日。2 月 20 日就申请续借，不能丢掉原来剩余的九天。如果错误地从申请日向后算七天，续借后的期限甚至会早于原到期日。|在下面较小的模型里，未使用的资格由 renewed 保存。申请成功后改变两个状态。再次收到同样的请求时，要给出明确回复，同时保持到期日不变。主项目原来的 LATE 与 BACK 则都应该读取新的到期日。',
J('Loan l = new Loan();\nSystem.out.println(l.renew(LocalDate.parse("2024-02-20")));\nSystem.out.println(l.renew(LocalDate.parse("2024-02-28")));\nSystem.out.println(l.due);','',`class Loan {
    LocalDate due = LocalDate.parse("2024-02-29");
    boolean renewed;
    String renew(LocalDate day) {
        if (renewed) return "USED";
        if (day.isAfter(due)) return "LATE";
        due = due.plusDays(7);
        renewed = true;
        return "OK";
    }
}`),
'OK\nUSED\n2024-03-07','第一次在到期前申请成功，从 2 月 29 日加七天得到 3 月 7 日。第二次申请即使也不晚，资格已经使用，日期不再改变。','请把加七天的起点放在 l.due 上。第二次申请触发提前返回，不会再加一次。','把借出日、申请日、原到期日、新到期日分别写在一条时间线上。新增的七天接在原期限之后。'
],[
'交付一个可单独验收的续借方法',
'这是原借还项目之外的扩展实验。输入一笔有效的到期日和两个按先后排列的申请日期，均为 ISO 日期且不早于原借出日。起始还未续过。每次先检查是否已经续借，是则回复 USED。否则若超过当前期限，回复 LATE。其余情况将原期限延长 7 天并回复 OK。最后打印到期日，共三行。|程序只处理已存在且在借的书。请保证拒绝不改动状态，当天申请成功，第二次优先报告 USED。完成后可以把操作移入导出的项目，给已归还、未登记以及开始下一次借阅的情境另写验收数据。',
`String renew(LocalDate day) {
    ⟦due = day.plusDays(7);¦if (used) return "USED";
    if (day.isAfter(due)) return "LATE";
    due = due.plusDays(7);
    used = true;⟧
    return "OK";
}`,
[['2024-02-29 2024-02-20 2024-02-28','OK\nUSED\n2024-03-07'],['2026-04-30 2026-04-30 2026-05-18','OK\nUSED\n2026-05-07'],['2026-02-23 2026-02-24 2026-02-26','LATE\nLATE\n2026-02-23'],['2026-12-28 2026-12-27 2026-12-28','OK\nUSED\n2027-01-04']],
'先用 used 拦住第二次续借，再检查 day.isAfter(due)。更新时用 due.plusDays(7) 的返回值覆盖旧期限，最后记下资格已使用。','新业务先以小方法做真实测试，再接回命令解析、逾期查询和归还收费。保持原协议的测试仍全部通过，才能把新增功能和已有功能之间的冲突暴露出来。',
J('Loan loan = new Loan();\nloan.due = LocalDate.parse(in.next());\nSystem.out.println(loan.renew(LocalDate.parse(in.next())));\nSystem.out.println(loan.renew(LocalDate.parse(in.next())));\nSystem.out.println(loan.due);','','class Loan {\n    LocalDate due;\n    boolean used;\n    __EDIT__\n}'),'只写 Loan 内的 renew 方法'
]),
]

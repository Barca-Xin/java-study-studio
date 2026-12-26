import {unit,C,W,L,P,T,D,J} from './shared.js'
const setFrame=J('Scanner in = new Scanner(System.in);\n__EDIT__','','','java.util.Set java.util.LinkedHashSet')
export default unit(
['8.3','一件事只登记一次','Set 与相等规则',39,'用集合去重，利用 add 的返回值识别重复，并为自定义键定义一致且稳定的相等规则。'],
[
C('订单总笔数和独立顾客数',
'早上有四笔订单，顾客代号依次是 A、B、A、C。订单总笔数是 4，但来过的顾客只有 3 位。若用 List 保存订单，第二个 A 当然要留下。现在只关心谁来过，想让同一个代号只出现一次。|~Set~ 表示不重复的元素集合。普通 HashSet 不保证遍历顺序。若报告需要按第一次出现的顺序列名，就选择 LinkedHashSet。两种容器都能通过 ~contains~ 询问某个元素是否存在。|注意 Set 没有 List 那样的 get(0)。如果业务要求按下标取第几条记录，先考虑 List。',
D('登记名单',['加入 A','Set<String> s = new LinkedHashSet<>();\ns.add("A");','[A]','第一位顾客登记成功。'],['再来 B 和 A','s.add("B");\ns.add("A");','[A, B]','第二次出现的 A 不增加人数，也不会把它移动到末尾。'],['最后加入 C','s.add("C");\nint unique = s.size();','3 位','四笔订单来自三位不同顾客。']),
'想查每个人一共下了多少单，哪种结构更直接？','Map<String, Integer>','每个顾客代号对应一个累计数量。Set 只能直接告诉我们出现过没有。','只用 Set<String> 保存代号','第二次加入 A 后，名单里能否看出他已经买过两次？','一个 int 总数','总数可以回答有几笔，却没法再按不同代号分别查询。','拿签到表和次数统计表比较。签到表每个名字出现一次。统计表还要在同一行填上数量。'),
W('add 本身能回答“是不是第一次”',
'给 Set 调用 add，若集合原来没有这个元素，就加入并返回 true。如果它已经存在，集合内容不变，返回 false。利用这个结果可以把“先查重再插入”表达成一个操作。|这不意味着 false 是程序错误。统计重复扫码时，false 恰好是我们要找的事件。先想清楚你想数的是重复发生的次数，还是出现过重复的代号种类数。|下面的程序把每一次添加结果都打印出来。两个不同 String 对象的内容相同，集合也会把它们当成同一个值。',
'Set<String> s = new LinkedHashSet<>();\nSystem.out.println(s.add("T"));\nSystem.out.println(s.add(new String("T")));\nSystem.out.println(s.add("t"));\nSystem.out.println(s.size());',
'依次写出三个布尔值和最后的数量，每行一个。','true\nfalse\ntrue\n2','字符串内容比较区分大小写。第二个 T 已存在，小写 t 却是一个不同的代号。','请不要用引用 == 判断两个 String。第二次创建的对象虽然是新的，但里面的内容是什么？','想象名单上用大写和小写区分两类编号。先查是否有完全相同的一项，再决定要不要另起一行。'),
L('数清多扫了几次',
'每件包裹第一次扫码时录入系统。后面相同条码再出现，都计作一次重复扫码。例如 A A A 一共发生了两次重复。|下面先创建一个空集合，逐个读条码。请只在本次没有加入新元素时增加计数。最终先打印独立条码数，再打印重复事件次数。',`Set<String> seen = new LinkedHashSet<>();
int n = in.nextInt();
int repeats = 0;
for (int i = 0; i < n; i++) {
    String code = in.next();
    boolean fresh = seen.add(code);
    if (⟦fresh¦!fresh⟧) repeats++;
}
System.out.println(seen.size());
System.out.println(repeats);`,[['5 A B A A B','2\n3'],['3 A B C','3\n0'],['0','0\n0'],['3 X X X','1\n2']],
'变量 fresh 直接保存 add 的返回结果。新条码是 true，要把重复事件计入，条件应当反过来。','还可以用总笔数减去不同代号数核对。如果要列出哪些代号重复过，可以再准备一个只保存重复代号的 Set。',setFrame),
C('两张代号一样的自定义卡片',
'假设我们定义了一个 Card 类，只有一个保存代号的 String 字段。两次 new Card("A") 产生两张不同的对象。即便字段完全相同，普通类如果没有改写 equals，就会沿用 Object 的默认身份比较。|Object 是 Java 类层次中的基础类，提供了 equals、hashCode 等通用方法。String 已经为自己定义了按文字内容判断相等的行为。自己写的 Card 不会自动猜出应该按哪个字段比较。|在你还不熟悉如何定义对象相等时，如果业务只按代号查重，直接把 String 代号放进 Set 是一种简单、可靠的选择。',
P('Set<Card> a = new HashSet<>();\na.add(new Card("T"));\na.add(new Card("T"));','Set<String> b = new HashSet<>();\nb.add("T");\nb.add(new String("T"));',['Card 未改写 equals','String 已有内容比较']),
'上面两组操作执行完，a.size() 与 b.size() 分别是几？','2 和 1','默认 Card 的两个实例按身份不同。String 按字符内容相等。','1 和 1','Card 里面有一个 String 字段，不代表 Card 自动按这个字段比较。在哪里声明了它的比较规则？','2 和 2','右边的 String 有自己的内容相等规则。集合无需把两个内容一样的字符串对象视为不同代号。','把卡片本身与卡片上的编号分开。按实体卡片数，两张就是两张。按会员代号数，两个相同编号只能算一名。'),
C('定义相等，需要一起考虑两个方法',
'如果业务确实要把 Card 对象直接作为集合元素，我们可以明确规定“代号相同就是同一张业务卡”。~equals(Object other)~ 回答内容是否相等，~hashCode()~ 给散列表一个用于安排查找的整数。|必须保证 equals 判为相等的两个对象，hashCode 也相同。反过来，两个整数相同不足以证明对象相等，所以仍然要有 equals。这里用同一个非空代号字段实现两个方法。|~instanceof~ 检查传入对象是否为 Card。null 也不会通过。通过之后再用 ~(Card) other~ 让编译器知道我们要按 Card 访问字段。~@Override~ 让编译器帮忙确认这确实覆盖了已有方法。下一节会进一步展开这个机制。',
'@Override\npublic boolean equals(Object other) {\n    if (!(other instanceof Card)) return false;\n    Card c = (Card) other;\n    return code.equals(c.code);\n}\n@Override\npublic int hashCode() {\n    return code.hashCode();\n}',
'两张卡按 code 相等时，下面哪一项必须相同？','它们的 hashCode 结果','集合要能按一致的规则寻找同一个业务键。这里让两个方法都从 code 得出结果。','它们必须是同一个对象','本次正是为了让不同对象也能按相同业务代号比较。','它们所有其他显示字段都必须相同','若规则只按 code 比较，备注不参与相等判断。把备注混入 hashCode 反而可能破坏一致性。','先问两张卡为什么被判断为相等。设计用于查找的数字时，不要依赖一个相等判断明确忽略、却可能变化的字段。'),
W('已经登记的键，不能随意改身份',
'假设 Card 作为 HashSet 的元素，按 code 比较。加入后把 code 从 A 改为 B，下一次查找所依赖的信息就和加入时不同，集合的查找行为不再可靠。合适的做法是避免修改参与比较的字段。|本课让 Card 类使用 final 修饰，表示不允许再派生子类。code 使用 private final String，创建后不再换代号。String 的内容也不可变，因而身份稳定。要换编号，应按原有身份移除旧对象，再创建新卡。|现在下面的 Card 已实现按非空 code 比较的 equals 和 hashCode。观察加入与移除操作各自的返回值。',
'Set<Card> cards = new HashSet<>();\nSystem.out.println(cards.add(new Card("A")));\nSystem.out.println(cards.add(new Card("A")));\nSystem.out.println(cards.remove(new Card("A")));\nSystem.out.println(cards.size());',
'依次写出这四行结果。','true\nfalse\ntrue\n0','添加、查重、移除都使用同一套相等约定。虽然每一步传入的是新对象，业务上只对应同一个代号。','最先只有一张 A 卡。第二次不会多出一张，第三次按同一代号就能找到它。','这次我们明确告诉系统“认编号”。想象每次提交的都是同一个编号 A，依次做登记、重复登记和注销。'),
L('让自定义代号真正按内容去重',
'完整程序把每个输入代号包装成独立的 Card，再加入 LinkedHashSet。已知 code 一定是非空的字符串。请在类中补好相等判断和对应的 hashCode。|草稿比较的是引用身份，结果会保留每一张新对象。改好之后，使用重复编号和大小写不同的编号分别验证。请保留前面的类型检查，防止将不兼容的对象强制转换。',`@Override
public boolean equals(Object other) {
    if (!(other instanceof Card)) return false;
    Card c = (Card) other;
    return ⟦this == c¦code.equals(c.code)⟧;
}
@Override
public int hashCode() {
    return ⟦0¦code.hashCode()⟧;
}`,[['4 A A B A','2'],['3 X x X','2'],['3 B B B','1'],['0','0']],
'使用字符串自己的内容比较 code.equals(c.code)。计算散列值时也使用同一个字段 code.hashCode()，不要依赖两次 new 的对象身份。','只返回常数 0 仍能满足相等对象散列值一致，但会让大量不同代号集中到相同位置。用稳定代号自己的方法既清楚又便于正常查找。',J('Set<Card> s = new LinkedHashSet<>();\nint n = in.nextInt();\nfor (int i = 0; i < n; i++) s.add(new Card(in.next()));\nSystem.out.println(s.size());','','final class Card {\n    private final String code;\n    Card(String code) { this.code = code; }\n    __EDIT__\n}'),'补全 Card 的两个比较方法')
],
['如果业务只按字符串代号识别商品，可以怎样避免复杂的对象比较？','用 Set<String> 保存稳定代号，或用 Map<String, Product> 从代号找到对象。若直接把自定义对象作为键，则让 equals 和 hashCode 遵守同一个稳定的身份规则。',['会区分重复的次数和种类数','能用 add 返回值识别第一次出现','能解释对象相等与查找依据的一致性'],
[['每个对象的 hashCode 都唯一吗？','不要求唯一。不同对象可以得到相同的散列值，内容相等的对象却必须给出相同的散列值。不要把它当作永久的商品编号。'],['为什么不随便拿价格来判断商品相同？','两个不同代号的商品可能同价。同一种商品今天和明天又可能价格不同。身份应当根据业务中稳定区分商品的部分定义。']]],
[J(`Set<String> seen = new LinkedHashSet<>();
Set<String> repeated = new LinkedHashSet<>();
int n = in.nextInt();
for (int i = 0; i < n; i++) {
    String code = in.next();
    if (!seen.add(code)) repeated.add(code);
}
System.out.println(seen);
System.out.println(repeated);`),'6 A B B C A B','[A, B, C]\n[B, A]',
[['Set<String> seen','两份不同的清单','第一份记录谁出现过，第二份记录谁已经第二次出现。'],['!seen.add','插入与判断同时完成','B 第二次进来时，seen 已经包含 B，于是把它放入 repeated。'],['println(repeated)','看首次发生重复的顺序','B 比 A 更早发生第二次扫码。第三次 B 不会让 repeated 再长出一项。']],
['输入 4 A A A A，第二行显示什么？',['[A, A, A]','[A]','[]'],1,'重复三次事件，但发生重复的代号只有一种。'],'改成只统计重复事件次数，用 A A A A 检查两种统计口径的区别。'],
['输入一批访客代号，按第一次发生重复的顺序，逐行列出至少出现两次的代号。每个代号最多输出一次，若无人重复，输出 NONE。','输入 n（0 到 50），之后是 n 个不含空白的代号。区分大小写。第一笔出现的次序不一定等于第二次出现的次序。',
J(`int n = in.nextInt();
Set<String> seen = new LinkedHashSet<>();
Set<String> duplicate = new LinkedHashSet<>();
for (int i = 0; i < n; i++) {
    String id = in.next();
    ⟦seen.add(id);¦if (!seen.add(id)) duplicate.add(id);⟧
}
if (duplicate.isEmpty()) System.out.println("NONE");
for (String id : duplicate) System.out.println(id);`),
[['6 A B B C A B','B\nA','按第二次出现排序'],['4 A A A A','A','重复多次只输出一次'],['3 A a B','NONE','大小写不同'],['0','NONE','空输入'],['7 C A C C B B A','C\nB\nA','三种代号交错']],
['第一次 add 成功只登记，第二次返回 false 才需要记入另一份清单。','第二份清单也要去重，还需要保持首次加入的顺序。','使用 if (!seen.add(id)) duplicate.add(id);。'],
['Map 的键按代号比较，加入后更改用来判断相等的代号，最可能破坏什么？',['列表的初始容量','键的查找可靠性','方法参数个数'],1,'用于关联和查找的身份信息在存放期间应保持稳定。'] ]
)

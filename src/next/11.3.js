import {unit,C,W,L,P,T,D,J} from './shared.js'
const goods=`class Goods {
    String code;
    int stock;
    Goods(String code, int stock) {
        this.code = code;
        this.stock = stock;
    }
}`
const sortFrame=J('Scanner in = new Scanner(System.in);\n__EDIT__','','','java.util.ArrayList java.util.List java.util.Comparator')
export default unit(
['11.3','把排序规则当成一个参数','Lambda 与比较器',48,'把比较两个元素的过程写成 Comparator，理解 Lambda 的目标类型，再组合主次排序和稳定的并列规则。'],
[
C('先给两件商品排个先后',
'产品经理要看一份“库存从少到多”的补货清单。排序工具可以替你反复移动元素，但它不知道在这个场景里一件商品为什么应排在另一件前面。需要有人提供一条比较规则。|~Comparator<T>~ 是一个接口，最关键的操作是 ~compare(T a, T b)~。返回负数表示 a 应在 b 前，返回 0 表示按这条规则两者并列，返回正数表示 a 在 b 后。看的是符号，不要求结果恰好只有 −1、0、1。|下方按库存升序比较。先判断 a 与 b 的相对位置，再看结果的符号。',D('compare(a, b) 的含义',['a 库存更少','Integer.compare(2, 5)','负数','2 比 5 小，应更早出现在补货清单。'],['一样多','Integer.compare(5, 5)','0','按当前排序规则并列，可能仍是两件不同商品。'],['a 库存更多','Integer.compare(8, 5)','正数','a 排在 b 的后面。']),
'两个代号不同的商品，库存都为 3。只按库存比较，返回 0 表示什么？','在这条排序规则下并列','并列不必代表两个对象相等。还可以继续使用代号打破并列。','程序需要删除其中一件','普通列表排序不会因为比较相同就删除元素。不要把比较顺序和集合去重混为一谈。','两个商品的全部字段相同','这次只观察库存，能从库存推断两件商品代号也相同吗？','两名选手成绩相同可以并列，但他们仍是两个人。比较结果只描述排序依据下的关系。'),
C('为什么不直接返回 a - b',
'小整数比较时，a 减 b 的符号看上去等同于大小关系。可如果 a 是 int 的最大值，b 为 −1，数学结果比 int 上限还大，溢出以后反而得到负数，比较方向就颠倒了。|用 ~Integer.compare(a, b)~ 表示整数升序更直接，也避免依赖减法结果的范围。long 使用 Long.compare，字符串可以用 a.compareTo(b) 按字符串的自然次序比较。|要按数值降序，可以交换传入次序 ~Integer.compare(b, a)~。不要随便让比较结果乘 −1，因为允许的负数结果还可能是最小整数。',P('int a = Integer.MAX_VALUE;\nint b = -1;\nint result = a - b;','int a = Integer.MAX_VALUE;\nint b = -1;\nint result = Integer.compare(a, b);',['用差值判断','明确比较大小']),
'若以“负数排前”为约定，左侧错误的减法会把谁排在前面？','错误地把最大值排在 −1 前','溢出让差值变成负数，正好反转了这次本应为正的判断。','仍然把 −1 排在前面','这是期望结果。再想想第 5 章最大整数加一会发生什么。','一定先抛异常，所以没有排序','Java 的普通 int 减法不会自动报告溢出。判断是否失真需要你自己选一个边界输入。','试着把 a − (−1) 改写成 a + 1，再代入 Integer.MAX_VALUE。'),
W('从实现类收缩到一行 Lambda',
'之前你写过实现 Pricing 的类。Comparator 也可以用一个具名类实现。若这个类只做一次简单的比较，可以把行为写成更短的 ~Lambda~ 表达式。|~(a, b) -> Integer.compare(a, b)~ 的左边列出参数名字，箭头右边是交回的比较结果。类型从左侧声明的 Comparator<Integer> 推断。这样的目标接口在这里有一个需要实现的抽象操作，也常叫函数式接口。|Lambda 不会在写下定义的那一刻就把所有数据排好序。要等 sort 或主动调用 compare 时，才使用你提供的这段行为。',
'Comparator<Integer> desc = (a, b) -> Integer.compare(b, a);\nList<Integer> n = new ArrayList<>(Arrays.asList(3, 8, 3, 1));\nn.sort(desc);\nSystem.out.println(n);',
'按列表默认格式写出排序后的结果，保留逗号后的空格。','[8, 3, 3, 1]','比较时交换了两个参数，因此从大到小。两个 3 仍然都在列表中。','先比较 3 和 8。交换参数后，较大的值会排在前面。结果要保留全部四项。','如果把两个 3 分别写在不同的卡片上，排序只会移动卡片，不会丢掉相同数字的那一张。'),
L('第一次自己写比较器',
'门店拿到一列可能为负的库存调整量。希望把增量由大到小显示，负数也按数值正常排列。请改变 Comparator 的比较方向。|不要把减法用作捷径。测试包含 int 的两个极端值，正是为了检查计算顺序是否会悄悄反转。|比较器只收到两个元素，不需要操作外层的整个列表。List.sort 会自动按需要重复调用它。',
`List<Integer> a = new ArrayList<>();
int n = in.nextInt();
for (int i = 0; i < n; i++) a.add(in.nextInt());
Comparator<Integer> order = (x, y) -> ⟦Integer.compare(x, y)¦Integer.compare(y, x)⟧;
a.sort(order);
System.out.println(a);`,[['4 3 8 -2 3','[8, 3, 3, -2]'],['3 -2147483648 0 2147483647','[2147483647, 0, -2147483648]'],['0','[]']],
'把 compare 的两个实参交换。降序时，x 大于 y 会让比较结果为负，从而把 x 放在前面。','这里先命名 order 再交给 sort。熟悉以后也可以直接把 Lambda 放进 sort 的括号中。',sortFrame),
C('按哪一个字段排序',
'当一个元素是商品对象时，可以显式写出两个对象的字段比较，也可以先告诉 Java 如何从一个元素中提取排序依据。~Comparator.comparingInt~ 接受一个从对象得到 int 的函数。|在 ~Comparator.comparingInt((Goods g) -> g.stock)~ 中，我们明确写出 g 的类型，避免较长的链式表达式里编译器缺少上下文。~thenComparing~ 则在前面的比较结果为 0 时使用第二个依据。|如果没有指定第二条规则，List.sort 是稳定的，比较结果为 0 的元素保持之前的相对顺序。题目若明确要求同库存时代号升序，就不能把原来顺序碰巧正确当成满足要求。',
'Comparator<Goods> order = Comparator\n    .comparingInt((Goods g) -> g.stock)\n    .thenComparing(g -> g.code);\ngoods.sort(order);',
'原序列是 C(2)、B(1)、A(2)。按库存升序，再按代号升序，最后是哪种顺序？','B、A、C','库存为 1 的 B 在前，其余两件并列时再按代号 A、C 排。','A、B、C','这相当于先按代号全局排序。第一条规则要求先看库存。','B、C、A','这更像只按库存做稳定排序，仍保持 C、A 的原始先后。加了第二条规则后会怎样？','先按库存把商品分成几摞，再在每一摞内部比较代号。代号只负责给同一摞排队。'),
W('reversed 放在不同位置会反转谁',
'业务改成库存从多到少，但相同库存时仍希望代号从 A 到 Z。~reversed()~ 反转的是调用它的那个比较器。如果先反转库存比较器，然后追加代号，只有库存方向反转。|如果把 reversed 放在整条链最后，库存和代号组成的整体次序都会翻转。没有并列时两种写法表面上很像，因此要故意设计一对库存相同的商品。|以 A 库存 4、C 库存 4、B 库存 2 为例。先按主规则分组，再单看 A 和 C 的次序。',
P('byStock.reversed()\n    .thenComparing(g -> g.code);','byStock.thenComparing(g -> g.code)\n    .reversed();',['只倒转主规则','倒转整组规则']),
'假设 byStock 原来按库存升序。分别写出两边的代号顺序，每行直接拼三个字母。','ACB\nCAB','两种都先放库存 4 的一组。区别在于 A、C 之间的第二规则是否也一起反转。','两行最后一项都是 B。第一行组内正序，第二行组内倒序。','把排序规则分成两个旋钮。左边只转第一个，右边把两个旋钮一起反向。'),
L('让最紧缺的商品先出现',
'下面的商品行包含代号和库存。请补全比较器，让低库存优先，同库存按代号从小到大。代号只含大写英文字母，不讨论语言区域的自然排序。|输入中会故意先给出字母靠后的商品，以便验证同库存时确实比较了代号。你也可以不用比较器工厂，改写成一段 Lambda，先比较库存再比较代号。',`Comparator<Goods> byNeed = Comparator
    .comparingInt((Goods g) -> g.stock)⟦;¦
    .thenComparing(g -> g.code);⟧
items.sort(byNeed);
for (Goods g : items) System.out.println(g.code);`,[['3 C 2 B 1 A 2','B\nA\nC'],['3 Z 0 B 0 A 0','A\nB\nZ'],['2 A 9 K 1','K\nA']],
'在分号前追加 .thenComparing(g -> g.code)。已有比较器产生的主次序将保留。','输入中只有并列项时，第二条规则才决定全部先后。若按实际业务只看库存，可以去掉第二规则以保持原始次序。',J('int n = in.nextInt();\nList<Goods> items = new ArrayList<>();\nfor (int i = 0; i < n; i++) items.add(new Goods(in.next(), in.nextInt()));\n__EDIT__','',goods,'java.util.Comparator'),'编辑比较和展示部分，items 已读入'),
C('比较器为什么不能今天向左、明天向右',
'排序算法会以你无法预先知道的次序反复询问比较结果。相同输入应得到彼此一致的关系。如果 a 排在 b 前、b 排在 c 前，a 也应排在 c 前。比较同一个元素时应返回 0。|不要在比较器里增加库存、删除列表成员，或用随机结果决定两件相同商品谁先。否则算法收到的关系可能前后冲突，程序即使有时运行完成，也不能依赖得到的排序。|Lambda 可以读取外部的局部变量，例如一个固定的阈值。被捕获的局部变量必须是 final 或赋值后没有再改动的变量。即使可以修改引用指向的对象，也应避免让比较条件在一次排序中改变。',
'Comparator<Integer> broken = (a, b) -> {\n    if (a < b) return -1;\n    return 1;\n};',
'这份比较器最直接的缺陷是什么？','当 a 和 b 相等时也返回正数','相等输入的比较应当返回 0。可以改用 Integer.compare，避免遗漏并列情况。','它使用了两个参数','比较本来就需要两项。关键是相等时走到哪一个 return。','Lambda 绝对不能写花括号','Lambda 可以有代码块。需要交回结果时，在代码块中明确写 return。','拿同一张卡片和自己比较。如果规则说它一定排在自己后面，已经无法形成合理的顺序。')
],
['按营业额降序，遇到同额再按代号升序，怎样避免把第二条规则也反过来？','先单独构造金额排序，调用 reversed 反转它，再用 thenComparing 添加代号。用两笔同额但代号相反的输入验证。',['理解比较结果的符号','能从接口过渡到 Lambda','能明确设置并列时的顺序'],
[['sort 会返回一个新列表吗？','List.sort 返回 void，它直接调整目标列表。若想保留原顺序，可先用 new ArrayList<>(original) 建立新的列表外壳，再对副本排序。'],['能不能直接把任意 Lambda 放到变量里？','Lambda 需要一个目标函数式接口来确定参数与返回类型。可以写 Comparator<Integer> c = (a,b) -> Integer.compare(a,b);，也可在 sort 的参数处让编译器得到上下文。']]],
[J(`int n = in.nextInt();
List<Goods> items = new ArrayList<>();
for (int i = 0; i < n; i++) {
    items.add(new Goods(in.next(), in.nextInt()));
}
Comparator<Goods> order = Comparator.comparingInt((Goods g) -> g.stock)
    .reversed().thenComparing(g -> g.code);
items.sort(order);
for (Goods g : items) System.out.println(g.code + "=" + g.stock);`,'',goods),'3 C 4 B 2 A 4','A=4\nC=4\nB=2',
[['new Goods','保存完整商品对象','排序移动的是对象引用，字段会跟随对应商品，不会错配。'],['comparingInt','先比较库存','把库存提取成 int，reversed 只反转这一条规则。'],['items.sort','原地改变先后顺序','列表里的商品仍然是原来的几件，打印时次序已经按两条规则确定。']],
['若把 reversed 移到 thenComparing 后，样例中第一行的代号是什么？',['A','B','C'],2,'库存和代号组成的整体被反转，所以同为 4 时 C 在 A 前。'],'删掉第二条规则，只按库存降序，再用 C 在 A 前的样例观察稳定排序。'],
['对仓库报表排序。库存少的先打印，同库存时单价高的在前。两项都相同，按商品代号升序。每行只打印代号。','输入 n（0 至 30），再给 n 组“代号 库存 单价”，代号为唯一的大写英文字母串，两个数字均为非负 int。若为空只打印 EMPTY。',
J(`int n = in.nextInt();
List<Row> rows = new ArrayList<>();
for (int i = 0; i < n; i++) {
    rows.add(new Row(in.next(), in.nextInt(), in.nextInt()));
}
⟦// 按三条规则排序¦rows.sort((a, b) -> {
    int k = Integer.compare(a.stock, b.stock);
    if (k != 0) return k;
    int p = Integer.compare(b.price, a.price);
    if (p != 0) return p;
    return a.code.compareTo(b.code);
});⟧
if (rows.isEmpty()) System.out.println("EMPTY");
for (Row row : rows) System.out.println(row.code);`,'',`class Row {
    String code;
    int stock;
    int price;
    Row(String code, int stock, int price) {
        this.code = code;
        this.stock = stock;
        this.price = price;
    }
}`),
[['4 D 2 7 B 1 5 C 1 9 A 1 9','A\nC\nB\nD','三级规则'],['2 A 3 1 B 1 0','B\nA','先库存'],['3 Z 4 9 A 4 8 K 4 12','K\nZ\nA','同库存按价降序'],['2 Z 1 9 A 1 9','A\nZ','同库存同价按代号'],['0','EMPTY','空表']],
['先比较库存，只有比较结果是零才需要继续看价格。','价格为降序，用 Integer.compare(b.price, a.price)。','在 Lambda 的代码块中，只要前一项不相等就 return 结果，最后返回 a.code.compareTo(b.code)。'],
['List.sort 的比较规则若判断两项相同，且没有第二规则，列表排序怎样处理它们？',['自动删除一项','保持原有相对顺序','一定改成倒序'],1,'稳定排序保留比较相同元素的原有相对先后。'] ]
)

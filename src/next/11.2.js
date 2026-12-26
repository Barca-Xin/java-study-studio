import {unit,C,W,L,P,T,D,J} from './shared.js'

export default unit(
['11.2','同一套算法，保留不同的数据类型','泛型方法与边界',48,'用类型参数表达输入和输出的联系，理解为什么泛型集合不能随意替换，并按数据流选择通配符。'],
[
C('不用每换一种清单就重写同一段方法',
'我们想得到一份清单的最后一项。姓名清单需要返回 String，积分清单需要返回 Integer，商品清单需要返回 Product。求下标的过程完全相同，变的只有元素类型。|可以把所有结果都写成 Object，让调用者自己转回需要的类型。但这样编译器很难替你确认“传入的是字符串清单，取出的也该是字符串”。泛型方法让这条对应关系直接体现在声明里。|下面的 T 是一个临时类型名字，习惯用 T 表示 Type。第一个 ~<T>~ 声明本方法可以使用一个类型参数，接下来的 T 表明返回值使用这个类型，List<T> 表明输入清单装的也正是它。',
'static <T> T last(List<T> list) {\n    return list.get(list.size() - 1);\n}',
'若传入 List<String> 且保证非空，调用者可以直接用哪种变量接住返回结果？','String','这次调用中 T 对应 String，返回类型和传入元素类型保持相连。','List<String>','返回类型是 T，不是 List<T>。这里交回最后一项，还是整张清单？','只能用 int','最后一个下标确实是整数，但 get 的结果是那个位置上保存的元素。','暂时把方法声明里所有 T 都换成 String。再从左到右读“返回什么、接收什么”。'),
W('每次调用都可以推断不同的 T',
'一般情况下编译器可以根据实参和接收位置推断 T，因此调用时只写 last(names) 就可以。对整数列表，T 为 Integer。把返回的 Integer 交给 int 变量时，又会发生上一章的自动拆箱。|由于类型参数不能直接写 int，这里仍然用 List<Integer>。~Arrays.asList(4, 7, 9)~ 中的整数会装箱。我们只读取，不会对这个固定大小列表执行增删。|看下面两个调用。第一个返回文字，第二个返回整数对象。注意最后一行的括号保证先把数字加一。',
'List<String> names = Arrays.asList("A", "B");\nList<Integer> nums = Arrays.asList(4, 7, 9);\nString name = last(names);\nint n = last(nums);\nSystem.out.println(name + (n + 1));',
'最终控制台出现什么？','B10','同一个方法第一次交回 B，第二次交回 Integer 9。括号内先得到 10，再接到 B 后面。','先把两次 last 分别替换为它们的最后一个元素。注意 n + 1 外面有一对括号。','把两份清单最右边的纸条取出来。一张是 B，另一张是 9，计算那张要先加一。'),
L('保留类型，同时照顾空列表',
'只写 last(list) 会在空列表上访问下标 −1。现在我们给方法增加一个 fallback，表示列表为空时应该使用的备用值。它也采用 T 类型。|请完成方法体。主程序会用它处理一份名字列表和一份整数列表。若输入数量是 0，两次调用分别使用 NONE 和 −1。|一个方法有多个类型参数位置，并不意味着里面就要判断“现在是字符串吗”。只根据列表是否为空决定拿哪一个 T 即可。',
`static <T> T lastOr(List<T> list, T fallback) {
    ⟦return fallback;¦if (list.isEmpty()) return fallback;
    return list.get(list.size() - 1);⟧
}`,[['2 A 5 B 8','B\n8'],['0','NONE\n-1'],['1 007 12','007\n12']],
'先判断 list.isEmpty()，成立时返回传进来的备用值。其他情况返回最后一项，整个方法不需要强制类型转换。','你已经写出了一个能在两种具体类型上工作、又保留返回类型的通用方法。',J('int n = in.nextInt();\nList<String> names = new ArrayList<>();\nList<Integer> values = new ArrayList<>();\nfor (int i = 0; i < n; i++) {\n    names.add(in.next());\n    values.add(in.nextInt());\n}\nSystem.out.println(lastOr(names, "NONE"));\nSystem.out.println(lastOr(values, -1));','__EDIT__'),'写一个带类型参数的方法'),
C('为什么 T 上不能直接做任何运算',
'若声明里只有 ~<T>~，调用者可以交来 String、商品、整数等各种引用类型。此时编译器无法保证每一种 T 都有 doubleValue 方法，也无法把两个任意对象直接用减号相减。|想把各种数字读成 double，可以用 ~<T extends Number>~ 指定上界。这表示 T 必须是 Number 或它的子类型。Integer、Long 和 Double 都符合，并且能够通过 Number 对外提供的 doubleValue() 取出近似的小数值。|注意类型上界只保证能够调用这个方法，不保证转换后仍有完整精度。精确金额的计算会放到后面的 BigDecimal 一节。',P('static <T> double view(T x) {\n    return x.doubleValue();\n}','static <T extends Number> double view(T x) {\n    return x.doubleValue();\n}',['没有约束','给出数值上界']),
'左边为什么不能按原样编译？','不保证所有 T 都提供 doubleValue','编译器需要对声明允许的每一种类型都能说得通。添加明确上界以后才获得相应方法。','因为泛型方法不能返回 double','方法的返回类型可以是普通基本类型。受限制的是泛型参数不能直接指定为基本类型。','因为方法不能是 static','前面的 lastOr 就是静态泛型方法。它单独声明了自己使用的 T。','如果你让访客都交一份“数值换算表”，就要确认允许进入的人都会这种换算。String 会满足这个条件吗？'),
C('Integer 是 Number 的子类，为什么列表却不能直接换',
'一个 Integer 可以交给一个 Number 变量。集合的情况容易让人误解。假如 ~List<Integer>~ 可以随意赋给 ~List<Number>~，那么你就能通过后者把一个 Double 加进去。原来只装整数的列表立刻失去类型保证。|所以直接的这种赋值不会通过编译。这个性质叫泛型的不变性。先理解它保护了什么，再记术语。|有些方法只想读取数字，并不打算增加元素。这时可以换一个更准确的参数类型，告诉编译器它接收某一种具体数值类型的列表。',
'List<Integer> ints = new ArrayList<>();\n// 假设这一句被允许（实际会编译失败）\nList<Number> nums = ints;\nnums.add(2.5);\nInteger first = ints.get(0);',
'上面故意写错的程序想说明什么风险？','整数列表可能被另一个入口放进小数','编译器在第二个引用的赋值处就阻止了这个风险，后面几句不会真的执行。','2.5 不是一个数字','Double 同样属于 Number 的子类型。问题在那个列表最初承诺装的是哪一种数字。','数组下标从 1 开始','这里使用的是列表位置 0，没有下标问题。风险在于读到的类型不匹配。','一个容器贴着“只能放整数”，若同时给另一个人贴一张“什么数字都能放”的使用说明，两份承诺能同时保证吗？'),
W('上界通配符让方法安全地读取',
'~List<? extends Number>~ 可以读成“里面是某一种 Number 或它的子类，但我现在不需要知道具体是哪一种”。取出元素后，按 Number 的能力使用是安全的。|这样的参数可以接受 List<Integer> 也可以接受 List<Double>。但不能随手 add 一个普通 Integer，因为本次传入的也可能是一份只允许 Double 的清单。这并不意味着列表变成了只读对象，例如清空操作在类型层面仍可能允许，所以应限制方法体只做所承诺的工作。|下面的 total 把元素依次读成 double 后相加。两次调用都能用对应类型的元素初始化列表。',
'static double total(List<? extends Number> xs) {\n    double sum = 0;\n    for (Number x : xs) sum += x.doubleValue();\n    return sum;\n}\n// main 中\nSystem.out.println(total(Arrays.asList(2, 3)));\nSystem.out.println(total(Arrays.asList(1.5, 2.0)));',
'分两行写出两次返回并打印的结果。','5.0\n3.5','两份列表的元素具体类型不一样，但每项都可以当成 Number 读取。返回类型固定为 double。','第一笔虽然传入两个整数，方法里的 sum 仍然是 double。第二笔有一个 1.5。','把每项先写成 double 的形式。第一组变成 2.0 和 3.0，第二组直接相加。'),
C('下界通配符为什么适合接收数据',
'反过来，如果任务是把整数写进一个目标列表，~List<? super Integer>~ 表示它可能是 List<Integer>、List<Number> 或 List<Object>。这些列表从类型上都允许存入一个 Integer。|已有元素却未必都是整数。例如实际传来 List<Number>，调用前可能已经存着 2.5。因此取出时只能普遍保证拿到 Object，不能凭这个参数声明就把每一项都当成 Integer。|把问题分成来源和目标。来源需要安全读取到某种值，常用 extends。目标需要安全写入该类型，常用 super。若同一个清单要同时精确读写，就留用 List<T>。',
D('按数据流选择',['读数值','List<? extends Number> source','读作 Number','可以是整数清单，也可以是小数清单。'],['写整数','List<? super Integer> target','可以写入 Integer','允许目标本身保存更宽的类型。'],['原样读写','List<Integer> values','读取和写入整数','当只处理整数时，简单的具体类型就足够。']),
'若想把整数 5 写入可能是 List<Number> 的目标，哪种参数允许这个动作？','List<? super Integer>','Integer 可以写进一个接受 Integer 或其父类型的集合。实际集合还需支持增删操作。','List<? extends Number>','它还可能是 List<Double>。你能保证这份列表接收 Integer 吗？','List<?>','未知类型可能根本不是数字。只知道它是某种元素组成的列表。','寄送一箱苹果时，收件处若写“可以收苹果”或“可以收水果”，都容得下苹果。若只写“某一种水果”，还可能指梨。'),
L('把一组正整数交给更宽的列表',
'请完成 copyPositive。来源为整数列表，目标可能是整数列表，也可能是一份已经装有其他数值的 Number 列表。只把大于 0 的整数追加过去，并返回本次新增了几项。|外层特意在目标里预放了 1.5，检验你的方法会不会错误地清空旧数据，或把目标当前总长度当成本次新增数。|先在纸上写出每一项流动方向，再决定哪里读取、哪里调用 add。本题约定来源和目标是不同容器。',
`static int copyPositive(List<? extends Integer> source,
                        List<? super Integer> target) {
    int count = 0;
    for (int n : source) {
        ⟦// 只复制正数，统计新增次数¦if (n > 0) {
            target.add(n);
            count++;
        }⟧
    }
    return count;
}`,[['4 2 -1 0 7','2\n[1.5, 2, 7]'],['0','0\n[1.5]'],['3 4 4 4','3\n[1.5, 4, 4, 4]']],
'在 if (n > 0) 内执行 target.add(n) 和 count++。不要读取目标旧元素或把它们再算进 count。','本题用带边界的声明练习读与写。Integer 本身不能再派生子类，实际只需整数来源时 List<Integer> 也往往更简洁。',J('int n = in.nextInt();\nList<Integer> source = new ArrayList<>();\nfor (int i = 0; i < n; i++) source.add(in.nextInt());\nList<Number> out = new ArrayList<>();\nout.add(1.5);\nSystem.out.println(copyPositive(source, out));\nSystem.out.println(out);','__EDIT__'),'实现一个只负责复制正数的方法')
],
['如果方法只需要把任意数字清单求和，为什么不要求所有人都传 List<Number>？','List<Integer> 不会自动成为 List<Number>。读取时用 List<? extends Number> 更符合意图，能接受不同数值清单，按 Number 读取即可。',['能说明类型参数如何连接输入和返回值','能用上界获得特定方法','能按读取和写入方向选择参数类型'],
[['问号和 T 有什么区别？','T 是给类型取了名字，可以在多个位置重复使用以表达同一种类型。问号表示某种未指定的类型，适合不需要在别处再次命名它的情况。'],['用了泛型是不是运行时每个元素都会再做一次检查？','泛型主要让编译器在编译阶段检查用法和建立类型联系。不要依赖它验证来自文件的文本。输入的格式和业务含义依然需要实际检查。']]],
[J(`List<Integer> counts = Arrays.asList(3, 4);
List<Double> weights = Arrays.asList(1.5, 2.25);
System.out.println(sum(counts));
System.out.println(sum(weights));
System.out.println(first(Arrays.asList(in.next(), "B")));`,`static double sum(List<? extends Number> xs) {
    double total = 0;
    for (Number n : xs) total += n.doubleValue();
    return total;
}

static <T> T first(List<T> xs) {
    return xs.get(0);
}`),'TEA','7.0\n3.75\nTEA',
[['static double sum','只读不同数值清单','声明不需要知道具体的数值子类，但要能调用 Number 的方法。'],['static <T>','返回类型随清单变化','这里输入保证非空，first 将元素类型保留到了返回值。'],['first(Arrays','观察实际的类型推断','两个参数都是 String，所以调用得到 String。']],
['输入改成 007，第三行会是什么？',['7','007','0.07'],1,'next() 返回 String，泛型方法保留这份文字，并不会自动转换成整数。'],'把 first 的输入改成 Arrays.asList(8, 9)，尝试用 Integer 接住它。'],
['完成一个通用复制方法 pour，将 source 中的前 k 项按原顺序追加到 target。若 k 超出长度就只复制已有项，k 为 0 时不添加。方法应同时适用于整数到 Number 和文字到 Object 的两组调用。','输入 n、k（0 至 20）及 n 个整数。主程序同时用相同的 k 复制固定的 A、B、C。输出两个目标列表，各一行，保留原有的 0.5 和 X。',
J(`int n = in.nextInt();
int k = in.nextInt();
List<Integer> numbers = new ArrayList<>();
for (int i = 0; i < n; i++) numbers.add(in.nextInt());
List<Number> out = new ArrayList<>();
out.add(0.5);
pour(numbers, out, k);
List<Object> words = new ArrayList<>();
words.add("X");
pour(Arrays.asList("A", "B", "C"), words, k);
System.out.println(out);
System.out.println(words);`,`static <T> void pour(List<? extends T> source, List<? super T> target, int k) {
    ⟦// 只用清单大小和 k 决定何时停止¦for (int i = 0; i < k && i < source.size(); i++) {
        T x = source.get(i);
        target.add(x);
    }⟧
}`),
[['3 2 4 5 6','[0.5, 4, 5]\n[X, A, B]','两种元素类型'],['1 8 7','[0.5, 7]\n[X, A, B, C]','超出长度'],['0 1','[0.5]\n[X, A]','空数字列表'],['3 0 1 2 3','[0.5]\n[X]','不复制任何项'],['2 2 -1 -1','[0.5, -1, -1]\n[X, A, B]','保留重复值']],
['源和目标是不同列表，已有内容要保留。','下标要同时满足 i < k 和 i < source.size()。','用 T x = source.get(i); 读取，再调用 target.add(x);。'],
['一个方法需要原样返回输入清单的一项，怎样最明确表达对应关系？',['Object first(List<?> xs)','<T> T first(List<T> xs)','int first(List<String> xs)'],1,'在参数和返回类型位置使用同一个 T，调用者可以保留具体类型。'] ]
)

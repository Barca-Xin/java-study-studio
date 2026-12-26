import {unit,C,W,L,P,T,D,J} from './shared.js'
const frame=J('Scanner in = new Scanner(System.in);\n__EDIT__','','','java.util.List java.util.ArrayList java.util.stream.Collectors')
export default unit(
['11.4','让一组数据依次经过筛选、变换与汇总','Stream 与收集器',50,'从熟悉的循环推导流式处理，区分中间与终止操作，处理空结果，并按要求形成列表和分组报告。'],
[
C('先用已经会写的循环解决同一个问题',
'报表只想统计已付款订单中金额至少为 30 的部分。今天先假设输入已经是已付款列表。普通写法会逐笔读取，跳过太小的，然后把其余金额转换为分，加入合计。|~Stream~ 可以把这几个步骤分别表示为一次筛选、一次变换以及一次汇总。它描述数据从哪里来、经过哪些操作、最后得到什么结果。集合负责保存原始数据，流负责这一次处理。|先对比下面两个版本。不要为了换写法而换写法，你需要知道每个操作和原来循环里的哪一步对应。',
P('long cents = 0;\nfor (int v : prices) {\n    if (v < 30) continue;\n    cents += 100L * v;\n}','long cents = prices.stream()\n    .filter(v -> v >= 30)\n    .mapToLong(v -> 100L * v)\n    .sum();',['原来的循环','等价的流式写法']),
'和 if (v < 30) continue; 对应的是哪一段？','filter(v -> v >= 30)','continue 写的是跳过的条件，filter 写的是保留的条件。一个排除不够的，一个留下足够的。','mapToLong(v -> 100L * v)','它改变单位和结果类型。金额太小会不会被保留，在哪一步决定？','sum()','sum 只对前面留下的数求和。若没有筛选，它会不问门槛地加上所有数。','把旧代码中“不要什么”换成一句“只要什么”。注意 30 这个边界别丢了。'),
W('追踪每一道操作交出的数据',
'假设当前清单是 12、30、45、7。先做 ~filter~，Lambda 被当成判断条件，只有交回 true 的元素继续流动。接着 ~mapToLong~ 把每个保留的整数变成用分表示的 long，最后 ~sum~ 给出总额。|下方是为了理解含义画出的中间状态。真实的 Stream 实现常常会把这些操作融合起来，一个元素就能依次通过好几步，不一定真的创建多张中间表。|把每个步骤的输入和输出写清楚，就不会混淆“30 元”和“30 分”的门槛。',D('各步的逻辑结果',['先筛选','filter(v -> v >= 30)','30, 45','只留下两笔，单位仍是元。'],['再变换','mapToLong(v -> 100L * v)','3000, 4500','每一笔分别乘 100，单位变成分。'],['最后汇总','sum()','7500','现在得到一个 long，不再是一组待处理的元素。']),
'把清单换成 30、8、31。先写通过筛选的笔数，再写换算成分后的合计，各一行。','2\n6100','30 和 31 都达到门槛。二者一共 61 元，也就是 6100 分。','注意 30 本身要保留。第一行是条数，第二行才是金额。','先把要保留的金额在纸上圈出来。数一遍圆圈，把圈内每个数乘 100，再求和。'),
C('为什么只写 filter 看不到计算结果',
'创建流并添加筛选、映射这样的~中间操作~，通常只是在描述接下来要做的工作。真正需要结果时，由 sum、count、collect、findFirst 等~终止操作~触发处理。若根本不需要全部结果，有些终止操作可以提前结束。|同一条流在终止操作后不能再拿来做第二次统计。原来的集合仍然存在，想再算一次可以重新从 prices.stream() 开始。不要把 Stream 当作已经生成、能反复查看的新 List。|下面的变量 saved 是一条准备筛选的流。运行第一次 count 以后，请检查第二次调用是否仍在复用它。',
'Stream<Integer> saved = prices.stream().filter(x -> x > 0);\nlong a = saved.count();\nlong b = saved.count();',
'需要两次独立统计时，怎样安排更合适？','重新从原集合创建流，或先收集为列表再复用','终止后已有流不能重复使用。若后面要反复利用筛选结果，收集成集合会更合适。','把第二次 count 改成另一个终止操作就行','问题在于同一条流已经消耗，换个终止操作也不会使它回到起点。','count 自动给原集合删掉不合格的项','这条读取路线没有对原集合做删除。原来的数据仍可以再次建立流。','一次性处理流水线完成后，原始材料清单还在。下一次要用新的处理过程，或拿上一次保存下来的成品。'),
L('把几道循环里的动作写成一条表达式',
'输入一组商品单价，单位为元。筛选至少 20 元的商品，将保留的单价换算成分，输出总额。若一项都没有达到，sum 的结果是 0。|下方把计算拆成多行，方便你逐段阅读。先补筛选条件，再补变换规则。想清楚筛选发生时数据使用什么单位。如果先变换，门槛也得换算。',
`int n = in.nextInt();
List<Integer> prices = new ArrayList<>();
for (int i = 0; i < n; i++) prices.add(in.nextInt());
long cents = prices.stream()
        .filter(x -> ⟦true¦x >= 20⟧)
        .mapToLong(x -> ⟦x¦100L * x⟧)
        .sum();
System.out.println(cents);`,[['4 12 20 30 5','5000'],['2 1 9','0'],['0','0'],['1 100000000','10000000000']],
'先保留 x >= 20 的值。接下来用 100L 乘 x，让乘法本身就在 long 范围执行。','stream 中的表达式仍遵守普通 Java 的类型规则。把 mapToLong 写在外面，不会让内部先发生的 int 乘法自动防止溢出。',frame),
W('把处理结果装回一份清单',
'有时我们要的不是一个总数，而是一份可继续使用的结果列表。~map~ 会把每个元素变换成一个新值，~collect(Collectors.toList())~ 将结果收集起来。这里使用从 JDK 8 开始就能运行的写法。|可以把 ~s -> s.trim()~ 简写为 ~String::trim~，叫方法引用。在这里，每个传来的 s 都是一个 String，操作正好是对它调用 trim。第一次读到双冒号时，可以在纸上先换回熟悉的 Lambda。|下面先整理首尾空格，再去掉空白内容，最后保留第一次出现的不同名称。distinct 根据元素的相等规则去重，对有序的列表流会保留最先出现的那份。',`List<String> names = Arrays.asList(" A ", "B", "A", " ", "b");
List<String> clean = names.stream()
    .map(String::trim)
    .filter(s -> !s.isEmpty())
    .distinct()
    .collect(Collectors.toList());
System.out.println(clean);
System.out.println(names.size());`,
'写出新清单和原清单的长度，各占一行。','[A, B, b]\n5','清理以后两个 A 相同，B 和 b 仍然不同。流的处理没有删除原始列表里的五个元素。','先去掉每一项自己的首尾空格，再判断是否应过滤。原始 names 的长度并不会跟着改变。','分别在两张纸上写原清单和处理后的清单。把新结果收集到第二张纸，不要去擦第一张。'),
C('如果没有第一项，要怎样告诉调用者',
'找出第一件缺货商品时，有可能所有商品都还充足。~findFirst()~ 的返回类型是 ~Optional<T>~，可以表示有一个结果，也可以明确表示空。它让调用者有机会先想好“没找到”应该怎么办。|~orElse("NONE")~ 指定没有结果时给出一个备用值。若后来还要区分真实的字符串 NONE 和无结果，直接保留 Optional 再用 isPresent() 判断会更合适。不要在没有确认结果存在时直接 get。|先考虑题目的约定。表示“没有第一项”和把一个合法的零库存结果当作空，两者含义不同。',
'List<Integer> levels = Arrays.asList(3, 0, 8);\nOptional<Integer> first = levels.stream()\n    .filter(x -> x == 0)\n    .findFirst();\nSystem.out.println(first.orElse(-1));',
'这里打印哪个数？','0','筛选真的找到了一个整数 0。只有不存在任何符合条件的元素时，才会取 −1。','-1','0 是一个存在的值。Optional 为空和里面装着整数 0 不是一回事。','8','findFirst 找的是筛选后遇到的第一项，8 本身不符合条件。','请回忆库存查询。某种商品已经卖空，和仓库从未登记过这种商品应该分开处理。'),
L('按要求生成一组不重复的编号',
'我们要把编号清单中所有非负的数取出来，去掉重复，再按从小到大排序，最终得到一份结果列表。~sorted()~ 采用元素的自然次序，整数的自然次序就是升序。|请补上筛选和去重。程序会额外打印原清单长度，帮助你验证处理没有意外修改原数据。这个任务不需要在 Lambda 里向另一个共享列表手动添加内容。',
`int n = in.nextInt();
List<Integer> raw = new ArrayList<>();
for (int i = 0; i < n; i++) raw.add(in.nextInt());
List<Integer> kept = raw.stream()
        ⟦.filter(x -> true)¦.filter(x -> x >= 0)
        .distinct()⟧
        .sorted()
        .collect(Collectors.toList());
System.out.println(kept);
System.out.println(raw.size());`,[['6 7 -3 1 7 0 1','[0, 1, 7]\n6'],['2 -2 -1','[]\n2'],['0','[]\n0'],['4 2 2 2 2','[2]\n4']],
'先写保留 x >= 0 的 filter，然后追加 .distinct()。不要调用 raw.remove 修改数据来源。','得到的新列表可以再次遍历。若确实需要可修改的特定容器，可以用 Collectors.toCollection(ArrayList::new) 明确创建 ArrayList。',frame),
C('当报表要按类别统计',
'第 8 章用 Map 手工累计了每个代号出现的次数。流也可以在 collect 阶段按键分组。~Collectors.groupingBy~ 的第一项告诉它按什么分组，第二项可以指定使用哪种映射，最后一项说明每组做什么统计。|~s -> s~ 把原来的代号直接作为分组键。~LinkedHashMap::new~ 表示需要时创建一张有插入顺序的表，~Collectors.counting()~ 在各组内分别计数，结果是 Long。这里使用顺序流。|把它和原来手写的循环并排读。如果要在某条坏数据出现时发出带行号的错误，显式循环可能更直观。学习新写法的目标是能选择合适的工具。',
P('Map<String, Long> m = new LinkedHashMap<>();\nfor (String s : ids) {\n    m.put(s, m.getOrDefault(s, 0L) + 1);\n}','Map<String, Long> m = ids.stream()\n    .collect(Collectors.groupingBy(\n        s -> s, LinkedHashMap::new,\n        Collectors.counting()));',['逐条更新计数','说明要按什么分组']),
'若输入顺序是 B、A、B，映射中 B 对应什么类型与数值？','Long 类型，值为 2','counting 统计每个分组里的元素个数，B 有两个。容器里保存的是包装类型 Long。','Integer 类型，值为 1','key 虽只有一份，组内元素有几份？再看看声明中的第二个类型参数。','String 类型，值为 B','B 是用来定位分组的键，输出值已经经过了 counting。','先把同一个字母的纸条归到一摞，再分别数每一摞有几张。名称是键，数出的数量是值。')
],
['为什么有些任务更适合用循环，有些适合用 Stream？','一系列筛选、变换、汇总用流能直接读出处理意图。复杂的逐行错误恢复、跨步状态更新或严格的流程控制，显式循环通常更便于跟踪。',['能把循环拆成数据操作','能区分流和已保存的列表','会为空结果指定合理行为'],
[['collect 得到的 List 能保证可以修改吗？','Collectors.toList 的约定不保证具体容器类型或可修改性。需要确定可增删时，用 toCollection(ArrayList::new) 或复制成新的 ArrayList。'],['为什么在 filter 里打印不一定遍历所有记录？','有些终止操作找到答案就会停止，某些计算还可能被优化。不要把必须发生的业务更新藏在中间操作里。']]],
[J(`int n = in.nextInt();
List<String> ids = new ArrayList<>();
for (int i = 0; i < n; i++) ids.add(in.next());
Map<String, Long> counts = ids.stream()
        .collect(Collectors.groupingBy(
                s -> s, LinkedHashMap::new, Collectors.counting()));
for (Map.Entry<String, Long> e : counts.entrySet()) {
    System.out.println(e.getKey() + "=" + e.getValue());
}`),'5 B A A B B','B=3\nA=2',
[['ids.stream','从清单开始','原始清单允许同一代号重复出现。'],['Collectors.groupingBy','决定分组与统计','第一项选键，第二项给出映射的创建方式，第三项分别数每一组。'],['counts.entrySet','观察汇总结果','counting 返回 Long。这里逐个打印，以便观察代号的先后。']],
['输入 3 X x X，有几个不同的键？',['1','2','3'],1,'大写 X 与小写 x 的字符串内容不同。'],'在 stream 后增加 .distinct()，重新统计，观察为什么每个键都只剩 1。'],
['清理一组商品单价。只保留 10 元及以上的整数价，去重后按从小到大输出列表。再计算清单里每种价格各买一件需要的总额（分）。必须保留原列表，避免重复使用已经结束的流。','输入 n（0 至 60）和 n 个 0 到 100000000 的整数价格。第一行使用 Java 列表默认格式，第二行打印以分计的 long 合计。没有符合的价格时输出 [] 和 0。',
J(`int n = in.nextInt();
List<Integer> raw = new ArrayList<>();
for (int i = 0; i < n; i++) raw.add(in.nextInt());
List<Integer> clean = raw.stream()
        ⟦.filter(x -> true)¦.filter(x -> x >= 10)
        .distinct()
        .sorted()⟧
        .collect(Collectors.toList());
long cents = ⟦0L¦clean.stream().mapToLong(x -> 100L * x).sum()⟧;
System.out.println(clean);
System.out.println(cents);`),
[['6 12 8 10 12 25 8','[10, 12, 25]\n4700','去重、边界与顺序'],['0','[]\n0','空清单'],['2 9 0','[]\n0','全部被过滤'],['3 10 10 10','[10]\n1000','恰好达到门槛'],['1 100000000','[100000000]\n10000000000','防止整数乘法溢出']],
['先按元判断 x >= 10，再去重并排序。','把清理结果 collect 成一个列表。从这个新列表重新建立流。','用 mapToLong(x -> 100L * x).sum() 完成金额换算和汇总。'],
['已有一条 Stream 对象并执行过 count，再想算 sum 应当怎样？',['重复使用同一个 Stream 对象','从数据源重新建立流或先保存中间结果','给 count 加括号'],1,'终止操作会消耗原有的流。需要再次处理时从集合重建。'] ]
)

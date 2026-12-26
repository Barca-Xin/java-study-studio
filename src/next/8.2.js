import {unit,C,W,L,P,T,D,J} from './shared.js'
const mapFrame=J('Scanner in = new Scanner(System.in);\n__EDIT__','','','java.util.Map java.util.LinkedHashMap')
export default unit(
['8.2','按商品代号找到对应的数量','Map 与分组统计',38,'用键和值表达一一对应的记录，区别新建、覆盖和累加，并按规定顺序输出。'],
[
C('按编号问，还是按位置问',
'一张进货清单依次记着 TEA、MILK、TEA。要找第 2 条，用 List 很方便。若每收到一件商品就想马上知道 TEA 已累计几件，每次都重看整张记录就很麻烦。|~Map~ 用一份键找到与它关联的值。这里把商品代号当作~键~，用整数件数作~值~。同一个键在当前这张表里至多对应一个值，所以它特别适合保存某个代号的当前统计结果。|~Map<String, Integer>~ 的两个类型参数按顺序分别约束键和值。~LinkedHashMap~ 是一种具体实现，默认会保留各键第一次插入的顺序。',
D('当前记录',['第一次登记','Map<String, Integer> q = new LinkedHashMap<>();\nq.put("TEA", 2);','TEA → 2','加入一对新的键和值。'],['另一种商品','q.put("MILK", 3);','TEA → 2，MILK → 3','两个不同键各有自己的整数值。'],['更新原有键','q.put("TEA", 5);','TEA → 5，MILK → 3','TEA 的旧值被替换，键的数量不变。']),
'先 put("TEA", 2) 再 put("TEA", 5)。这时 get("TEA") 得到什么？','5','put 的含义是让这个键现在对应给出的值，原有的 2 被替换。','7','你在做累加。Map 不知道这次传来的 5 是新增量还是新的总数，put 本身只负责写入。','一份包含 2 和 5 的列表','我们把值类型声明成了 Integer。如果要保留所有历史值，应该另外使用列表或包含列表的映射。','想象门店每日更新的库存看板。把 TEA 这一格直接改写成 5，昨天的数字会不会自己再加上来？'),
C('第一次遇见某种商品怎么办',
'读取一个尚未写入的键，普通的 ~get(key)~ 会返回 null。若把结果直接交给 int，拆箱会失败。先判断 ~containsKey(key)~，能明确区分“没有登记”和“有登记但数量为零”。|在统计次数时，更方便的是 ~getOrDefault(key, 0)~。如果键不存在，就把 0 当成这一次查询的结果。注意这个查询不会顺便把键加入 Map。|我们的程序约定表里不主动保存 null。若某个键被特意映射到了 null，getOrDefault 并不会替换它，这一点值得单独记住。','Map<String, Integer> q = new LinkedHashMap<>();\nint n = q.getOrDefault("A", 0);\nSystem.out.println(n);\nSystem.out.println(q.containsKey("A"));',
'代码执行后会看到什么？','0 和 false','拿到了默认值，但从未调用 put。A 仍然没有登记。','0 和 true','拿到一个备用结果和将这个结果保存起来是两个动作。程序里哪一句做了保存？','出现空指针异常','这里使用 getOrDefault，并且当前根本没有 A 这个键。它会先提供哪个默认值？','打电话问仓库某件未登记商品有几件。库管员按约定回答零，不等于他刚刚补填了一条登记记录。'),
W('累加需要先读旧值，再写新值',
'假设输入是三笔到货，A 到 3 件，B 到 1 件，A 再到 4 件。程序需要给每种商品单独准备一份之前学过的累加器。Map 里的每个键就像一个带名字的累计位置。|先用 getOrDefault 查出当前代号的旧总量。第二步加上本次新增件数。第三步用 put 把新总量写回同一个键。只把结果留在局部变量里，下一轮查询时看板仍然是旧的。|跟着表格核对三步。注意“有几种商品”和“总共多少件”是完全不同的数字。',
T(['收到','查出的旧值','本次新增','写回'],['A','0','3','A → 3'],['B','0','1','B → 1'],['A','3','4','A → 7']),
'再收到 B 5 后，写出 A 的总量、B 的总量和 Map 的 size()，每行一个数字。','7\n6\n2','只有 B 被更新，旧值 1 变成 6。两种商品共有 13 件，但映射中只有 2 个键。','先只修改 B 所在的一行。size 数不同键的个数，不是到货笔数或件数。','给 A 和 B 各放一个计数栏。新来的五件被放进已有的 B 栏，并没有给新代号开栏。'),
L('合并两笔到货',
'主程序会读入两组“代号 件数”，并在最后查询第一组出现的商品。请让程序既能处理两个不同代号，也能正确合并同一个代号。|先定位草稿里覆盖旧数据的那条语句。把它拆成读取、计算和写回。测试第一次登记也同样重要，因为那时没有任何旧值可读。',
`Map<String, Integer> totals = new LinkedHashMap<>();
String first = in.next();
int a = in.nextInt();
totals.put(first, a);
String second = in.next();
int b = in.nextInt();
⟦totals.put(second, b);¦int old = totals.getOrDefault(second, 0);
totals.put(second, old + b);⟧
System.out.println(totals.get(first));`,[['X 3 X 4','7'],['A 7 B 12','7'],['K 0 K 2','2']],
'第二笔要查询 second 对应的旧值，不能直接使用第一笔的 a。两个代号可能不同。','同一个键上只有一份当前总量。将新增量和旧值分开命名，就不容易把它们的含义写反。',mapFrame),
C('打印每一对记录，要选哪种顺序',
'报表要求按商品第一次出现的顺序打印。普通 HashMap 不承诺迭代顺序，某一次刚好符合预期，也不能据此推断下一次仍然如此。默认构造的 LinkedHashMap 会按键的插入顺序迭代。更新已有键的值不会把它移到最后。|~entrySet()~ 给出一组键值对视图。循环变量 ~Map.Entry<String, Integer> e~ 表示本轮的一对记录。通过 e.getKey() 读取代号，通过 e.getValue() 读取总量。|遍历这组视图时先不要随意增加或删除键。在这个循环里，我们只读取和打印。',
'Map<String, Integer> m = new LinkedHashMap<>();\nm.put("B", 2);\nm.put("A", 5);\nm.put("B", 8);\nfor (Map.Entry<String, Integer> e : m.entrySet()) {\n    System.out.println(e.getKey() + "=" + e.getValue());\n}',
'第一行打印哪一项？','B=8','B 最早插入，后面只是替换它的值。A 仍在第二位。','A=5','如果目标是按字母排序，需要另选按键排序的结构或显式排序。这里的顺序来自第一次插入。','B=2','你保留了第一次出现的值。迭代顺序记住的是位置，值却已经更新。','在一张有两栏的登记表上，把第一行的 2 擦掉改成 8。行号会因为修改而移动吗？'),
W('没有记录不等于记录为零',
'盘点系统有两种不同的答复。某种商品有记录，数量为 0，意思是已经售罄。另一个代号根本没有记录，意思是货品未知。若两者都用 getOrDefault(code, 0) 直接显示，用户就分不清了。|可以先用 containsKey 决定是否存在。只有确实存在时，才拿到对应的库存数。对需要对外报告错误的系统，这一步能保留重要信息。|下面的列表只登记了 A 和 B。把三次查询分别替换到代码里，不要把缺失的 C 当成普通零库存。',
'// 表中有 A → 0 和 B → 9\nif (!m.containsKey(code)) {\n    System.out.println("UNKNOWN");\n} else {\n    System.out.println(m.get(code));\n}',
'依次查询 A、C、B，分三行写输出。','0\nUNKNOWN\n9','A 的键存在，0 是有效记录。只有 C 没有登记。','先问有没有这个键，再问它装了多少。第二行应当保留题目规定的大写提示词。','把“货架上有标签但没有货”和“没有这种商品的标签”分别画出来，再决定如何向顾客回复。'),
L('按首次出现顺序做一份频次表',
'输入 n 个代号，每出现一次就说明发生了一次订单事件，不再额外给出数量。请让程序分别统计每个代号出现了几次，再用 entrySet 输出。|完整框架已经给出。第一处要从“每笔都是 1”变成“旧次数再加 1”。第二处需要分别拿到键和值，输出中不加多余空格。观察重复键是否留在原来的位置。',
`Map<String, Integer> m = new LinkedHashMap<>();
int n = in.nextInt();
for (int i = 0; i < n; i++) {
    String k = in.next();
    m.put(k, ⟦1¦m.getOrDefault(k, 0) + 1⟧);
}
for (Map.Entry<String, Integer> e : m.entrySet()) {
    ⟦System.out.println(e.getKey());¦System.out.println(e.getKey() + "=" + e.getValue());⟧
}`,[['4 B A B B','B=3\nA=1'],['1 T','T=1'],['0',''],['3 A a A','A=2\na=1']],
'计数用 getOrDefault(k, 0) + 1。每次打印时用一个等号连接 e.getKey() 和 e.getValue()。','映射按代号把分散的事件汇总起来。后面管理库存时也会使用代号定位商品，只是值会从一个整数变成一件对象。',mapFrame)
],
['如果要区分从未登记的货品和已售罄货品，为什么不能只看 getOrDefault 的数字？','两个情况都可能返回 0，查询结果本身丢掉了键是否存在的信息。可以先问 containsKey，再读取已经登记的数量。',['能选出合适的键和值','会按旧值累加而非覆盖','能根据要求选择迭代顺序'],
[['为什么写 Map.Entry，中间有一个点？','Entry 是在 Map 中声明的一种成员类型。用 Map.Entry 可以明确指出正在引用哪一种记录类型。每个 entry 对应一对键和值。'],['可不可以用 keySet？','只需要代号时，可以用 for (String k : m.keySet())。若还要同时读取值，用 entrySet 能让两者在同一条记录里出现。']]],
[J(`Map<String, Integer> stock = new LinkedHashMap<>();
int n = in.nextInt();
for (int i = 0; i < n; i++) {
    String key = in.next();
    int quantity = in.nextInt();
    int before = stock.getOrDefault(key, 0);
    stock.put(key, before + quantity);
}
for (Map.Entry<String, Integer> e : stock.entrySet()) {
    System.out.println(e.getKey() + "=" + e.getValue());
}`),'3 TEA 2 MILK 1 TEA 4','TEA=6\nMILK=1',
[['new LinkedHashMap','选择顺序','用首次登记的顺序作报表顺序。'],['int before','暂存本轮旧值','第一次查不到时得到 0，再次出现就读到前面保存的数。'],['stock.put','更新对应记录','观察回放里的 stock，已有的键被更新，没有多出第二个 TEA。']],
['输入 2 A 3 A 4，会打印几行？',['1','2','7'],0,'两次到货属于同一个键，只打印 A=7 一行。'],'尝试把 before + quantity 改成 quantity，然后找一组能检测出差异的输入。'],
['先处理 n 笔到货，同一代号要累加。接着给出 k 个查询代号，按查询顺序每次输出数量。已登记但数量为 0 的打印 0，未登记打印 UNKNOWN。','第一项为 n（0 到 40），接着 n 对代号与数量（0 到 10000）。然后输入 k（1 到 20）和 k 个代号。代号区分大小写，不含空格。',
J(`Map<String, Integer> stock = new LinkedHashMap<>();
int n = in.nextInt();
for (int i = 0; i < n; i++) {
    String code = in.next();
    int qty = in.nextInt();
    ⟦stock.put(code, qty);¦stock.put(code, stock.getOrDefault(code, 0) + qty);⟧
}
int k = in.nextInt();
for (int i = 0; i < k; i++) {
    String code = in.next();
    ⟦System.out.println(stock.getOrDefault(code, 0));¦if (stock.containsKey(code)) System.out.println(stock.get(code));
    else System.out.println("UNKNOWN");⟧
}`),
[['3 A 2 B 0 A 3 3 A B C','5\n0\nUNKNOWN','合并、售罄和未知'],['0 2 X Y','UNKNOWN\nUNKNOWN','尚未登记'],['2 X 1 x 2 3 x X x','2\n1\n2','区分大小写并重复查询'],['2 A 8 B 7 2 B A','7\n8','按查询顺序'],['1 Z 0 2 Z z','0\nUNKNOWN','零与缺失']],
['到货阶段可以用默认值 0，查询阶段却需要知道键是否存在。','put 的第二个参数是新的总量。','查询时先判断 containsKey，再决定打印 get 的结果还是 UNKNOWN。'],
['对空表执行 m.getOrDefault("A", 0) 后不做任何其他操作，m.size() 结果是？',['1','0','无法确定'],1,'查询默认值不会插入新记录。'] ]
)

import {unit,C,W,L,P,T,D,J} from './shared.js'
const product='class Product {\n    int price;\n    Product(int price) { this.price = price; }\n}'
export default unit(
['7.4','两份记录为什么一起变了','引用与副本',38,'画出引用关系，区分共享对象、复制字段和复制数组外壳，按需要决定是否制作独立快照。'],
[
C('一次改价，两个窗口一起变化',
'收银员打开编辑页之前，想留一份“改价前”的记录。他写了 ~Product before = current;~。接着改动 current 的价格，再看 before，价格居然一起变了。|赋值号复制的是变量里的值。对 Product 变量而言，那个值是一个引用。现在有两个名字可以找到同一件商品。你可以把变量名画在左边，把对象画在右边，每个变量向对象画一条箭头。|下方每一格代表不同的执行时刻。点到第三步时，先预测右边应该有几个对象，再对照解释。',
D('两个名字看到的价格',['先创建','Product a = new Product(12);','a → 12','只有一个实例和一个引用。'],['复制引用','Product b = a;','a、b → 12','多了一条箭头，还没有创建第二件商品。'],['经 b 修改','b.price = 20;','a、b → 20','改动的是共同找到的字段，两个名字读到同一份新值。']),
'执行完三步后，表达式 a == b 会得到什么？','true','比较对象引用时，== 问它们是不是指向同一个实例。没有第二次 new，两个引用仍然相同。','false，因为变量名不同','相同的地址可以写在不同的纸上。比较的是地址所表示的对象身份，变量名不会参与。','要先比较 price 才能确定','两件不同商品可能刚好同价。仅凭价格无法反推是不是同一件。','把同一个共享文档的地址发给同事。你们分别点击各自保存的地址，看到的是几份文档？'),
W('换掉箭头，和改掉箭头指向的内容',
'现在在刚才的基础上多写一次 new。执行 ~b = new Product(30);~ 后，b 的箭头从原来的实例移到了新实例。a 的箭头没有动，原对象仍可通过 a 访问。|接下来 b.price++ 只会更新新实例。在纸上模拟时，每次看见 new，就画一个新框。给引用变量赋值，只调整那个变量的箭头。给字段赋值，沿箭头找到框再改数字。|顺着这三条规则读下面的程序。特别留意改成 15 的时间是在第二次 new 之前。','Product a = new Product(10);\nProduct b = a;\nb.price = 15;\nb = new Product(30);\nb.price++;\nSystem.out.println(a.price);\nSystem.out.println(b.price);\nSystem.out.println(a == b);',
'两个价格和最后一次比较分别输出什么？','15\n31\nfalse','原对象在共享时改为 15。新对象从 30 变成 31，两份引用已经分开。','先画完前三行，这时 a 和 b 只需要一个对象框。第四行才增加第二个框。','第一件商品的价格在你换货架之前已经动过一次。把新商品放到 b 的位置，不会撤销之前的改价。'),
L('给改价前的状态留一份快照',
'本题的 Product 只有一个整数 price。想保留独立快照，可以读取当前的整数价格，再用它初始化一个新对象。这样两件商品即使起初同价，也有各自的字段。|下面会读取旧价和新价。请先用两个不同的价格运行原程序，观察为什么它看上去像没有发生价格变化。再修改建立 before 的那条语句。',`Product current = new Product(in.nextInt());
Product before = ⟦current¦new Product(current.price)⟧;
current.price = in.nextInt();
System.out.println(before.price);
System.out.println(current.price);`,[['9 13','9\n13'],['20 0','20\n0'],['7 7','7\n7']],
'只复制 current 会共享对象。请新建一个 Product，把读到的 current.price 作为初始化参数。','相同价格的那组即使没有复制也可能通过。一定要保留价格不同的测试，才能检验快照是否独立。',J('Scanner in = new Scanner(System.in);\n__EDIT__','',product)),
C('数组复制了，里面的商品复制了吗',
'商品保存在 Product[] 里，数组的每个元素又是一条引用。~a.clone()~ 会创建新的数组，并把原来的各个元素值逐一复制到新数组。对 int[] 来说复制的是整数，对 Product[] 来说复制的仍然是指向商品的引用。|这叫浅拷贝。新旧数组外壳不同，但内部的可变对象依旧可能共享。要判断一个修改会不会互相影响，先弄清楚这次是在替换某个格子里的引用，还是在修改引用指向的商品。|对照下方两个独立实验。原来 a[0] 指向一件价格 12 的商品。',
P('Product[] b = a.clone();\nb[0] = new Product(99);','Product[] b = a.clone();\nb[0].price = 99;',['替换 b 的第一格','沿 b 的第一格改价']),
'两个实验中，a[0].price 最终各是多少？','左边 12，右边 99','左边更新的是新数组的格子，旧格子仍指向原商品。右边内外都通往同一件商品。','左边 99，右边 12','先看赋值号最后一个定位动作。左边停在 [0]，右边还继续走到了 .price。','两边都是 12','clone 建了几个新数组？又实际执行了几次 new Product？别把二者当成同一件事。','复印一份通讯录会得到两张名单。换掉复印件里的一条地址，不会改原名单。沿复印件的地址去改门牌，原名单上的人也会看到。'),
W('给可变数据划清归属',
'有时共享是好事。两个柜台都应该看到同一份实时库存。另一些数据则需要固定在某个时刻，例如上周的库存快照。一个可靠的程序会明确告诉使用者，传出去的是正在使用的记录，还是独立的副本。|下面的 Report 在构造时复制一次整数数组，避免外部后来改动原数组。查询时又返回一份副本，避免调用者通过结果修改报告内部的数据。|读代码时，请画出原数组、内部数组和返回给外部的数组。这三组整数可以分别发生变化。',
'class Report {\n    private int[] data;\n    Report(int[] a) { data = a.clone(); }\n    int[] values() { return data.clone(); }\n}\n// main 中\nint[] raw = {7};\nReport r = new Report(raw);\nraw[0] = 8;\nint[] copy = r.values();\ncopy[0] = 9;',
'按顺序写出 raw[0]、copy[0]、r.values()[0] 的值，各一行。','8\n9\n7','构造时复制了 7，外面的 raw 之后自己变成 8。查询交给外面的副本变成了 9，报告内部仍然是 7。','每一次 clone 都增加独立的整数格子。找出哪个变量真正指向 Report 中那一份。','给三张纸分别写“原数据”“报告保存”“交给读者”。每次只改题目指定的那一张纸。'),
C('null 之前应该先问哪一个问题',
'建立一个 Product 数组时，有的格子可能还没有商品。此时检查 ~p == null~ 本身是合法的，但读取 ~p.price~ 需要先找到实际对象。|要统计已经登记并且有价格的商品，可以用 ~p != null && p.price > 0~。左边不成立时，Java 会短路，不再进入需要对象存在的右半部分。|顺序反过来就来不及了。另一个常见写法是在循环开头遇到 null 就 continue，让后续代码只处理真实商品。请先想清楚缺失记录到底应该跳过，还是应当报告数据不完整。',P('if (p != null && p.price > 0) {\n    count++;\n}','if (p.price > 0 && p != null) {\n    count++;\n}',['先确认对象存在','先读取对象的字段']),
'当 p 为 null，哪一种写法能安全地跳过它？','左边','左侧判断失败，后面的字段访问根本不会发生。','右边','第一个比较要先计算 p.price，尚未判断引用为空就已经访问了对象。','两边都能，因为都写了 p != null','&& 不会替你重新排列左右两边。先执行到哪一句与最后能不能安全结束有关。','拿到一张可能没填的地址单。先检查有没有地址，再根据地址找商品，顺序不能颠倒。'),
L('为整组商品制作独立快照',
'请补全复制过程。输入两个旧价格，再给出第一件商品调整后的价格。外层数组已经复制，请为其中每个实际存在的对象分别创建新 Product，空位则继续留空。|这样做叫针对当前数据结构的深一层复制。如果商品内部以后又增加可变列表，还需要根据快照需求决定是否继续复制那一层。|最后把两份快照价格和现价打印出来。只改原数组第一件商品就能观察复制是否有效。',`Product[] a = {new Product(in.nextInt()), null, new Product(in.nextInt())};
Product[] old = a.clone();
for (int i = 0; i < a.length; i++) {
    ⟦// 跳过空位，为实际商品创建副本¦if (a[i] != null) old[i] = new Product(a[i].price);⟧
}
a[0].price = in.nextInt();
System.out.println(old[0].price);
System.out.println(old[2].price);
System.out.println(a[0].price);`,[['12 5 99','12\n5\n99'],['1 2 0','1\n2\n0'],['7 7 12','7\n7\n12']],
'先问 a[i] 是否为 null。若不是空位，用 a[i].price 创建一件独立商品，再把新引用放到 old[i]。','数组不共享，里面需要冻结的商品也不共享。不要无条件复制所有东西，先确定哪些部分应保持独立。',J('Scanner in = new Scanner(System.in);\n__EDIT__','',product))
],
['把实时库存交给两名店员和给历史订单留底时，为什么可能选择不同的复制方式？','店员要看到彼此对同一库存的更新。历史订单则要保住成交时的单价，不应在商品改价后被改动，需要保存当时的数值或独立副本。',['能画出引用箭头的变化','能识别浅拷贝共享的层次','会区分实时共享与历史快照'],
[['把 a 设为 null 会删除另一个变量引用的对象吗？','不会。赋值只改 a 本身。如果 b 仍然指向原对象，仍然可以通过 b 使用它。没有可达引用的对象以后才可能被垃圾回收。'],['String 也要每次 new 一份吗？','一般不需要。String 本身不可变，共享同一份字符串不会让另一个人把其中的字原地改掉。是否需要复制，取决于被共享的内容能不能改变。']]],
[J(`Product original = new Product(in.nextInt());
Product same = original;
Product snapshot = new Product(original.price);
same.price = in.nextInt();
System.out.println(original.price);
System.out.println(snapshot.price);
System.out.println(same == original);`,'',product),'12 18','18\n12\ntrue',
[['Product same','只复制引用','回放里这两个变量应当指向同一个商品。'],['Product snapshot','重新创建','snapshot 保存另一件商品，价格起初和原件一样。'],['same.price =','沿引用写入','original 能看到变化，snapshot 保持原价。']],
['输入 5 5，怎样判定两个名字是否指向同一件？',['比较价格就够了','比较 same == original','看变量名是否一致'],1,'价格相同不能说明身份相同。引用的 == 可以检查是否指向同一对象。'],'把 snapshot 改为直接接收 original，再输入两个不同的价格。观察快照是否还独立。'],
['实现一个价格存档。构造时保存两件商品价格的独立副本，调用 values 时也只返回副本。主程序会尝试从传入数组和取出数组两边修改记录，最后要求仍能读到原来两项。','输入原价 a、b 和两个用于改写的整数。每一项均在 0 至 10000。依次输出存档中的两项价格，各一行。',
J(`int[] raw = {in.nextInt(), in.nextInt()};
Archive archive = new Archive(raw);
raw[0] = in.nextInt();
int[] view = archive.values();
view[1] = in.nextInt();
int[] result = archive.values();
System.out.println(result[0]);
System.out.println(result[1]);`,'',`class Archive {
    private int[] prices;
    Archive(int[] src) {
        prices = ⟦src¦src.clone()⟧;
    }
    int[] values() {
        return ⟦prices¦prices.clone()⟧;
    }
}`),
[['7 12 20 30','7\n12','两个方向分别改写'],['1 0 1 8','1\n0','只改返回值'],['9 5 77 5','9\n5','只改原始数组'],['3 3 3 3','3\n3','所有价格相同']],
['仅给字段加 private 不能阻止其他引用改同一个数组。','构造时用 src.clone() 切断传入方向的共享。','values() 每次返回 prices.clone()，避免把内部格子直接交出去。'],
['Product[] b = a.clone(); 若 b[0] 与 a[0] 都非空，复制后立刻比较这两个元素的引用会怎样？',['相同','一定不同','引用不能比较'],0,'数组格子被复制，格子里原本的引用值也被复制。'] ]
)

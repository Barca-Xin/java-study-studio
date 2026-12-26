import {unit,C,W,L,P,T,D,J} from './shared.js'
const product='class Product {\n    String code;\n    int price;\n}'
export default unit(
['7.1','把属于同一件商品的数据放在一起','类、对象与字段',34,'用一个新类型描述商品，把多个字段放进同一个对象，区分类型声明、引用变量和实例。'],
[
C('两张表只要错开一格，价格就对不上了',
'收银台开始卖很多商品。我们可以用一个数组保存代号，另一个数组保存单价。第 0 个代号对应第 0 个价格。只要其中一个数组单独调整顺序，程序还能照常运行，商品与价格却悄悄错配。|现在换一种组织方式。先说明“一件商品必须有代号和单价”，再按照这个说明分别创建商品。Java 用~类~定义这样一种类型。按这个类型创建出来的一件具体商品，叫作这个类的~对象~，也叫实例。|切换下方三项。第一项说明一件商品可以保存什么，后两项才是两件具体商品。',
D('这段代码在描述什么',['声明类型','class Product {\n    String code;\n    int price;\n}','商品的结构','这一段是定义，还没有创建本次交易里的具体商品。'],['茶','Product tea = new Product();\ntea.code = "TEA";\ntea.price = 12;','TEA · 12 元','tea 指向一件有自己代号和价格的商品。'],['咖啡','Product coffee = new Product();\ncoffee.code = "COF";\ncoffee.price = 18;','COF · 18 元','同一个类可以创建出不同的对象。']),
'如果要登记 50 件结构相同的商品，应该先定义多少个 Product 类？','1 个类，可以创建很多实例','每件商品的值可以不同，但都遵守相同的字段结构。','50 个类，每件一个','想想 50 件商品需要的都是同一组栏目，变化的是栏目名称还是每一项填入的内容？','只创建一个对象，反复覆盖它','同一个对象反复覆盖，最后还能同时查看原本两件不同的商品吗？','一张空白登记表的样式只需设计一次。真正登记时，每份记录都有自己填入的值。把表格样式与填写后的记录区分开。'),
C('从 int 变量过渡到自己定义的类型',
'看 ~Product tea = new Product();~。像 int count 一样，左边先写类型，再写变量名。这里的类型 Product 由你自己定义，tea 这个变量保存的值是一个引用。它能帮我们定位到具体对象。|右边 ~new Product()~ 创建一个新的 Product 实例，再把指向它的引用交给 tea。在本例中没有自己声明构造方法，编译器会提供一个没有参数的构造方法，所以可以直接写这对空括号。下一节会看到这个条件怎样变化。|只写 ~Product tea;~ 是声明一个局部变量。还没有给它赋值之前，不能读取它，更不能让它帮你找到商品。',
P('Product tea;\n// 暂未赋值','Product tea = new Product();\ntea.price = 12;',['只有局部变量声明','创建并写入实例']),
'右边的语句里，真正发起创建对象的是哪个部分？','new Product()','左边声明一个能保存 Product 引用的位置，右边才创建真实实例。','Product tea','这部分允许你保存引用。左边示例也有它，可是还没有具体商品。','tea.price','点号表示沿现有引用找成员，必须先能找到一个对象才可以这样访问。','如果把右侧整个去掉，只留下类型名和变量名，程序知道要存什么类型，却还没收到一份具体记录。'),
W('点号右边是字段，左边决定是哪一件',
'写在类体内、方法之外的 ~String code;~ 和 ~int price;~ 是两个实例字段。每个新对象都有属于自己的这一组字段。点号左边的表达式决定这一次访问的是哪个对象。|先建两件商品，各自写入价格。给 a.price 重新赋值时，b.price 并不会因为字段名字相同就一起改动。我们之所以能这样判断，是因为代码里确实出现了两次 new。|读下面的代码时，给 a、b 各画一个小框。碰到点号先看左边，再决定把值写到哪一个框里。',
'Product a = new Product();\nProduct b = new Product();\na.price = 12;\nb.price = 18;\na.price = a.price + 2;\nSystem.out.println(a.price);\nSystem.out.println(b.price);',
'最后两行分别显示什么？','14\n18','给 a 的价格加 2 不会修改 b 的那份字段。两件商品可以有同名字段和不同的当前值。','把 12 和 18 分开放。执行加价时，等号左侧到底是 a.price 还是 b.price？','给同一张商品目录里的两条记录分别贴 A 和 B。只在 A 那一行改价，用手挡住它，再看 B 有没有发生变化。'),
L('把已有的数据装进同一条记录',
'外面已经定义了 Product，它有 String code 和 int price 两个字段。输入给你一个代号和一个单价。请把它们存到 p 里，不要直接打印临时变量。|下方的打印代码只会读取 p 的字段。这样可以检查数据是不是确实进了我们准备使用的对象。试着先不改草稿，看看未主动赋值的字段会打印什么。',
`Product p = new Product();
String name = in.next();
int amount = in.nextInt();
⟦// 将输入交给商品的两个字段¦p.code = name;
p.price = amount;⟧
System.out.println(p.code);
System.out.println(p.price);`,[['TEA 12','TEA\n12'],['007 0','007\n0'],['C 85','C\n85']],
'左边写对象和字段名，右边写已经读好的值。先完成 p.code = name;，再做同样的价格赋值。','变量名 name 不必和字段名 code 一样。Java 根据赋值语句把值写到你指定的位置。',J('Scanner in = new Scanner(System.in);\n__EDIT__','',product)),
C('为什么字段没填也有值',
'刚刚的实验可能出现了 null 和 0。创建对象时，实例字段会先得到相应类型的默认值。整数为 0，boolean 为 false，像 String 这样的引用字段默认是 null。null 不能直接调用字符串方法。|方法内声明的普通局部变量则不一样。还没初始化就读取，编译器会指出它可能没有值。请把“字段有默认值”和“局部变量要先赋值”这两条规则分开记。|还有一层业务区别。程序允许价格先为 0，不代表店长真的把商品定为免费。下一节会借助构造方法减少忘填必要信息的机会。',
P('Product p = new Product();\nSystem.out.println(p.price);','int price;\nSystem.out.println(price);',['读取默认整数字段','读取未初始化的局部变量']),
'在 Product 没有自定义初始化时，两种写法的结果是什么？','左边打印 0，右边编译失败','实例字段在创建对象时已经初始化，右边只是声明了局部变量。','都打印 0','局部变量在什么地方被赋予了第一个值？编译器需要在使用前确认这件事。','两边都不能编译','左边是否已经用 new 创建了一个实例？它里面的 int 字段会获得类型对应的默认值。','先圈出字段的声明，看它是在方法外面还是方法里面。这能决定应该套用哪条初始化规则。'),
W('对象也可以放进数组',
'~new Product[2]~ 先创建一个能放两个 Product 引用的数组。数组刚刚有了两个位置，每一个位置初值却是 null。创建引用数组并不会顺便替你创建两件商品。|要使用某个位置，先让它指向一件商品。可以创建一个新实例放进去，也可以把已经创建好的对象引用放进去。之后用 ~goods[0].price~ 就能一步步找到第一件商品的价格。|这和二维数组的外层很像，先看这一格是否已经指向一份真实数据，再访问里面的内容。',
'Product[] goods = new Product[2];\ngoods[0] = new Product();\ngoods[0].price = 11;\nSystem.out.println(goods.length);\nSystem.out.println(goods[0].price);\nSystem.out.println(goods[1] == null);',
'请写出三个输出，最后一行用 true 或 false。','2\n11\ntrue','数组有两个位置。第一个已经放进对象，另一个仍是 null。比较一个引用是否为 null 本身是安全的。','数一数出现了几次 new Product()。不要把 new Product[2] 当成两次商品创建。','两个有编号的储物格和两件实际存进去的商品是不同的数量。第二格里现在真的有一件商品吗？'),
L('让两件商品各有各的价格',
'下面的主程序想用一个数组保存两件商品。代号已给出，价格来自输入。原程序只创建了引用数组，没有创建对应商品，所以刚写入第一项的 code 就会失败。|在每轮循环里为当前位置创建一个新的 Product。先让程序能正常完成，再用两组不同的价格观察，确认后一次写入没有覆盖第一件商品。',`Product[] goods = new Product[2];
String[] codes = {"A", "B"};
for (int i = 0; i < goods.length; i++) {
    ⟦// 先让当前格子指向一个新对象¦goods[i] = new Product();⟧
    goods[i].code = codes[i];
    goods[i].price = in.nextInt();
}
for (Product p : goods) {
    System.out.println(p.code + "=" + p.price);
}`,[['12 18','A=12\nB=18'],['0 4','A=0\nB=4'],['25 25','A=25\nB=25']],
'在第一次使用 goods[i].code 之前执行 goods[i] = new Product();。new 应该每一轮都执行。','现在一个数组元素就对应完整的商品记录。将来调整数组位置时，代号和价格会跟着同一件商品走。',J('Scanner in = new Scanner(System.in);\n__EDIT__','',product))
],
['new Product[3] 和三次 new Product() 分别完成什么工作？','前者创建三个引用位置，初始都是 null。后者实际创建三件商品。还需要把引用分别写进数组才能通过下标访问。',['能区分类型、变量和实例','能通过点号读写字段','知道引用数组初始化后还有哪些工作'],
[['为什么 Product 可以和 Main 写在一个文件里？','本课只有 Main 是公开的顶层类，文件名与它一致。Product 没有写 public，当前可以放在同一个文件里。第 9 章会拆成各自的源文件。'],['类里的变量为什么叫字段？','字段是声明在类体内、方法之外的成员。它描述对象或类需要保留的状态。方法内部临时计算用的变量叫局部变量。']]],
[J(`Product tea = new Product();
tea.code = "TEA";
tea.price = in.nextInt();
Product coffee = new Product();
coffee.code = "COF";
coffee.price = in.nextInt();
tea.price += 2;
System.out.println(tea.code + "=" + tea.price);
System.out.println(coffee.code + "=" + coffee.price);`,'',product),'10 18','TEA=12\nCOF=18',
[['Product tea =','引用指向第一个实例','此时字段还有默认值。写入代号与价格后再观察对象摘要。'],['Product coffee =','明确第二次创建','即使类型相同，两次 new 也会得到不同的对象。'],['tea.price +=','只改其中一件商品','检查 coffee.price，确认它没有随 tea.price 改变。']],
['若两次输入都是 10，加价后两个价格是什么？',['12 和 10','12 和 12','10 和 12'],0,'只修改 tea 对应的字段，初值相同并不会使两个实例变成同一个。'],'把 coffee 的创建改成 Product coffee = tea;，先猜代号会怎样变化，再运行。下一节之后会专门研究这种共享。'],
['创建 n 条独立的 Item 记录，分别保存代号和库存。读完后按原顺序逐行打印“代号=库存”。检验时注意，一条记录的写入不能影响之前的记录。','先给 n（0 至 20），接着 n 对代号和库存，代号由字母或数字组成，不含空格，库存为非负整数。n 为 0 时打印 EMPTY。',
J(`int n = in.nextInt();
Item[] items = new Item[n];
for (int i = 0; i < n; i++) {
    ⟦in.next();
    in.nextInt();¦items[i] = new Item();
    items[i].code = in.next();
    items[i].stock = in.nextInt();⟧
}
if (n == 0) System.out.println("EMPTY");
⟦// 按登记顺序打印每条记录¦for (Item item : items) {
    System.out.println(item.code + "=" + item.stock);
}⟧`,'','class Item {\n    String code;\n    int stock;\n}'),
[['2 A 5 B 9','A=5\nB=9','两件不同商品'],['0','EMPTY','没有商品'],['1 007 0','007=0','前导零与零库存'],['3 K 3 K 4 K 1','K=3\nK=4\nK=1','相同代号也保留各次记录']],
['先在每一轮创建 Item，再用点号给两个字段赋值。','items[i] 是当前引用，items[i].stock 是库存整数。','用 for (Item item : items) 遍历已创建的对象，打印 item.code + "=" + item.stock。'],
['Product p = new Product(); 中，p 保存的是什么？',['类定义的全部文字','某个价格整数','指向这件商品对象的引用'],2,'变量保存的是引用，通过引用可以定位到这件商品及它的字段。'] ]
)

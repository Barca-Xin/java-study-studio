import {unit,C,W,L,P,T,D,J} from './shared.js'

export default unit(
['7.2','让对象一创建就有清楚的状态','构造方法与 this',38,'写出与类同名的构造方法，区分字段与参数，借助构造重载提供一致的初始值。'],
[
C('把必须提供的数据写在入口处',
'上一课创建商品要做三件事，先 new，接着给 code 和 price 赋值。若同事只完成第一步就把商品交给收银程序，代码可能打印出 null 和 0。这样的状态很难分辨是免费商品，还是漏填了价格。|可以让创建者在 ~new~ 的同一次调用里提交代号和价格。负责接收这些初始数据、安排对象初始状态的特殊成员，叫作~构造方法~。它与类同名，并且没有返回类型。|先看左边的约定，再看右边的使用。调用者把参数交进来，构造方法给新对象设置字段。',
P('class Product {\n    String code;\n    int price;\n    Product(String c, int p) {\n        code = c;\n        price = p;\n    }\n}','Product tea = new Product("TEA", 12);\nSystem.out.println(tea.code);\nSystem.out.println(tea.price);',['定义如何创建','提交创建所需的数据']),
'使用这个定义，要创建代号 B、价格 6 的商品，该写哪一种？','new Product("B", 6)','声明先要 String，再要 int。两个实参按位置交给 c 和 p。','new Product(6, "B")','两个数据都齐了，但形参按什么顺序排？Java 不会按内容猜测位置。','new Product()','类里已经明确给出了一个需要两个参数的构造方法。想使用无参数形式，还要专门提供它。','把括号想成一张创建表，第一栏代号，第二栏单价。先按表格顺序摆好，再加 new 和类名。'),
W('一次 new 中发生的几件事',
'按本课这个没有额外初始化逻辑的简单类来观察。对象获得空间时，字段先有类型默认值。接下来执行构造方法中的语句，完成后，~new Product(...)~ 这个表达式把新对象的引用交给左边的变量。|构造方法能在对象刚建立时做一些确定性的计算，例如把录入的元数换成分。参数和字段的名字可以不同。调用者应能从参数名、说明和方法体里确认单位。|请注意，priceYuan 只在构造方法里暂时使用，最终保留的是已转换的 cents。',
'class Price {\n    int cents;\n    Price(int priceYuan) {\n        cents = priceYuan * 100;\n    }\n}\n// main 中\nPrice a = new Price(7);\nPrice b = new Price(15);',
'分两行写出 a.cents 和 b.cents。','700\n1500','两次 new 各调用一次构造方法。第一次收到 7，第二次收到 15，两个对象分别保存换算后的结果。','交给构造方法的是元，留在字段里的是分。对两个输入分别乘 100。','收银员说 7 元，数据库用分记账。先在单据上换算第一件，再填第二件，后面一件不会擦掉前面一件的记录。'),
C('形参和字段恰巧同名',
'为了让参数含义更清楚，很多程序会让形参和字段取相同的名字，例如都叫 price。问题是，在构造方法内部直接写 price 时，优先找到的是当前作用域中同名的参数。|~price = price;~ 把参数原值又写回参数，没有触碰对象。~this~ 表示本次正在初始化或使用的那个对象。~this.price~ 则明确要求访问这个对象的字段。|切换两种赋值写法，再看另一个对象。每次调用里的 this 会随当前对象而改变。',
D('字段最后保存的值',['同名自赋值','Product(int price) {\n    price = price;\n}\n// 传入 12','0','左右都指参数，字段保留默认值。'],['明确写入字段','Product(int price) {\n    this.price = price;\n}\n// 传入 12','12','左边找字段，右边读取参数。'],['换另一个对象','Product(int price) {\n    this.price = price;\n}\n// 这次传入 18','18','this 指向新的一件商品。']),
'假如参数名改为 p，字段仍叫 price，哪条语句正确？','this.price = p;','也可以在没有同名遮蔽时写 price = p;。显式写 this 更清楚地说明左边是字段。','this.p = price;','this 后面只能找到对象实际声明过的成员。这个类中有名为 p 的字段吗？','p = this.price;','你把现有字段读到了参数里，数据流向反了。哪一个位置应该在构造结束后保留新值？','先问自己，构造方法退出后，哪一个值还要留下来？把那个位置放在赋值号左边。'),
L('修好两条看似正确的赋值',
'下面是商品类中的构造方法。外面已经声明 String code 和 int price 两个字段，主程序根据输入创建一件商品，再把两个字段打印出来。|先保留草稿运行。编译能够通过，字段却没有得到传来的值。请不要改动输入和打印，只把两次写入的目标从局部参数改为当前对象的成员。',
`Product(String code, int price) {
    ⟦code = code;¦this.code = code;⟧
    ⟦price = price;¦this.price = price;⟧
}`,[['AA 17','AA\n17'],['X 0','X\n0'],['008 20','008\n20']],
'每条语句都需要区分左边的字段与右边的形参。试着只在左边加 this.。','同名自赋值是一个能编译却容易漏看的问题。现在你知道如何用对象创建完成后的实际字段值来验证。',J('Product p = new Product(in.next(), in.nextInt());\nSystem.out.println(p.code);\nSystem.out.println(p.price);','','class Product {\n    String code;\n    int price;\n    __EDIT__\n}'),'只编辑 Product 的构造方法'),
C('为什么写上 void 就变了意思',
'普通方法有返回类型，哪怕不交回值，也会写 void。构造方法恰好相反，它与类名相同，而且声明中不写任何返回类型。~void Product(int p)~ 因此是一个名字叫 Product 的普通方法，创建对象时不会自动执行。|还有一条配套规则。当类中完全没有声明构造方法时，编译器会为这个简单类提供默认的无参构造方法。一旦自己声明了任意构造方法，这个自动提供的版本就不存在了。|对比下面两段，先圈出哪一个真正声明了构造方法，再判断哪个类允许 new Box()。',
P('class Box {\n    int size;\n    void Box(int s) { size = s; }\n}','class Box {\n    int size;\n    Box(int s) { size = s; }\n}',['有 void','没有返回类型']),
'只看这两个独立的类定义，new Box(3) 能在哪一边通过？','右边','右侧定义了需要一个 int 的构造方法。左侧只有普通方法和自动提供的无参构造方法。','左边','左边有一个 void，所以它是普通方法。new 寻找的是哪种成员？','两边都可以','去掉方法体只看第一行。相同的名字前面有没有出现返回类型，是区分两种声明的关键。','把 void 换成另一个返回类型 int 看看。返回类型只属于普通方法，构造方法没有这一栏。'),
W('给常用情况一个简短入口',
'如果大多数商品初始库存都是 0，可以同时提供只接收代号和接收代号、库存两个构造方法。它们的参数列表不同，属于构造重载。|简短入口里写 ~this(code, 0);~ 表示让同一个对象继续使用另一个构造方法完成初始化。它不会再创建一个新商品。为了兼容本课程的 JDK 8 至新版环境，我们把这种调用放在构造方法的第一条语句。|~this.code~ 和 ~this(...)~ 容易混淆。前者是访问当前对象的字段，后者是在构造过程中转交给另一个构造入口。',
'class Item {\n    int stock;\n    Item(String code) {\n        this(code, 0);\n    }\n    Item(String code, int stock) {\n        this.stock = stock;\n    }\n}\n// main 中\nItem a = new Item("A");\nItem b = new Item("B", 9);',
'写出 a.stock 和 b.stock，各占一行。','0\n9','第一个对象通过简短入口把 0 交给双参数入口。第二个对象直接传入 9。','先把 this(code, 0) 展开成“仍是同一个对象，使用参数 code 和 0 执行下面那个构造方法”。','把两个构造方法看作同一张表的简版和完整版。简版把没写的一项自动填为 0，再送到完整版。'),
L('让两种创建方式共用一条规则',
'新会员可以只提供姓名，默认积分为 10。也可以在注册时填写初始积分。如果填了负数，约定按 0 保存。|请把对负数的处理集中在双参数构造方法中。单参数版本只负责指定默认积分。这样以后要改变负数处理规则时，不需要在两个入口分别查找。',
`Member(String name) {
    this(name, ⟦0¦10⟧);
}
Member(String name, int points) {
    this.name = name;
    ⟦this.points = points;¦if (points < 0) this.points = 0;
    else this.points = points;⟧
}`,[['-3','10\n0'],['0','10\n0'],['42','10\n42']],
'第一处的 0 代表默认积分，应当改为 10。第二处先判断传入的 points，最后用 this.points 明确保存位置。','你给出两种方便调用者的入口，但把真正的校验放在同一个地方。下节会继续保证对象创建以后也不会被随意改坏。',J('Member a = new Member("A");\nMember b = new Member("B", in.nextInt());\nSystem.out.println(a.points);\nSystem.out.println(b.points);','','class Member {\n    String name;\n    int points;\n    __EDIT__\n}'),'填写两个构造方法')
],
['同事写了 price = price;，程序没有提示错误，为什么实际价格仍然是 0？','同名参数遮住了字段。两边只访问了形参，字段没有被写入。用 this.price = price; 把右边收到的值存到当前对象里。',['能分清构造与普通方法','能正确使用 this.字段名','能用构造重载提供默认值'],
[['为什么构造方法不返回 Product？','new 表达式负责产生新对象引用。构造方法的任务是在构造过程中初始化这个对象，声明里不写返回类型。'],['提供默认值一定合适吗？','要看能不能明确解释默认值。库存未知时直接设为 0 可能误导使用者。若这项数据是必填的，宁可只提供带参数的构造方法。']]],
[J(`Product basic = new Product("T");
Product custom = new Product("C", in.nextInt());
System.out.println(basic.code + "=" + basic.price);
System.out.println(custom.code + "=" + custom.price);`,'',`class Product {
    String code;
    int price;

    Product(String code) {
        this(code, 12);
    }

    Product(String code, int price) {
        this.code = code;
        this.price = price;
    }
}`),'18','T=12\nC=18',
[['new Product("T")','先选构造入口','只给代号，因此进入只有一个参数的版本。'],['this(code, 12)','在同一实例上继续初始化','把默认价格和已知代号交给另一种入口。'],['this.price =','观察当前对象','每次经过这里时 this 都是本次正在建立的实例。']],
['把输入改为 30，第一件商品会跟着变吗？',['会变成 30','不会，仍然是 12','会变成 0'],1,'默认入口使用 12，输入只参与第二件商品的创建。'],'把 this.price = price; 改成 price = price;，观察两个实例的价格。'],
['给储物柜 Locker 写两个构造方法。只给编号时容量默认 8。给编号和容量时，容量小于 1 就记为 1，大于 50 就记为 50，其余照收。两种入口都必须保存编号。','输入一个无空格编号和一个整数容量。主程序打印默认柜和自定义柜的“编号=容量”，各占一行。',
J(`String code = in.next();
int requested = in.nextInt();
Locker a = new Locker(code);
Locker b = new Locker(code, requested);
System.out.println(a.code + "=" + a.capacity);
System.out.println(b.code + "=" + b.capacity);`,'',`class Locker {
    String code;
    int capacity;

    Locker(String code) {
        this(code, ⟦0¦8⟧);
    }

    Locker(String code, int capacity) {
        ⟦// 保存编号，将容量限制在 1 到 50¦this.code = code;
        if (capacity < 1) capacity = 1;
        if (capacity > 50) capacity = 50;
        this.capacity = capacity;⟧
    }
}`),
[['A7 22','A7=8\nA7=22','普通容量'],['007 0','007=8\n007=1','下界之外'],['Q 51','Q=8\nQ=50','上界之外'],['B 1','B=8\nB=1','最小容量'],['C 50','C=8\nC=50','最大容量']],
['检查 this(code, ...) 传入的默认值。','先修正局部形参 capacity 的上下界，再写入字段。','在双参数构造里，this.code = code; 与 this.capacity = capacity; 都不能遗漏。'],
['类中已经写了 Book(String name)，还想允许 new Book()，该怎样做？',['再声明一个 Book() 构造方法','写 void Book()','只改调用变量的名字'],0,'已有显式构造方法后，编译器不会额外赠送那个无参版本。'] ]
)

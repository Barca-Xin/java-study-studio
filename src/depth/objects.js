import {depth as D,J} from './model.js'
export const objects=[
D('7.1',[
 ['类与对象','类声明描述这一类数据可以拥有什么字段、能执行哪些操作。每次成功使用 new 创建对象，都会得到一个具体实例，可以拥有自己的状态。','class Seat { int number; }\nSeat a = new Seat();'],
 ['字段','写在类体里的成员变量。实例字段跟着所属对象，未明确赋值时有默认值。方法里的局部变量则必须在读取前先赋值。','class Book {\n    int pages;       // 初始为 0\n    String title;    // 初始为 null\n}'],
 ['实例方法','通过一个对象调用的方法。方法体中可以使用当前对象的实例字段，同一段方法代码可以处理不同对象的数据。','ticket.price = 8;\nint total = ticket.cost(3);']
],[
'同一个方法怎样知道正在修改哪一件商品',
'一件商品有单价，还可以回答“买三件花多少钱”。我们可以单写一个方法，要求调用者每次传入单价和数量。但如果已经有了一个保存单价的对象，就可以把计算交给它，调用者只需要传入数量。|下面两个 Price 对象使用的是同一份 ~cost~ 方法代码。调用 ~a.cost(2)~ 时，方法内没写前缀的 unit 指向 a 自己的字段。轮到 ~b.cost(2)~ 时，相同名字的 unit 又会指向 b 的字段。这个接收调用的对象，决定了本次访问的是哪一份实例数据。|再观察最后一条调用。给 a 重新定价不会改变已经打印的结果，也不会把 b 的单价一起改掉。请边读边给两件商品各列一行状态。',
J(`Price a = new Price();
Price b = new Price();
a.unit = 4;
b.unit = 7;
System.out.println(a.cost(2));
a.unit = 5;
System.out.println(b.cost(2));
System.out.println(a.cost(2));`,'',`class Price {
    int unit;
    int cost(int count) {
        return unit * count;
    }
}`),
'8\n14\n10','a 第一次用 4 乘 2。修改 a 后，b 依旧用 7 乘 2。最后 a 再次接收调用，这次 unit 已经是 5。','只要看清点号左边的对象，再到这件对象自己的记录里找 unit，就不会把两个价格混在一起。','把三次调用旁边的 unit 分别写成 a.unit、b.unit、a.unit。按顺序填入当时的价格。'
],[
'让每条订单明细自己算小计',
'输入两条明细，每条给出整数单价和件数，均为 0 到 100。主程序创建两件独立的 Line 对象，最后相加两次 amount() 的结果。请核对 Line 的两个 int 字段 unit、qty，再补全方法。|这里只用最直接的字段赋值，下一节会把必填数据移到构造方法。建议先展开完整程序，确认需要的是没有参数的实例方法，调用者没有另外传入单价。',
`class Line {
    int unit;
    ⟦int qty;
    int amount() { return unit; }¦int qty;
    int amount() { return unit * qty; }⟧
}`,
[['4 3 5 2','22'],['7 0 13 1','13'],['1 9 1 9','18'],['100 100 100 100','20000']],
'方法签名保持 int amount()。里面可以直接读取本对象的 unit 和 qty。','主程序只需知道每一行能提供 amount()。对象负责自己内部的小计，汇总时不会拿第一行的价格乘上第二行的数量。',
J('Line a = new Line();\na.unit = in.nextInt();\na.qty = in.nextInt();\nLine b = new Line();\nb.unit = in.nextInt();\nb.qty = in.nextInt();\nSystem.out.println(a.amount() + b.amount());','','__EDIT__'),'只写 Line 类'
]),
D('7.2',[
 ['构造方法','名称与类名相同，没有返回类型。它在 new 创建实例的过程中运行，用来确定对象交给调用者之前的初始状态。','Book(String title) { this.title = title; }'],
 ['this','在实例代码里代表当前对象。形参与字段重名时，左边 this.price 明确是字段，右边 price 代表传入的形参。','this.price = price;'],
 ['构造方法委托','用 this(...) 让同一个类的另一种构造方法接手初始化。课程按 Java 8 兼容写法，把它放在构造方法的第一条语句。','Book() { this("未命名"); }']
],[
'字段的初始值和构造方法，谁先发生',
'有时字段在声明处写了一个默认值，构造方法里又做了赋值。想理解最后究竟留下哪个值，就需要看到初始化的时间顺序。在下面这个没有自定义父类的例子里，访问实例字段时要先有对象，字段先获得类型默认值，随后执行声明处的初始化，最后进入负责初始化的构造方法主体。|用无参构造方法创建 Label 时，~this(3)~ 把同一个对象的初始化交给带参数的构造方法。这条路径里字段初始化只会执行一遍。带参构造结束后，还要回到原来那一个构造方法继续执行余下语句。|你可以给每个阶段各写一个数字，初始字段值是多少，带参数的构造做了什么，无参数的构造回来后又做了什么？',
J('Label a = new Label();\nSystem.out.println(a.code);\nLabel b = new Label(5);\nSystem.out.println(b.code);','',`class Label {
    int code = 10;
    Label(int value) {
        code += value;
    }
    Label() {
        this(3);
        code++;
    }
}`),
'14\n15','a 从 10 开始，先加 3，再回到无参构造里加 1。b 从自己的 10 开始，只调用带参数的构造，所以加 5 后就完成了。','第二个对象不会接着第一个对象的 14 算。每个对象都要独立完成字段初始化。','先把 new Label() 展开为“按 3 执行带参构造，回来后再加 1”。new Label(5) 没有回来后加 1 这一步。'
],[
'让默认套餐沿用标准套餐的计算规则',
'套餐价格等于基本价加配料费。给两个整数，分别是基本价和另选配料费，范围都为 0 到 1000。主程序分别创建默认套餐和自选套餐，输出两个总价。默认配料费为 2。|请让只有一个形参的构造方法委托给两个形参的版本。试想以后这家店要对全部套餐统一增加一项包装费，如果总价只在一个地方计算，需要改几处？',
`class Meal {
    int total;
    Meal(int base, int extra) {
        ⟦total = base;¦this.total = base + extra;⟧
    }
    Meal(int base) {
        ⟦this(base, 0);¦this(base, 2);⟧
    }
}`,
[['12 6','14\n18'],['0 0','2\n0'],['4 2','6\n6'],['20 1','22\n21']],
'两个形参的版本负责写 total。一个形参的版本只需要把 base 和固定值 2 交给另一个构造方法。','委托使价格规则只存在一处。默认套餐解决的是没有传入 extra 时采用哪个值，而自选套餐仍能接受 0 元配料。',
J('int base = in.nextInt();\nint extra = in.nextInt();\nSystem.out.println(new Meal(base).total);\nSystem.out.println(new Meal(base, extra).total);','','__EDIT__'),'只写 Meal 类'
]),
D('7.3',[
 ['封装','把对象需要维持的规则与数据放在一起，对外只开放必要的查询和动作。例如余额只能通过验证过的支付、充值来改变。','private int balance;\npublic int balance() { return balance; }'],
 ['访问控制','private 限制在声明它的顶层类及其嵌套范围内。不写修饰符通常是同包可见。protected 还允许子类按继承访问规则使用。public 仍受所属类型和模块的可见性约束。','class Account {\n    private int balance;\n    public int value() { return balance; }\n}'],
 ['对象不变式','对象在建立之后和每次公开操作结束后必须保持的条件。设计方法时也要考虑操作失败以后，这个条件能否继续成立。','余额应始终满足 0 <= balance && balance <= limit。']
],[
'同一个类为什么能查看另一个对象的私有字段',
'一个钱包不允许主程序随便写它的余额，于是将 balance 设为 ~private~。但转账时，源钱包要把金额交给另一个 Wallet。这时可以在 Wallet 的方法内部读取或修改另一个 Wallet 实例的私有字段吗？|访问限制关心代码写在哪个类里。下面的 ~other.balance~ 出现在 Wallet 自己的实现中，编译器允许它访问。主程序位于另一个顶层类 Main，就需要通过 Wallet 提供的方法来查询和操作。|有访问权限只解决了能不能写的问题。是不是应该写，仍然取决于业务规则。先检查能否转出，再同时调整两个余额。跟踪成功和失败两条路径，最后确认总额有没有无故增加。',
J('Wallet a = new Wallet(12);\nWallet b = new Wallet(3);\nSystem.out.println(a.give(b, 5));\nSystem.out.println(a.give(b, 9));\nSystem.out.println(a.value() + " " + b.value());','',`class Wallet {
    private int balance;
    Wallet(int n) { balance = n; }
    int value() { return balance; }
    boolean give(Wallet other, int n) {
        if (n <= 0 || n > balance) return false;
        balance -= n;
        other.balance += n;
        return true;
    }
}`),
'true\nfalse\n7 8','第一次转出 5 后，a 是 7，b 是 8。第二次要求 9 超过余额，立即返回 false。两笔操作后加起来仍是 15。','第二次调用的校验使用第一次结束后的余额。返回 false 前没有执行任何扣减或增加。','把两个余额画成并排的账户。只有一次返回 true，所以只画一条转账记录。'
],[
'接收方也有上限，失败时两边都要保留',
'输入两张卡的初始积分 a、b 和转赠数 n，初始值各在 0 到 100，n 在 −10 到 150。两张卡一定不同。只有转赠数大于 0、发送方积分够、接收方最终不超过 100 才成功。先输出成功与否，再在同一行用一个空格分隔打印两个余额。|转出和转入是一次业务动作。全部检查都通过前不能先扣发送方。请特别用 60、91、10 试一下，发送方足够，接收方却装不下。',
`class Card {
    private int points;
    Card(int points) { this.points = points; }
    int value() { return points; }
    boolean send(Card other, int n) {
        if (⟦n > points¦n <= 0 || n > points || n > 100 - other.points⟧) return false;
        points -= n;
        other.points += n;
        return true;
    }
}`,
[['60 91 10','false\n60 91'],['60 90 10','true\n50 100'],['5 0 5','true\n0 5'],['5 0 6','false\n5 0'],['8 1 -1','false\n8 1'],['7 2 0','false\n7 2']],
'分别列出三个应该拒绝的原因，再用 || 连起来。对接收方，剩余容量是 100 减去 other.points。','失败时对象保持原状，这条约定比只返回一个 false 更强。这里先讨论单线程场景，第 12 章会解释多线程为什么还要保护整个动作。',
J('Card a = new Card(in.nextInt());\nCard b = new Card(in.nextInt());\nSystem.out.println(a.send(b, in.nextInt()));\nSystem.out.println(a.value() + " " + b.value());','','__EDIT__'),'只写 Card 类'
]),
D('7.4',[
 ['对象身份','两个引用使用 == 时比较是否指向同一对象，即使两件对象的所有字段刚好相同，也可能具有不同身份。','Product second = first;\nSystem.out.println(first == second);'],
 ['浅复制与深复制','浅复制只复制当前层的字段。引用字段仍然指向原来的对象。若希望可变部分相互独立，还要复制所需的内部对象。','Line snapshot = new Line(old.qty, new Price(old.price.value));'],
 ['防御性复制','对象接收外来的可变数据或把内部可变数据交给外部时，按需要做独立副本，避免外部绕过约束修改它。','this.amounts = Arrays.copyOf(input, input.length);']
],[
'字段已经 private，外面为什么还改得到',
'一份测量报告把数据放进私有数组，对外只提供总和查询。主程序将自己的数组交给构造方法，之后又把数组第一格涂改成了 99。假如报告里看到的总和也变了，应该先查哪一条赋值？|~private~ 阻止外部直接写报告的字段名，却无法撤销调用者原先就握在手里的数组引用。构造方法只写 ~this.data = data~，两个入口仍通向同一份可变数据。|下面的报告只有一个查询，返回第一个数。跟踪构造、修改原件、再查询的顺序。想保护一份已经确认的历史报告，就要在接收时决定它以后是否与外界共享变化。',
J('int[] source = {7, 2};\nReport report = new Report(source);\nSystem.out.println(report.first());\nsource[0] = 99;\nSystem.out.println(report.first());','',`class Report {
    private int[] data;
    Report(int[] data) {
        this.data = data;
    }
    int first() { return data[0]; }
}`),
'7\n99','第一行是确认时的初始读数。第二次读取看见了外部修改，因为构造方法只保存了原数组的引用，程序从未创建数组副本。','查看 new 的位置。创建了新 Report，不代表构造方法还额外创建了新数组。','设想你把同一份共享文件的地址发给报告对象。文件被改后，两个人再打开的还是同一份内容。'
],[
'封住数据进入和离开的两个位置',
'输入两个 0 到 100 的整数。主程序依次把它们交给记录对象、修改原数组、索取记录中的数组、修改取到的副本，最后再次索取并打印两项。无论外界如何改动，两项都必须保留最初的输入。|只在构造方法中复制还不够。如果 read() 把内部数组原样交出去，外部就重新得到修改入口。请在两处都按实际长度复制。本题元素为 int，复制单层即可。',
`class RecordBook {
    private int[] values;
    RecordBook(int[] src) {
        values = ⟦src¦Arrays.copyOf(src, src.length)⟧;
    }
    int[] read() {
        return ⟦values¦Arrays.copyOf(values, values.length)⟧;
    }
}`,
[['3 5','3 5'],['0 0','0 0'],['77 66','77 66'],['100 1','100 1']],
'入口复制 src，出口复制 values。如果只复制一处，先看结果是第一项发生变化还是第二项发生变化。','这两次复制保护不同的边界。外部既不能用交进来的原数组改内部状态，也不能通过读取结果再写回内部数据。',
J('int[] original = {in.nextInt(), in.nextInt()};\nRecordBook r = new RecordBook(original);\noriginal[0] = -1;\nint[] view = r.read();\nview[1] = -2;\nint[] saved = r.read();\nSystem.out.println(saved[0] + " " + saved[1]);','','__EDIT__','java.util.Arrays'),'只写 RecordBook 类'
]),
D('7.5',[
 ['静态字段 static','由类持有。此课程的常规单一类加载环境里，多个实例都可以读写同一份静态字段。它不会在每次 new 时自动回到初始值。','static int issued = 0;\nint number = ++issued;'],
 ['final','变量一旦完成赋值，就不能再给它写入另一个值。若变量存的是引用，仍要单独考虑引用指向的对象是否可变。','final int[] a = {1};\na[0]++;  // 可以改格子，不能把 a 改指另一数组'],
 ['类初始化','第一次主动使用类时可能触发类初始化。下面这种创建实例的场景，先按源码顺序处理静态初始化，再进行每个实例各自的创建。','static int issued = 5;\nstatic int first = issued + 1;']
],[
'为什么一个编号要同时用 static 和 final',
'给每张入场券发编号。需要回答两个问题，下一张从几号开始发，已经发出的这一张当时是几号。前者应该能在不同票之间接续，后者则需要每张票各自保存且不会变化。|下面把 ~next~ 设为静态字段。~number~ 是实例字段，每个新对象自行获得一份。构造方法中的 ~next++~ 属于后缀自增，它先把旧值交给赋值语句，再把共享编号向前推一位。~final~ 要求当前这张票在构造完成之前就确定编号，以后不再重新赋值。|创建第二张票以后，再回去读第一张的编号。它并没有每次都去询问 next，而是使用创建当时保存的值。注意随后打印的是已经用掉的最后编号，还是尚未发出的下一个编号。',
J('Pass a = new Pass();\nPass b = new Pass();\nSystem.out.println(a.number);\nSystem.out.println(b.number);\nSystem.out.println(Pass.next);','',`class Pass {
    static int next = 100;
    final int number;
    Pass() { number = next++; }
}`),
'100\n101\n102','第一次把旧值 100 交给 a，再把 next 变成 101。第二次把 101 交给 b，再变为 102。两个实例字段都不跟着共享字段变化。','后缀形式先取旧值。创建第二张票后已经发出了两张，next 还要预留下一张。','画三列，第一列只有共享的 next，另两列是两张票各自的 number。每次 new 时只能给当前票那一列写一次。'
],[
'从指定起点发号，核对旧票能否保持原号',
'输入一个起始编号（1 到 1000）。主程序指定起点后先创建一张票，再创建两张，最后按顺序输出第一张、第三张和下一张可用编号，各一行。请修改构造方法，使第一张恰好拿到起始号码。|这一题同时使用共享的下一个号码和每张票自己的固定号码。可以用两行直白的赋值和自增，先把顺序写清楚，再试更紧凑的写法。',
`class Ticket {
    static int next;
    final int number;
    Ticket() {
        ⟦next++;
        number = next;¦number = next;
        next++;⟧
    }
}`,
[['12','12\n14\n15'],['1','1\n3\n4'],['99','99\n101\n102'],['1000','1000\n1002\n1003']],
'先 number = next;，再 next++;。number 不要声明成 static。','第一张票的号码来自构造当时。这里按单线程演示，共享字段自增在并发时还需要考虑原子性。',
J('Ticket.next = in.nextInt();\nTicket first = new Ticket();\nnew Ticket();\nTicket third = new Ticket();\nSystem.out.println(first.number);\nSystem.out.println(third.number);\nSystem.out.println(Ticket.next);','','__EDIT__'),'只写 Ticket 类'
]),
D('7.6',[
 ['组合','一个对象把另一个对象作为自身的一部分，通过调用协作来完成工作。组合可以用来表达订单有多条明细这样的关系。','class OrderLine {\n    Product item;\n    int quantity;\n}'],
 ['委托','把某项工作交给更了解相关数据的对象。购物车只关心明细返回的小计，无须自己再复制一套单价规则。','int subtotal = line.amount();'],
 ['快照','在某个业务时刻保存需要固定下来的值。快照与实际商品是否继续关联，需要根据后续查询想回答的问题决定。','this.unitAtSale = product.currentPrice();']
],[
'昨天已经售出的商品，今天改价会影响小票吗',
'同一个商品在三个时间点可能有不同价格。浏览菜单时想看到最新价格。已支付的小票则必须解释顾客昨天为什么付了这个数。两份功能都叫“查价格”，它们的时间含义不同。|下面的购物车同时保存商品对象和加入时的数值。~item.unit~ 每次都会去商品当前状态里取价，~locked~ 在构造时已经复制出一个 int。给字段加 final 可以固定它保留的值，但如果保存的是 Product 引用，final 仍不会冻结商品内部的单价。|请把两次查询放在一条时间线上，先创建，再改价，最后分别问现在应该卖多少、当时记录了多少。这能帮助你决定历史订单应该保存哪些数据。',
J('Product p = new Product(15);\nCartLine line = new CartLine(p);\np.unit = 19;\nSystem.out.println(line.current());\nSystem.out.println(line.atAdd());','',`class Product {
    int unit;
    Product(int unit) { this.unit = unit; }
}
class CartLine {
    final Product item;
    final int locked;
    CartLine(Product p) {
        item = p;
        locked = p.unit;
    }
    int current() { return item.unit; }
    int atAdd() { return locked; }
}`),
'19\n15','current 沿着 item 到商品中取值，所以看到了后来的 19。locked 早已单独保存了 15。两种查询都有用途，关键在于业务时间点。','两个字段都带 final，但一个保留对商品的引用，另一个保留了独立的整数。','在创建 CartLine 的时刻画一条分界线。locked 在左边已经完成取值，current 在右边查询。'
],[
'保留历史成交额，同时显示今天重新买的成本',
'输入成交单价、当时数量、今天的新单价，三项都是 1 到 100 的整数。结算时保存成交单价，之后商品会被改价。第一行输出当时总额，第二行输出现在买同样数量的总额。|Sale 保留商品用于查询现价，同时保留成交时的单价副本。请选择正确的时机保存数字，并让两个方法分别使用各自需要的数据。改价后不允许重新写入旧的成交单价。',
`class Sale {
    final Product p;
    final int units;
    final int original;
    Sale(Product item, int n) {
        p = item;
        units = n;
        original = ⟦0¦item.price⟧;
    }
    int paid() { return ⟦p.price¦original⟧ * units; }
    int today() { return p.price * units; }
}`,
[['8 3 12','24\n36'],['16 2 5','32\n10'],['9 1 9','9\n9'],['100 100 1','10000\n100']],
'保存 item.price 的时机是 Sale 构造时。paid 使用 original，today 才去读取商品当前的 price。','当两个价格相同时，错误的设计也可能通过。用升价和降价两种数据，才能区分历史查询与即时查询。',
J('Product p = new Product();\np.price = in.nextInt();\nSale sale = new Sale(p, in.nextInt());\np.price = in.nextInt();\nSystem.out.println(sale.paid());\nSystem.out.println(sale.today());','','class Product { int price; }\n__EDIT__'),'只写 Sale 类'
]),
D('8.1',[
 ['List 接口与 ArrayList 实现','List 约定有顺序、按位置访问的操作。ArrayList 用可扩展的内部数组实现这些约定，按下标读取方便，中间删除会移动后面的元素。','List<String> queue = new ArrayList<>();\nqueue.add("B");'],
 ['自动装箱与拆箱','集合中写 Integer 而不是 int。编译器可以在适用位置替你把整数装为包装对象，或取回基本值。对 null 的包装对象拆箱会失败。','List<Integer> a = new ArrayList<>();\na.add(3);\nint first = a.get(0);'],
 ['Iterator 迭代器','它记住一次遍历已经走到哪里。hasNext 检查是否还有元素，next 取下一项。在支持删除的迭代器上，remove 删除刚由 next 交出的那一项。','Iterator<Integer> it = a.iterator();\nwhile (it.hasNext()) { if (it.next() < 0) it.remove(); }']
],[
'删掉连续两项，为什么会漏出一项',
'ArrayList 删除一个位置后，后面的项会向前补位。如果刚删掉下标 0 的值，原来下标 1 的值就移到了 0。下一轮让下标自增成 1，新补进来的那一项就没被检查。遇到两个连续无效值，这个问题会立即显现。|除了倒着按下标遍历，还可以向列表要一个 ~Iterator~。先用 hasNext 确认有下一项，再用 next 取得当前要处理的值。需要删除时，让这同一个迭代器执行 remove，它会处理下一步的位置。每次 next 后最多对该项 remove 一次。|程序里保留了原表的独立副本。第一种写法故意留有漏洞，第二种写法用迭代器。请分别列出最后的两个列表，留意连续出现的 −2 和 −3。',
`List<Integer> a = new ArrayList<>(Arrays.asList(4, -2, -3, 7));
List<Integer> b = new ArrayList<>(a);
for (int i = 0; i < a.size(); i++) {
    if (a.get(i) < 0) a.remove(i);
}
Iterator<Integer> it = b.iterator();
while (it.hasNext()) {
    if (it.next() < 0) it.remove();
}
System.out.println(a);
System.out.println(b);`,
'[4, -3, 7]\n[4, 7]','删除 −2 后，−3 补到了下标 1。循环计数器马上前进到 2，直接检查 7。迭代器版本通过自己的 remove 删除，下一次 next 仍会返回 −3。','先写出 [4, -3, 7]。第一段循环继续时下标已经加到了 2，而第二段不会跳过刚补位的元素。','把同一行里的第二张纸条拿走，再把右边的纸条向前移一格。你手指移往下一格时可能漏掉谁？'
],[
'用同一个迭代器清理不合格记录',
'输入 n 和 n 个整数，n 从 0 到 50，整数在 −20 到 120 之间。删除所有不在 0 到 100 闭区间的成绩。第一行输出保留下来的列表，第二行输出删除数量。|不要在迭代器遍历时另外调用列表本身的 remove。普通 ArrayList 的迭代器支持删除，通过迭代器自己做更改可以保持这一次遍历的位置一致。',
`int n = in.nextInt();
List<Integer> scores = new ArrayList<>();
for (int i = 0; i < n; i++) scores.add(in.nextInt());
Iterator<Integer> it = scores.iterator();
while (it.hasNext()) {
    int value = it.next();
    ⟦// 检查本项¦if (value < 0 || value > 100) it.remove();⟧
}
System.out.println(scores);
System.out.println(n - scores.size());`,
[['6 -2 -3 0 100 101 78','[0, 100, 78]\n3'],['0','[]\n0'],['2 100 0','[100, 0]\n0'],['3 120 119 -1','[]\n3']],
'判断 value < 0 或 value > 100，然后只调用一次 it.remove()。','连续不合格、全部不合格和两个合法边界都要验证。删除次数也可以由原长度减去新长度得出。'
]),
D('8.2',[
 ['键值映射 Map','每个键最多对应一个当前值。再次 put 相等的键通常会替换旧值。用 containsKey 可以区分完全没有这条记录和某些实现中显式存放的 null。','Map<String,Integer> m = new LinkedHashMap<>();\nm.put("T", 3);'],
 ['遍历顺序','默认构造的 LinkedHashMap 按键的插入顺序遍历，TreeMap 按键的比较规则遍历。普通 HashMap 不承诺固定次序。','for (Map.Entry<String,Integer> e : m.entrySet()) { ... }'],
 ['getOrDefault','缺少指定键时返回给定的备用值。仅仅读取备用值，并不会给映射增加这个键。','int n = m.getOrDefault("X", 0);\nboolean exists = m.containsKey("X");']
],[
'同样的统计数字，为什么报表顺序不一样',
'报表有两种常见要求。值班人员想按订单首次到达的顺序核对，档案人员想按商品编号从小到大查找。选择容器时要把这两种需求分开。普通 ~HashMap~ 即使在几次小测试里看起来有序，也没有给出需要的顺序约定。|默认的 ~LinkedHashMap~ 记住键第一次插入的位置。给已经存在的键换一个值不会将它移到最后。~TreeMap~ 会依照键的比较规则组织顺序，比如字符串的自然次序逐个比较其字符。|下面先在 old 中放入 B 和 A，再更新 B。最后用它建立一张按键排序的表。请分别确定两个键对应的值和遍历顺序，特别注意 put 这里执行的是替换。',
`Map<String, Integer> old = new LinkedHashMap<>();
old.put("B", 5);
old.put("A", 7);
old.put("B", 3);
Map<String, Integer> sorted = new TreeMap<>(old);
System.out.println(old);
System.out.println(sorted);
System.out.println(old.getOrDefault("C", 0));
System.out.println(old.size());`,
'{B=3, A=7}\n{A=7, B=3}\n0\n2','B 的现值是 3，插入的位置仍然排在 A 前。TreeMap 按字符串顺序让 A 在前。查询 C 返回 0，但没有真的插入 C，所以 old 的大小依然是 2。','第三次 put 没有写加法，检查 B 的最新值。最后一次查询 C 也没有执行 put。','把所有键值写到两张卡片上，先按到达次序排，再按字母排。卡片数目在查询 C 后没有增加。'
],[
'先按首次登记，再按编号核对数量',
'输入 n（0 到 30）和 n 对商品代号与本次件数。代号是单个大写字母，件数 0 到 100。将同一商品的数量累加，第一行按首次出现顺序打印映射，第二行按代号升序打印同样的统计。采用 Java 映射默认显示格式。|“同一商品累计”和“报表排序”是两段不同的工作。先核对每个键的合计，再看第二张表能否复用结果，不用重新读一遍输入。',
`int n = in.nextInt();
Map<String, Integer> sums = new LinkedHashMap<>();
for (int i = 0; i < n; i++) {
    String key = in.next();
    int amount = in.nextInt();
    sums.put(key, ⟦amount¦sums.getOrDefault(key, 0) + amount⟧);
}
System.out.println(sums);
System.out.println(⟦sums¦new TreeMap<>(sums)⟧);`,
[['3 B 2 A 3 B 5','{B=7, A=3}\n{A=3, B=7}'],['0','{}\n{}'],['3 C 0 C 0 C 1','{C=1}\n{C=1}'],['3 Z 8 L 9 A 2','{Z=8, L=9, A=2}\n{A=2, L=9, Z=8}']],
'先读旧值，缺少时用 0。增加 amount，再写回。第二次用 new TreeMap<>(sums) 把已有结果按键组织好。','映射的内容和展示次序可以分开选择。保留原表便于继续处理后续按时间顺序来的数据。'
]),
D('8.3',[
 ['Set 集合','集合中不能同时存在两个按当前规则被认为相等的元素。add 在这次调用确实加入新元素时返回 true。','Set<String> ids = new HashSet<>();\nids.add("A");'],
 ['equals 和 hashCode','在基于哈希的集合中，相等的对象必须具有相同哈希码。不同对象可能碰巧有相同哈希码，最终还需要按相等规则区分。','return code.equals(other.code);\n// 相应的 hashCode 可返回 code.hashCode()'],
 ['集合运算','交集只保留两边都有的元素，差集保留第一组有而第二组没有的元素。retainAll 和 removeAll 会改变接收操作的集合。','Set<String> both = new HashSet<>(first);\nboth.retainAll(second);']
],[
'两份签到表怎样查重，又保留原始证据',
'上午有人签到两次，下午也有人重复刷卡。现在要回答“哪些人上午和下午都来了”“哪些人只在上午来过”。统计次数不够，我们要先把每个时段的人名归成一个集合。~LinkedHashSet~ 能同时去重和保留第一次出现的顺序。|对一份集合调用 ~retainAll~，它会从自己里面删除不属于另一份集合的元素。~removeAll~ 则相反，会删除两边重合的那部分。这两个操作会直接改写左边的集合，所以每算一个新问题之前先复制原始集合。|下面 morning 初始构造时就会去掉第二个 A。请分别跟踪两份副本和原表，想想输出的顺序是由上午还是下午决定的。',
`Set<String> morning = new LinkedHashSet<>(Arrays.asList("B", "A", "A", "C"));
Set<String> later = new LinkedHashSet<>(Arrays.asList("C", "B", "D"));
Set<String> both = new LinkedHashSet<>(morning);
both.retainAll(later);
Set<String> only = new LinkedHashSet<>(morning);
only.removeAll(later);
System.out.println(both);
System.out.println(only);
System.out.println(morning);`,
'[B, C]\n[A]\n[B, A, C]','两份副本最初都按 B、A、C 排列。保留共同者剩下 B、C，删除共同者只剩 A，上午原表仍保存全部三人。','上午先出现的是 B，因此交集在这里不会先显示 C。两个修改操作都没有作用在 morning 上。','在上午名单下画两份复印件，第一份圈共同者，第二份划掉共同者。'
],[
'找出缺席人员和临时到场人员',
'依次输入报名人数 n、n 个代号、实到记录数 m 和 m 个代号。人数与条数均为 0 到 40。代号为不含空格的单词，可能重复。第一行输出报名却没来的人员，按首次报名顺序。第二行输出来了却没报名的人员，按首次到场顺序。|这两类人都是差集，但作为起点的原集合不一样。请保留原始两表，避免第一步删掉的元素影响第二步。',
`int n = in.nextInt();
Set<String> booked = new LinkedHashSet<>();
for (int i = 0; i < n; i++) booked.add(in.next());
int m = in.nextInt();
Set<String> seen = new LinkedHashSet<>();
for (int i = 0; i < m; i++) seen.add(in.next());
Set<String> missing = new LinkedHashSet<>(booked);
Set<String> walkIn = new LinkedHashSet<>(seen);
⟦// 分别移除另一张表里的人¦missing.removeAll(seen);
walkIn.removeAll(booked);⟧
System.out.println(missing);
System.out.println(walkIn);`,
[['4 B C A C 4 C D Z D','[B, A]\n[D, Z]'],['0 0','[]\n[]'],['2 A B 2 B A','[]\n[]'],['1 T 0','[T]\n[]'],['0 3 B B A','[]\n[B, A]']],
'missing 从报名表出发，删除实到的人。walkIn 从实到表出发，删除报名的人。两次都用 removeAll。','即便交集相同，两次差集的含义和顺序也不相同。把集合名称读成一句业务问题，可以避免写反。'
]),
D('8.4',[
 ['继承与 super','子类通过 extends 声明父类。super(...) 调用父类构造方法，super.方法名(...) 可以使用父类提供的实现，再补充子类的规则。','class Fast extends Delivery {\n    int fee() { return super.fee() + 3; }\n}'],
 ['重写与动态分派','子类用兼容签名提供新的实例方法实现。调用可重写的实例方法时，实际接收对象的类型决定运行哪个实现。','Delivery d = new Fast();\nint value = d.fee();'],
 ['抽象类 abstract','抽象类可以保存字段、声明构造方法和实现共用逻辑，也可以留下没有方法体的抽象方法。必须实例化一个具体子类才能得到可用对象。','abstract class Charge {\n    abstract int value();\n}']
],[
'抽象类怎样规定公共步骤，又留下可替换的一步',
'几种配送方式都要计算“基础运费加附加费”。如果每个子类都重写整个结算过程，明天统一增加一项检查就可能漏改一个。我们可以让父类写好完整的结算步骤，只把不同的那一小步留给子类。|~abstract int extra();~ 承诺存在一个返回整数的方法，但现在还无法给出通用答案，所以没有花括号和方法体。~Charge~ 因此声明为抽象类，不能直接 new。真正能创建的具体子类要补上这个动作。|请留意方法调用发生在父类内部。即便代码写在 Charge 中，运行 total 时的实际对象仍然是 Express。执行 ~extra()~ 将选择哪份实现？追进调用再回到加法外层，就能看出共用逻辑和不同规则怎样一起生效。',
J('Charge fee = new Express(6);\nSystem.out.println(fee.total());\nSystem.out.println(fee.extra());','',`abstract class Charge {
    private final int base;
    Charge(int base) { this.base = base; }
    abstract int extra();
    final int total() { return base + extra(); }
}
class Express extends Charge {
    Express(int base) { super(base); }
    @Override int extra() { return 4; }
}`),
'10\n4','构造 Express 时 super(6) 保存基础费。total 中用 6 加实际子类 extra() 返回的 4。第二次是直接询问附加费，只得到 4。','total 虽然由父类实现，里面调用的 extra 仍然落在 Express 对象上。第二行没有加基础运费。','用一张填空表，父类的公式是 6 加空格，子类负责把空格填成 4。'
],[
'给共用计费算法增加一种周末票',
'系统已有抽象类 Fare，保存每张票的基础价格，total(qty) 会自动将基础价格与每张附加费相加，再乘数量。周末每张加收 3 元。输入基础价 0 至 100 和张数 1 至 30，输出周末购票总价。|请只实现 Weekend 子类，调用父类构造方法，重写 extra()。不要复制 total 的公式。展开完整程序时看看 final 修饰这个方法后，哪些部分仍可以扩展。',
`class Weekend extends Fare {
    Weekend(int value) { super(⟦0¦value⟧); }
    @Override int extra() { return ⟦0¦3⟧; }
}`,
[['10 2','26'],['0 3','9'],['8 1','11'],['12 4','60']],
'先将构造器收到的 value 交给 super。extra 的返回值是每张票的 3 元，张数已经由父类处理。','抽象类让调用顺序保持一致，子类只补上自己的差异。若只对整笔订单加一次钱，就需要重新讨论父类提供的扩展点。',
J('Fare fare = new Weekend(in.nextInt());\nSystem.out.println(fare.total(in.nextInt()));','',`abstract class Fare {
    private final int base;
    Fare(int base) { this.base = base; }
    abstract int extra();
    final int total(int qty) { return (base + extra()) * qty; }
}
__EDIT__`),'只写 Weekend 子类'
]),
D('8.5',[
 ['接口 interface','接口描述调用者可以依赖的行为。一个类可以实现多个接口，不同实现可以被同一个接口类型的变量接收。','interface Discount { int apply(int price); }'],
 ['默认方法 default','从 Java 8 开始，接口可以为实例方法提供带 default 的公共实现。实现类可以复用它，也可以按规则重写它。','default boolean valid(int n) { return n >= 0; }'],
 ['依赖注入','当一段代码需要某个协作者时，从外面以参数等形式提供它。收银台因此可以在不修改内部算法的情况下测试不同的计价规则。','Checkout desk = new Checkout(new WeekendRule());']
],[
'给接口加一个能直接使用的默认动作',
'不同的优惠方案都能回答“原价为多少，最后要付多少”。现在还想在账单上显示“节省了多少”。如果每种方案都照抄原价减去实付的公式，重复实现很容易让某一种算法忘记同步更新。|接口里的 ~default~ 方法可以提供一份能被实现类直接使用的逻辑。它可以调用接口里另外约定的方法，比如下面的 ~pay~。实现类只要按约定提供 pay，默认方法就有办法算出节省金额。|第一个数额足够使用减 5 元规则，第二个数额只有 3 元。~Math.max(0, x)~ 取 0 和 x 之中较大的一个，确保实付不会小于 0。请先将两次 pay 的实际结果写在纸上，再算 saved。',
J('Rule rule = new LessFive();\nSystem.out.println(rule.saved(12));\nSystem.out.println(rule.pay(3));\nSystem.out.println(rule.saved(3));','',`interface Rule {
    int pay(int raw);
    default int saved(int raw) {
        return raw - pay(raw);
    }
}
class LessFive implements Rule {
    public int pay(int raw) { return Math.max(0, raw - 5); }
}`),
'5\n0\n3','12 元实付 7，节省 5。3 元实付最低为 0，节省金额只能是 3。默认方法每次都调用当前实现提供的 pay。','最后一笔折扣不能超过原价。把 pay(3) 的结果代入 3 - pay(3)，就能算出最后一行。','把两个方法分别看成“要付多少”和“比原来少多少”，用 3 元的小额订单先试算。'
],[
'共用节省金额的算法，实现新的门槛规则',
'输入原价 0 到 1000 元。新方案满 40 元减 8 元。程序依次打印实付与节省金额，分别一行。接口已经实现了 saved，主程序只依赖 Rule。请完成 Promo 类的 pay 方法，让两项查询都正确。|注意接口中的常规实例方法公开可见，实现时不要缩小访问范围。这里 pay 只根据参数计算，调用两次应有相同结果，不能每调用一次就再次扣掉费用。',
`class Promo implements Rule {
    public int pay(int raw) {
        ⟦return raw;¦return raw >= 40 ? raw - 8 : raw;⟧
    }
}`,
[['40','32\n8'],['39','39\n0'],['0','0\n0'],['99','91\n8']],
'写出 raw >= 40 的条件。成立时返回 raw - 8，不成立时交回原价。','saved 调用 pay 得到实付再计算差额。换新方案时，收银台的调用代码不需要随之变化。',
J('int amount = in.nextInt();\nRule rule = new Promo();\nSystem.out.println(rule.pay(amount));\nSystem.out.println(rule.saved(amount));','',`interface Rule {
    int pay(int raw);
    default int saved(int raw) { return raw - pay(raw); }
}
__EDIT__`),'只写 Promo 实现类'
]),
D('8.6',[
 ['购物车的键','决定两个购买动作是否属于同一行。若颜色、尺码也影响商品的身份，就必须把这些属性纳入键或采用唯一的商品编号。','同一个 SKU、同一个单价可以合并数量。冲突单价应先按约定处理。'],
 ['原子性的业务要求','一次动作要么完整生效，要么完全不改变原来的合法状态。先验证再修改能处理简单的单线程情形，外部存储与并发还需要其他机制。','检查价格及容量 → 更新数量 → 返回成功'],
 ['策略组合','把几条小的计价规则按确定顺序调用，上一步的返回值作为下一步输入。一般不能假定互换次序后结果仍然相同。','int due = shipping.apply(coupon.apply(total));']
],[
'先用会员价还是先用优惠券',
'收银台增加两种活动。会员按整数元打八折，折后不足一元的部分直接舍去。优惠券固定减 10 元，最低减到 0。店员问，同一顾客同时拥有两种资格，先选哪一个会改变实付吗？|先用 50 元手算。八折后 40，再减 10 是 30。先扣券后剩 40，再打八折是 32。两种算法都调用了正确的活动规则，结果却相差 2 元。原因藏在第二条规则用来计算的基数中。|下面把两种规则做成独立对象，再用嵌套调用确定顺序。读嵌套调用时先确认内层把什么数交给外层。若业务方规定了固定顺序，就应把这两条容易混淆的路径纳入测试。',
J('Policy member = new Member();\nPolicy coupon = new Coupon();\nint sum = 50;\nSystem.out.println(coupon.pay(member.pay(sum)));\nSystem.out.println(member.pay(coupon.pay(sum)));','',`interface Policy { int pay(int total); }
class Member implements Policy {
    public int pay(int total) { return total * 8 / 10; }
}
class Coupon implements Policy {
    public int pay(int total) { return Math.max(0, total - 10); }
}`),
'30\n32','第一句最里面先执行 member.pay(50) 得 40，交给 coupon 得 30。第二句把 50 减 10 的结果交给会员策略，得到 32。','先执行括号内层，只在得到整数后才有外层可用的参数。核对两条规则的输入基数。','把每条语句改写为两行，第一行只运行内层，第二行才调用外层。'
],[
'让规则按照约定的顺序逐项生效',
'输入商品合计 0 到 10000 元。已经有两个活动对象，会员八折使用整数除法，优惠券减 10 元最低减到 0。先会员后用券。输出最终实付，下一行输出节省总额。|下面提供一个规则数组。每次拿到一条规则，应该给它原始合计，还是上一条规则交回的金额？主程序保留了原价，专门用于最终比较。',
`static int settle(int raw, Policy[] rules) {
    int due = raw;
    for (Policy rule : rules) {
        due = rule.pay(⟦raw¦due⟧);
    }
    return due;
}`,
[['50','30\n20'],['5','0\n5'],['0','0\n0'],['39','21\n18'],['10000','7990\n2010']],
'把 due 理解成“前面所有活动处理后的价格”。每一轮都需要从当前 due 继续，原价 raw 留给最后比较。','39 元八折得到 31 元，接着是 21 元。如果每条规则都重新拿原价计算，前面活动的结果就会丢失。',
J('int raw = in.nextInt();\nPolicy[] rules = {new Member(), new Coupon()};\nint due = settle(raw, rules);\nSystem.out.println(due);\nSystem.out.println(raw - due);','__EDIT__',`interface Policy { int pay(int total); }
class Member implements Policy {
    public int pay(int total) { return total * 8 / 10; }
}
class Coupon implements Policy {
    public int pay(int total) { return Math.max(0, total - 10); }
}`),'只写 settle 方法'
]),
]

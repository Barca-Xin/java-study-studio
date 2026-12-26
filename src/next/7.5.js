import {unit,C,W,L,P,T,D,J} from './shared.js'

export default unit(
['7.5','哪些数据应该大家共用','static 与 final',37,'根据数据的归属在实例成员、类成员和局部变量之间选择，识别 final 引用与不可变对象的差别。'],
[
C('每件一份，还是全店一份',
'每张订单有自己的金额和订单号。与此同时，我们还想知道这个程序从启动到现在一共建立了多少张订单。如果每次 new 都给计数器重新开一格，第二张订单并不知道第一张存在过。|没有 static 的实例字段属于每个对象，金额可以各自保存。加上 ~static~ 的字段属于类，在这里同一个类的所有订单共用一份计数。访问类成员时建议明确写成 ~Order.created~，让读代码的人看出它的归属。|下方按顺序观察三次操作。每次建立对象让计数增加，修改已有订单金额则不创建额外订单。',
D('共享的计数',['第一张','Order a = new Order(20);','created = 1','a 的金额为 20。'],['第二张','Order b = new Order(35);','created = 2','a 和 b 各有金额，计数只保存一份。'],['调整金额','a.amount = 22;','created = 2','改动 a 的实例字段没有调用构造方法。']),
'如果把 amount 也声明成 static，会带来什么问题？','第二张订单改价时，第一张读到的金额也可能变','同一个类的静态金额只有一份，无法区分两张独立单据的价格。','每一次修改金额都会自动新建订单','static 决定成员归属，并不触发 new。对象数量取决于创建操作。','金额就不允许修改了','共享与能不能重新赋值是两件事。限制重新赋值需要另一个关键字。','在一张桌上摆两份订单，各有一个金额栏。墙上还有一块全店订单计数牌。哪些数字应该写在订单上？'),
W('给对象分配一个不会跟着变的序号',
'创建订单时，可以先把共享计数 created 加 1，再把当时的整数复制到当前实例的 id 字段里。下一张订单让计数增加时，上一张已经拿到的 id 不会跟着变。|~private static~ 也可以组合，表示虽然计数属于类，仍只允许类内部直接访问。对外可以提供静态查询方法。下面为了观察，字段保持默认的包内访问。|请按两次构造的顺序，在纸上留三栏，分别记录 created、a.id 和 b.id。初次使用这个类时计数从 0 开始。','class Order {\n    static int created = 0;\n    int id;\n    Order() {\n        created++;\n        id = created;\n    }\n}\n// main 中\nOrder a = new Order();\nOrder b = new Order();',
'依次写出 a.id、b.id、Order.created，各一行。','1\n2\n2','每次把当时的整数复制到对应的对象。最后计数为 2，两件对象仍保存不同的 id。','第一次构造时，先增加计数，再写入 a.id。第二次构造操作的是另一个实例的 id。','把墙上计数牌的数抄到一张纸上。下一次计数牌改变，第一张纸上的笔迹不会自动跟着改变。'),
L('修复每件商品都拿到 1 号的问题',
'下面的 Ticket 每次创建时都会把 next 加一，再保存为编号。原程序把计数也放在实例里，结果每一张票都像第一张。|主程序给出需要的票数，循环创建并打印编号。请只修改计数器的声明。想想若改的是 id 而不是 next，先前的票还能否保留自己的编号。',`class Ticket {
    ⟦private int next = 0;¦private static int next = 0;⟧
    int id;
    Ticket() {
        next++;
        id = next;
    }
}`,[['3','1\n2\n3'],['1','1'],['4','1\n2\n3\n4']],
'让 next 属于整个 Ticket 类，而 id 保留在每个实例上。static 可以写在 private 后面、int 前面。','静态计数只在这一轮程序的类生命周期内保留。重新启动程序，又会从初值开始。永久订单号还需要外部存储。',J('int n = in.nextInt();\nfor (int i = 0; i < n; i++) {\n    Ticket t = new Ticket();\n    System.out.println(t.id);\n}','','__EDIT__'),'编辑整个 Ticket 类'),
C('为什么在 main 里直接读不到实例字段',
'第 6 章里我们频繁写 static 方法，它们可以直接从 main 调用。现在加入实例字段以后要多问一句，“这次操作属于哪一个对象？”|实例方法被某个对象调用，内部有 this 可以代表它。静态方法不依附某个具体实例，因此没有当前 this。它当然可以用对象，但需要先通过参数或 new 获得一个对象引用，再通过这个引用访问成员。|下面两个方法都在 Product 类里。左边想直接返回 price，却没有说明是谁的价格。右边把需要的商品作为参数交进来。',
P('int price;\nstatic int read() {\n    return price;\n}','int price;\nstatic int read(Product p) {\n    return p.price;\n}',['缺少具体对象','明确接收一个对象']),
'假设价格确实属于每件不同商品，怎样处理左边的问题？','让调用者提供商品，或把 read 改成实例方法','两种修复都补上了“读哪件商品”的信息。','直接把 price 改成 static','这样可能消掉错误提示，但所有商品还会保留各自不同的价格吗？','在 return 前面写 this.price','静态方法恰好没有 this，必须先取得某个具体实例。','如果我问“这个价格是多少”，你会反问是哪件商品。编译器在这里缺少的也是这一个信息。'),
C('final 限制的到底是什么',
'我们希望订单号一旦写入就不再被改掉。这时可以用 ~final int id;~，在构造时给它确定一次值。以后的代码再写 ~id = 99;~ 就不能编译。|若变量保存的是引用，final 固定的是这个变量保存的引用。引用指向的对象有自己的规则。例如 final 数组不能被整体换成另一个数组，但数组里原有的元素仍然可以更新。|常量往往同时使用 static 和 final。前者让所有实例共享一份，后者防止字段被重新赋值。常量名通常写成全大写加下划线，例如 MAX_ITEMS。',
P('final int[] a = {1, 2};\na[0] = 9;','final int[] a = {1, 2};\na = new int[]{9, 2};',['写入元素','替换引用']),
'哪段代码能够通过编译？','只有左边','a 始终指向原来的数组。左边改元素，右边要给 a 本身重新赋值。','两边都禁止','final 在声明中修饰的是 a。左侧赋值选中的目标是变量 a，还是 a 的某个元素？','两边都允许','右边创建了新数组，还试图把新引用存进已绑定的 final 变量。','把门牌号写在不能擦除的纸上。不能换纸上的地址，并不妨碍住户更换房间里的物品。'),
W('阅读一个同时包含三种变量的方法',
'计费规则规定，每个包裹固定收 3 元打包费。商品金额 amount 随订单变化，PACK 是全店统一的费率。一个方法内部的 quantity 是这次调用收到的临时值。|把变量分成三栏，先按归属决定应该在哪里找。实例方法可以直接使用本实例的 amount，也可使用共享常量。局部变量 quantity 会在调用结束后离开作用域。|下方方法只计算结果，不改变订单的 amount。连续调用时，不应该把上一笔计算出的金额当作新的原价。',
'class Order {\n    static final int PACK = 3;\n    int amount = 20;\n    int due(int quantity) {\n        return amount + quantity * PACK;\n    }\n}\n// main 中\nOrder o = new Order();\nSystem.out.println(o.due(2));\nSystem.out.println(o.due(1));',
'依次打印哪两个数？','26\n23','第一次在 20 上加 6，第二次仍然从 20 开始，只加 3。return 表达式没有把计算结果赋回 amount。','第二次调用之前，寻找有没有一条 amount = ... 或 amount += ...。如果没有，原价仍然是多少？','给同一笔订单分别试算两包和一包的费用。只是在做报价，原价标签没有被你改写。'),
L('给每张票保留一份独立折扣',
'店里每张票的基础价格为 30 元，票号要在创建时确定。每张票还有自己独立的折扣。草稿把折扣写成了共享字段，第二张票创建后会覆盖第一张。|修改字段的归属，让票号和基础价格不能被意外改写。外层先把两张票都建好，再读它们的价格。这样才有机会发现错误的共享。',
`class Pass {
    static final int BASE = 30;
    private static int count = 0;
    final int id;
    ⟦private static int cut;¦private int cut;⟧
    Pass(int discount) {
        count++;
        id = count;
        cut = discount;
    }
    int price() { return BASE - cut; }
}`,[['2 5','1=28\n2=25'],['0 9','1=30\n2=21'],['7 7','1=23\n2=23']],
'BASE 是规则，count 是全体共享的已创建数，id 和 cut 必须一张票一份。去掉 cut 上多余的 static。','当两张票折扣相等时，错误的共享可能被掩盖。不同折扣、同时存活的两个实例是这次测试的关键。',J('Pass a = new Pass(in.nextInt());\nPass b = new Pass(in.nextInt());\nSystem.out.println(a.id + "=" + a.price());\nSystem.out.println(b.id + "=" + b.price());','','__EDIT__'),'检查票价类的成员归属')
],
['如果要求每个账户有单独余额、所有账户共用一个计数器，并且开户编号不能改，三个字段会怎样声明？','余额是普通实例字段，计数器是类的 static 字段，编号是构造时写入的 final 实例字段。能不能直接从外面改还要看访问范围。',['能判断共享还是独立','知道静态方法没有 this','能区分 final 引用与不可变对象'],
[['把所有方法都写成 static 会怎样？','只依赖传入数据的工具方法适合 static。若一个动作依赖特定对象的状态，实例方法可以把数据和规则留在一起，避免四处传同一个对象。'],['static 变量可以当数据库吗？','它只存在于当前程序的运行环境里。重新启动后，静态初始值会重新建立。并发更新时还要考虑原子性，后面会单独实验。']]],
[J(`Ticket a = new Ticket(in.nextInt());
Ticket b = new Ticket(in.nextInt());
System.out.println(a.id + "=" + a.amount);
System.out.println(b.id + "=" + b.amount);
System.out.println(Ticket.total());`,'',`class Ticket {
    private static int count;
    final int id;
    final int amount;
    Ticket(int amount) {
        count++;
        id = count;
        this.amount = amount;
    }
    static int total() { return count; }
}`),'12 18','1=12\n2=18\n2',
[['private static int','类级计数器','字段没有显式给初值，整数的默认值是 0。'],['id = count','保存当前编号','id 是每个对象独立保存的整数，以后不会跟着 count 变动。'],['Ticket.total','通过类名查询','这个问题不针对任何单张票，因此使用类方法。']],
['在同一次运行中再创建一张票，a.id 和 total() 各是什么？',['1 和 3','3 和 3','1 和 2'],0,'每个 id 都是创建当时留下的数字，只有共享计数继续改变。'],'在打印之前加入 a.id = 9;，检查编译信息，再撤销这次修改。'],
['修复订单登记类。每张订单有从 1 递增且不能改写的编号，并保存自己的金额。类方法 totalAmount() 返回本次程序所有订单金额之和。','输入两笔 0 到 100000 的整数金额。建好两张单据后按顺序输出“编号=金额”，第三行输出总金额。',
J(`Order a = new Order(in.nextInt());
Order b = new Order(in.nextInt());
System.out.println(a.id + "=" + a.amount);
System.out.println(b.id + "=" + b.amount);
System.out.println(Order.totalAmount());`,'',`class Order {
    private static int count;
    private static int sum;
    final int id;
    ⟦static int amount;¦final int amount;⟧
    Order(int value) {
        count++;
        id = count;
        amount = value;
        ⟦sum = value;¦sum += value;⟧
    }
    static int totalAmount() { return sum; }
}`),
[['8 12','1=8\n2=12\n20','两单金额不同'],['0 5','1=0\n2=5\n5','第一张零元'],['100 0','1=100\n2=0\n100','第二张零元'],['9 9','1=9\n2=9\n18','相同金额仍要累计']],
['count 和 sum 描述整个类。amount 只描述一张订单。','让 amount 成为构造时写入的 final 实例字段。','sum 要在旧值上增加 value，不能用当前值覆盖过去的总额。'],
['final int[] x = {1}; 执行哪一项是合法的？',['x = new int[2];','x[0] = 5;','x = null;'],1,'这里不能改动引用 x，但可以通过它更新数组里的元素。'] ]
)

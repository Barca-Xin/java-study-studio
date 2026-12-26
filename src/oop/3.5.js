import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const ticket=`class Ticket {
    private static int nextNumber = 1;
    private String name;
    private int id;
    public Ticket(String name) {
        this.name = name;
        id = nextNumber++;
    }
    public int getId() { return id; }
    public static int next() { return nextNumber; }
    public void info() {
        System.out.println("Pass " + name + " ID " + id);
    }
}`
export default teach('3.5',35,'从本例的 Ticket 自动编号例子出发，区分下一可用编号与对象已经拿到的编号。能推演后置自增，修复所有对象显示相同编号的问题。',
[
 ['静态字段 · Static field','属于类的共享状态。本课单个程序运行中，同一份 Ticket 类的所有实例使用同一份编号计数。','private static int nextNumber = 1;'],
 ['实例字段 · Instance field','每个对象各自保存的状态。创建下一张票不会自动替换前一张已经取得的 id。','private int id;'],
 ['后置自增 · Post-increment','表达式的值是更新前的值，同时把变量加一。适合先发出当前号码，再给下一次准备新号码。','id = nextNumber++;']
],
[
C('要给每张票一个编号，需要记住哪两个数',
'本例用 east 和 west 两张票练习自动编号。假设登记从 1 开始，east 拿到 1 后，下一张要拿到 2。若每个对象都有一个从 1 重新开始的计数器，那么每张都会拿到 1。|需要记两种信息。一种是所有登记过程共用的“下一个可用编号”，本例将它命名为 nextNumber，写上 static。另一种是某张票已经拿到的号码 id，它应当和 name 一样归每份对象自己保存。|先按图切换三个状态，观察已经发出的号码不再改变。以后创建的对象只会推动公共计数向前走，不应让先前的 id 一起变化。',
D('逐次发号',['还未创建','private static int nextNumber = 1;','下一号 1','此时还没有任何票的实例编号。'],['创建 east','id = nextNumber++;','east 拿到 1，下一号 2','id 存在 east 对象中，nextNumber 属于 Ticket。'],['创建 west','id = nextNumber++;','west 拿到 2，下一号 3','east 先前保存的 1 没有被覆盖。']),
'完成两次创建后，哪项是所有 Ticket 实例共用的？','下一可用编号 nextNumber','整个发号过程需要协调同一个进度。','每张票自己的 id','每张都要保留已取得的号码。','票的 name','两张票需要各自的名字。','把“下一位应该拿多少”和“我已经拿到了多少”分开。'),
R('先取得旧号，再推进共享计数',
'回忆第一讲中的后置自增。~id = nextNumber++~ 的右侧表达式交回当前的 nextNumber 值，同时使 nextNumber 增加 1。相对于本题的两个简单字段，可以把效果理解成先把旧号给 id，再把 nextNumber 推到下一个号。|主程序在创建任何对象之前先查一次 next，然后创建两张票，再问一次它们的编号和下一号。next 是静态方法，能直接读同一个静态字段。getId 则要问具体的某张票。|在纸上为 nextNumber 画一列，为两张票各画一列。每次看到 new，只更新当前对象的那格和共享计数这一格。',
J(`System.out.println(Ticket.next());
Ticket east = new Ticket("east");
Ticket west = new Ticket("west");
System.out.println(east.getId() + " " + west.getId());
System.out.println(Ticket.next());`,'',ticket),
'1\n1 2\n3','第一行还没有登记。两个对象依次拿走 1、2，最终可供下一次使用的是 3。','最后打印的是下一个编号，不是当前已经登记的数量。','把 nextNumber 一列写成 1 → 2 → 3，再看每次用掉的是箭头左侧还是右侧。'),
F('修复所有对象都变成最后一个编号的现象',
'初稿给 next 和 id 都加了 static。新建第一张后立刻查看，好像得到 1，没有问题。第二张出现之后再回头查看第一张，竟然也变成了 2。|main 会等所有对象都创建完再打印，确保这种覆盖会暴露出来。请保持发号进度共享，同时让每个对象保留自己拿到的 id。输入表示从哪个号码开始，主程序会在登记前设置一次起点。',
`class Ticket {
    static int next = 1;
    ⟦static ¦⟧int id;
    Ticket() { id = next++; }
}`,
[['1','1 2 3'],['50','50 51 52'],['0','0 1 2']],
'只从 id 的声明上去掉 static。next 属于所有登记动作共用的进度。','两个对象的 id 分开以后，创建后一张票不再覆盖前一张的编号。',s=>J(`Ticket.next = in.nextInt();
Ticket a = new Ticket();
Ticket b = new Ticket();
System.out.println(a.id + " " + b.id + " " + Ticket.next);`,'',s),'输入起始号，输出第一张的编号、第二张的编号与下一号'),
C('类名和对象名都能写时，怎样表达共享',
'本例还展示了类 Circle 的 pi 值。圆半径通常每个对象都不同，而表示圆周率的数可以由整个类型共享。定义 static 字段时，不需要每次创建圆都重新保存一份相同常量。真正计算时也可以直接使用 Java 已有的 ~Math.PI~。|Java 允许在一些位置通过实例表达式访问类的静态成员，但这种写法容易使人误以为每个实例有一份自己的值。使用 ~Ticket.next()~ 或 ~Circle.pi~ 一眼就能看清成员属于哪个类。|static 表示归属于类，并没有规定数值永不能改变。nextNumber 正是共享且一直改变的例子。若还要限制再次赋值，后面会使用 final。',
T(['成员','依附于谁','访问示例'],['Ticket 的下一号','Ticket 类','Ticket.next()'],['east 的已发编号','east 对象','east.getId()'],['圆周率','Math 类','Math.PI'],['某个圆的半径','圆对象','c.getRadius()']),
'声明 static int next = 1 后，能不能在类内执行 next++？','能，static 本身不禁止重新赋值','计数需要被更新，是否允许再次赋值由其他规则决定。','不能，静态一定是常量','静态字段也可以保存变化的共享状态。','每次都必须先 new 一个对象','类自己就拥有静态字段。','回到发号过程，看哪一份数据每次都改变。'),
R('交换查看顺序，会不会交换发号顺序',
'下面先登记 east，再登记 west，最后给变量 first 另起一个别名 saved。请分别数一数 new Ticket 被执行了几次、共有几个引用变量，以及 info 被调用了几次。|为变量复制引用不会重新经过构造方法，因此也不会领取新号码。即使先让第二张票显示票面，它也只能打印自己创建时保存的 id。|info 的文字沿用本例的名称格式。输出中的 ID 后面有一个普通空格。请根据真实调用顺序写出两行资料以及下一号。',
J(`Ticket first = new Ticket("east");
Ticket second = new Ticket("west");
Ticket saved = first;
second.info();
saved.info();
System.out.println(Ticket.next());`,'',ticket),
'Pass west ID 2\nPass east ID 1\n3','west 后登记却先输出。saved 仍找到 east，赋值没有触发新构造。','按 info 的调用先后排列文字，再按 new 的先后判断号码。','只有两处执行了 new Ticket。'),
F('把计数与查询的责任分开',
'一个登记表需要回答目前共登记了多少条。初始计数从 0 开始，每创建一条就增加一次。单条编号按照先加一再保存的方式从 1 起步。这和 nextNumber 从 1 开始再执行后置自增的约定不同。|主程序会创建 n 份记录，累计它们自己的 id，最后在没有指定某一份记录的情况下查询总数。n 为 0 时也要能获得结果。请检查前置和后置自增分别让第一份拿到什么。',
`class Entry {
    private static int count = 0;
    private int id;
    Entry() { id = ⟦count++¦++count⟧; }
    int getId() { return id; }
    static int total() { return ⟦0¦count⟧; }
}`,
[['3','6 3'],['0','0 0'],['1','1 1'],['5','15 5']],
'count 初始为零，第一次需要先加到一再把结果给 id。total 直接交回静态 count。','总数定义成已经完成的登记量，和下一号的初值约定不同。按定义选择自增位置，首个编号仍然为 1。',s=>J(`int n = in.nextInt(), sum = 0;
for (int i = 0; i < n; i++) {
    Entry e = new Entry();
    sum += e.getId();
}
System.out.println(sum + " " + Entry.total());`,'',s),'输入登记数，输出各自编号之和与登记总数'),
C('每次运行都从头开始，意味着什么',
'在本工具中，每次重新运行示例或执行不同评测输入，都会启动新的学习程序。上一轮运行中推进的静态编号不会成为下一轮的起点。单次运行内部连续创建对象，共享关系才会连续表现出来。|所以这个小程序适合演示同一次运行中的编号。若需要关闭程序以后仍记住上次登记到哪里，就要把信息写到可长期保存的位置。第九讲会学习文件和数据库。多个线程同时发号也另有并发问题，这里只讨论单线程。|复查代码时，先写清一个静态字段究竟表示下一号、已发数量还是最后一号。三个说法有时刚好差一，测试第一个对象最容易找出偏差。',
P('static int next = 1;\nint id = next++;','static int count = 0;\nint id = ++count;',['保存下次可用号','保存已登记数']),
'本程序刚完成第一次登记，下一可用号与已登记数依次是多少？','2 和 1','从 1 开始发号，已经发出一份，下一份是 2。','1 和 1','第一个编号已经用掉了。','2 和 2','只创建了一个对象。','先区分这个字段记录的是过去完成量，还是将要使用的号码。')
],
[J(`Ticket east = new Ticket("east");
east.info();
Ticket west = new Ticket("west");
west.info();
east.info();`,'',ticket),'','Pass east ID 1\nPass west ID 2\nPass east ID 1',
[['Ticket east','第一次构造','从 nextNumber 取得 1，推进到 2。'],['Ticket west','第二次构造','同一个 nextNumber 交出 2，再推进到 3。'],['id = nextNumber++','记录旧值','共享的是 nextNumber，每个对象的 id 都保存自己领取的旧值。']],
['为什么第三次输出仍是 1？',['打印会自动重新编号','east 保存的是自己的实例编号','nextNumber 一直没变化'],1,'创建 west 修改的是共享进度和 west 的编号。'],'给 id 加上 static 再运行一次。比较第一行与第三行，为什么只测第一行查不出问题？'],
['从指定的正整数开始发号。依次登记两张票，再按第二张、第一张的顺序显示票名与登记号，最后打印下一可用号。保持下一号为类级别状态，每张票的 name、id 各自独立。','输入起始号（1 到 1000）和两个英文单词。前两行每行票名和编号以一个空格相隔，末行只有下一号。',
J(`Ticket.start(in.nextInt());
Ticket a = new Ticket(in.next());
Ticket b = new Ticket(in.next());
System.out.println(b.info());
System.out.println(a.info());
System.out.println(Ticket.next());`,'',`class Ticket {
    private static int nextNumber = 1;
    private ⟦static ¦⟧int id;
    private String name;
    static void start(int n) { nextNumber = n; }
    Ticket(String name) {
        this.name = name;
        id = ⟦++nextNumber¦nextNumber++⟧;
    }
    String info() { return name + " " + id; }
    static int next() { return nextNumber; }
}`),
[['1 east west','west 2\neast 1\n3','本例初值与倒序查询'],['50 Lin Bai','Bai 51\nLin 50\n52','从非一开始'],['9 Mia Mia','Mia 10\nMia 9\n11','同名仍独立'],['1000 A B','B 1001\nA 1000\n1002','起始号上限']],
['需要共享的是下一可用号 nextNumber，独立的是已经保存的 id。','第一次领取应当拿到输入的原值，用后置自增。','输入顺序决定编号，输出顺序由 b、a 两次查询决定。'],
['若把 nextNumber 改成每个实例独有且初值为 1，再用 id = nextNumber++，新对象的编号会怎样？',['每次都会从 1 领取','仍然连续增长','都得到 0'],0,'每份对象内部的计数独立初始化，无法共享发号进度。']],
['用两张同名的入场券解释为什么 id 不能也设成 static。','同名仍然是两份不同的对象，各自领取一个号码。若 id 也共享，第二次构造会覆盖第一张应该保留的号码。只有下一个可用号应在所有登记动作间共享。',['能区分共享字段与独立字段','能判断前置后置自增的编号差异','能用倒序查询检查编号稳定性'],
[['我重复点运行，为什么又从 1 开始？','不同运行使用各自的新进程，没有保留上一次的静态字段。要观察连续编号，在同一轮运行中连续创建几个对象。'],['可以在静态 next 里直接返回 id 吗？','id 属于某张票，next 没有当前票的接收者。需要查询特定编号时应调用那只票的 getId。']]]
)

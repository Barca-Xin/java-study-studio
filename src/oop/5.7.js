import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const full=`class Member {
    private String name;
    private int age;
    Member(String n, int a) { name = n; age = a; }
    public String getName() { return name; }
    public int getAge() { return age; }
    public String badge() { return "成员 " + name + " / " + age; }
    @Override
    public String toString() { return name + " / " + age + " 岁"; }
}
class Creator extends Member {
    private String team;
    Creator(String n, int a, String s) { super(n, a); team = s; }
    public String getTeam() { return team; }
    @Override
    public String badge() {
        return "创作者 " + getName() + " / " + getAge() + " @ " + team;
    }
    public String baseLabel() { return super.badge(); }
}`
const roles=`class Member {
    protected String name;
    Member(String n) { name = n; }
    public String badge() { return "人员 " + name; }
}
class Creator extends Member {
    Creator(String n) { super(n); }
    @Override
    public String badge() { return "创作者 " + name + " Tide"; }
}
class Planner extends Member {
    Planner(String n) { super(n); }
    @Override
    public String badge() { return "策划 " + name + " Java"; }
}`
const selection=`String type = in.next(), name = in.next();
Member p;
if (type.equals("S")) p = new Creator(name);
else if (type.equals("T")) p = new Planner(name);
else p = new Member(name);`
const make=`static Member make(String type, String name) {
    if (type.equals("S")) return new Creator(name);
    if (type.equals("T")) return new Planner(name);
    return new Member(name);
}`
export default teach('5.7',38,'将 Creator 实例交给 Member 和 Object 变量，判断每条引用可以直接调用的成员以及实际执行的方法。能让一份接收父类参数的代码正确处理多种子类。',
[
 ['子类型多态 · Subtype polymorphism','让一个较一般类型的变量或参数接收不同子类型对象，再通过共同操作得到各自合适的行为。','static String show(Member p) { return p.badge(); }'],
 ['替换 · Substitution','把子类用于要求父类的场合时，应照样满足使用方依赖的原有约定。除了签名合法，还需要行为符合预期。','Member p = new Creator("Nina", 22);'],
 ['可用成员 · Accessible members','对普通变量发起调用时，编译器会先核对其声明类型是否能提供相应的可访问操作。','Member p = s;\np.badge();']
],
[
C('一个打印台怎样同时接待创作者和策划',
'假设要在创作活动入口打印名牌。普通成员要显示姓名，创作者还要团队，策划还要活动。能否让打印台只照一种方式工作，又能获得恰当的内容？|我们让各类型都遵守 Member 已经提供的 ~badge()~ 约定。打印方法的形参写 Member。每次交给它一份实际资料，它只做一次 p.badge() 再打印。创作者和策划分别准备自己的实现。|这就是子类型多态在这里的价值。新增另一种人员时，只要它能履行同一约定，现有打印方法就有机会继续服务它，无须在调用处增加一份类型名单和对应的拼接分支。',
D('保持调用处不变',['普通成员','print(new Member("Wang"));','人员 Wang','使用 Member 提供的介绍。'],['创作者','print(new Creator("Nina"));','创作者 Nina Tide','同一个入口，创作者对象补充团队。'],['策划','print(new Planner("Chen"));','策划 Chen Java','另一个分支补充活动。']),
'为了接收普通成员、创作者和策划，又能直接调用共同的 badge，打印方法的参数首选哪一个？','Member','三者都能作为 Member，Member 已提供介绍入口。','Creator','策划和普通成员不能都当作创作者传入。','Object','这个更一般的声明本身没有 badge。','先找三种资料共同遵守的、有该方法的类型。'),
R('逐项核对同一位创作者的两条引用',
'本例创建 ~Creator s = new Creator("Nina", 22, "Tide")~，接着让 ~Member p = s~。这里没有复制姓名、年龄或者团队，只是把已经存在的引用值保存到一个更一般的变量中。|p 的声明让我们可以查询姓名、年龄和介绍。前两项在 Member 中提供，Creator 没有更换这两种查询。第三项在 Creator 中有自己的重写，所以调用会把团队也放进介绍。|请依次写出姓名、年龄、完整介绍与对象身份判断。留意较一般的变量并没有把原对象上多出来的团队资料切掉。',
J(`Creator s = new Creator("Nina", 22, "Tide");
Member p = s;
System.out.println(p.getName());
System.out.println(p.getAge());
System.out.println(p.badge());
System.out.println(p == s);`,'',full),
'Nina\n22\n创作者 Nina / 22 @ Tide\ntrue','p 与 s 同一个目标。姓名和年龄沿用 Member 查询，badge 使用 Creator 的重写，显示团队。','第三行的文字从实际创作者的 badge 来。最后只是比较两个引用是否指向同一对象。','一共只创建了一名创作者，替它画出两个可用的变量名。'),
F('只留一个格式化入口',
'下面有三种资料，各自定义了如何介绍自己。主程序会根据输入选择一份合适的对象，再传给 format。要求在对象提供的完整介绍外套一对中文书名号。|初稿总是用“人员”和姓名组合，创作者与策划额外的内容因此丢掉了。请让 format 只负责最外层的格式，把具体内容交还给对象。不要通过 instanceof 分支逐个重复每个类的规则。',
`static String format(Member p) {
    return "《" + ⟦"人员 " + p.name¦p.badge()⟧ + "》";
}`,
[['S Nina','《创作者 Nina Tide》'],['T Chen','《策划 Chen Java》'],['P Wu','《人员 Wu》']],
'把两个书名号之间的部分换成一个共同请求 p.badge()。','三个类型使用相同入口，格式化函数不再依赖子类清单。每个对象能对自己的介绍负责。',s=>J(selection+'\nSystem.out.println(format(p));',s,roles),'输入 P、S 或 T 表示人员、创作者或策划，接一个姓名'),
C('同一个对象，为什么 p 和 s 能写的方法不同',
'本例给出一个有意的编译错误。s 与 p 都指向创作者，但 Creator 在 badge 外还有一个自己新加的 baseLabel。Member 只定义了自己的 badge，没有那个额外的方法名。|写 ~p.baseLabel()~ 时，编译器必须按 p 声明的 Member 检查这次请求。它在这个类型上找不到可用声明，程序就不会进入运行时选择的阶段。若本来就保留了 Creator 变量 s，用 s.baseLabel() 就能请求这项能力。|这和 p.badge() 仍能执行创作者重写并不冲突。后者在父类上本来就有一个合法的入口。',
T(['调用写法','编译器能否找到这项操作','在本例中会做什么'],['s.getTeam()','可以','查询 Tide'],['p.badge()','可以','执行创作者介绍'],['p.baseLabel()','不可以','Member 没有这个入口'],['s.baseLabel()','可以','调用父类介绍']),
'明知 p 与 s 指向同一创作者，为什么 p.baseLabel() 仍无法通过编译？','Member 的声明没有该方法','编译器先检查可用的成员集合。','p 已经不再指向创作者','它们仍然共享同一对象。','Member 中所有方法都不可用','Member 本身公开的 badge 可以照常使用。','沿变量 p 的声明类型查找这个精确的方法名。'),
R('再把创作者交给 Object 变量',
'本例又把创作者引用保存在 ~Object o~ 中。Object 可以提供 toString，这次请求在编译时有效。实际类型 Creator 没有重写 toString，向上找一层发现 Member 已经提供了，所以会得到人员约定的那段文字。|同一份创作者通过 s.badge() 和 o.toString() 可以出现不同的格式，因为这里请求的是两个不同的方法。不要把所有介绍类操作混作一条。|最后比较三份引用，确认将引用保存到更一般的变量没有新建任何资料。',
J(`Creator s = new Creator("Kai", 21, "Tide");
Member p = s;
Object o = s;
System.out.println(s.badge());
System.out.println(o.toString());
System.out.println(p == o);`,'',full),
'创作者 Kai / 21 @ Tide\nKai / 21 岁\ntrue','第一项来自 Creator.badge，第二项沿用 Member.toString，三个名字仍然指向同一创作者。','Creator 没有重写 toString。父类给出的文字和 badge 有不同的格式。','先把请求的方法名分成 badge 与 toString 两列。'),
F('用一个方法处理两位不同身份的人员',
'活动名单每次传来两位人员。入口已经按身份创建好两份对象。请完成 join，调用者只给你两个 Member，不需要更改形参类型。要求按收到的顺序，把两段完整介绍用一个加号分隔，加号两边各留一个普通空格。|可能出现两名创作者、策划排在第一位，或者两份普通资料。不能假定第一名成员固定为创作者。只要按顺序向两个接收者分别请求介绍，就能自然涵盖这些组合。',
`static String join(Member a, Member b) {
    return ⟦a.name + " + " + b.name¦a.badge() + " + " + b.badge()⟧;
}`,
[['S Ai T Bo','创作者 Ai Tide + 策划 Bo Java'],['T Wu P Yin','策划 Wu Java + 人员 Yin'],['S A S B','创作者 A Tide + 创作者 B Tide']],
'不需要根据类型猜结果。分别调用 a.badge() 和 b.badge()，再用 " + " 连接。','同一个父类参数位置能接受任一符合约定的对象。每次方法调用仍由各自真正的接收者作答。',s=>J(`Member a = make(in.next(), in.next());
Member b = make(in.next(), in.next());
System.out.println(join(a, b));`,make+'\n'+s,roles),'输入两组身份标志与姓名。P 表示人员、S 创作者、T 策划'),
C('编译器允许替换，行为也需要守约',
'本例把子类型替换与里氏替换原则放在一起。可以从使用者的角度理解。若打印台约定每份 Member 的 badge 都会给出可显示的非空文字，Creator 当然可以在里面加入团队，但不能只因自己是创作者就突然要求打印台提供额外资料才肯回答。|Java 类型检查可以保证某些结构条件，例如方法是否存在、参数是否匹配、返回类型是否相容。它很难仅凭签名判断一个 String 结果是否永远非空、是否准确包含姓名。这些还需要设计和测试。|当新子类加入后，先让它通过现有调用者使用的同一组检查，才能确认它确实符合共同的使用约定。',
P('public String badge() {\n    return "创作者 " + getName();\n}','public String badge() {\n    return null;\n}',['满足非空介绍的约定','能编译却违背这项约定']),
'如果打印台要求 badge 永远给出非空字符串，哪个判断准确？','两个方法都可能编译，右边违反了行为约定','签名检查不足以证明返回值符合全部业务要求。','只要类型是 String 就绝不会返回 null','引用类型可以包含空值。','子类不能增加团队等额外文字','只要满足共同约定，可以提供更丰富的信息。','分别检查编译器要求和使用者依赖的保证。')
],
[J(`Creator s = new Creator("Nina", 22, "Tide");
Member p = s;
Object o = s;
System.out.println(p.badge());
System.out.println(s.baseLabel());
System.out.println(o.toString());
// System.out.println(p.baseLabel());`,'',full),'','创作者 Nina / 22 @ Tide\n成员 Nina / 22\nNina / 22 岁',
[['Member p','保留原对象','这次赋值让同一创作者多了一份较一般的引用。'],['s.baseLabel()','子类的额外入口','通过 Creator 声明可以明确请求普通成员格式。'],['o.toString()','从共同操作出发','Creator 未另写 toString，使用 Member 的重写。']],
['最后一条注释若直接解除，会发生什么？',['输出同样的人员介绍','出现编译错误','创建一份新人员'],1,'p 只声明为 Member，该类型没有 baseLabel。'],'取消最后一行注释并编译，再仅把 p 换成 s。检查程序什么时候才能正常运行。'],
['工作室名牌统一交给 printPair 处理。按身份 P、S、T 生成普通成员、创作者或策划。第一行显示第一人的完整介绍，第二行显示第二人的完整介绍，保持输入先后。','两组身份标志和姓名，空格隔开。输出两行。人员格式为“人员 姓名”，创作者加 Tide，策划加 Java，示例见测试。',
J(`Member a = make(in.next(), in.next());
Member b = make(in.next(), in.next());
printPair(a, b);`,make+`
static void printPair(Member a, Member b) {
    System.out.println(⟦a.name¦a.badge()⟧);
    System.out.println(⟦a.name¦b.badge()⟧);
}`,roles),
[['S Nina T Bo','创作者 Nina Tide\n策划 Bo Java','两个不同分支'],['T Wu S Ming','策划 Wu Java\n创作者 Ming Tide','交换分支顺序'],['P Xin P Lu','人员 Xin\n人员 Lu','两个父类实例'],['S A S B','创作者 A Tide\n创作者 B Tide','同类型不同对象']],
['make 已经根据输入创建合适的对象，只需完成 printPair。','第一行向 a 请求 badge，第二行向 b 请求。','保持 Member 类型的通用入口，不需要在这里再按类型分支。'],
['把 Creator s 赋给 Member p 后，为什么 p.badge 可以包含团队？',['因为 Member 也必须存有 team 字段','因为允许调用的 badge 在实际创作者上有专门实现','所有变量名都指向创作者'],1,'公开入口来自 Member，运行时的实现由实际接收者决定。']],
['一份创作者用 Creator、Member、Object 三种类型保存时，什么保持不变，什么受声明影响？','实际对象和内部状态保持不变，三条引用可以指向同一份资料。声明决定编译器允许直接发送哪些请求，合法的可重写实例方法仍根据实际对象找到合适实现。',['能让父类参数接收不同子类','能解释子类特有方法为何受限','能区分类型允许与行为守约'],
[['为什么不把所有参数都写成 Object？','这样无法通过参数类型声明任务需要的人员操作。选能覆盖有效输入又能提供所需方法的共同类型，会更清楚。'],['子类型替换是不是只要 extends 就一定做对了？','extends 建立了类型关系。使用代码依赖的返回值、允许输入和副作用等行为约定仍需要实现者维护。']]]
)

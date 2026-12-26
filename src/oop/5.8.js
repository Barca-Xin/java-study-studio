import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const family=`class Member { }
class Creator extends Member {
    private String team;
    Creator(String s) { team = s; }
    public String getTeam() { return team; }
    public void setTeam(String s) { team = s; }
}
class Illustrator extends Creator {
    Illustrator(String s) { super(s); }
}
class Planner extends Member { }`
const select=`String type = in.next();
Member p = null;
if (type.equals("S")) p = new Creator("Tide");
if (type.equals("G")) p = new Illustrator("North");
if (type.equals("P")) p = new Member();
if (type.equals("T")) p = new Planner();`
export default teach('5.8',43,'用 Creator、Member 和 Planner 推演向上与向下转型。能够解释转型不改变对象，分辨编译期不相容和运行时 ClassCastException，并先检查再访问创作者特有的操作。',
[
 ['向上转型 · Upcast','把一个子类型引用按父类型使用。本课的普通类继承关系中，赋值时通常可以自动完成。','Creator s = new Creator();\nMember p = s;'],
 ['向下转型 · Downcast','把较一般类型的引用显式按更具体类型使用。非空时实际对象必须与目标类型相容。','Creator back = (Creator) p;'],
 ['类型转换异常 · ClassCastException','编译时允许尝试的引用转换，若在运行时发现非空目标对象不符合所要求的类型，就会出现这种异常。','Member p = new Member();\n// (Creator) p 在这里运行会失败']
],
[
C('把两种向上转型画在同一张图上',
'本例先建立一名创作者 s，然后分别写 ~Member p1 = s~ 和 ~Member p2 = (Member) s~。两句都能成立，因为任何 Creator 都可以承担 Member 的角色。后一种把目标类型写在圆括号里明确标出来，在这种向上关系中通常可以省略。|请先画一个创作者对象，再从 s、p1、p2 画出三条箭头指向它。赋值只是复制引用值，括号里的类型转换也没有为创作者换掉内部状态。年龄、团队和已经重写的方法实现仍然保留。|改变的是通过 p1 或 p2 能直接使用的操作范围。它们能问所有人员都提供的介绍，却不能直接询问创作者独有的团队。',
D('同一创作者的三个名字',['真实创建','Creator s = new Creator();','s → 甲','发生一次 new，甲是创作者。'],['自动向上','Member p1 = s;','p1 → 甲','Member 能接收这份创作者引用。'],['明确向上','Member p2 = (Member) s;','p2 → 甲','额外写出类型，目标和自动形式一样。']),
'三条语句结束时，共有多少个由这些语句创建的 Creator 实例？','一个','只有第一条使用了 new Creator()。','两个','显式转换不创建另一份对象。','三个','变量数量和对象数量不一定相同。','只统计真正执行过的对象创建表达式。'),
R('从父类变量取回团队查询能力',
'将创作者引用赋给 p1 以后，我们依然知道实际那份对象是 Creator。若需要使用 getTeam，可以明确写 ~Creator s2 = (Creator) p1;~。这个转换会在需要时检查当前引用指向的目标，确认符合所需类型以后，s2 以 Creator 身份继续使用它。|本次两份 Member 引用都来自同一个非空创作者，因此向下转换成功。将 s2 的团队更新一次，再通过最早保存的 s 查询，就能确认它们有没有共享状态。|相等比较用的是引用身份。请按四条 println 的顺序检查。',
J(`Creator s = new Creator("Tide");
Member p1 = s;
Member p2 = (Member) s;
Creator s2 = (Creator) p1;
System.out.println(p1 == p2);
System.out.println(s == s2);
System.out.println(s2.getTeam());
s2.setTeam("City");
System.out.println(s.getTeam());`,'',family),
'true\ntrue\nTide\nCity','向上和向下转换都没有复制对象。最后通过 s2 改动原创作者，所以 s 看见 City。','两次身份比较都指向同一份实例。团队在第三行打印以后才改变。','为四个变量名只画一个对象框，按语句顺序写下团队字段。'),
F('取团队之前，先判断输入究竟是哪类人',
'一般的方法收到 Member p 时，并不知道调用者交进来的到底是创作者、策划、普通成员还是空引用。请在方法内先检查 ~p instanceof Creator~。为真时再做转换，使用创作者的 getTeam。其他情况统一交回 NONE。|传统写法把结果赋给 Creator 类型的局部变量 s，后面的点号就能找到团队查询。判断与转换使用同一份 p，别在两句之间把它换到别的对象上。|初稿用 Member 作为检查目标，只证明了对方是人员，仍不能保证可以当作创作者使用。',
`static String teamOf(Member p) {
    if (p instanceof ⟦Member¦Creator⟧) {
        Creator s = (Creator) p;
        return s.getTeam();
    }
    return "NONE";
}`,
[['P','NONE'],['S','Tide'],['T','NONE'],['N','NONE'],['G','North']],
'把检查右侧改为即将转换的 Creator。Illustrator 也是 Creator，null 则不会通过。','先用与目标类型相同的判断筛选，才沿着转换后的引用使用创作者操作。',s=>J(select+'\nSystem.out.println(teamOf(p));',s,family),'输入 S 创作者、G 插画师、P 人员、T 策划或 N 空值'),
C('编译成功却在运行时失败的转换',
'本例先创建一位普通成员，再尝试向下转成创作者。编译器看到 Member 变量时，这种转换原则上有可能成功，所以允许写出。真正执行时发现对象确实只是 Member，不能把它当作 Creator，于是抛出 ClassCastException。|本例让创作者先向上转到 Member，再试着向下变为 Planner。中间经过父类名字，并没有消除这位创作者原来的实际身份。这条路径同样会在运行时失败。|若直接拿一个声明为 Creator 的引用硬转为另一个普通兄弟类 Planner，编译器就能判断两端互不相容，通常在编译阶段已经拒绝。遇到错误先问是哪个阶段做的检查。',
T(['代码情形','检查发生的结果'],['Member p = new Creator()','向上合法'],['Member p = new Member() 后 (Creator) p','可编译，运行时转换失败'],['Member p = new Creator() 后 (Planner) p','可编译，运行时转换失败'],['直接把 Creator 强转成兄弟类 Planner','本例编译时就不相容']),
'Creator s 指向创作者，Member p = s，再执行 Planner t = (Planner) p，会怎样？','运行时发生 ClassCastException','p 在声明上可能承载策划，但当前对象仍是一名创作者。','变成没有课程的策划','引用转换不会给对象制造新身份。','一定在编译时被拒绝','直接从 Member 到 Planner 属于原则上有可能的关系。','分两次检查 p 的声明和目标。'),
R('让程序记录一次失败，再继续核对对象',
'为了让你看见失败以后对象本身没有改变，本例先借用第七讲的 try 和 catch。可以先把它读作“尝试执行这段代码，如果遇到指定类型的异常，就转入后面的处理部分”。本次只专门处理转换失败。|p 实际装的是 Creator。尝试转换为 Planner 后，如果没有成功，同一个 try 内后面的正常输出就不会出现。控制转往 catch，再继续后面的检查。|这里只是让转换失败能被安全观察。业务中若只是询问对象是否属于某个分支，直接用 instanceof 通常更清楚。',
J(`Member p = new Creator("Tide");
try {
    Planner t = (Planner) p;
    System.out.println("策划");
} catch (ClassCastException ex) {
    System.out.println("转换失败");
}
System.out.println(p instanceof Creator);
System.out.println(((Creator) p).getTeam());`,'',family),
'转换失败\ntrue\nTide','第一次不能把创作者当作策划，进入对应处理。p 仍指向原来的创作者，正确的转换能取得团队。','try 中发生失败后不会再打印策划。检查原变量 p 是否真的被写过。','观察捕获之后的两句，p 依然保留最初的创作者对象。'),
F('转换成功不代表一定存在可调用的对象',
'引用值 null 可以显式转换到另一种相容的引用类型，得到的仍然是 null。若随后直接调用实例方法，运行时才会因没有接收对象出错。~null instanceof Creator~ 则会给出 false。|本题单独区分三种情况。没有资料显示 EMPTY。有资料但不属于创作者显示 OTHER。属于创作者就打印团队。要确保空值分支先判断，因为空值和普通成员都过不了 instanceof。|插画师同样是创作者，即使先前没有一条你亲眼看见的向上转换语句，当前实际身份也足以决定这次检查。',
`static String describe(Member p) {
    ⟦// 空引用单独处理¦if (p == null) return "EMPTY";⟧
    if (!(p instanceof Creator)) return "OTHER";
    Creator s = (Creator) p;
    return s.getTeam();
}`,
[['N','EMPTY'],['P','OTHER'],['T','OTHER'],['S','Tide'],['G','North']],
'在排除非创作者之前，先通过 p == null 返回 EMPTY。','空值没有可用对象，非空不相容的目标则属于别的类型。先分开这两种情况，再做需要的转换。',s=>J(select+'\nSystem.out.println(describe(p));',s,family),'输入 S、G、P、T、N 中的一个标志，分别处理空值与其他类型'),
C('什么时候根本不需要向下转型',
'题目若只要求统一打印介绍，Member 已提供 badge，创作者和策划也各有重写。此时从 p 直接调用共同方法就可以了，不必先检查每个具体类型，再分别写一串相同的调用。|只有任务确实依赖更具体的操作，且手中的声明类型没有这个入口时，才需要考虑检查再转换。比如从一批成员记录中读取创作者专有的团队。若这种判断在很多地方反复出现，也值得回头看共同类型的设计是否合适。|回顾第五讲，先看变量和对象，再区分普通调用、身份比较、内容相等、类型测试和显式转换。每一步回答的问题都不同。',
T(['需要回答','一种对应写法'],['是不是同一个对象','a == b'],['是否按资料规则相等','a.equals(b)'],['能当作创作者使用吗','p instanceof Creator'],['已确认是创作者，查询团队','((Creator) p).getTeam()'],['请求共同介绍','p.badge()']),
'仅需打印所有人员的多态介绍，哪条路线最直接？','直接调用 p.badge()','公共约定已经表达需求，实际实现会按对象选择。','一律强制转换成 Creator','策划与普通成员不一定是创作者。','先全部转换成字符串再强转回 Member','文字表示不是对象引用类型转换。','先检查父类是否已经提供了要用的行为。')
],
[J(`Creator s = new Creator("Tide");
Member p1 = s;
Member p2 = (Member) s;
System.out.println(p1 == p2);
if (p1 instanceof Creator) {
    Creator s2 = (Creator) p1;
    System.out.println(s2.getTeam());
}
System.out.println(p2 instanceof Planner);`,'',family),'','true\nTide\nfalse',
[['Member p1','两种向上写法','自动形式和明确写类型的形式都保留原来的引用值。'],['p1 instanceof Creator','先验证身份','只有当前目标属于创作者分支才向下转换。'],['p2 instanceof Planner','另一分支','最初的创作者没有因为使用父类引用而成为策划。']],
['改为 Member p1 = new Member()，其余不动，团队那行还会打印吗？',['不会，条件失败','仍然打印 Tide','自动补出一个团队'],0,'p1 换成普通成员，类型检查挡住了向下转换。'],'只把 p1 换成 new Illustrator("West")。比较 p1 与 p2 是否还指向同一个对象，以及团队能否正常查询。'],
['对两条工作室资料分别输出团队查询结果。输入 S 为普通创作者，团队 Tide。G 为插画师，团队 North。P 为普通成员，T 为策划，两者显示 OTHER。N 为空引用，显示 EMPTY。','输入两个标志，空格隔开。每条资料输出一行。',
J(`for (int i = 0; i < 2; i++) {
    Member p = readMember(in.next());
    System.out.println(team(p));
}`,`static Member readMember(String type) {
    if (type.equals("S")) return new Creator("Tide");
    if (type.equals("G")) return new Illustrator("North");
    if (type.equals("T")) return new Planner();
    if (type.equals("P")) return new Member();
    return null;
}
static String team(Member p) {
    ⟦// 完成安全判断与查询¦if (p == null) return "EMPTY";
    if (p instanceof Creator) {
        Creator s = (Creator) p;
        return s.getTeam();
    }⟧
    return "OTHER";
}`,family),
[['S G','Tide\nNorth','两种创作者'],['P S','OTHER\nTide','普通成员不能硬转'],['N T','EMPTY\nOTHER','空引用与策划不同'],['G N','North\nEMPTY','插画师也能通过创作者检查'],['T P','OTHER\nOTHER','两个非创作者分支']],
['先单独识别空值，避免与其他类型混为一类。','仅当 p instanceof Creator 时才向下转换。','通过局部变量 Creator s = (Creator) p 调用 getTeam，其余保持 OTHER。'],
['哪句话准确描述引用转型？',['转换可以给原对象增加策划身份','转换改变使用引用时的类型，不能改造实际对象','每次转换都执行构造'],1,'没有新建实例，实际对象仍然是创建时的类型。']],
['为什么先向上变成 Member，再向下转换成 Planner，不能把一个实际的 Creator 改造成策划？','向上只是用较一般的声明接收现有引用，实际目标仍是一名创作者。运行时检查发现它不是策划，显式强转也不能补上策划身份，因而会发生转换异常。',['能辨认自动向上转换','能在向下转换前检查目标','能分清不相容、空引用与成功转换'],
[['向下转型必须亲自在上一行写过一次向上转型吗？','不必。方法返回值或参数也可能本来就用较一般的类型交给你。能否成功取决于当前值和目标类型是否相容。'],['直接写 (Creator) null 会得到创作者对象吗？','不会，得到的仍是空引用。此时调用实例方法仍会失败，不能把转换本身当成创建。']]],{project:true}
)

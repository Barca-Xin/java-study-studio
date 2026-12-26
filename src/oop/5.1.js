import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const person=`class Member {
    private String name = "guest";
    public void setName(String name) { this.name = name; }
    public String getName() { return name; }
}`
export default teach('5.1',36,'能判断 final 放在变量、方法和类声明上各约束什么。能对照 Member 与 Creator 的例子，区分引用不能重新赋值和对象内容不能修改。',
[
 ['最终变量 · Final variable','一旦完成赋值，就不能再次给同一个变量写入其他值。若变量保存引用，固定的是这份引用值。','final int x = 3;'],
 ['不可重写的方法 · Final method','父类将相应方法声明为 final 后，子类不能为该方法提供重写版本。依然可以在可访问时调用它。','public final int getId() { return id; }'],
 ['不可继承的类 · Final class','声明为 final 的类不能再有子类。在构造可用时仍然可以创建该类的实例。','final class Receipt { }']
],
[
C('从刚写完的创作者介绍开始',
'前一讲最后的普通成员有姓名和年龄，创作者还会把团队接到自己的介绍后面。Kai 可以只提供两项资料，构造会补上 Tide。现在有三种可能的要求。登记后的编号不能改，查询编号的方法不能被子类改写，或者整种记录不允许再派生新的种类。|这三句话里的“不能改”各指不同的位置。Java 使用同一个关键字 ~final~，跟在哪里、修饰哪一份声明，决定了限制落在变量、方法还是类上。|先从本例最短的例子 ~final int x = 3~ 开始。初次赋值合法，下一句想写 x = 5 就会在编译时被拒绝。仍然可以读取 x 或用它计算另一个值。',
D('先看修饰目标',['变量','final int x = 3;','不能再写 x = 5','可以在表达式里读取它。'],['实例方法','public final String badge() { ... }','子类不能重写这项介绍','子类仍能调用可访问的方法。'],['类','final class Member { ... }','不能再声明 Creator extends Member','这会影响整个派生关系。']),
'只希望阻止子类改写 badge，仍然允许创建 Creator 子类，应该怎样做？','让 badge 方法为 final','限制一项方法，保留类的继承可能。','让 Member 类为 final','这样整个 Creator extends Member 都不能成立。','把调用结果放进 final 变量','只会限制那个变量的再次赋值。','先把要求里的名词圈出来，究竟哪一项需要固定？'),
R('固定一份整数，其他变量还能变化',
'先准备一个 final 的起始年龄 21。另建一个普通整型变量 next，接住 age 的值再加一。两者初始相同，并不意味着以后每一次更新都互相影响。|final 限制的是给原变量再次赋值。~next++~ 在修改 next，~age + 5~ 则只算出一个临时结果，两个操作都没有重新给 age 赋值。若把更新改成 age++，其中隐含的写回会触发编译错误。|请按顺序写出三个数。读完以后再把代码里保留的注释解除，尝试用编译检查观察错误。',
`final int age = 21;
int next = age;
next++;
// age = 30;
System.out.println(age + " " + next + " " + (age + 5));`,
'21 22 26','age 一直保持 21，next 单独增加，最后一个表达式产生 26。','final 不限制使用这个数参与运算。注意最后是加法的结果。','看哪一条语句真正对 age 做了写回。'),
F('让编号只在创建时填写一次',
'编号要在对象存在期间保持稳定，但并非每名成员都叫 1 号。可以把实例字段声明为 ~private final int id;~，先不在声明处给值，等到构造方法中再接住这一次输入。|编译器需要能确认正常完成构造时这份字段已被正确赋值，而且没有重复赋值。每一个新对象仍有自己的字段。为 a 初始化一次、为 b 初始化一次，并没有给同一个变量反复赋值。|请修正初稿，让两份记录分别获得传来的编号。',
`class Member {
    private final int id;
    Member(int id) {
        this.id = ⟦1¦id⟧;
    }
    public int getId() { return id; }
}`,
[['7 9','7 9'],['1 2','1 2'],['18 18','18 18']],
'构造里唯一一次写入 this.id 时，把右侧换成同名形参 id。','构造完成以后不再改写每份编号，创建不同实例仍然可以传入不同的值。',s=>J(`Member a = new Member(in.nextInt());
Member b = new Member(in.nextInt());
System.out.println(a.getId() + " " + b.getId());`,'',s),'输入两个编号，初始化两份独立的最终字段'),
C('固定引用以后，姓名还能不能改',
'把变量声明为 ~final Member p = new Member()~，其中的值是一份可以找到对象的引用。final 会禁止以后让 p 改为指向另一个对象，同样也不允许再给 p 赋 null。|假如 Member 自己仍提供 setName，执行 ~p.setName("Kai")~ 改变的是对象的内部状态。p 保存的引用值和原来相同，所以这次操作没有违反 final 的约束。|如果希望对象本身不可变，还需要检查字段、构造、是否暴露可变对象、是否提供修改操作等。仅在调用者的一个引用前加 final，无法限制所有其他人如何使用这个对象。',
P('final Member p = new Member();\np.setName("Kai");','final Member p = new Member();\np = new Member();',['允许对象自己修改姓名','编译器拒绝重新给 p 赋值']),
'在左边的操作里，发生变化的是哪一处？','p 指向的对象的姓名字段','这份引用仍然指向最早建好的对象。','p 中的引用改成另一个目标','没有给 p 重新赋值。','Member 类的定义发生变化','修改的是某一份实例数据。','找出等号所在方法内部真正写回的字段。'),
R('同一个对象还可以被其他变量找到',
'下面先用固定的引用 p 创建一条人员记录，再让普通变量 other 接收 p 的引用值。通过 other 修改姓名以后，p 仍然能够看见那次更新。|随后把 other 重新赋给一个新对象，给这个新对象另外取名。p 的固定约束只落在 p 这一个变量上，没有限制 other 以后要换目标。|用两条箭头分别推演这两个时刻。第一行打印时两条箭头还在一起，第二行打印时应该已经分开。别忘了最后还有一次对象身份比较。',
J(`final Member p = new Member();
Member other = p;
other.setName("Kai");
System.out.println(p.getName());
other = new Member();
other.setName("Nina");
System.out.println(p.getName() + " " + other.getName());
System.out.println(p == other);`,'',person),
'Kai\nKai Nina\nfalse','第一份对象经别名改为 Kai。other 随后换到另一个对象，p 仍然保留旧引用。','最后的两个名字来自不同对象。final 只约束 p 这份变量。','第一次设置姓名时 p 和 other 是不是仍然指向同一份资料？'),
F('固定编号格式，让创作者追加自己的资料',
'人员系统要求编号永远显示成字母 P 加一个整数。父类已经把 code 方法设为 final，任何子类都不能把它改写成另一套编号格式。创作者仍可以拥有额外的 team，并提供自己的介绍。|请在 Creator 里调用继承来的 code 方法，把编号、空格和团队组合起来。保留父类的 final 限制。若在这里另写一个同签名的 code，编译器会指出试图重写了受限制的方法。',
`class Creator extends Member {
    private String team;
    Creator(int id, String team) {
        super(id);
        this.team = team;
    }
    public String badge() {
        return ⟦team¦code() + " " + team⟧;
    }
}`,
[['17 Tide','P17 Tide'],['8 West','P8 West']],
'子类仍能使用公开的 code()，只需在新方法中调用它并追加团队。','final 阻止的是重写既有入口。子类仍能复用结果并提供不同名称的其他操作。',s=>J(`Creator t = new Creator(in.nextInt(), in.next());
System.out.println(t.badge());`,'',`class Member {
    private final int id;
    Member(int id) { this.id = id; }
    public final String code() { return "P" + id; }
}
`+s),'输入编号和团队，复用父类固定的编号格式'),
C('把 final 放在类名之前会影响整个设计',
'回到本例的三个反例。若把 Member.badge 声明为 final，Creator 不能继续重写这个方法，但可以在符合条件时继承 Member。若把 Member 这个类本身声明为 final，Creator extends Member 这一整条关系都会被拒绝。|final 类通常仍然能够建对象。例如 String 是 final 类，我们依然天天使用字符串对象。是否能从当前位置调用构造方法，还要检查构造本身的可见性。|写多个修饰符时常用可见性、static、final 的顺序。例如 ~public static final int LIMIT = 30;~ 同时表示公开、属于类、赋值后不能更改。每个修饰符各自说明一件事。',
T(['写法','限制的对象'],['final int x','这个变量不能再赋值'],['public final String badge()','这项实例方法不能被重写'],['final class Member','这个类不能再被继承']),
'本例中 Creator 已经 extends Member 并重写 badge。若只给 Member.badge 加 final，会在哪部分首先产生冲突？','Creator 对 badge 的重写','类的继承关系仍然可以存在，但这个方法不允许被覆盖。','所有创建 Member 的代码','限制方法不会直接禁用构造。','Creator 的 team 字段','团队字段没有参与该方法签名的冲突。','沿 final 后面的声明找到它直接修饰的目标。')
],
[J(`final Creator t = new Creator("Kai", 21);
System.out.println(t.badge());
t.setTeam("City");
System.out.println(t.badge());
System.out.println(t.getAge());`,'',`class Member {
    private final String name;
    private final int age;
    Member(String n, int a) { name = n; age = a; }
    public final int getAge() { return age; }
    public String badge() { return name + " " + age; }
}
class Creator extends Member {
    private String team;
    Creator(String n, int a) { this(n, a, "Tide"); }
    Creator(String n, int a, String s) { super(n, a); team = s; }
    public void setTeam(String s) { team = s; }
    @Override
    public String badge() { return super.badge() + " " + team; }
}`),'','Kai 21 Tide\nKai 21 City\n21',
[['final Creator t','固定引用','t 始终找到这一名创作者。'],['t.setTeam','改变允许修改的状态','team 并未声明为 final，能够通过方法更新。'],['public final int getAge','禁止改写这项方法','Creator 仍可调用父类已经定义好的年龄查询。']],
['哪项修改会造成编译错误？',['把团队改为 North','给已经赋值的 t 再赋一份新 Creator 引用','多调用一次 getAge'],1,'t 的引用值已经固定。'],'在 Member 的 badge 声明上加 final 再编译，定位 Creator 的重写冲突。恢复后试着只把 Creator 类改成 final。'],
['为一份登记资料保存不可重新赋值的编号与可以修改的团队。保留 final 变量与字段，输入编号、旧团队、新团队，打印修改前后两份描述，编号保持原值。','正整数编号和两个团队单词。输出两行，格式均为编号、空格、团队。',
J(`final RecordCard c = new RecordCard(in.nextInt(), in.next());
System.out.println(c.info());
c.changeTeam(in.next());
System.out.println(c.info());`,'',`final class RecordCard {
    private final int id;
    private String team;
    RecordCard(int id, String s) { this.id = ⟦0¦id⟧; team = s; }
    void changeTeam(String team) { ⟦team = team;¦this.team = team;⟧ }
    String info() { return id + " " + team; }
}`),
[['21 Tide East','21 Tide\n21 East','编号不变，团队可更新'],['7 A B','7 A\n7 B','使用传入编号'],['19 North North','19 North\n19 North','重新设置相同名称']],
['id 是每份对象自己的 final 字段，唯一一次赋值要取真实构造参数。','c 这个引用可以保持不变，通过它调用对象的修改方法。','修改方法里用 this.team 表明对象字段，右边才是形参 team。'],
['final 修饰一个引用变量时，哪条一定成立？',['变量完成赋值后不能再接收另一个引用','它指向的对象一定不可变','引用不可以传给任何方法'],0,'约束的是这个变量的写入，所指对象有哪些修改能力由类型自己决定。']],
['为什么 final Creator t 仍可调用 t.setTeam，而 final class Creator 会影响另一件事？','前者仅固定局部变量 t 中的引用，调用方法仍可能更新同一对象的字段。后者限制从 Creator 再派生子类，并没有给所有实例字段自动加上 final。',['能分辨三种修饰目标','能区分引用稳定与对象可变','能保留不可重写的公共操作'],
[['每个 final 变量都要用全大写命名吗？','不需要。类级别的常量常用大写加下划线，普通局部变量和实例字段仍可按习惯使用小写开头的名字。'],['final 方法还能重载吗？','参数列表不同的合法重载仍可存在。final 限制子类对相应实例方法的重写。']]]
)

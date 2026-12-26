import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const parent=`class Member {
    private String name;
    private int age;
    public Member() { name = "Nina"; age = 22; }
    public String getName() { return name; }
    public int getAge() { return age; }
}`
const student=`class Creator extends Member {
    private String team;
    public Creator() { team = "Tide"; }
    public String getTeam() { return team; }
}`
const named=parent.slice(0,-1)+'    public void setName(String name) { this.name = name; }\n}'
const family=parent+'\n'+student
export default teach('4.2',37,'按 Member 和 Creator 的源文件与 UML 关系，解释父类私有字段为何仍然参与创作者对象的状态。能分清继承来的方法、子类新方法和不可直接访问的字段。',
[
 ['私有字段 · Private field','由声明它的类负责维护，子类不会把它作为能直接按名字使用的继承成员。子类实例中仍然有这部分状态。','private String name;'],
 ['继承的方法 · Inherited method','当父类的实例方法满足继承条件且没有被子类重写时，子类可以直接沿用这个实现。','String who = s.getName();'],
 ['泛化关系 · Generalization','UML 类图中，从更具体的类画一条实线，空心三角箭头指向更一般的父类。','class Creator extends Member { ... }']
],
[
C('一名创作者身上有哪几份信息',
'初始版本中 Member 在构造时把姓名设为 Nina、年龄设为 22。再让 Creator 继承 Member，再为创作者增加团队 Tide。现在只执行一次 ~Creator s = new Creator()~。手里有一个具体的创作者对象，其中既有 Member 负责的姓名和年龄，也有 Creator 负责的团队。|试着依次点上方的几种访问方式。左边的类图会标出成员定义在哪里，右边表示此刻 s 所指对象中的数据。先看 ~s.getName()~ 能不能回答，再点击 ~s.name~。|这两次动作都关心姓名，但访问路径不同。私有字段仍然保存在对象内部，外部 Main 不能直接拿它的名字使用。公开查询方法在声明字段的 Member 内部读取，能合法交回结果。',
T(['状态','谁声明','外部怎样取得'],['name','Member','s.getName()'],['age','Member','s.getAge()'],['team','Creator','s.getTeam()']),
'只执行一次 new Creator()，为这名创作者另外还需要创建一个独立的 Member 对象吗？','不需要，同一个创作者对象已有父类负责的状态','图中的两块用来区分字段归属。','需要两个对象才能有姓名和团队','Member 的构造会参与这一个创作者对象的初始化。','姓名不存在，因为它是 private','访问限制没有删除对象保存的数据。','比较左侧类的数量和右侧实际的创作者对象数量。'),
R('把本例两份源文件连起来',
'下面沿用上一节的公开构造和三个查询方法。Member 的构造方法写入姓名和年龄，Creator 的构造方法填入团队。此处子类构造没有显式写调用父类的语句，编译器会安排调用可访问的父类无参构造。第 4.6 节会仔细拆开这一过程。|先看普通成员 p。它能回答姓名和年龄。再看创作者 s，尽管 Creator 中只写出 getTeam，另外两个公开方法仍可沿父类关系获得。|主程序有一行故意保留为注释。试着判断，若把那条注释放回代码，编译器在 Member 中能不能找到团队这个操作。',
J(`Member p = new Member();
System.out.println(p.getName() + " " + p.getAge());
// System.out.println(p.getTeam());
Creator s = new Creator();
System.out.println(s.getName() + " " + s.getAge() + " " + s.getTeam());`,'',family),
'Nina 22\nNina 22 Tide','两个对象都经过 Member 的初始化，只有 Creator 这一份还拥有团队属性。注释没有执行。','第一行 p 不会打印团队，第二行才在创作者上调用 getTeam。','先分别圈出两条 new，再给第二个对象多填一个 team。'),
F('在 Creator 内部取得父类维护的资料',
'现在让创作者自己生成一行介绍。父类的 name 和 age 仍保持私有，只提供 getName 和 getAge。我们还会通过公开的 setName 给不成员生填入不同姓名，检查介绍中有没有把 Nina 写死。|请在 Creator 的 introduce 里面使用继承到的两个查询，加上自己能够直接读取的 team 字段。不要复制父类的私有声明。你是在同一个创作者上发出这两个请求，调用前面不必额外创建 Member。',
`class Creator extends Member {
    private String team = "Tide";
    public String introduce() {
        return ⟦"Nina 22 " + team¦getName() + " " + getAge() + " " + team⟧;
    }
}`,
[['Kai','Kai 22 Tide'],['Nina','Nina 22 Tide'],['Lin','Lin 22 Tide']],
'把固定姓名和年龄换成 getName() 与 getAge() 交回的值，最后连接本类的 team。','继承来的行为可以访问它所定义的类中的私有数据，子类通过这条明确定义的路线读取。',s=>J(`Creator s = new Creator();
s.setName(in.next());
System.out.println(s.introduce());`,'',named+'\n'+s),'输入创作者姓名，返回姓名、年龄和团队'),
C('两句看似矛盾的话分别在说什么',
'第一句话是“子类不继承父类的私有字段”。这里谈的是成员能否被子类继承并按名字直接使用。在普通的独立顶层类 Creator 中，不能直接写 return name 去读取 Member 的私有字段。|第二句话是“创建子类实例时，父类声明的实例状态也在其中”。这里谈的是这个对象要保存哪些数据。Member 的 getName 能在创作者对象上工作，正是因为该对象具备 Member 负责的那部分资料。|遇到这类疑问时，请分别回答“实例保存了没有”“当前这段代码有权直接访问吗”。把两个问题合成一句模糊的“有没有”，常常让人得出错误结论。',
P('class Member {\n    private String name = "Nina";\n    public String getName() { return name; }\n}','class Creator extends Member {\n    String label() {\n        return getName();\n    }\n}',['私有数据的声明与读取处','子类经由公开方法取得']),
'Creator.label 能否直接把 return getName() 换成 return name？','不能，这个私有字段由另一个顶层类声明','当前方法体写在 Creator 内，必须遵守访问限制。','能，只要继承就能看见所有成员','private 并不会因 extends 而取消。','能，因为对象里确实保存了姓名','有数据并不表示当前代码能直接读取。','先看访问语句写在哪个类里面。'),
R('再声明一个 name 会发生什么',
'有时为了避开访问报错，有人干脆在子类中也写一个 name。这样子类里的短名的确有了目标，但这个目标是新声明的一份字段。父类方法仍然按它自己的定义访问原来的字段。|下面让父类的 name 从 Nina 改成 Kai，而子类额外的 name 初值为 Visitor。主程序既询问继承来的 getName，又询问子类的 localName。两次查询看起来都关心名字，却从两个位置取值。|先观察反例的输出。若设计本意是每名创作者只有一个姓名，就应把重复声明移除，让需要姓名的操作统一使用同一个来源。',
J(`Creator s = new Creator();
s.setName("Kai");
System.out.println(s.getName());
System.out.println(s.localName());`,'',named+`
class Creator extends Member {
    private String name = "Visitor";
    String localName() { return name; }
}`),
'Kai\nVisitor','setName 改的是 Member 声明的字段，localName 读的是另一个在 Creator 里新声明的字段。','两个字段虽然拼写相同，声明的位置不同。','给两处声明分别加上“父类负责”和“创作者自己新增”的标记。'),
F('修复父子两处姓名不同步的介绍',
'这一次保留父类管理姓名，创作者只保存团队。主程序将给同一个创作者改两次姓名，并在每次修改以后读取介绍。初稿在 Creator 里额外保存了一个显示名，永远显示 Nina。|请删掉多余的姓名字段或不再使用它，把 label 改为每次从真实来源读取。这样 main 通过 setName 做出的修改都会立刻反映在结果里。题目同时检查团队是否仍然存在。',
`class Creator extends Member {
    ⟦private String displayName = "Nina";¦⟧
    private String team = "Tide";
    String label() {
        return ⟦displayName¦getName()⟧ + " @ " + team;
    }
}`,
[['Nina Bo','Nina @ Tide\nBo @ Tide'],['Qin Li','Qin @ Tide\nLi @ Tide']],
'让 label 每次执行时都调用继承来的 getName。不要提前把返回值缓存成一份永远不变的字段。','每次公开修改与下一次查询都到达同一份状态，实现了资料一致。',s=>J(`Creator s = new Creator();
for (int i = 0; i < 2; i++) {
    s.setName(in.next());
    System.out.println(s.label());
}`,'',named+'\n'+s),'输入先后使用的两个姓名，每次输出姓名 @ 团队'),
C('看懂类图里的空心三角箭头',
'本例用一条实线和空心三角形连接 Creator 与 Member。箭头尖端指向 Member，表示从更具体的创作者概括到更一般的人员。读成 Java 就是 ~class Creator extends Member~。|图中两个方框列的是类型定义，通常 Creator 方框只写自己新增的字段和操作。没有重复画出姓名查询，并不表示创作者无法使用它。要查完整的公开行为，需要沿箭头往父类查找。|如果想表达对象运行时的引用关系，则需要前面的对象图，画出 s 指向何处、具体数据是多少。两种图回答的问题不同。',
T(['图里出现的信息','适合回答的问题'],['Member 与 Creator 的空心三角箭头','哪一个是父类'],['− team 与 + getTeam()','创作者类新增什么'],['s → 一条创作者记录','哪一个变量能找到这份对象'],['name = Nina','这份对象此刻的字段值']),
'图中空心三角箭头尖端指向 Member，哪句对应？','class Creator extends Member','从 Creator 沿箭头找到更一般的 Member。','class Member extends Creator','这把继承方向反过来了。','Member p = new Creator() 就是类声明','这是一条变量声明和创建语句，类关系另在定义中建立。','箭头指的是一般类型。')
],
[J(`Member p = new Member();
Creator s = new Creator();
System.out.println("人员 " + p.getName() + " " + p.getAge());
System.out.println("创作者 " + s.getName() + " " + s.getAge());
System.out.println("团队 " + s.getTeam());`,'','// file: Member.java\npublic '+parent+'\n// file: Creator.java\npublic '+student),'','人员 Nina 22\n创作者 Nina 22\n团队 Tide',
[['Creator s','第二次创建','创作者构造会经过 Member 的初始设置。'],['s.getName()','来自父类','Member 中的公开查询在创作者对象上工作。'],['s.getTeam()','来自子类','只有创作者分支提供这项操作。']],
['若把 s.getTeam() 的接收者换成 p，为什么不能通过编译？',['Member 没有声明这个操作','所有私有字段都会消失','年龄少了一岁'],0,'p 的声明类型为 Member，其中没有团队查询。'],'进入 Member.java，把初始年龄从 22 改成 23。先想清楚两个对象分别会经历哪段构造代码，再运行。'],
['Member 已持有姓名和年龄，并提供 setName、getName 与 getAge。Creator 增加团队。修复一项介绍方法，让它输出最新姓名、父类保存的年龄和本对象的团队，不能依赖重复的姓名字段。','输入姓名和团队两个单词，输出一行姓名、年龄、团队，以空格分隔。',
J(`Creator s = new Creator();
s.setName(in.next());
s.setTeam(in.next());
System.out.println(s.profile());`,'',named+`
class Creator extends Member {
    private String team;
    public void setTeam(String team) { ⟦team = team;¦this.team = team;⟧ }
    public String profile() {
        return ⟦"Nina 0 " + team¦getName() + " " + getAge() + " " + team⟧;
    }
}`),
[['Nina Tide','Nina 22 Tide','本例初始记录'],['Kai North','Kai 22 North','真实姓名从父类入口读取'],['Ming West','Ming 22 West','变更团队']],
['Creator 只能直接写自己的 team，注意同名形参。','姓名与年龄已有公开读取方法，从父类继承得到。','profile 按 getName()、getAge() 与 team 的顺序连接，中间用普通空格。'],
['姓名字段为 private 时，创作者对象中的姓名由谁负责合法读取？',['Member 内部定义的 getName()','外部 main 直接访问 s.name','再定义一个姓名相同的字段'],0,'读取操作实际写在声明该私有成员的类中。']],
['创作者使用 getName 时，方法在哪个类定义，数据又从哪个对象读取？','方法定义在 Member，执行时使用这次调用所选中的 Creator 实例。该实例含有由 Member 初始化和维护的私有姓名，方法从这份实例中取出它。',['能区分对象组成和成员访问权限','能看懂类图箭头','能通过继承的方法读取私有状态'],
[['子类能通过 super.name 读取 private 吗？','不能。super 不会越过私有访问限制，需要父类提供允许使用的操作。'],['团队也可以写在 Member 里吗？','语法允许，但本例普通成员没有统一的团队含义，放在 Creator 更符合对职责的划分。']]]
)

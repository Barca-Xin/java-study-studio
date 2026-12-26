import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const main=`Creator s = new Creator(in.next(), in.nextInt(), in.next());
System.out.println(s.details());`
const parent=`class Member {
    private String name;
    private int age;
    public Member(String label, int years) {
        name = label;
        age = years;
    }
    public int getAge() { return this.age; }
    public String getName() { return this.name; }
    public String badge() { return "成员 " + name + " / " + age; }
}`
const student=`class Creator extends Member {
    private String team;
    public Creator(String name, int age, String team) {
        super(name, age);
        this.team = team;
    }
    String details() { return getName() + " " + getAge() + " " + team; }
    public String baseLabel() { return super.badge(); }
}`
export default teach('4.6',40,'沿着 new Creator 的路径解释构造次序，能为有参父类匹配 super(name, age)，看懂隐式 super() 为什么有时能用、有时导致编译失败。',
[
 ['父类构造调用 · super(...)','在子类构造中选择一个可访问的直接父类构造方法，初始化同一对象里由父类负责的那部分状态。','Creator(String name, int age) { super(name, age); }'],
 ['隐式调用 · Implicit invocation','本课普通构造若没有显式委托同类或父类构造，编译器按规则安排对直接父类的无参构造调用。','Creator() { team = "Tide"; }'],
 ['构造次序 · Construction order','在本课兼容写法中，父类的实例初始化和构造体先完成，然后执行本类实例初始化，再执行子类构造余下的部分。','super(name, age);\nthis.team = team;']
],
[
C('只创建一个创作者，为什么要走进两个构造方法',
'本例把 Member 改成必须在创建时收到姓名和年龄的版本。Creator 还需要团队。调用者手里有三项资料，怎样让它们分别落入正确的字段，又不直接接触父类的私有成员？|看 ~new Creator("Nina", 22, "Tide")~。三个值先交给 Creator 对应的构造。它使用 ~super(name, age)~ 把其中两项交给直接父类的构造。父类负责姓名、年龄，返回后 Creator 再把团队存进自己的字段。|从外部观察，仍然只有一次 new Creator，最后得到一个创作者实例。父类构造在这个对象上完成它负责的初始化，不是另外创建一个分离的人。',
D('跟着三份资料走',['调用处','new Creator("Nina", 22, "Tide")','三项实参','选择匹配的创作者构造。'],['转交父类','super(name, age);','Member 收到 Nina 与 22','由 Member 自己写入私有姓名与年龄。'],['完成创作者部分','this.team = team;','团队为 Tide','继续在同一个对象中补上专门信息。']),
'父类只有 Member(String name, int age)，子类应怎样交出这两份资料？','super(name, age);','它选择直接父类中与两项实参匹配的构造。','new Member(name, age);','这会创建别的对象，不能替代当前对象的父类构造调用。','super.badge();','这是普通实例方法调用，不负责选择构造入口。','看括号前是 super 本身，还是一个普通方法名。'),
R('把执行顺序直接打印出来',
'如果只看最终资料，可能难以分清谁先执行。下面在父类构造、子类构造、main 的前后各放一条打印。先从 main 的第一行出发，执行到 new 时要先进入能匹配的 Creator 构造。|在这里显式调用了 super。它先让 Member 做完工作。等到调用返回，Creator 才能执行后面的打印。直到 Creator 的构造也正常结束，main 里的下一条语句才会继续。|源码里主类排在前，父类与子类排在后。控制台顺序由实际调用决定，请把中间两行分别写清。',
J(`System.out.println("开始");
Creator s = new Creator("Nina", 22, "Tide");
System.out.println("完成");`,'',`class Member {
    Member(String name, int age) {
        System.out.println("人员 " + name + " " + age);
    }
}
class Creator extends Member {
    Creator(String name, int age, String team) {
        super(name, age);
        System.out.println("创作者 " + team);
    }
}`),
'开始\n人员 Nina 22\n创作者 Tide\n完成','先进入 Creator 的构造路线，但先打印的是 super 调用内部的人员资料，再完成创作者部分。','main 的完成提示要等整次创建结束才能打印。','从 super 那一行暂时转到 Member，再回来接着执行。'),
F('把正确的值交给父类',
'父类需要真实姓名和年龄，创作者构造中也已经收到了这两项。初稿的 super 参数却仍是演示时固定的 Nina 和 22。只测试这组数据，程序似乎完全正确。换成 Kai 和 21 就能发现它没有使用输入。|请将收到的相应参数送入父类，团队继续由当前类保存。注意在调用 super 时直接写已有的变量名，不在实参位置重新写 String 或 int。',
`class Creator extends Member {
    private String team;
    Creator(String name, int age, String team) {
        super(⟦"Nina", 22¦name, age⟧);
        this.team = team;
    }
    String details() {
        return getName() + " " + getAge() + " " + team;
    }
}`,
[['Kai 21 West','Kai 21 West'],['Nina 22 Tide','Nina 22 Tide'],['Ming 19 Art','Ming 19 Art']],
'父类形参的先后是 String、int。按 name, age 的次序给出已经收到的数据。','把类之间的职责分开后，子类不用保存第二份姓名，也能让父类完成实际资料的初始化。',s=>J(main,'',parent+'\n'+s),'输入姓名、年龄和团队，修正创作者构造'),
C('没有写 super，并不意味着跳过了父类',
'回到较早的版本，Member 有一个可访问的无参构造，内部把姓名和年龄填成 Nina 与 22。此时 Creator 的无参构造里只写一句设置团队，仍然可以得到完整的资料。|在这里，如果构造没有写出 super(...)，也没有使用下一节的 this(...) 去委托本类其他构造，就会有隐式的 ~super()~。编译器需要找到能从当前位置调用的无参父类构造。|如果 Member 只声明了带两个参数的构造，它不会因为子类有需要就自动多出一个无参入口。即使 Creator 接收了姓名和年龄，编译器也不会替你猜该把哪两个参数交给父类。',
P('class Member {\n    Member() { }\n}\nclass Creator extends Member {\n    Creator() { }\n}','class Member {\n    Member(String n, int a) { }\n}\nclass Creator extends Member {\n    Creator() { } // 找不到 Member()\n}',['隐式调用能找到目标','缺少可访问的无参入口']),
'右边为什么连空的 Creator() 都可能报编译错误？','它隐含的 super() 找不到可用目标','父类只有带参数的声明。','Creator 构造没有写 void','构造本来就不能写 void。','所有子类必须有团队字段','继承不要求添加这种资料。','把编译器隐含的那条无参调用写回去，看看父类里有没有对应声明。'),
R('字段的显式初值又在哪个时刻写入',
'除了构造方法体，实例字段声明本身也可能带初始化表达式。为了观察顺序，下面用一个静态方法 mark 先打印一段标签，再返回整数 1。字段接到的整数不重要，我们关心标签何时出现。|本例父类和子类都没有显式写 super 调用，所需的无参入口都存在。创建创作者时，先处理父类这层的显式字段初始化，再执行父类构造体。回到子类后，轮到子类字段的显式初始化，再到子类构造体的剩余语句。|这段顺序讲的是可观察的显式初始化。各个字段在更早阶段已有相应的类型默认值，不能把两件事混在一起。',
J('new Creator();',`static int mark(String text) {
    System.out.println(text);
    return 1;
}`,`class Member {
    int a = Main.mark("父类字段");
    Member() { System.out.println("父类构造"); }
}
class Creator extends Member {
    int b = Main.mark("子类字段");
    Creator() { System.out.println("子类构造"); }
}`),
'父类字段\n父类构造\n子类字段\n子类构造','在这份普通构造示例里，先完成父类这一层，再开始子类这一层各自的显式初始化。','两条 mark 都出现在字段的初始化表达式中，也各会打印一行。','先按父、子分两组，再在每组里把字段初始化排在构造体动作前。'),
F('父类必须有编号，子类只拿到编号和组别',
'本次父类只准备了 Member(int id)，因为每份记录必须从一开始就有自己的编号。子类接收 id 和 grade 两个整数。初稿把这两个数在父类和子类之间送反了，程序能编译，结果却错。|这种情况下，给父类再补一个完全空的入口未必合理。我们保留编号必须提供的业务约定，直接修正 super 的实参和子类字段的赋值。特别选择两项差别较大的输入来核对。',
`class Creator extends Member {
    private int grade;
    Creator(int id, int grade) {
        super(⟦grade¦id⟧);
        this.grade = ⟦id¦grade⟧;
    }
    String info() { return getId() + " " + grade; }
}`,
[['101 2','101 2'],['9 1','9 1'],['30 3','30 3']],
'Member 的构造要的是 id，Creator 自己的字段 grade 取得同名参数。','类型一致时编译器无法代替我们判断语义。用不同数值测试，能看出两份资料是否送到了正确位置。',s=>J(`Creator s = new Creator(in.nextInt(), in.nextInt());
System.out.println(s.info());`,'',`class Member {
    private int id;
    Member(int id) { this.id = id; }
    public int getId() { return id; }
}
`+s),'输入编号和组别，按这个顺序输出'),
C('读懂本例的首句规则与不同版本',
'本例把显式 super(...) 放在构造的第一句。本课程采用兼容 JDK 8 的写法，显式调用 super(...) 或 this(...) 时都先写这一句，随后再安排其他操作。这样同一份例程可以在较早的主流 JDK 上执行。|若你用较新版本做实验，Java 25 正式支持更灵活的构造方法体，允许在满足限制时把某些校验和计算放到显式构造调用之前。不能因此认为可以在任意位置、任意分支随意调用构造。这里练习保留本例的兼容写法。|看到“找不到父类构造”时，先检查调用是否隐含、所需参数和访问级别是否匹配。只有当无资料的对象本来就有合理含义，才考虑特意提供无参构造。',
T(['现象','首先检查'],['没有写 super 却报缺少参数','父类是否有可用的无参构造'],['写了 super(a, b) 仍然报错','参数类型与顺序、构造可见性'],['老版本拒绝 super 前的语句','按兼容写法把显式调用放在开头']),
'有些人员记录必须一开始就有编号。最合适的构造安排是哪种？','保留必需参数，让子类明确调用 super(id)','初始化约定可以清楚地由父类维护。','无论需求如何都添加空构造','可能引入没有初始化完整的对象。','在 main 中写一次 super(id)','这是子类构造内部的调用。','先判断是否真的存在一个没有编号也有效的对象状态。')
],
[J(main+'\nSystem.out.println(s.baseLabel());','',parent+'\n'+student),'Nina 22 Tide','Nina 22 Tide\n成员 Nina / 22',
[['Creator s','接收三项资料','main 不直接负责给私有字段赋值。'],['super(name, age)','传入父类构造','选择 Member(String, int) 初始化姓名与年龄。'],['this.team','再写创作者部分','父类构造返回后，记录团队。']],
['若去掉 super(name, age) 且不改 Member，最先出现什么问题？',['编译时找不到可调用的 Member()','只有姓名变成 null','程序会自动选双参父类构造'],0,'隐式调用是无参形式，不能代替当前的双参选择。'],'在父类构造和创作者构造的最后分别加一条输出，看它们在 details 之前的先后顺序。'],
['一份借阅记录由人员编号和书名组成。Member 只有接收整数编号的构造，Reader 增加书名。让 Reader 构造把真实编号交给父类，再保存书名。最后输出“编号 书名”。','输入一个正整数和不含空格的书名，输出一行。',
J(`Reader r = new Reader(in.nextInt(), in.next());
System.out.println(r.summary());`,'',`class Member {
    private int id;
    Member(int id) { this.id = id; }
    public int getId() { return id; }
}
class Reader extends Member {
    private String book;
    Reader(int id, String book) {
        super(⟦0¦id⟧);
        ⟦book = book;¦this.book = book;⟧
    }
    String summary() { return getId() + " " + book; }
}`),
[['102 Java','102 Java','父类编号与书名'],['1 OOP','1 OOP','最小正编号'],['35 Code','35 Code','两份资料都由实参提供']],
['父类构造只接收一个 int，子类手中已有 id。','让 super(id) 在开头把编号交给父类。','当前类的 book 和形参同名，赋值左边写 this.book。'],
['同一次 new Creator 中先后执行 Member 和 Creator 构造，会因此产生几个创作者对象？',['两个','一个','由有几个参数决定'],1,'不同构造负责同一对象中各层的初始化。']],
['父类没有无参构造时，为什么即使自己写了 Creator(String name, int age)，还可能得到参数不匹配？','子类收到参数并不等于自动传给父类。若没有显式的父类或同类构造调用，普通构造会尝试 super()。应当显式选择存在且可访问的 super(name, age)，或通过同类构造继续委托。',['能画出先父后子的初始化路线','能追出隐式 super() 的来源','能为父类选择合适的实参和入口'],
[['父类的无参构造存在但为 private，普通独立子类可以调用吗？','不可以。存在一个签名还不够，还要能从子类的位置访问它。'],['super.badge 和 super(name, age) 都叫父类调用，有什么区别？','前者调用普通方法来取得结果。后者出现在构造过程中，按参数选择直接父类的构造来完成初始化。']]]
)

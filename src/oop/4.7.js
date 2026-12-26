import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const person=`class Member {
    private String name;
    private int age;
    public Member(String name, int age) {
        this.name = name;
        this.age = age;
    }
    public String badge() { return name + " " + age; }
}`
const student=`class Creator extends Member {
    private String team;
    public Creator(String n, int a) {
        this(n, a, "Tide");
    }
    public Creator(String n, int a, String team) {
        super(n, a);
        this.team = team;
    }
    @Override
    public String badge() { return super.badge() + " " + team; }
    public String both() { return this.badge() + " / " + super.badge(); }
}`
export default teach('4.7',40,'用 this(...) 把创作者的简短构造委托给完整构造，再由 super(...) 交给父类。能区分四种 this 与 super 写法，追踪执行和返回的顺序，发现循环委托。',
[
 ['构造委托 · Constructor delegation','一个构造方法把主要初始化工作交给同一类的另一个构造方法，可以少写重复赋值。','Creator(String n, int a) { this(n, a, "Tide"); }'],
 ['同类构造调用 · this(...)','根据实参选择当前类的另一个构造。它和 this.字段、this.方法() 使用场景不同。','this(name, age, "Tide");'],
 ['构造调用链 · Constructor chain','从选中的构造沿同类或父类声明继续进入，直到完成必要初始化，再依次返回。','Creator(两参) → Creator(三参) → Member(两参)']
],
[
C('工作室的默认团队怎样填',
'给同一套资料系统准备两个入口。Nina 的姓名、年龄、团队全部写出，Kai 只写姓名与年龄，团队约定使用 Tide。两种入口最后都要初始化同样的三份数据。|如果把“先给父类传姓名、年龄，再存团队”整段复制到每个构造里，今后增加一条入学检查就需要同步改动。这里让参数较少的入口只补上缺失的团队，再交给三参数版本统一处理。|具体写法是 ~this(name, age, "Tide");~。括号紧跟 this，中间没有点号。它选择同一名 Creator 类里的另一个构造，继续初始化眼前这一名创作者。',
D('从简短入口补全资料',['两项输入','new Creator("Kai", 21)','进入 Creator(String, int)','调用者暂时没有给团队。'],['补上默认团队','this(name, age, "Tide");','进入 Creator(String, int, String)','三个实参已经齐全，建立统一入口。'],['完成共同部分','super(name, age);\nthis.team = team;','Kai 21 Tide','先完成父类资料，再写团队，最后回到较短入口。']),
'在 Creator 的双参构造里，this(name, age, "Tide") 会去哪里？','同一名 Creator 类的三参构造','this 后面直接接括号选择同类构造。','Member 的三参构造','父类构造要用 super(...)。','另一个新建创作者','没有再次执行 new Creator。','辨认括号前是 this、super，还是 new 后的类型名。'),
R('追踪进入顺序与打印顺序',
'请先在纸上画三层。最外面是 Creator 的双参构造，中间是三参构造，再里面是 Member 的双参构造。调用先从外面往里走，若打印位于调用语句之后，则要等里面完成才能打印。|这里最里面先输出姓名，然后返回到完整的创作者构造输出团队，接着回到最初选择的双参构造，执行它余下的打印。main 最后才继续。|跟踪构造时常见的误区是把“首先选中哪个入口”当作“哪个入口最先输出”。去看具体输出写在调用之前还是之后。',
J(`Creator bob = new Creator("Kai", 21);
System.out.println("完成");`,'',`class Member {
    Member(String name, int age) {
        System.out.println("人员 " + name);
    }
}
class Creator extends Member {
    Creator(String n, int a) {
        this(n, a, "Tide");
        System.out.println("双参结束");
    }
    Creator(String n, int a, String team) {
        super(n, a);
        System.out.println("团队 " + team);
    }
}`),
'人员 Kai\n团队 Tide\n双参结束\n完成','先进入双参入口，经过三参和父类以后，三条构造打印按返回路线依次出现。','双参构造第一句先去调用别处，自己的打印要等待那次调用返回。','用手指沿调用下潜，再沿右大括号回到下一条打印。'),
F('给未填团队的成员设定默认值',
'保留三参构造，修复接收姓名和年龄的短入口。未提供团队名称时一律使用 Tide，若调用者已经给出团队，则保持原值。主程序会用同一份姓名年龄分别测试两条路线。|请把短构造的作用限制在补全缺失数据上。不要为了实现默认团队而把三参构造中的 team 全部写死，这样明确给出的其他团队就会丢失。',
`class Creator extends Member {
    private String team;
    Creator(String name, int age) {
        this(name, age, ⟦"unknown"¦"Tide"⟧);
    }
    Creator(String name, int age, String team) {
        super(name, age);
        this.team = team;
    }
    String getTeam() { return team; }
}`,
[['Kai 21 City','Tide City'],['Nina 22 West','Tide West'],['Lee 19 Tide','Tide Tide']],
'只在缺少团队的那个入口，把 this(...) 的第三个实参改成 "Tide"。','默认值只服务于没有提供团队的调用。显式传来的其他团队继续进入同一份完整初始化。',s=>J(`String name = in.next();
int age = in.nextInt();
Creator a = new Creator(name, age);
Creator b = new Creator(name, age, in.next());
System.out.println(a.getTeam() + " " + b.getTeam());`,'',person+'\n'+s),'输入姓名、年龄与明确指定的团队，依次输出两种入口得到的团队'),
C('一个构造里能同时先调 this 又调 super 吗',
'在本课的兼容写法里，一个构造要么以 this(...) 转到本类的另一个构造，要么以 super(...) 进入直接父类，或者按规则隐式调用无参父类构造。不能先写一条 this(...)，再补一条 super(...) 作为第二次构造调用。|既然短入口已经让完整入口负责初始化，完整入口又已经选好父类构造，再从短入口调用一次就会重复。一个清楚的设计是让几种简短形式都指向资料最完整的入口，由它负责把父类需要的部分传上去。|还要防止两个同类构造来回调用。若无参交给单参，单参又回到无参，这条路线永远到不了负责实际工作的末端。编译器会拒绝这样的循环构造调用。',
P('Creator() { this("Visitor", 18); }\nCreator(String n, int a) {\n    super(n, a);\n}','Creator() { this("Visitor", 18); }\nCreator(String n, int a) {\n    this(); // 循环委托\n}',['能走到父类构造','两个入口互相绕回']),
'右侧为什么不能通过编译？','同类构造形成了循环调用','沿 this 的路线会重新进入起点。','两个构造必须参数完全一致','参数列表不同才可以重载。','Visitor 不能是字符串','这里的姓名可以由 String 表示。','从无参入口画一条箭头，看看走两步后在哪里。'),
R('四种写法在同一个类中各做一件事',
'本例要求能分辨 ~this(...)~、~super(...)~、~this.方法(...)~ 和 ~super.方法(...)~。直接接括号的是构造调用，带点号并跟方法名的是普通操作。|下面先用短入口构造创作者。查询时 badge 通过 super 取出通用介绍，再追加团队。both 又通过 this.badge() 请求当前对象的创作者介绍。这里 this.badge 写在另一个方法 both 内，路线会正常结束。|最后一行打印包含两份文字。请分清斜线左右使用的格式和共用的姓名。',
J(`Creator s = new Creator("Kai", 21);
System.out.println(s.both());`,'',person+'\n'+student),
'Kai 21 Tide / Kai 21','左半通过 this.badge 使用创作者实现，右半通过 super.badge 直接取 Member 版本。','姓名年龄取自同一份资料，只有创作者版包含默认团队。','先分别写出 Creator.badge 和 Member.badge 的结果，再用斜线连接。'),
F('为三种资料完整程度安排一条统一路线',
'为简化登记，再增加无参入口。没有任何资料时采用 Visitor、18，团队继续使用双参构造约定的 Tide。若有完整资料则尊重实际值。|练习的主程序依次使用三种构造。请让无参先委托双参，再让双参委托三参，最后由三参进入 Member 的初始化。这样将来改默认团队只需要动一个地方。|检查每个 this 括号中的参数个数和类型。不要用 new Creator(...) 在构造里面制造另一份无关记录。',
`class Creator extends Member {
    private String team;
    Creator() { this(⟦"?", 0¦"Visitor", 18⟧); }
    Creator(String n, int a) { this(n, a, ⟦"?"¦"Tide"⟧); }
    Creator(String n, int a, String s) {
        super(n, a);
        team = s;
    }
    @Override
    public String badge() { return super.badge() + " " + team; }
}`,
[['Kai 21 City','Visitor 18 Tide\nKai 21 Tide\nKai 21 City'],['Mei 20 East','Visitor 18 Tide\nMei 20 Tide\nMei 20 East']],
'第一条 this 给出 "Visitor", 18。第二条 this 在已有姓名年龄后面加 "Tide"。','三条路线最后都经过三参初始化，实际资料与默认值各自有明确来源。',s=>J(`String n = in.next();
int a = in.nextInt();
System.out.println(new Creator().badge());
System.out.println(new Creator(n, a).badge());
System.out.println(new Creator(n, a, in.next()).badge());`,'',person+'\n'+s),'输入姓名、年龄、团队，比较无参、双参和三参'),
C('把括号、点号和调用目的放在一起复习',
'看见 this 先看它右边。~this.name~ 是当前对象字段，~this.badge()~ 是以当前对象发起的普通实例调用，~this(name, age)~ 则是同类构造委托。看见 super 也可以用相同方法区分成员选择和构造选择。|构造调用只在合适的构造环境中出现，不能把 this(...) 当作普通方法放到 badge 的方法体里。普通 super.badge() 则要求父类上确实有可用的实现。|把这张表和下一讲的动态绑定放在一起复习。先能定位当前要执行的构造与方法，再去理解声明为父类的变量为何也能调到子类实现。',
T(['写法','本题中的作用'],['this(n, a, "Tide")','转到本类另一构造'],['super(n, a)','调用直接父类构造'],['this.badge()','请求当前对象介绍'],['super.badge()','显式复用父类介绍']),
'在 Creator 的实例方法中，要得到不包含团队的父类格式，应选什么？','super.badge()','有点号和方法名，选择父类版本。','super(name, age)','这是构造调用。','this(name, age)','这是同类构造委托。','先区分要新做初始化，还是询问已经存在的对象。')
],
[J(`Creator s = new Creator("Nina", 22, "Tide");
Creator t = new Creator("Kai", 21);
System.out.println(s.badge());
System.out.println(t.badge());
System.out.println(t.both());`,'',person+'\n'+student),'','Nina 22 Tide\nKai 21 Tide\nKai 21 Tide / Kai 21',
[['Creator s','资料完整','直接选择三参构造。'],['Creator t','示例中的 Kai','选择两参入口，第三项由本类委托补为 Tide。'],['this(n, a','核对委托','同一个对象经过三参构造和父类构造完成初始化。']],
['若仅将双参委托的默认团队改成 East，哪一个对象使用新团队？',['Nina','Kai','两个都会变化'],1,'Nina 在调用时已经提供了团队，只有 Kai 经过这个默认入口。'],'分别在双参、三参和父类构造的末尾加一行标记。核对两次 new 经过的路线有什么差别。'],
['补全创作者的两个构造入口与两种介绍。双参创建默认团队为 Tide，三参尊重实际团队。先输出默认创作者的完整介绍，再输出指定团队创作者的完整介绍，最后只输出第二人的父类介绍。','输入姓名单词、年龄整数、团队单词。输出三行，用空格连接姓名、年龄和需要时的团队。',
J(`String name = in.next();
int age = in.nextInt();
Creator a = new Creator(name, age);
Creator b = new Creator(name, age, in.next());
System.out.println(a.badge());
System.out.println(b.badge());
System.out.println(b.parentText());`,'',person+`
class Creator extends Member {
    private String team;
    Creator(String n, int a) { this(n, a, ⟦"City"¦"Tide"⟧); }
    Creator(String n, int a, String team) {
        super(⟦n, 0¦n, a⟧);
        this.team = team;
    }
    @Override
    public String badge() { return super.badge() + " " + team; }
    String parentText() { return ⟦this.badge()¦super.badge()⟧; }
}`),
[['Kai 21 West','Kai 21 Tide\nKai 21 West\nKai 21','简短入口补团队'],['Nina 22 Tide','Nina 22 Tide\nNina 22 Tide\nNina 22','相成员校仍须保留通用介绍'],['Lee 19 North','Lee 19 Tide\nLee 19 North\nLee 19','父类年龄取实参']],
['先在 this(...) 的最后一项提供 "Tide"。','三参构造的 super(...) 需要真实的 n 与 a。','parentText 应从父类调用 badge，避免再次使用创作者自己的版本。'],
['构造方法中看见 this(name, age, "Tide")，它会创建第二名创作者吗？',['会创建三个对象','不会，它继续初始化同一个创作者','只在没有 super 时创建'],1,'这是构造之间的委托，本次创建的实例仍然只有一个。']],
['按实际进入和返回先后讲清 new Creator("Kai", 21) 的过程。','先选 Creator 双参构造，它把默认 Tide 加入实参并委托三参构造。三参用 super 把姓名年龄交给 Member，返回后记录团队，再回到双参的剩余部分，最后 new 产生完成初始化的创作者引用。',['能分清四种调用写法','能用构造委托消除重复','能发现构造之间的循环依赖'],
[['同类构造可以委托给私有构造吗？','在本类内可以访问自己的私有构造。能否从外部直接 new 那种参数组合则要重新检查访问范围。'],['为什么调用了 this(...) 就不再隐式加 super()？','当前入口将初始化交给同类另一构造。沿这个调用链会到达负责进入父类的构造，不需要重复调用。']]],{project:true}
)

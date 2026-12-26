import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const person=`class Profile {
    private int age = 20;
    public int getAge() { return this.age; }
    public void setAge(int n) { age = n; }
}`
const staff=`class Staff {
    private String name;
    private int age, salary;
    public void fill(String text, int years, int pay) {
        name = text;
        age = years;
        salary = pay;
    }
    public void setAge(int n) { age = n; }
    public int getAge() { return this.age; }
    public String getName() { return this.name; }
    public int getSalary() { return salary; }
}`
export default teach('2.2',34,'从 Ray 和 Flora 的两份职员资料抽取 Staff 类。能从 UML 的三层结构辨认类名、字段、方法和可见性，写出与简图相符的 Java 定义。',
[
 ['类 · Class','由程序员定义的一种类型，用来说明一组对象共有的字段与方法。类名通常采用首字母大写的名词。','class Staff { ... }'],
 ['实例 · Instance','根据类创建出来的某个具体对象。两名职员都属于 Staff 类型，各自拥有独立的实例数据。','Staff a = new Staff();'],
 ['统一建模语言 · UML','用约定的符号表示软件结构的图示语言。本课的类图按名称、属性和操作分区。','− age : int\n+ getAge() : int']
],
[
C('从两份真实记录中找出共同结构',
'本例给出两名职员。Ray 的年龄是 35，工资为 8000。Flora 的年龄是 40，工资为 9000。两个人的具体信息不同，不过我们用来描述他们的项目一样，都有姓名、年龄、工资。|把相同的项目和可执行的操作提取出来，就是这里所做的抽象。我们用 Staff 命名这个类型。反过来，用这个类型创建出某个具体职员，叫作实例化。|试着在图里先选中 Flora，把年龄改为 41。留意左侧的 age 仍是 int，Ray 的年龄也仍是 35。类图说明每份记录都能保存哪类信息，某个职员此刻的实际值保存在那份对象记录中。',
T(['记录','姓名','年龄','工资'],['职员 a','Ray','35','8000'],['职员 b','Flora','40','9000'],['共同类型','String','int','int']),
'如果明天再有一位同样需要这三项资料的职员加入，应优先做什么？','根据 Staff 再创建一个对象','结构相同，具体数值可以各自保存。','再复制一份类定义改名','这会让相同的字段和方法分散到多个类。','只修改 Ray 的名字','这样会覆盖现有记录。','分清描述一类事物的规则与每个人的具体数值。'),
R('一个定义可以有多个实例',
'接下来用 Java 重建资料的前两项。第一行 ~Staff a = new Staff();~ 是准备一个对象，第二行再准备一个。为了先看清名字与值的区别，这个小例暂时允许 main 直接填写字段，后面会按类图加上访问限制。|~a.name~ 中的 a 用来找到具体对象，name 决定读取或改写它的哪一项。先分别填写两人的记录，随后只给其中一人的年龄增加 1。|请留心打印顺序。先创建的人不一定先被打印。阅读输出要沿着 main 的语句找到每次点号左面的接收者。',
J(`Staff a = new Staff();
Staff b = new Staff();
a.name = "Ray"; a.age = 35;
b.name = "Flora"; b.age = 40;
b.age++;
System.out.println(b.name + " " + b.age);
System.out.println(a.name + " " + a.age);`,'',`class Staff {
    String name;
    int age;
}`),
'Flora 41\nRay 35','b 的年龄增加一次，输出先读 b 再读 a。','只有 b.age 发生了自增，两个对象分别保存数值。','把两个变量名放在各自的一行，记录每条赋值写到了哪行。'),
F('为职员补上一项整数工资',
'如果要从两项资料扩充到三项，先找到类的定义，确定新字段应该接收哪一种数据。这里按要求把工资记成整数单位。字段用 salary 这个名字，和调用处的写法完全一致。|初稿已经有 salary，但它被声明成 double，直接输出时整数金额后会带 .0。请按照约定把字段的类型改成 int，保留调用端从输入读取两个整数的方式。实际财务系统若要保留更小单位，需要另行约定。',
`class Staff {
    String name;
    int age;
    ⟦double¦int⟧ salary;
}`,
[['8000 9000','8000 9000'],['1200 500','1200 500'],['0 30','0 30']],
'把第三个字段声明成 int salary。每个 a 与 b 再分别给自己的字段赋值。','字段声明决定了这两份资料中薪资的类型。记录值仍由每个实例分别持有。',s=>J(`Staff a = new Staff(), b = new Staff();
a.salary = in.nextInt();
b.salary = in.nextInt();
System.out.println(a.salary + " " + b.salary);`,'',s),'按两份工资记录补全 Staff，先输出 a 再输出 b'),
C('学会从上往下读一张类图',
'现在换一张 Profile 类图。最上层是类型名 Profile，中间列字段，下层列方法。方法名后的圆括号帮助你认出一次可以发出的请求。补充类型信息时，UML 常把类型放在冒号后，Java 通常把类型写在名字前。|~−~ 表示 private，主要供类的内部使用。~+~ 表示 public，对可访问此类型的调用者提供公开入口。~#~ 表示 protected，涉及同包与子类访问，后面通过继承具体练习。这些标记在这里不做算术。|比如看见 ~− age : int~，先还原成 private int age。看到 ~+ getAge() : int~，表示有个不接收参数、能交回整数的公开方法。',
P('Profile\n──────────────\n− name : String\n− age : int\n──────────────\n+ getName() : String\n+ getAge() : int\n+ setAge(n : int) : void','class Profile {\n    private String name;\n    private int age;\n    public String getName() { return this.name; }\n    public int getAge() { return this.age; }\n    public void setAge(int n) { age = n; }\n}',['把图读成三层','把三层翻成 Java']),
'图里的 − age : int 应怎样写入 Java？','private int age;','减号代表私有，类型写在变量名之前。','public int age();','这是方法的形状，访问级别也不同。','int -age;','图中的减号没有进入 Java 变量名。','先看有无圆括号，再翻译符号与类型。'),
R('私有字段和公开查询可以一起存在',
'在类图里字段前画了减号，外部普通代码就不能再直接写 ~p.age~ 读取这个私有字段。为了把年龄提供给使用者，Profile 给出一个公开的 getAge 方法。它的实现写在 Profile 内部，可以读自己的私有字段。|这解释了为什么一个图上既有 age 又有 getAge。前者存储数据，后者规定取得数据的动作。setAge 则是另一个入口，负责修改。|读下面的主程序。第一次询问得到原始年龄，中间先查询、再加一、再交给修改方法，最后一次询问发生在修改之后。',
J(`Profile p = new Profile();
System.out.println(p.getAge());
p.setAge(p.getAge() + 1);
System.out.println(p.getAge());`,'',person),
'20\n21','getAge 读取字段。setAge 把算出的 21 存进去，第二次读取看到更新后的值。','最初字段值为 20。把 getAge() + 1 算完再进入 setAge。','查询和修改分别发生在哪个方法里？'),
F('给类图里的两个方法补上含义',
'再对照下列约定。Profile 有一个私有整数字段 age，公开的 setAge 接收整数 n，公开的 getAge 不需要参数且交回整数。主程序会依次设置两次，每设置一次就读取一次。|只看方法名无法让 Java 自动知道 get 应当查询、set 应当修改。请把两个方法体写出来，避免把图中出现过的具体年龄固定在实现里。能在两次调用中读到不同值，才说明字段参与了工作。',
`class Profile {
    private int age;
    public void setAge(int n) { ⟦¦age = n;⟧ }
    public int getAge() { return ⟦20¦age⟧; }
}`,
[['35 36','35\n36'],['40 41','40\n41'],['0 18','0\n18']],
'设置时把传入的 n 存入 age。查询时返回对象当前保存的 age。','一进一出都经过同一份字段，外部不必知道字段具体怎样保存。',s=>J(`Profile p = new Profile();
p.setAge(in.nextInt());
System.out.println(p.getAge());
p.setAge(in.nextInt());
System.out.println(p.getAge());`,'',s),'按类图补全两个方法体'),
C('从代码倒过来还原类图',
'类里声明的字段和方法都可以称为类的成员。字段通常写在前，方法随后，便于从上到下对照类图。类内方法即使写在调用处之后，也可以由前面的方法调用。稍后涉及字段初始化顺序时，要再单独看每条初始化语句的位置。|方法里的临时变量只用于这次计算，通常不放在面向结构的类图中。例如计算年薪时，把每月工资乘以 12 存入 total 再返回，total 并没有成为每位职员额外保存的资料。|读图时先分辨类型中长期存在的成员，别把某次调用的实参或局部变量也写进属性栏。',
`class Staff {
    private int salary;
    public int yearly() {
        int total = salary * 12;
        return total;
    }
}`,
'上面 Staff 的字段区应该画出什么？','只有 salary','total 在方法内部，每次计算时才出现。','salary 和 total','total 属于方法内部的临时变量。','只有 yearly','带括号的 yearly 应放在操作区。','用大括号确认声明是在类中直接出现，还是写在某个方法体里。')
],
[J(`Staff a = new Staff();
Staff b = new Staff();
a.fill("Ray", 35, 8000);
b.fill("Flora", 40, 9000);
b.setAge(41);
System.out.println(a.getName() + " " + a.getAge() + " " + a.getSalary());
System.out.println(b.getName() + " " + b.getAge() + " " + b.getSalary());`,'',staff),'','Ray 35 8000\nFlora 41 9000',
[['Staff b','实例化','与 a 使用同一个类型，分别执行一次 new。'],['a.fill','准备示例数据','为便于重现两条记录，增加一个一次填写三项资料的操作。'],['b.setAge','单独修改','只更新 Flora 的年龄，工资和 Ray 的记录均保留。']],
['哪项动作写回了 b 的年龄？',['创建 a','b.setAge(41)','a.getAge()'],1,'点号左侧的 b 指定了被修改的实例。'],'去掉 b.setAge 那一行，核对两份未修改的记录。'],
['按简图补全职员类。它要保留姓名、年龄和整数工资，fill 填写一次，setAge 更新年龄，三个 get 方法取回当前记录。输出修改后的完整资料。','输入姓名单词、年龄、整数工资、新年龄，空格分隔。输出姓名、修改后的年龄、原工资。',
J(`Staff s = new Staff();
s.fill(in.next(), in.nextInt(), in.nextInt());
s.setAge(in.nextInt());
System.out.println(s.getName() + " " + s.getAge() + " " + s.getSalary());`,'',staff.replace('age = n;','⟦salary = n;¦age = n;⟧').replace('return salary;','return ⟦age¦salary⟧;')),
[['Ray 35 8000 36','Ray 36 8000','年龄变更后工资仍保持'],['Flora 40 9000 41','Flora 41 9000','第二位成员的原始记录'],['Ming 21 5200 21','Ming 21 5200','年龄保持原值'],['Lee 31 12000 30','Lee 30 12000','读取最新写入的年龄']],
['检查 setAge 修改的是哪一个字段。','每个 get 方法要交回与名称相符的资料。','年龄更新前后，姓名与工资都应保持不变。'],
['UML 里的 + getAge() : int 表达了什么？',['一个私有整数','一个能公开调用并交回整数的方法','必须创建一个名为 int 的对象'],1,'加号表示 public，括号表示方法，冒号后的 int 是结果类型。']],
['给你 Ray 和 Flora 两条资料，怎样画出一张 Staff 类图？','最上面写 Staff，中间写两份资料共有的 name、age 和 salary 字段及类型，下面写查询与修改操作。私有字段用减号，公开方法用加号。具体姓名和数值放在实例记录中。',['能从实例抽象出类型','能读懂类图的三层与标记','能把一个访问方法写成 Java'],
[['类图里的冒号也要写进 Java 吗？','这里是表示类型的图示符号。Java 字段常写成类型在前、名称在后的声明。'],['同一种类型的两个人，字段值必须不同吗？','不必。两个人可以刚好同名同龄，两个独立创建的对象仍各自保有自己的状态。']]]
)

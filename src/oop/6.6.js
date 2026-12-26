import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const draw=`interface Drawable { void draw(); }
class Circle implements Drawable {
    public void draw() { System.out.println("绘制圆"); }
}
class Square implements Drawable {
    public void draw() { System.out.println("绘制正方形"); }
}`
const base=`interface Drawable { void draw(); }
abstract class Shape implements Drawable {
    private String color;
    Shape(String c) { color = c; }
    protected String color() { return color; }
}`
export default teach('6.6',45,'按要求的场景比较接口和抽象类。能让一组不同实现通过 Drawable 依次绘制，并结合抽象父类保存共享状态，解释选择依据。',
[
 ['多态集合 · Polymorphic collection','用共同的父类型或接口作为元素类型，保存来自不同具体类的对象。处理时向每一项发出共同请求。','List<Drawable> shapes = new ArrayList<>();'],
 ['共享状态 · Shared state structure','由抽象父类定义共同字段与初始化方式，每个实例保有自己的值。与 static 的全类共享一份值要区分。','abstract class Shape { private String color; }'],
 ['可绘制 · Drawable','本节用接口标记“能响应绘制请求”这项能力。各类型自行决定如何完成 draw。','interface Drawable { void draw(); }']
],
[
C('把人员、快递车与巡检机器人放回各自的位置',
'把前面学过的两组类型放到一起对照。创作者和策划都需要姓名，还可能共用姓名校验、初始化、读取和更新。这些类型有自然的 Member 父类，把姓名的保存和共用代码集中在 Member 比较合适。|快递车与巡检机器人虽然都可调速，各自已经属于交通工具或设备。只为了速度操作让它们继承同一个业务父类，反而妨碍原来的分类。这里用 SpeedControl 表达一份共同能力。|遇到新需求时，可以先写下希望使用者调用的方法，再问各个实现是否还需要共享同样的字段和构造步骤。若两个需求都存在，也能让抽象父类实现一个接口，再由具体子类继续补齐。',
T(['需求','更自然的起点'],['创作者与策划都要保存成员资料','共同父类 Member'],['快递车与机器人都要调速','SpeedControl 接口'],['图形既共享颜色又都能绘制','Shape 父类与 Drawable 接口组合']),
'为什么不能只凭两段代码里都出现 getName，就断定一定要创建抽象父类？','还要看类型关系、共同状态和需要复用的实现','共同方法也可能只是两类对象碰巧具备同一能力。','Java 不允许 getName 出现在父类','普通父类完全可以定义它。','抽象类必须没有字段','抽象类可以保存实例字段。','除了方法名字相同，再看是否属于自然的一类、怎样初始化数据。'),
R('一名学生，三种可以传入的角色',
'本例把学生放到三份接口约定中，分别表示进餐、休息和学习。为集中观察调用，下面每个操作只记录一行文字。Student 用 implements 列出三份相容约定，并给出对应的公开实现。|主程序创建一次 Student，再按三个接口分别保存引用。每个变量适合发出与它的声明相符的请求。先通过学习接口调用 learn，再通过另两个接口使用其余能力。|这是多个接口实现的例子，Student 并没有因此同时继承三个普通类。调用顺序要按主程序阅读，接口列出的先后不能自动安排执行。',
J(`Student s = new Student();
Eatable a = s;
Sleepable b = s;
Learnable c = s;
c.learn();
a.eat();
b.sleep();`,'',`interface Eatable { void eat(); }
interface Sleepable { void sleep(); }
interface Learnable { void learn(); }
class Student implements Eatable, Sleepable, Learnable {
    public void eat() { System.out.println("进餐"); }
    public void sleep() { System.out.println("休息"); }
    public void learn() { System.out.println("学习"); }
}`),
'学习\n进餐\n休息','三个接口变量指向同一学生。main 先调用 c，再调用 a 和 b。','声明顺序和调用顺序不同，按照最后三条语句打印。','把变量名 a、b、c 分别和三份接口连起来。'),
F('只要求能画，使用者就不必问具体形状',
'本例定义 Drawable，只有一项 draw。Circle 与 Square 都能画，但显示的文字要反映各自的形状。先让两份实现正常工作，再考虑怎样同时放进一个列表。|主程序根据标志 C 或 S 建立一个具体对象，然后以 Drawable 变量保存，最后只发出一次 draw 请求。初稿的正方形沿用了圆的文字。请让两种实现各自输出“绘制圆”或“绘制正方形”。',
`class Circle implements Drawable {
    public void draw() { System.out.println("绘制圆"); }
}
class Square implements Drawable {
    public void draw() { System.out.println("绘制⟦圆¦正方形⟧"); }
}`,
[['S','绘制正方形'],['C','绘制圆']],
'只改 Square 中的 draw，让它准确说明当前类型。保留两处 public 方法。','调用处不必根据具体类型更换方法名。接口提供共同入口，真实实现决定结果。',s=>J(`Drawable item;
if (in.next().equals("C")) item = new Circle();
else item = new Square();
item.draw();`,'','interface Drawable { void draw(); }\n'+s),'输入 C 或 S，核对两种绘制结果'),
C('先读懂本例中提前出现的列表',
'本例在正式学习数组和泛型之前，用一个列表收集图形。这里只先理解它在做什么。~List<Drawable>~ 表示一个能按顺序保存 Drawable 对象引用的列表，尖括号内写的是希望取出来使用的共同类型。~new ArrayList<>()~ 创建可添加项目的具体列表。|调用 add 一次，就把传入对象的引用放到末尾。~for (Drawable shape : shapes)~ 可以先读成“依次把 shapes 中的每一项交给本轮的 shape”。冒号左面声明每轮使用的变量，右面是要遍历的容器。|第八讲会逐步从数组、增强 for 和泛型规则讲到这里。本节只检查同一个调用怎样在不同对象上得到不同结果。',
D('按加入次序处理',['创建空表','List<Drawable> shapes = new ArrayList<>();','暂时没有图形','尖括号标明每一项要满足的共同能力。'],['加入两个元素','shapes.add(new Circle());\nshapes.add(new Square());','圆 → 正方形','两份具体对象都能作为 Drawable。'],['逐一请求','for (Drawable shape : shapes) {\n    shape.draw();\n}','先圆，后正方形','每一轮的 shape 指向列表中对应的那一项。']),
'为什么能把 Circle 与 Square 放进这一个列表？','两者都实现 Drawable','列表要求的是共同的接口能力。','列表完全不检查元素类型','泛型声明会给编译器一份元素类型约束。','必须把 Square 先强制转换成 Circle','两种类不必互相转型。','先读尖括号里写的是什么类型。'),
R('给同一个请求安排三次不同的接收者',
'把刚才的列表程序真正运行起来。为了便于观察顺序，我们先加一个正方形，接着是一个圆，最后再加一个正方形。列表里允许有多份同一类型的实例。|第一轮的 d 接到第一项引用，执行 Square 的 draw。等本轮结束，再从列表取得下一项。循环体中只有一条调用，没有要我们手写判断类型的 if。|下方使用 java.util.List 与 ArrayList，工具已把需要的导入写在源文件上面。请按三次 add 的真实顺序，逐行写出绘制记录。',
J(`List<Drawable> shapes = new ArrayList<>();
shapes.add(new Square());
shapes.add(new Circle());
shapes.add(new Square());
for (Drawable d : shapes) {
    d.draw();
}`,'',draw),
'绘制正方形\n绘制圆\n绘制正方形','按加入顺序取出三项，第一轮和第三轮都执行 Square 的实现。','先加入正方形。接口变量 d 的类型不变，实际接收者逐轮变化。','将每一条 add 写在单独一行，再在右边对应一个 draw 结果。'),
F('让抽象类和接口共同完成一件事',
'需求又多了一项，每个图形都需要保存颜色，并以“颜色 形状”输出。在 Shape 里统一保存 color 和构造过程，让 Shape 实现 Drawable。它自己还不知道要画什么，暂时保持抽象，把最后的 draw 留给具体子类。|Circle 可以从父类的 color() 方法获得本圆的颜色，再补上形状。主程序仍然只使用 Drawable。这里接口表达对外的绘制能力，抽象类则承担共同状态和代码。|这份练习不会打开窗口，draw 先打印一条文字记录。配套图形界面课会把几何信息真正画到面板上。',
`class Circle extends Shape {
    Circle(String color) { super(color); }
    @Override
    public void draw() {
        System.out.println(⟦"圆"¦color() + " 圆"⟧);
    }
}`,
[['蓝','蓝 圆'],['红','红 圆']],
'通过继承来的 color() 取到本次对象的颜色，再接一个空格和“圆”。','引用声明是 Drawable，公共的颜色来自 Shape，绘制文字由具体 Circle 完成。三层职责能够同时存在。',s=>J(`Drawable d = new Circle(in.next());
d.draw();`,'',base+'\n'+s),'输入颜色单词，补全 Circle 的公开绘制方法'),
C('选抽象类还是接口，先问这三个问题',
'第一，有没有需要统一维护的实例状态和初始化步骤？抽象类能有自己的实例字段与构造，接口字段则是公开静态常量。第二，类型是否已经有一个自然父类？普通类只能直接继承一个类，却能实现多个相容接口。第三，是否要强制统一一套流程？抽象类可用 final 方法保护次序。|接口也能包含默认方法和静态方法，Java 9 还支持接口内部的私有帮助方法。把接口简单记成完全没有代码，会看不懂现代 Java 项目。反过来，抽象类也能作为一般类型交给使用者，并不要求每个调用都知道具体子类。|最后尝试在图形列表中新增一条线。若原有循环无需改动就能画它，说明共同入口发挥了作用。',
T(['能力','抽象类','接口'],['直接创建自身实例','不可','不可'],['独有实例字段与构造','有','没有'],['一个类可以直接连接多少','一个直接父类','多个相容接口'],['提供实际代码','普通、静态等方法','默认、静态及适用的私有方法'],['作为共同变量类型','可以','可以']),
'已有一个自然父类的类还想加入绘制列表，最直接的设计是什么？','保留原父类，实现 Drawable','列表只要求这一份绘制约定。','让它同时 extends 两个类','普通类不能同时直接继承两个类。','给每一种对象改写一遍列表循环','原有调用完全可以依赖共同能力。','看列表真正对元素做了什么。')
],
[J(`List<Drawable> shapes = new ArrayList<>();
shapes.add(new Circle());
shapes.add(new Square());
for (Drawable shape : shapes) {
    shape.draw();
}`,'',draw),'','绘制圆\n绘制正方形',
[['List<Drawable>','只约定元素能力','这个列表允许放入不同的可绘制类型。'],['shapes.add(new Circle','依次加入','圆在前，正方形在后。'],['shape.draw()','统一处理','每轮真实对象提供合适的实现。']],
['若最后再加入一份 new Circle()，循环体要改吗？',['需要再增加一个 if','不用，循环会多处理一项','必须换成三个循环'],1,'可绘制对象已经满足循环体要求。'],'加一个实现 Drawable 的 Line 类，让 draw 输出“绘制线段”。在列表里加入它，不改循环，核对第三行。'],
['用 Drawable 和抽象 Shape 组织一组有颜色的圆与正方形。根据输入依次建立图形，最后通过一份循环调用 draw。每个对象打印自己的颜色和形状，保留输入次序。','输入 n（0 到 20），随后 n 对标志与颜色，C 为圆，S 为正方形。每项输出“颜色 圆”或“颜色 正方形”，最后单独一行输出 END。',
J(`int n = in.nextInt();
List<Drawable> items = new ArrayList<>();
for (int i = 0; i < n; i++) {
    String kind = in.next(), color = in.next();
    if (kind.equals("C")) items.add(new Circle(color));
    else items.add(new Square(color));
}
for (Drawable d : items) {
    ⟦// 发出统一请求¦d.draw();⟧
}
System.out.println("END");`,'',base+`
class Circle extends Shape {
    Circle(String c) { super(c); }
    public void draw() { System.out.println(⟦"圆"¦color() + " 圆"⟧); }
}
class Square extends Shape {
    Square(String c) { super(c); }
    public void draw() { System.out.println(⟦"正方形"¦color() + " 正方形"⟧); }
}`),
[['2 C 红 S 蓝','红 圆\n蓝 正方形\nEND','两种能力统一处理'],['3 S 黑 C 白 S 绿','黑 正方形\n白 圆\n绿 正方形\nEND','相同形状保留各自颜色'],['0','END','没有元素时仍结束'],['1 C 青','青 圆\nEND','单个图形']],
['颜色在父类构造时已经保存。子类调用 color() 即可取得。','两种 draw 分别输出颜色、一个空格与自己的形状名。','在增强循环里使用 d.draw()，让每轮对象自己选择绘制实现。'],
['为什么接口与抽象类可以同时出现在这个设计里？',['接口提供绘制约定，抽象父类保存共同资料','每个类必须实现两个接口','抽象类永远不能提供代码'],0,'两个选择承担不同职责，Shape 可以实现 Drawable，再让具体子类补齐动作。']],
['如果明天要给现有的图形表增加一种彩色线段，应当修改和保留哪些部分？','可以增加一个继承 Shape 的具体 Line，调用父类构造保存颜色，再实现 draw。创建项目时增加新选择，原有 List<Drawable> 与逐项 draw 的处理逻辑可以不变。',['能为相关类型安排共同父类','能让无关类型遵守一份接口','能读懂多态列表与统一循环'],
[['目前还没系统学 List，看不懂尖括号怎么办？','先把它读成“这个列表中的每一项都能当作 Drawable”。只要能跟着 add 的顺序判断调用，就完成这里的目标。第八讲会从数组一步步讲到它。'],['接口有 default 以后还需要抽象类吗？','若要持有每个对象自己的状态、通过构造保证初始化、控制一套不可随意改写的流程，抽象类仍能直接表达这些需求。']]],{project:true}
)

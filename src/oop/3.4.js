import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const person=`class Profile {
    private int age;
    Profile(int age) { this.age = age; }
    public int getAge() { return age; }
}`
export default teach('3.4',33,'根据一项运算需要的数据决定它适合静态方法还是实例方法。能读懂 Math 的调用，独立完成一个通过类名使用的面积工具，并解释 static 中如何访问对象状态。',
[
 ['静态方法 · Static method','声明带 static，属于某个类型，调用时不必先选择该类型的一个实例。方法仍然要定义在相应的类型里。','public static int square(int n) { return n * n; }'],
 ['实例方法 · Instance method','需要一个实际接收者，可以通过当前对象的字段完成工作。在方法体中能用 this 指明这个对象。','int area() { return width * height; }'],
 ['类名调用 · Class-qualified call','在类名后写点号、方法名和实参，阅读者能直接看出这是一项类级别的操作。','double result = Math.sqrt(9.0);']
],
[
C('求平方根时需要知道哪一个对象吗',
'上一节查年龄必须说明是 Flora 还是 Ray。现在想计算 9 的平方根，只要知道输入的数是 9，就足够给出结果 3。我们不需要先创建一个拥有自己状态的 Math，再去问它“你的 9 的平方根是多少”。|Java 把这样的类库操作提供为静态方法。~Math.sqrt(9.0)~ 中 Math 指明定义所在的类，sqrt 是要调用的方法，9.0 是传给它的实参。我们在第一讲已经会使用它，这一节要解释为什么这样写有效。|如果任务换成“求这个矩形的面积”，宽高已经保存在矩形中，调用 ~rect.getArea()~ 用这个对象自己的数据就很自然。选择哪种方式，先看运算依赖哪些信息。',
P('double x = Math.sqrt(9.0);','Rectangle r = new Rectangle(3, 4);\nint a = r.getArea();',['实参提供要计算的数','接收者持有尺寸']),
'哪一项操作最适合直接用类名调用，并只接收一个整数？','把给定整数平方','输入已经提供了计算所需的数据。','修改某一位职员的姓名','还需要找出是哪位职员。','读某个矩形保存的原点','需要选定一个矩形对象。','检查计算是否需要一份特定对象的旧状态。'),
R('再读一遍示例中的 Math 例子',
'本例给出两个 double，分别为 6.25 和 52.0。abs 计算绝对值，max 选择较大者，sqrt 求非负平方根。三次调用写成同一个类名开头，都没有先执行 new Math。|若要求直接写出 52.0 平方根的所有小数位，容易把数学理解变成抄数字。这里先判断它是否介于 7 与 8 之间。因为 7 的平方为 49，8 的平方为 64，所以不用计算器也可以判断。|最后的完整例程会打印实际平方根。这里注意，Math.sqrt 先把一个 double 交回来，后面的比较再得到布尔值。',
`double offset = 6.25, scale = 52.0;
System.out.println(Math.abs(offset));
System.out.println(Math.max(offset, scale));
double root = Math.sqrt(scale);
System.out.println(root > 7 && root < 8);`,
'6.25\n52.0\ntrue','6.25 已经是正数，较大者为 52.0，平方根落在 7 和 8 之间。','第三行打印的是两个比较组合后的布尔值，没有要求直接打印平方根。','把两个端点分别平方，看 52.0 是否落在它们之间。'),
F('写一个自己能用类名调用的工具',
'现在模仿 Math 的调用形式，自定义 Geometry 类。希望外部直接写 ~Geometry.area(w, h)~，传入两条边长，取得整数面积。方法头里先写 public 表示开放使用，再写 static 表示它属于类，int 指明结果类型。|本题边长都是 0 到 100 的整数，不会超出 int 的乘积范围。请根据面积含义修正方法体，再看调用处有没有创建 Geometry 对象。',
`class Geometry {
    public static int area(int w, int h) {
        return ⟦w + h¦w * h⟧;
    }
}`,
[['5 3','15'],['0 8','0'],['7 7','49']],
'两个尺寸都来自参数。面积等于宽乘高，直接把乘积交回。','调用者只需给出两个数字。Geometry.area 的工作不需要某个 Geometry 实例事先保存数据。',s=>J(`int w = in.nextInt(), h = in.nextInt();
System.out.println(Geometry.area(w, h));`,'',s),'输入宽与高，补全静态面积方法'),
C('为什么 main 能直接开始，却不能直接用 this',
'本例称 main 为静态入口。这里一直使用的 ~public static void main(String[] args)~ 带有 static，启动这段代码之前不必由我们先创建一个 Main 实例。系统可以按入口约定调用该类的方法。|这也意味着，静态方法体里没有一份隐含的当前对象。如果类中有一个实例字段 age，直接写 ~return age~，编译器无法知道该去哪个实例读取。写 ~this.age~ 同样无济于事，因为此时根本没有 this。|如果方法确实需要某个对象，可以明确传入一份引用或在内部创建一个，然后通过这个引用询问它。静态方法可以操作对象，关键在于你要明确对象来自哪里。',
P('class Profile {\n    int age;\n    static int read() {\n        return age; // 缺少接收者\n    }\n}','class Profile {\n    int age;\n    static int read(Profile p) {\n        return p.age;\n    }\n}',['没有指明哪一个人','通过参数确定对象']),
'右侧的静态方法为什么可以读取 p.age？','参数 p 明确给出了要读取的对象','静态方法没有自动接收者，但可以使用手里已有的引用。','所有实例字段自动变成 static','声明里 age 本身没有改变。','static 会创建默认对象','它不会自动 new 出一名 Profile。','找一找访问 age 时，点号前面有没有一份真实引用。'),
R('同一条静态方法，可以接收不同的人',
'下面的 atLeast 接收一份 Profile 引用和一个年龄下限。它是 Main 的静态方法，因此 main 在同一个类内可以直接按名字调用。为了清楚展示归属，第二次特地写上 Main.。两种写法都落在同一个方法体。|atLeast 内部又调用了 p.getAge()。这里出现的接收者是参数传来的具体对象，查询属于实例操作。于是一次静态方法调用内部完全可以再发出实例调用。|依次观察两份资料的年龄，注意相等时也满足下限。方法名 atLeast 表达的正是“至少达到”。',
J(`Profile a = new Profile(17);
Profile b = new Profile(18);
System.out.println(atLeast(a, 18));
System.out.println(Main.atLeast(b, 18));`,`static boolean atLeast(Profile p, int min) {
    return p.getAge() >= min;
}`,person),
'false\ntrue','第一次询问 a 的年龄 17，第二次询问 b 的年龄 18，恰到下限也能通过。','同一个静态方法收到两份不同的引用，p 指向谁按每次实参决定。','把 p.getAge() 依次换成 17 和 18 再做比较。'),
F('让静态方法比较两个实例的年龄',
'现在要让 Main 提供 ageGap(Profile a, Profile b)，计算两人年龄相差多少岁。不论哪个人较大，结果都应当非负。两个年龄都通过 Profile 的公开查询取得。|用上一讲的绝对值来消除减法的方向。静态方法本身没有保存任何年龄，需要明确写 a 和 b 两个接收者。完成后交换两个输入，核对输出是否不变。',
`static int ageGap(Profile a, Profile b) {
    return ⟦a.getAge() - b.getAge()¦Math.abs(a.getAge() - b.getAge())⟧;
}`,
[['20 35','15'],['35 20','15'],['18 18','0']],
'先写两个 getAge 的差，再把整个差交给 Math.abs。','Main 的静态操作负责比较，Profile 实例负责提供各自的年龄，Math 的静态方法取得差的绝对值。',s=>J(`Profile a = new Profile(in.nextInt());
Profile b = new Profile(in.nextInt());
System.out.println(Main.ageGap(a, b));`,s,person),'补全 Main 中的静态方法，输入两个年龄'),
C('别为了消除报错把所有字段都加上 static',
'假定在 main 里直接写 age，编译器提示从静态上下文不能引用实例成员。若为了消除提示，给 age 加上 static，代码含义就改变了。原本希望每个人各有一份年龄，现在却可能让所有实例共用同一份记录。|先考虑这个动作究竟依赖什么。如果本来就在操作某个人，可以创建那个人，再使用 ~p.getAge()~。如果运算只需要两个给定数，就把它设计成合适的静态工具。|静态方法也可以读取类里共享的静态字段，并不保证每一次都只计算参数。下一节用自动编号区分应该共享的记录和必须独立的记录。',
T(['想做的事','一种合适的入口'],['求两个给定数的较大值','Math.max(x, y)'],['读这一个人的年龄','p.getAge()'],['比较两个人','Main.ageGap(a, b)']),
'为消除静态上下文里的 age 报错，哪一步应该先做？','先确定年龄属于哪个具体对象','保留实例状态的语义，再用合适的对象访问。','直接把所有字段改成 static','会把本该独立的数据改为共享。','把所有方法都改成 void','返回类型与有无接收者是两件事。','考虑同时有两个人且年龄不同的情形。')
],
[J(`double offset = 6.25, scale = 52.0;
System.out.println(Math.abs(offset));
System.out.println(Math.max(offset, scale));
System.out.println(Math.sqrt(scale));`),'','6.25\n52.0\n7.211102550927978',
[['Math.abs','绝对值','Math 定义这个静态方法，传一个 double 就能计算。'],['Math.max','比较两个数','编译器找到适用的 double 重载。'],['Math.sqrt','平方根','结果为 double，落在 7 和 8 之间。']],
['若只把 offset 换成 −6.25，第一行与第二行怎样？',['都不改变','两行都变负','第二行变为 6.25'],0,'绝对值去掉负号，较大者依然是 52.0。'],'将 scale 改成 49.0，再观察第三行为什么可以精确得到 7.0。'],
['完成 Point 与 Distance 的协作。Point 保存一维整数坐标，Distance.between 接收两个点，返回两点间非负距离。主程序输入三个坐标，分别打印前两点和后两点的距离。','三个绝对值不超过 10000 的整数。输出一行，两个整数之间一个空格。',
J(`Point a = new Point(in.nextInt());
Point b = new Point(in.nextInt());
Point c = new Point(in.nextInt());
System.out.println(Distance.between(a, b) + " " + Distance.between(b, c));`,'',`class Point {
    private int x;
    Point(int x) { ⟦x = x;¦this.x = x;⟧ }
    int getX() { return x; }
}
class Distance {
    public static int between(Point p, Point q) {
        return ⟦p.getX() - q.getX()¦Math.abs(p.getX() - q.getX())⟧;
    }
}`),
[['1 4 2','3 2','左右次序改变'],['-3 1 9','4 8','跨越零点'],['5 5 5','0 0','相同位置'],['10 -10 0','20 10','负坐标']],
['先修 Point 构造，确保每个点自己的字段接住传入值。','在静态 between 中分别向参数 p 与 q 调用 getX。','对整个差调用 Math.abs，确保距离与输入方向无关。'],
['为什么 Distance.between 可以在没有 Distance 对象时执行？',['它接收两个参数','它声明为 static，所需的点由参数给出','它返回 int'],1,'是否需要当前接收者由方法是否为静态决定。']],
['用年龄差的例子纠正“静态方法里绝对不能接触实例成员”这个说法。','静态方法没有隐含的 this，不能直接把某个实例字段当成自己的字段使用。给它传入两个人的引用，它仍能通过 a.getAge() 与 b.getAge() 访问可见的实例方法。',['能辨认类名调用和对象调用','能写带 static 的方法头','能在静态方法中明确选择对象'],
[['静态方法一定只能使用参数吗？','还可以使用局部变量、静态成员和明确取得的对象引用。要观察是否还依赖其他状态，不能只看 static。'],['为什么不用 new Math()？','常用数学运算已经作为静态方法开放，通过 Math 类名即可使用。Math 没有提供可在这里调用的公开构造。']]]
)

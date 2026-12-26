import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const shape='abstract class Shape { public abstract double area(); }'
const circle=`class Circle extends Shape {
    private double radius;
    Circle(double radius) { this.radius = radius; }
    @Override
    public double area() { return Math.PI * radius * radius; }
}`
const rect=`class Rectangle extends Shape {
    private double width, height;
    Rectangle(double w, double h) { width = w; height = h; }
    @Override
    public double area() { return width * height; }
}`
export default teach('6.1',40,'从未知图形的面积无法统一计算这一矛盾引出抽象方法。能判断哪些类必须声明 abstract，哪些类型可以用作变量，哪些具体类能够真正创建对象。',
[
 ['抽象方法 · Abstract method','只声明要履行的操作和签名，把具体实现留给合适的子类。这里的普通抽象实例方法声明以分号结束。','public abstract double area();'],
 ['抽象类 · Abstract class','不能直接用 new 创建其实例的类。可以把共同的状态、已有代码与待实现的抽象操作放在一起。','abstract class Shape { public abstract double area(); }'],
 ['具体类 · Concrete class','在本课的继承关系里，能够实际创建对象、需要补齐尚未完成的抽象操作的类。','class Circle extends Shape { ... }']
],
[
C('如果只知道它是个图形，面积该怎么算',
'前面已经给矩形和圆写过面积方法。矩形需要宽和高，圆需要半径，三角形又要底和高。现在把它们共同的父类叫作 Shape，只告诉你它是某种图形，却没有说是哪种，能否在 Shape 中写出唯一正确的面积公式？|本例先试着打印“未知面积”，再返回 −1.0。这样确实能凑出一个 double，但如果下一步把各个图形的面积相加，−1 就会像真实面积一样混进总数。|我们已经能确定一件事，具体图形都应该有求面积的操作。可以把这个要求写成 ~public abstract double area();~，由真正了解形状的类补上计算。',
P('public double area() {\n    System.out.println("未知面积");\n    return -1.0;\n}','public abstract double area();',['给出不可靠的占位结果','先留下明确的计算要求']),
'在不知道是什么图形的情况下，哪项信息已经足够确定？','面积查询不需要额外实参，并约定返回 double','可以先约定调用方式，实际公式由具体形状提供。','所有图形都可以用宽乘高','圆和三角形并不使用这个统一公式。','返回 −1.0 就不会影响总和','一般的加法会把 −1.0 当成普通数值。','区分“怎样发出请求”和“怎样完成计算”。'),
R('Shape 类型的变量可以拿到一个具体圆',
'本例把 Shape 标成 abstract，Circle 则继承它并重写 area。抽象方法没有方法体，声明最后用英文分号。圆的实现已经有方法体，内部使用 ~Math.PI * radius * radius~ 计算。|请留心 main。左边写 ~Shape s~ 是声明一个引用变量，没有试图创建抽象类。右边写 ~new Circle(2)~，真正被创建的是能够计算面积的圆。这个组合延续了上一讲的子类型多态。|为了不要求背圆周率的小数，这里判断面积是否介于 12 和 13 之间。半径为 2 的圆面积是 4π，大约 12.57。',
J(`Shape s = new Circle(2);
System.out.println(s.getClass().getSimpleName());
System.out.println(s.area() > 12 && s.area() < 13);`,'',shape+'\n'+circle),
'Circle\ntrue','引用可以按 Shape 使用，实际对象是 Circle。调用会进入圆自己的面积公式。','第一行通过 getClass 观察实际类名，第二行要打印布尔值。','先找 new 后面的实际类型，再算 4 乘圆周率。'),
F('第二个具体图形要自己交出面积',
'现在给 Shape 增加一个矩形子类。父类只约定 double area()，子类得根据自己保存的 width 与 height 返回面积。若仍写成返回 −1.0，占位实现虽然通过编译，却不符合约定。|下面已经给你正确形状的方法头。先检查有无 abstract 和分号，再把实际计算放进带大括号的方法体里。已知输入是非负整数，构造会将它们保存成 double，所以输出会带 .0。',
`class Rectangle extends Shape {
    private double width, height;
    Rectangle(double w, double h) { width = w; height = h; }
    @Override
    public double area() {
        return ⟦-1.0¦width * height⟧;
    }
}`,
[['4 3','12.0'],['0 8','0.0'],['7 2','14.0']],
'矩形的计算只依赖已经保存在当前对象中的两条边，直接返回 width * height。','调用者只知道 Shape，矩形也能按照自己的公式给出正确的 double 结果。',s=>J(`Shape x = new Rectangle(in.nextInt(), in.nextInt());
System.out.println(x.area());`,'',shape+'\n'+s),'输入矩形的宽和高，补全具体面积计算'),
C('一个方法还没完成，整个类怎么办',
'在普通类中只要声明了至少一个抽象方法，就需要把类也声明成 abstract。不然别人可能尝试直接 new 一个缺少必要实现的对象。即使一个类目前没有抽象方法，设计者仍然可以把它声明为抽象，明确不允许直接实例化。|当一个子类继承到抽象方法，它有两种路线。能给出真正实现，就把要求补齐。若仍然缺少必要信息，可以继续保留抽象身份，把工作交给更具体的一层。|本例的 BigShape 就属于后者。仅把同样的 ~abstract double area()~ 再写一遍，依然没有面积公式。在这个例子里可以省下这次重复声明，直接让抽象要求沿着继承关系传递。',
T(['定义','能否直接 new'],['abstract class Shape，要求 area','不能'],['abstract class BigShape extends Shape，未实现 area','不能'],['class Circle extends Shape，正确实现 area','可以，前提是构造可用']),
'BigShape 继承了抽象 area，又没有提供任何计算，应该怎样声明？','仍然把 BigShape 声明为 abstract','它可以将尚未完成的要求留给更具体的子类。','删除所有 abstract 并直接创建对象','具体类不能无故留下未实现的抽象义务。','把返回类型改成 void','这不能满足父类原本的面积约定。','先查这个类型有没有给出所有需要的实际方法体。'),
R('抽象中间层仍能留下一段有用的代码',
'即使 BigShape 还不知道实际的面积公式，它也能提供一个判断方法 isLarge，负责比较面积是否至少为 100。这里关键的一步是方法体里调用了还没有实现的 area。|能否通过编译？可以。Shape 已经给出明确的 area 方法头，调用时需要一个具体实例。真正执行 isLarge 时，眼前的对象是 Square，由它提供边长的平方。因此父类里写好的比较规则也能正常工作。|请注意题目定义是“至少 100”。边长为 10 的正方形恰好落在界限上。',
J(`BigShape a = new Square(9);
BigShape b = new Square(10);
System.out.println(a.isLarge());
System.out.println(b.isLarge());`,'',shape+`
abstract class BigShape extends Shape {
    boolean isLarge() { return area() >= 100; }
}
class Square extends BigShape {
    private double side;
    Square(double n) { side = n; }
    @Override
    public double area() { return side * side; }
}`),
'false\ntrue','用正方形实现得到 81、100，再由中间层的共同判断和 100 比较。','BigShape 本身仍是抽象类，真正接收两次请求的是两个具体的 Square。','把 isLarge 中的 area 分别替换成 9 × 9 与 10 × 10。'),
F('给三角形补上带小数的结果',
'三角形也属于 Shape。底和高暂时各用 int 保存，输入不超过 100。要求准确计算底乘高除以二。若底是 3、高是 5，面积应为 7.5。初稿方法声明已经返回 double，却产生 7.0。|回到第一讲的数值提升。若除法两边都是整数，结果在交回方法之前就已经舍去了小数。请让除法运算本身使用浮点规则。这个练习同时检查抽象约定和实现细节。',
`class Triangle extends Shape {
    private int base, height;
    Triangle(int b, int h) { base = b; height = h; }
    @Override
    public double area() {
        return base * height / ⟦2¦2.0⟧;
    }
}`,
[['3 5','7.5'],['4 6','12.0'],['1 1','0.5'],['0 3','0.0']],
'将最后的除数换成 2.0，保证除法发生时已有 double 参与。','重写方法能通过编译只表示满足了类型要求，计算公式和运算精度还要自己检查。',s=>J(`Shape triangle = new Triangle(in.nextInt(), in.nextInt());
System.out.println(triangle.area());`,'',shape+'\n'+s),'输入三角形的底与高，输出 double 面积'),
C('声明一个变量与直接创建一个对象要分开看',
'总结本例。~Shape s;~ 表示给将来的引用准备一个名字，~Shape s = new Circle(2)~ 把一个已实现面积计算的具体圆交给它。这两件事都可以做到。真正被禁止的是直接调用 ~new Shape()~ 试图创建属于抽象类本身的实例。|如果 Circle 同样缺少父类所要求的方法，编译器会在类声明附近指出它必须实现相关操作，或者将自己也改为 abstract。不要只为了消除提示就随意返回 0。应该先判断，这个类是否已经掌握足够的资料完成计算。|下一节会继续利用抽象类中已经可以确定的代码，把多个类型重复的操作集中在一起。',
T(['写法','含义'],['Shape s;','只声明引用，使用前需要赋值'],['Shape s = new Circle(2);','用一般类型保存具体对象'],['new Shape();','直接实例化抽象类，不能通过'],['new BigShape();','抽象中间层也不能直接创建']),
'为什么 Shape 可以当参数类型，却不能直接被 new？','参数规定收到的对象需要满足什么要求，实际提供的是具体子类','抽象类型能表达共同约定，并不自动提供可直接创建的完整实例。','抽象类不能出现任何构造方法','抽象类也可以有构造方法，在具体子类创建时调用。','只要去掉变量名就能 new','限制作用在实际创建的类。','重点看 new 后面紧跟的类型。')
],
[J(`Shape a = new Circle(2);
Shape b = new Rectangle(3, 4);
System.out.printf(java.util.Locale.ROOT, "%.2f%n", a.area());
System.out.printf(java.util.Locale.ROOT, "%.2f%n", b.area());
System.out.printf(java.util.Locale.ROOT, "%.2f%n", a.area() + b.area());`,'',shape+'\n'+circle+'\n'+rect),'','12.57\n12.00\n24.57',
[['Shape a','圆的实现','实际创建 Circle，面积为 4π。'],['Shape b','矩形的实现','同一个 Shape 约定，矩形使用 3 × 4。'],['a.area() +','先算再显示','总和由原始 double 计算，最后才保留两位小数。']],
['两个面积调用的名字和参数都一样，为什么计算不同？',['每次调用随机选择','实际接收对象提供了各自的重写','Shape 统一使用一个隐藏公式'],1,'圆和矩形都实现 area，但各自保存不同数据并使用相应公式。'],'仅把第一行改为 Shape a = new Shape(); 并编译，观察为什么这一次不能完成创建。恢复后换一个半径再运行。'],
['为统一的 Shape 面积入口实现正方形和三角形。按顺序输出正方形面积、三角形面积、两者合计，每项保留一位小数。三角形面积可能有半个单位。','输入正方形边长、三角形底和高，均为 0 到 100 的整数。输出三行。',
J(`Shape a = new Square(in.nextInt());
Shape b = new Triangle(in.nextInt(), in.nextInt());
System.out.printf(java.util.Locale.ROOT, "%.1f%n%.1f%n%.1f%n",
        a.area(), b.area(), a.area() + b.area());`,'',shape+`
class Square extends Shape {
    private int side;
    Square(int s) { side = s; }
    @Override
    public double area() { return ⟦side¦side * side⟧; }
}
class Triangle extends Shape {
    private int base, height;
    Triangle(int b, int h) { base = b; height = h; }
    @Override
    public double area() { return base * height / ⟦2¦2.0⟧; }
}`),
[['4 3 5','16.0\n7.5\n23.5','正方形与半整数三角形'],['0 0 8','0.0\n0.0\n0.0','允许面积为零'],['2 6 4','4.0\n12.0\n16.0','整除情况'],['1 1 1','1.0\n0.5\n1.5','最小半单位']],
['保留父类的抽象声明，不要把具体的计算公式搬进 Shape。','正方形面积是边长乘边长。','三角形除以 2.0 保留小数。主程序已统一安排输出格式。'],
['下面哪一种可以成立？',['Shape s = new Shape();','Shape s = new Circle(2);','具体类可以不实现任何尚缺的抽象方法'],1,'抽象类型可以接收满足约定的具体实例。']],
['用三角形和圆说明为什么抽象父类只需要声明 area，而不应先返回一个占位数。','两种图形都有计算面积的需求，但依赖的数据与公式不同。抽象声明让调用者知道能得到 double，也要求具体图形真正实现计算。占位值可能在汇总时被误当作有效面积。',['能写出以分号结尾的抽象声明','能辨别仍须保持抽象的中间层','能以抽象类型调用不同的具体实现'],
[['抽象类可以没有任何抽象方法吗？','可以。设计者可以为了限制直接创建或作为共同基类使用而将类声明为 abstract。'],['为什么 abstract 方法不写空的大括号？','空方法体也是一种已经给出实现的声明。抽象方法表达尚待实现的约定，这里只写方法头和分号。']]]
)

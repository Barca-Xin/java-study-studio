import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const point=`// file: Point.java
package graphics;
public class Point {
    private int x, y;
    public Point(int x, int y) { this.x = x; this.y = y; }
    public int getX() { return x; }
    public int getY() { return y; }
}`
const rectangle=`// file: Rectangle.java
package graphics;
public class Rectangle {
    private int w, h;
    public Rectangle(int w, int h) { this.w = w; this.h = h; }
    public int area() { return w * h; }
}`
const circle=`// file: Circle.java
package graphics;
public class Circle {
    private int r;
    public Circle(int r) { this.r = r; }
    public int diameter() { return 2 * r; }
}`
export default teach('3.6',41,'能根据示例组织 graphics 包，在多份 Java 源文件中正确放置 package 和 import。会在完整类名与导入之间选择，并根据任务找到常用 Java 类库。',
[
 ['包 · Package','为一组类型提供共同的命名空间，也影响包访问权限。每个源文件都要声明自己属于哪个命名包。','package graphics;'],
 ['导入 · Import','允许当前源文件按规则使用另一个包中类型的短名。导入不会改变那个类型的归属。','import graphics.Rectangle;'],
 ['全限定名 · Fully qualified name','包含包名的完整类型名。当两个类的短名相同，可用它明确指向哪一个。','graphics.Point p = new graphics.Point(2, 3);'],
 ['应用程序编程接口 · API','类库向使用者说明有哪些类型、构造和公开操作，以及如何使用、会得到什么结果。','java.util.Scanner\njava.lang.Math']
],
[
C('为什么同一个名字可以出现在不同的地方',
'写完自己的 Rectangle 后，你可能又在 Java 的绘图库里遇到一个 Rectangle。它们恰好都用“矩形”做名字，却不一定提供相同的方法。只看短名，调用者无法分辨要用哪一个。|包给类型加上清楚的归属。我们会按要求把自己的类叫作 ~graphics.Rectangle~，Java 图形库里另一个叫作 ~java.awt.Rectangle~。名字的最后一段相同，完整名字不同，两个类型就可以同时存在。|包名通常使用全小写。组织自己的大型项目时常从反写的域名开始，再接项目和功能名。练习用短包名 graphics 已经足够，不要把自己的类型放进平台专用的 java 命名空间。',
T(['完整名字','包名','类型短名'],['graphics.Rectangle','graphics','Rectangle'],['java.awt.Rectangle','java.awt','Rectangle'],['java.util.Scanner','java.util','Scanner']),
'如果两个 Rectangle 都出现在同一个程序里，最直接的区分方式是什么？','在需要处写清完整包名与类名','完整名字可以指定不同来源。','把两个文件都改成 Rectangle.txt','这会破坏 Java 源文件的约定。','只看它们使用的变量名','变量名不能决定类型来自哪个包。','看名字最后一个点号之前的部分。'),
R('先从熟悉的 Scanner 认出导入做了什么',
'本例先用 Scanner 做演示。~import java.util.Scanner;~ 告诉编译器，后面使用的短名 Scanner 指这个类型。导入本身不会创建输入对象，也不会立刻从控制台取走一个单词。真正创建发生在 new，真正读取则等到调用 next。|用 ~import java.util.*;~ 也能在合适情况下让本文件使用这个包中可访问的类型短名。星号不会把 java.util 下的子包都递归导进来。如果只用少数几个类型，逐个列出往往更清楚。|本次给出两个单词。请看 scanner 到底调用了几次 next，判断控制台会留下哪些文字。',
J(`Scanner keyboard = new Scanner(System.in);
System.out.println("请输入答案");
String s = keyboard.next();
System.out.println("你的答案为 " + s);`),
'请输入答案\n你的答案为 Java','只读取一次 next，取得第一个单词 Java。下一段文字还没有被取出。','import 和 new 不会额外读走一个词。','定位真正从输入缓冲区取得单词的那条调用。','Java class'),
F('使用全限定名，不依赖额外导入',
'假设当前源文件没有写 Scanner 的 import。可以在类型声明和 new 后都写上完整名字，从而明确使用 java.util 包中的类。两处都是类型出现的位置，不能只补其中一个位置就认为短名已经导入。|这个小练习给出一个读取整数的方法。为了便于独立观察，调用者的 main 不会另外建立 Scanner。请把已经创建的 keyboard 用起来，读取两个整数并返回它们的和。',
`static int readTotal() {
    java.util.Scanner keyboard = new java.util.Scanner(System.in);
    int a = keyboard.nextInt();
    int b = keyboard.nextInt();
    return ⟦a¦a + b⟧;
}`,
[['3 7','10'],['-5 3','-2'],['0 0','0']],
'两个整数都已经读到局部变量里，返回它们的和。展开源码可以检查 Scanner 的完整名字。','使用全限定名能让这段方法在没有对应 import 时也找到 Scanner。',s=>J('System.out.println(readTotal());',s),'补全独立读取两个整数的方法，观察两处全限定名'),
C('创建 graphics 包要在每个文件里做什么',
'本例把 Circle、Rectangle、Point、Line 归入 graphics。先在源代码目录下准备 graphics 文件夹，再把四个类分别放到对应的 .java 文件中。每份文件自己的开头都要写 ~package graphics;~。仅把文件移进文件夹，不能代替源码中的包声明。|若一个文件还需要使用 Scanner，应先写 package，再写 import，随后才写类声明。注释和空行可以出现在前面。~package studio.geometry;~ 这类多段名字在普通项目里常对应 studio/geometry 两层目录。|本工具用 ~// file: Point.java~ 作为文件分隔标志。它不是包名。标志之后仍然要让 package 成为该份 Java 代码最先出现的正式声明。',
P('package graphics;\nimport java.util.Scanner;\npublic class Point { }','项目源码目录/\n  Main.java\n  graphics/\n    Circle.java\n    Rectangle.java\n    Point.java\n    Line.java',['一个源文件的开头','对应的常规源文件组织']),
'Rectangle.java 和 Point.java 都要属于 graphics，怎样写？','两个文件分别写 package graphics;','每个编译单元独立声明自己的包。','只在 Main.java 中写一次','Main 的包声明只影响它自己的文件。','在两个类结束后加 import graphics;','导入不是包归属声明，位置也不对。','把每个文件单独拿出来看，它还知道自己属于哪里吗？'),
R('为什么这一份用短名，另一份用完整名',
'现在运行真正有两个源文件的程序。Main 通过 import 导入自己的 graphics.Rectangle。变量 a 使用短名，变量 b 在两处显式写了完整名。两种写法最终选择的是同一类型。|Rectangle.java 中公开声明了 Rectangle，构造方法和 area 也都是 public。这样不同包的 Main 才能创建并调用它。这里的程序只给出了计算面积所需的最小实现，便于把注意力留给包名。|请按两次构造的宽高分别计算。两个对象是同一个类型的两个实例，不会因为导入方式不同就套用不同算法。',
J(`Rectangle a = new Rectangle(3, 4);
graphics.Rectangle b = new graphics.Rectangle(5, 2);
System.out.println(a.area());
System.out.println(b.area());`,'',rectangle,'graphics.Rectangle'),
'12\n10','a 和 b 都使用 graphics.Rectangle。3 × 4 与 5 × 2 分别给出两个面积。','导入改变的是短名怎样被识别，实际计算由各自对象的字段决定。','分别把两个 Rectangle 都换成完整名字再读。'),
F('让同一个包里的两个类协作',
'在 graphics 包里再放一个 Line 类。它接收两个 Point，计算它们的水平距离，也就是横坐标之差的绝对值。两个类在同一个包里，可以直接使用 Point 的短名，不需要为了这个名字再次写 import。|另一个包里的 Main 已分别导入 Point 和 Line。打开完整代码时，可以找到三份文件。先看 Line 的构造接住了哪两份引用，再把 width 中错误的坐标选择改对。输入按 x1、y1、x2、y2 的顺序给出。',
`public class Line {
    private Point a, b;
    public Line(Point a, Point b) {
        this.a = a;
        this.b = b;
    }
    public int width() {
        return Math.abs(⟦a.getY() - b.getY()¦a.getX() - b.getX()⟧);
    }
}`,
[['1 5 4 5','3'],['-2 7 3 8','5'],['5 3 5 9','0']],
'水平距离只看 x。当前文件和 Point 同包，可以直接调用 a.getX() 与 b.getX()。','分包让协作类型有明确的归属。外部选对包，内部就可以按相同约定组合这些类型。',s=>J(`Point a = new Point(in.nextInt(), in.nextInt());
Point b = new Point(in.nextInt(), in.nextInt());
System.out.println(new Line(a, b).width());`,'',point+'\n// file: Line.java\npackage graphics;\n'+s,'graphics.Line graphics.Point'),'只修改 graphics 包里的 Line，输入两组坐标'),
C('怎样读一张 Java 类库地图',
'本例列出几个常用包。java.lang 中有 String、Integer、Math、System、Thread 等基础类型，普通代码可以直接使用其中可见的类型名。java.util 中会遇到 Scanner 和集合。java.io 负责许多输入输出与文件操作。|做界面时可以查看 java.awt 的颜色、绘图与布局，以及 javax.swing 的按钮、面板等组件。处理网络地址等任务还会遇到 java.net。知道问题归哪一类，比一次记住所有成员更有用。|查 API 时从完整类名开始，接着核对构造参数、方法返回类型和异常约定。import 只解决名字怎样识别，不能把电脑上原本缺失的第三方库凭空安装进来。',
T(['任务','先看哪个类型'],['求平方根','java.lang.Math'],['读控制台单词','java.util.Scanner'],['读取文件中的字节','java.io.FileInputStream'],['放一个按钮','javax.swing.JButton'],['准备绘图颜色','java.awt.Color'],['表示资源标识符','java.net.URI']),
'想使用 java.util.concurrent 包中的类型，只写 import java.util.*; 足够吗？','不够，子包有各自的名字','要导入相应子包中的类型，或写全限定名。','足够，星号含所有下级包','按需导入不会逐层递归。','必须把 java.util 自己写进 package','那会改变当前文件的归属，不能解决这个问题。','先把最后一个点号前的包名写完整。')
],
[J(`Point p = new Point(3, 4);
graphics.Rectangle r = new graphics.Rectangle(p.getX(), p.getY());
System.out.println(r.area());
System.out.println(new Circle(2).diameter());`,'',point+'\n'+rectangle+'\n'+circle,'graphics.Point graphics.Circle'),'','12\n4',
[['import graphics.Point','按需用短名','Main 明确导入了 Point 和 Circle。'],['graphics.Rectangle r','保留完整名字','没有导入 Rectangle，声明和 new 后都给出了包名。'],['package graphics;','查看另一个文件','Point、Rectangle、Circle 在各自的文件开头声明相同的包。']],
['改成短名 Rectangle 时，需要在哪里添加导入？',['Main.java 的类型声明之前','每个方法体内部','Rectangle 的构造方法内部'],0,'哪一份源文件需要这个外部短名，就在哪份文件里按顺序添加 import。'],'在 Main 里增加 import graphics.Rectangle;，把两处 graphics.Rectangle 改成 Rectangle，再核对两行输出。'],
['完成分包几何计算。在 graphics 包中，Point 负责保存坐标，Rectangle 按给定宽高求面积。Main 应读入两个非负整数，先构造点，再用它的横、纵坐标作为宽和高创建矩形。输出两个坐标和面积。','两个 0 到 1000 的整数。第一行是横坐标和纵坐标，第二行是面积。',
J(`Point p = new Point(in.nextInt(), in.nextInt());
Rectangle r = new Rectangle(p.getX(), ⟦p.getX()¦p.getY()⟧);
System.out.println(p.getX() + " " + p.getY());
System.out.println(r.area());`,'',point+'\n'+rectangle.replace('return w * h;', 'return ⟦w + h¦w * h⟧;'),'graphics.Point graphics.Rectangle'),
[['3 4','3 4\n12','不等边长'],['8 2','8 2\n16','第二项小于第一项'],['0 6','0 6\n0','零宽'],['1000 1000','1000 1000\n1000000','上限']],
['先确认 Main 导入的是 graphics 包中定义的两个类。','Rectangle 的第二个构造实参需要使用 p.getY()。','切换到 Rectangle.java，确认 area 交回的是 w 与 h 的乘积。'],
['package 与 import 同时出现时，哪一个先写？',['先写 import','先写 package','任意顺序'],1,'文件先声明所属的包，再声明要引用的外部类型，最后定义类。']],
['你把 Point 与 Rectangle 放进 graphics 包，另一个包中的 Main 怎样找到并使用它们？','两份文件各自声明 package graphics 并公开需要对外的类型、构造和方法。Main 可导入相应类型后用短名，也可以直接使用完整类名。编译运行时还要确保这些类在可用的项目路径中。',['能写出包声明与导入顺序','能区分完整类名与短名','能按任务查找常见 Java API'],
[['为什么 Main 已经写了 import，另一个文件中还是找不到 Scanner？','每个源文件的 import 只对当前编译单元生效。另一个文件需要单独导入或写全限定名。'],['普通项目里怎么排文件夹？','把包名按点号分成各层目录，在相应目录中保存公开类的同名 .java 文件。随包的分包工程可对照查看。']]]
)

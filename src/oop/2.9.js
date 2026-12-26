import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const point=`class Pixel {
    private int x, y;
    public Pixel(int a, int b) {
        x = a;
        y = b;
    }
    public int getX() { return x; }
    public int getY() { return y; }
}`
const shortRect=`class FrameBox {
    private int width, height;
    private Pixel anchor;
    public FrameBox(int w, int h) {
        anchor = new Pixel(0, 0);
        width = w;
        height = h;
    }
    public void relocate(int x, int y) {
        anchor = new Pixel(x, y);
    }
    public Pixel topLeft() { return anchor; }
    public int area() { return width * height; }
}`
const rect=shortRect.replace('    public FrameBox(int w',`    public FrameBox() { anchor = new Pixel(0, 0); }
    public FrameBox(Pixel p) { anchor = p; }
    public FrameBox(Pixel p, int w, int h) {
        anchor = p;
        width = w;
        height = h;
    }
    public FrameBox(int w`)
export default teach('2.9',46,'从 Pixel、FrameBox 和入口类三者的分工开始，读懂四个构造入口、连续方法调用以及替换引用式的移动。能实现保留旧点、移动原点并核对面积的程序。',
[
 ['对象组合 · Composition','通过一个字段让对象使用另一个对象提供的能力。本例矩形保存原点的引用，坐标由点来管理。','private Pixel anchor;'],
 ['连续调用 · Chained calls','上一步交回对象引用，下一步就可以沿这个引用继续请求操作。要留意每一步的返回类型。','int x = rect.topLeft().getX();'],
 ['原点 · Origin','这里指用于确定矩形位置的那个角点。它可以是 (0, 0)，也可以是指定的其他坐标。','anchor = new Pixel(x, y);']
],
[
C('移动矩形时，哪些数据应该跟着变',
'假设矩形的一个角在 (2, 1)，宽为 5，高为 3。把它往右移动两格，新的角点是 (4, 1)。宽仍是 5，高仍是 3，面积仍为 15。先在下面只拖动原点的横、纵坐标，再试着拖宽度和高度。|本例将“位置”单独表示成 Pixel。它保存横坐标 x 与纵坐标 y。FrameBox 记录宽 width、高 height，再用 anchor 这个字段保存一个指向 Pixel 的引用。这样问位置时要找点，问面积时只需要宽高。|图中使用一组较小的数，方便看清坐标格。完整例程将用到 (18, 53) 与海报和图注这两个矩形。',
T(['要解决的问题','由谁回答'],['当前横坐标是多少','Pixel.getX()'],['矩形用的是哪个点','FrameBox.topLeft()'],['占多少面积','FrameBox.area()'],['把矩形放到新位置','FrameBox.relocate(x, y)']),
'将一个 5 乘 3 的矩形移到 (6, 2)，不改变大小，面积是多少？','15','移动没有改变两个边长。','12','6 与 2 是位置坐标。','16','2 × (5 + 3) 得到的是周长。','找出计算面积需要的两个变量。'),
R('先让 Pixel 独立工作',
'本例先定义 Pixel。两个坐标是私有整数，构造方法接收两个实参，分别写进 x 和 y。查询坐标时要调用公开的 getX 与 getY。因为 Pixel 自己知道字段怎么存，外部不必直接访问这些私有名字。|下面沿用示例的 18 和 53。程序先读横坐标，接着读纵坐标，再用两个查询结果计算差。多次调用 get 并不会移走点，也不会把坐标清零。|注意最后一行的括号。我们想先做一次整数减法，再把结果交给 println。',
J(`Pixel corner = new Pixel(18, 53);
System.out.println(corner.getX());
System.out.println(corner.getY());
System.out.println(corner.getY() - corner.getX());`,'',point),
'18\n53\n35','第一个实参保存为 x，第二个保存为 y。最后按 53 减 18 得 35。','最后一行是纵坐标减横坐标，顺序和前两行刚好相反。','把每个 get 替换成它交回的整数再算。'),
F('让一个点接住构造传来的两个坐标',
'请对照 Pixel 的职责检查初稿。主入口按照 x、y 的顺序给出两个整数，希望依次取回横坐标和纵坐标。初稿把其中一个值写错了。|不要只用 (4, 4) 这样的点测试。两个数相同会掩盖左右写反、漏写某个值等问题。先选一正一负或大小不同的数，确认 getX 与 getY 分别找到了哪份坐标。坐标可以小于零，不能把它误当作长度。',
point.replace('y = b;','y = ⟦a¦b⟧;'),
[['18 53','18 53'],['-3 8','-3 8'],['0 0','0 0'],['7 -4','7 -4']],
'检查构造方法中的第二条赋值。参数 b 对应纵坐标。','构造与查询的方向要一致。两组不对称的输入可以确认两个字段都真的保存了各自的值。',s=>J(`Pixel p = new Pixel(in.nextInt(), in.nextInt());
System.out.println(p.getX() + " " + p.getY());`,'',s),'修复 Pixel 的构造方法，输入先横后纵'),
C('四个构造方法处理哪四种情况',
'准备组合这两种对象。矩形需要回答两个相互独立的问题，有没有给原点，有没有给宽高。二者都没有时，选无参入口，从坐标原点出发，宽高保持零。只给 Pixel 时保留这个点，宽高仍为零。只给两个整数时，它们表示宽和高，起点仍是 (0, 0)。|三项都给时，传入一个 Pixel，再跟两个整数。代码让 anchor 取得传入的引用，width 和 height 保存对应的尺寸。注意 ~new FrameBox(16, 60)~ 中的两个数并不是坐标。|四种入口都为 anchor 安排了一份点引用。这里假定调用者传入的点也确实存在，否则后续查询坐标前还得处理 null。',
T(['创建方式','原点','宽 × 高'],['new FrameBox()','(0, 0)','0 × 0'],['new FrameBox(p)','p','0 × 0'],['new FrameBox(16, 60)','(0, 0)','16 × 60'],['new FrameBox(p, 60, 48)','p','60 × 48']),
'要从 (18, 53) 出发并且宽 60、高 48，哪句合适？','new FrameBox(new Pixel(18, 53), 60, 48)','三项入口同时接住位置与尺寸。','new FrameBox(18, 53)','两个整数会被当成尺寸。','new FrameBox(new Pixel(18, 53))','这个入口没有给出宽高。','先想好位置需要的是不是一个完整的 Pixel。'),
R('保存旧点以后再移动，旧点去哪了',
'矩形提供的 ~topLeft()~ 交回 Pixel 引用，接着还能调用这个点的 ~getX()~。把连续调用拆成两行，就可以把当时的那个点留在局部变量里。|本例的 relocate 写成 ~anchor = new Pixel(x, y)~。它新建一个点，然后让矩形内部的 anchor 改指向它。先前保存的 old 仍然引用原来的点，旧点本身的坐标从未被写过。|下面为缩短阅读，只保留本次用到的构造方法。按顺序读出旧点的位置、新点的位置和面积，看看哪一项与移动无关。',
J(`FrameBox r = new FrameBox(16, 60);
Pixel old = r.topLeft();
r.relocate(24, 37);
System.out.println(old.getX() + " " + old.getY());
System.out.println(r.topLeft().getX() + " " + r.topLeft().getY());
System.out.println(r.area());`,'',point+'\n'+shortRect),
'0 0\n24 37\n960','old 保留原点。矩形换了位置，宽和高仍是 16 与 60。','两参构造把初始原点放在 (0, 0)。移动后旧引用不会自动跟着换目标。','先把 old 与 anchor 画成指向同一个点的两条线，再只改动 anchor。'),
F('完成矩形的移动与面积方法',
'已有 Pixel 类和矩形的宽、高、原点字段。主程序按宽、高创建矩形，再发出一条移动请求，最后打印新的横纵坐标与面积。请把 relocate 和 area 补正确。|需要注意移动目标是绝对坐标。relocate(5, 2) 表示新原点就在 (5, 2)。面积只取宽与高的乘积，不能把位置混进去。测试会出现原点为负数、某个边为零的矩形。',
shortRect.replace('anchor = new Pixel(x, y);','⟦anchor = new Pixel(y, x);¦anchor = new Pixel(x, y);⟧').replace('return width * height;', 'return ⟦width + height¦width * height⟧;'),
[['16 60 24 37','24 37 960'],['5 3 -2 0','-2 0 15'],['0 8 4 7','4 7 0']],
'relocate 要用参数的原顺序创建新点。area 只做 width * height。','位置与大小分别由不同字段保存。只要没有改动宽与高，移动几次都不影响面积。',s=>J(`FrameBox r = new FrameBox(in.nextInt(), in.nextInt());
r.relocate(in.nextInt(), in.nextInt());
Pixel p = r.topLeft();
System.out.println(p.getX() + " " + p.getY() + " " + r.area());`,'',point+'\n'+s),'完善 FrameBox，输入顺序为宽、高、新横坐标、新纵坐标'),
C('把三个类连成一条可以检查的调用路线',
'下方例程在 Main 中创建对象、安排调用和输出，Pixel 和 FrameBox 则各自独立成文件。为了避免重复三次输出代码，Main 里还写了一个小方法 show。它前面的 static 表示可以在同一个类的 main 里直接按名字调用，第三讲会具体展开。阅读时先看 main 选择了哪个构造，再看被调用的方法交回什么类型。|例如 ~poster.topLeft().getX()~。第一步向 FrameBox 询问原点，得到一个 Pixel。第二步向 Pixel 询问横坐标，得到一个 int。到这里再调用 getY 就行不通，因为这个整数没有点的方法。|检查综合题时，可以先单测 Pixel，再查 FrameBox 的面积，最后验证移动前后的原点。每次只核对一条关系，比从一长串输出直接猜错处更可靠。',
P('int x = poster.topLeft().getX();','Pixel p = poster.topLeft();\nint x = p.getX();',['把结果接着用','先保存中间结果']),
'若想得到纵坐标，应当把 getY() 接在哪个结果之后？','poster.topLeft()','这里得到的是 Pixel。','poster.area()','面积是整数，没有点的查询方法。','poster.topLeft().getX()','最后已经是横坐标整数。','沿着每一个点号，先问前一段交回的类型。')
],
[J(`Pixel corner = new Pixel(18, 53);
FrameBox poster = new FrameBox(corner, 60, 48);
FrameBox caption = new FrameBox(16, 60);
show(poster);
show(caption);
caption.relocate(24, 37);
show(caption);`,`static void show(FrameBox r) {
    System.out.println(r.area() + " " + r.topLeft().getX()
            + " " + r.topLeft().getY());
}`,'// file: Pixel.java\npublic '+point+'\n// file: FrameBox.java\npublic '+rect),'','2880 18 53\n960 0 0\n960 24 37',
[['corner =','第一个矩形','传入本例的原点 (18, 53) 和尺寸 60 × 48。'],['caption =','第二个矩形','只传尺寸，原点由构造方法安排。'],['caption.relocate','移动后再查','每行依次输出面积、横坐标、纵坐标。只有后两项改变。']],
['把 caption 移到 (24, 37) 后，哪项仍为 960？',['横坐标','纵坐标','面积'],2,'宽高没有被 relocate 改动。'],'在最后再调用一次 show(poster)。判断另一个矩形的原点和面积有没有受到影响。'],
['完成移动核对程序。输入旧原点、宽高和新原点。先保留旧点引用，再将矩形移动到新位置。第一行打印旧坐标，第二行打印新坐标，第三行打印移动后的面积。','六个整数，依次为 x、y、宽、高、新 x、新 y。坐标绝对值与宽高不超过 1000，宽高非负。坐标之间用一个空格。',
J(`Pixel start = new Pixel(in.nextInt(), in.nextInt());
FrameBox r = new FrameBox(start, in.nextInt(), in.nextInt());
Pixel old = r.topLeft();
r.relocate(in.nextInt(), in.nextInt());
Pixel now = ⟦old¦r.topLeft()⟧;
System.out.println(old.getX() + " " + old.getY());
System.out.println(now.getX() + " " + now.getY());
System.out.println(r.area());`,'',point+'\n'+rect.replace('anchor = new Pixel(x, y);','⟦// 替换原点¦anchor = new Pixel(x, y);⟧').replace('return width * height;', 'return ⟦width + height¦width * height⟧;')),
[['18 53 60 48 24 37','18 53\n24 37\n2880','保留旧点，移动后重新查询'],['0 0 16 60 24 37','0 0\n24 37\n960','本例的第二个矩形'],['-2 3 5 4 0 -7','-2 3\n0 -7\n20','负坐标不影响面积'],['2 1 0 9 2 1','2 1\n2 1\n0','零宽和同一位置']],
['relocate 的赋值左边应是矩形字段 anchor，右边是新的 Pixel。','移动之后再调用 r.topLeft() 取得 now，不能继续沿用 old。','面积就是宽与高相乘。旧点能保留，因为移动时没有修改旧点的字段。'],
['Pixel old = r.topLeft() 后，r.relocate 用 new 重新指定 anchor，old 会怎样？',['仍然指向原来的点','也会指向新点','一定变成 null'],0,'old 与 anchor 保存过相同的引用值，重新赋值只影响 anchor。']],
['说出从 Main 到 FrameBox 再到 Pixel 的一次完整查询，并解释移动如何影响结果。','Main 向矩形调用 topLeft，得到表示当时位置的 Pixel，再向该点调用 getX。relocate 给矩形的 anchor 换了一份新引用，重新查询将拿到新点，早先保存的旧点及矩形面积不变。',['能比较四个构造入口','能拆开连续方法调用','能说明移动为什么保留旧点和面积'],
[['anchor 是不是一定等于 (0, 0)？','本例用它命名矩形定位的角点，只有未指定位置的两个入口默认选用坐标原点。'],['调用 topLeft 就自动复制了点吗？','这里返回的是字段里存的引用值。是否另建对象要看方法实现，单凭 get 这个名字不能断定。']]],{project:true}
)

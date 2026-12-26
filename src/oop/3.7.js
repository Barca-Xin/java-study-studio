import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const point=`class Site {
    private double x, y;
    public Site(double x, double y) { this.x = x; this.y = y; }
    public double getX() { return x; }
    public double getY() { return y; }
    public void setX(double x) { this.x = x; }
    public void setY(double y) { this.y = y; }
}`
const basic=`class Beacon {
    private Site hub;
    private double radius;
    public Beacon(Site p, double r) { hub = p; radius = r; }
    public Beacon(double r) { hub = new Site(0, 0); radius = r; }
    public void relocate(double x, double y) { hub.setX(x); hub.setY(y); }
    public Site center() { return hub; }
    public double getRadius() { return radius; }
    public void setRadius(double r) { radius = r; }
}`
const full=basic.slice(0,-1)+`    public boolean contains(Site p) {
        double dx = p.getX() - hub.getX();
        double dy = p.getY() - hub.getY();
        return dx * dx + dy * dy <= radius * radius;
    }
    public double area() {
        return Math.PI * radius * radius;
    }
}`
export default teach('3.7',47,'通过信标定位练习 Site、Beacon 和 Main 三个类之间的调用，能用距离平方判断包含关系，区分移动圆心和改变半径，并检查共享可变点造成的影响。',
[
 ['圆心与半径 · Center and radius','圆心由一个 Site 对象表示，半径使用 double。圆心决定位置，半径决定大小。','Beacon c1 = new Beacon(new Site(1, 2), 3);'],
 ['平方距离 · Squared distance','两个横坐标之差的平方加上两个纵坐标之差的平方。与半径平方比较可以不求平方根。','double d2 = dx * dx + dy * dy;'],
 ['包含判断 · contains','本例询问点是否在圆盘内，边界也算在内。方法交回布尔值，不移动圆心或测试点。','return d2 <= radius * radius;'],
 ['共享的可变对象 · Shared mutable object','当两份引用指向同一个可修改的点时，通过任一条引用移动它，另一方也会看到改变。','Site before = c.center();\nc.relocate(5, 6);']
],
[
C('先移动一个点，找到圆内和圆外的分界',
'在一张仓库平面图上，信标发出的信号可近似看作一个圆盘。测试物件是否在覆盖范围内，可以看它距信标有多远。信标 c1 以 (1, 2) 为圆心，半径为 3。先看测试点 (4, 2)。两个点高度相同，水平方向刚好隔 3 格，所以点在圆周上。用滑块把横坐标从 4 变到 5，观察下方的包含判断。|如果测试点同时往右和往上走，就不能只看其中一个方向了。把两个方向的距离画成直角三角形的两条直角边，连接圆心到测试点的线段是斜边。根据勾股定理，斜边长度的平方等于两条直角边的平方之和。|本例把恰好落在圆周上的点也算作包含。图里还可以直接切换到圆心移动后的两次检查。先凭位置猜，再看看两个平方数怎样决定 true 或 false。',
T(['测试点相对圆心的变化','距离平方','半径为 3 时'],['横 3，纵 0','9','在边界上'],['横 1，纵 1','2','在圆内'],['横 5，纵 5','50','在圆外']),
'圆心 (1, 2)，半径 3。测试点 (4, 2) 的 contains 应当返回什么？','true，边界包含在内','距离平方等于半径平方。','false，因为必须严格小于','本题约定包含圆周。','无法判断，必须先开平方','两边都是非负距离，可以比较平方。','先比较 3 × 3 和 3 × 3。'),
R('信标的两种部署方式',
'本例把点的坐标改成 double，还提供 setX 和 setY，允许修改已有点。本例的 Beacon 有两种创建方式。~Beacon(Site p, double r)~ 沿用传进来的点，而 ~Beacon(double r)~ 负责自己创建一个 (0, 0) 的圆心。|先只读取位置和半径。center() 用来回答“这个信标设在哪个坐标”。这个方法先交回一个 Site，继续调用 getX 或 getY 才能拿到某个坐标。|下面保留本次要观察的代码。double 即使值恰好为整数，按这种方式输出仍然会带上 .0。',
J(`Beacon a = new Beacon(new Site(1, 2), 3);
Beacon b = new Beacon(4);
System.out.println(a.center().getX() + " " + a.getRadius());
System.out.println(b.center().getY() + " " + b.getRadius());`,'',point+'\n'+basic),
'1.0 3.0\n0.0 4.0','第一行查询 a 的横坐标和半径，第二行查询 b 的纵坐标和半径。b 的圆心来自单参数构造。','注意第一行问 x，第二行问 y。两个结果都是 double。','把 new Beacon(4) 展开成从 (0, 0) 开始、半径为 4 的圆。'),
F('把勾股定理翻译成代码',
'先独立实现一个比较方法。传入圆心的两个坐标、半径和测试点的两个坐标。~dx~ 与 ~dy~ 都可能是负数，自乘以后得到非负的平方量。本例先判断平方和是否大于半径平方，若大于就返回 false，否则返回 true。|输入保证半径非负，坐标与半径较小。这里可以直接返回小于等于的比较结果。特别注意 Java 的 ~^~ 表示按位异或，求平方可以写 ~dx * dx~。|试一组恰好落在边界的点，再试一个向左、向下移动的点。',
`static boolean inside(double cx, double cy, double r, double x, double y) {
    double dx = x - cx;
    double dy = y - cy;
    return ⟦dx + dy < r¦dx * dx + dy * dy <= r * r⟧;
}`,
[['1 2 3 4 2','true'],['5 6 3 6 7','true'],['5 6 3 10 11','false'],['5 6 3 1 2','false'],['0 0 5 -3 -4','true']],
'分别算两个差的平方再相加，右侧也要用半径的平方。边界使用 <=。','在这些坐标范围内，比较平方量省去了开平方，且两边保持了相同的量纲。',s=>J(`in.useLocale(java.util.Locale.ROOT);
System.out.println(inside(in.nextDouble(), in.nextDouble(), in.nextDouble(),
        in.nextDouble(), in.nextDouble()));`,s),'输入圆心 x、y，半径 r，测试点 x、y，输出包含判断'),
C('移动与缩放各会影响哪些结果',
'圆的面积是圆周率乘以半径的平方，可以写成 ~Math.PI * radius * radius~。圆心没有出现在公式里，所以移动 c1 的圆心，面积仍然和原来相同。相反，将 c2 半径从 4 调成 7，位置仍在原点，面积却从 16π 变成 49π。|下方把本例的两次操作分开列出。检查时要先看点号左边是谁。c1.relocate 不会顺带修改 c2 的半径，c2.setRadius 也不负责移动 c1。|核对输出时，让每行都带上图形代号。若一时看不清变化，先固定 c1 位置只改 c2 半径，再将两次输出逐列比较。',
T(['对象','操作前','操作后','面积变化'],['c1','(1, 2)，r = 3','(5, 6)，r = 3','9π → 9π'],['c2','(0, 0)，r = 4','(0, 0)，r = 7','16π → 49π']),
'只调用 c1.relocate(5, 6) 后，哪个结论可靠？','c1 面积保持不变','半径仍是 3。','所有点与圆心的距离保持不变','同一个固定测试点到新圆心的距离可能变了。','c2 的半径自动变为 7','必须另行调用 c2 的设置方法。','在面积公式里找一找圆心坐标。'),
R('圆心移动和上讲移动矩形的差别',
'第二讲的矩形用 ~anchor = new Pixel(x, y)~ 替换整个原点引用。这里的圆却调用 ~hub.setX(x)~ 和 ~hub.setY(y)~ 改动已有点的内部字段。两种做法都能把图形放到新位置，但曾经保存的旧引用会观察到不同现象。|下面 center 由调用者创建，圆的构造使用 hub = p，因此两边共享一个点。请先跟踪移动之后 center 的值，再看原先保存的 saved 是否仍然和 center 取得的点相同。|最后通过外面的引用再改一次 x，就能看到共享造成的双向影响。',
J(`Site center = new Site(1, 2);
Beacon c = new Beacon(center, 3);
Site saved = c.center();
c.relocate(5, 6);
System.out.println(center.getX() + " " + center.getY());
System.out.println(saved == c.center());
center.setX(9);
System.out.println(c.center().getX());`,'',point+'\n'+basic),
'5.0 6.0\ntrue\n9.0','relocate 在旧点上更新字段。center、saved、hub 始终指向同一个 Site，最后中心横坐标变成 9。','这里没有给 hub 赋另一份新引用，请看 relocate 里面的两次成员调用。','画一个点框，从 center、saved 和 hub 分别连到它。'),
F('让圆自己回答外面的点是否在内',
'前面写过一个静态方法，需要五个数才能完成判断。现在 Beacon 已经拥有圆心和半径，调用者只传入目标 Site 就行。把先前的计算搬进 contains，观察哪些量改为从自己已有的字段中取得。|本题先把圆心移到 (5, 6)，半径固定为 3。对面积相同但位置已经改变的圆，必须重新以当前的圆心计算差值。初稿错误地把测试点到坐标原点的距离当作目标距离。',
`public boolean contains(Site p) {
    double dx = ⟦p.getX()¦p.getX() - hub.getX()⟧;
    double dy = ⟦p.getY()¦p.getY() - hub.getY()⟧;
    return dx * dx + dy * dy ⟦<¦<=⟧ radius * radius;
}`,
[['6 7','true'],['10 11','false'],['8 6','true'],['0 0','false'],['5 6','true']],
'两个方向都要减去 hub 的对应坐标。最后让距离相等的情况也通过。','圆心和半径属于当前圆，测试点来自参数，方法内部把三者组织成一个布尔答案。',s=>J(`Beacon c = new Beacon(3);
c.relocate(5, 6);
System.out.println(c.contains(new Site(in.nextInt(), in.nextInt())));`,'',point+'\n'+basic.slice(0,-1)+s+'\n}'),'只写 Beacon 里的 contains，输入测试点的整数坐标'),
C('怎样挑几组点来检查一段几何代码',
'总试圆心本身不够。若忘了减去圆心坐标，只有在圆心不在原点时才容易暴露。若把小于等于写成小于，就必须用一个精确边界才能看见区别。若横纵坐标写反，再加一组横纵差别很大的点来核查。|本例判断的是较小数值。实际 double 运算遇到小数和边界时，还可能需要按测量精度另行定义误差策略。练习选择整数或可精确表示的简单数，关注判断本身。|最终把类的不同职责再核对一次。Site 负责保存和移动坐标，Beacon 负责面积与包含判断，Main 负责建立情形并显示结果。',
T(['圆心 (5, 6)，r = 3','应得结果','用来检查'],['(5, 6)','true','中心本身'],['(8, 6)','true','恰好在圆周上'],['(9, 6)','false','刚刚在外面'],['(0, 0)','false','是否误把坐标原点当圆心']),
'如果只有圆周上的点被误判，最值得先查哪里？','比较里是否遗漏等于','严格小于会把相等的平方量排除。','圆的面积打印了几位小数','contains 无须从显示出的面积倒推。','点的类名是否首字母大写','已能运行时，这不能解释恰好只错边界。','找出哪组输入让左右平方恰好相同。')
],
[J(`Beacon c1 = new Beacon(new Site(1.0, 2.0), 3.0);
Beacon c2 = new Beacon(4.0);
show("c1", c1);
show("c2", c2);
c1.relocate(5.0, 6.0);
c2.setRadius(7.0);
show("c1", c1);
show("c2", c2);
Site p1 = new Site(6.0, 7.0);
System.out.println(c1.contains(p1));
System.out.println(c1.contains(new Site(10.0, 11.0)));`,`static void show(String label, Beacon c) {
    System.out.printf(java.util.Locale.ROOT, "%s (%.1f, %.1f) r=%.1f area=%.2f%n",
            label, c.center().getX(), c.center().getY(), c.getRadius(), c.area());
}`,'// file: Site.java\npublic '+point+'\n// file: Beacon.java\npublic '+full),'','c1 (1.0, 2.0) r=3.0 area=28.27\nc2 (0.0, 0.0) r=4.0 area=50.27\nc1 (5.0, 6.0) r=3.0 area=28.27\nc2 (0.0, 0.0) r=7.0 area=153.94\ntrue\nfalse',
[['Beacon c1','两种构造','第一份指定圆心，第二份使用默认原点。show 把坐标、半径各显示一位小数，面积两位。'],['c1.relocate','分别修改','c1 移动，c2 改半径，检查变化的列。'],['c1.contains(p1)','观察移动后的位置','点 (6, 7) 到新圆心的距离平方为 2，点 (10, 11) 的为 50。']],
['把最后一个点换成 (8, 6)，最后一行将是什么？',['true','false','9.0'],0,'距离平方和 3 的平方相同，包含边界。'],'将 relocate 的内部写成 hub = new Site(x, y)。再在移动前保存 Site old = c1.center()，观察 old 的坐标是否仍然跟着改变。'],
['圆心最初在原点，按输入给定半径。将圆心移到指定位置，判断一个测试点是否被包含，圆周也算。最后打印移动后的面积，保留两位小数。','五个整数，依次为非负半径、新圆心 x、y、测试点 x、y。绝对值不超过 100。第一行布尔值，第二行面积。',
J(`Beacon c = new Beacon(in.nextInt());
c.relocate(in.nextInt(), in.nextInt());
Site p = new Site(in.nextInt(), in.nextInt());
System.out.println(c.contains(p));
System.out.printf(java.util.Locale.ROOT, "%.2f%n", c.area());`,'',point+'\n'+full.replace('p.getX() - hub.getX()', '⟦p.getX()¦p.getX() - hub.getX()⟧').replace('p.getY() - hub.getY()', '⟦p.getY()¦p.getY() - hub.getY()⟧').replace('<= radius','⟦<¦<=⟧ radius').replace('Math.PI * radius * radius','⟦Math.PI * radius¦Math.PI * radius * radius⟧')),
[['3 5 6 6 7','true\n28.27','本例圆内点'],['3 5 6 10 11','false\n28.27','本例圆外点'],['3 5 6 8 6','true\n28.27','边界必须包含'],['5 0 0 -3 -4','true\n78.54','斜向边界'],['0 1 1 1 1','true\n0.00','零半径的中心'],['7 -5 1 4 0','false\n153.94','远离坐标原点的圆']],
['求坐标差时分别使用目标点与当前圆心的 getX 和 getY。','把 dx * dx + dy * dy 与 radius * radius 比较，包含相等。','在 area 中用 Math.PI 乘两次半径。输出的两位小数已由 printf 指定。'],
['移动时调用 hub.setX 与 hub.setY，原先持有这个点的变量会怎样？',['只能看到旧坐标','能看到该点的新坐标','自动失效'],1,'这次修改了原来的共享点，不是给字段更换引用。']],
['结合本例两次移动，讲清新建原点和直接修改点的差别。','矩形的 relocate 让 anchor 指向新建的点，外部旧引用仍找到旧点。圆的 relocate 通过旧引用改动点里的两个字段，外部共享引用也能观察到变化。两者只改位置时面积都保持不变。',['能推演两种构造和两次修改','能用平方距离处理圆周边界','能说明共享点带来的影响'],
[['为什么不需要调用 Math.sqrt？','距离与半径都是非负数，比较大小时可以比较它们各自的平方。这样只需要横纵差的平方和。'],['怎样避免外部通过 center 改动圆心？','可在构造和查询时按需要创建独立的 Site 副本，或使用不可变点。只把字段标为 private 无法阻止已有引用修改同一个可变对象。']]],{project:true}
)

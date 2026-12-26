import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
import {swing} from './swing.js'
const line=`class LinePanel extends JPanel {
    @Override
    protected void paintComponent(Graphics g) {
        super.paintComponent(g);
        g.setColor(Color.RED);
        g.drawLine(50, 50, 100, 100);
    }
}`
const paint=`class MyDrawPanel extends JPanel {
    MyDrawPanel() {
        JLabel label = new JLabel("Paint Demo");
        label.setForeground(Color.WHITE);
        setBackground(Color.BLUE);
        add(label);
    }
    @Override
    protected void paintComponent(Graphics g) {
        super.paintComponent(g);
        g.setColor(Color.ORANGE);
        g.fillRect(20, 50, 100, 100);
    }
}`
export default teach('10.4',49,'从本例的红线和蓝底橙色矩形出发，重写 paintComponent，理解绘制回调、坐标方向和重绘。能通过真实图像像素核对矩形位置、宽高与背景。',
[
 ['绘制回调 · paintComponent','Swing 在需要画出组件时调用的方法。可在 JPanel 子类中重写它，根据当前状态绘制内容。','@Override\nprotected void paintComponent(Graphics g) { ... }'],
 ['绘图上下文 · Graphics','一次绘图使用的工具对象，带有当前颜色、可绘制区域等信息。使用 g 发出画线、画轮廓或填充命令。','g.setColor(Color.RED);\ng.drawLine(50, 50, 100, 100);'],
 ['请求重绘 · repaint','告诉界面系统这个区域需要更新，实际绘制由系统在合适的时机调度，可能合并多次请求。','panel.repaint();'],
 ['像素坐标 · Pixel coordinates','组件内部通常从左上角 (0, 0) 开始，横坐标向右增加，纵坐标向下增加。','g.fillRect(20, 50, 100, 100);']
],
[
C('把纸上的坐标系转成屏幕坐标',
'先把两个坐标系放在一起比较。图形课曾用纵坐标向上增加的数学画法，Swing 的组件坐标通常从左上角开始。往右走一格 x 增加，往下走一格 y 增加。坐标以当前绘制组件为参照，不是整个桌面的绝对位置。|本例有一条从 (50, 50) 到 (100, 100) 的红线。因为第二个点的 x 与 y 同时增加，所以视觉上向右下方延伸。画矩形时要再分清位置和尺寸，~fillRect(20, 50, 100, 100)~ 表示左上角在 (20, 50)，宽、高各为 100。|下面先用整数像素和默认的绘图状态实验。比如宽 100，从 x 为 20 那列开始，连续填到 119，120 已经是右侧第一列外部位置。',
T(['动作','坐标变化'],['向右 10 个单位','x 加 10'],['向下 10 个单位','y 加 10'],['把矩形整体上移 5','左上角 y 减 5'],['只把宽度增加 20','第三个实参加 20']),
'想把左上角 (20, 50) 的矩形向上移 10，尺寸不动，哪个调用符合？','g.fillRect(20, 40, 100, 100)','向上要减少 y。','g.fillRect(20, 60, 100, 100)','这会向下移动。','g.fillRect(10, 50, 100, 100)','这会向左移动。','先找第二个参数，再看屏幕上的 y 朝哪个方向增加。'),
R('让 Java 真正画出本例中的红线',
'本例让我们为面板写一份自己的绘制方法。JPanel 已经属于 JComponent 的后代，可以直接继承 JPanel，重写 protected void paintComponent(Graphics g)。最前面调用 ~super.paintComponent(g)~，让普通不透明面板先完成原有的背景绘制。|随后用 setColor 选红色，drawLine 接收两个端点。这里预览辅助方法会创建一张图像，让 Swing 把整个组件画在上面。~getRGB(x, y)~ 可以读取指定位置的实际颜色，与 Color.RED.getRGB() 或 Color.WHITE.getRGB() 比较。|请预测斜线中间的 (75, 75) 和远离它的 (10, 10) 是否符合颜色预期。运行后可直接看图。',
swing(`LinePanel panel = new LinePanel();
panel.setBackground(Color.WHITE);
BufferedImage image = preview(panel, 220, 150);
System.out.println(image.getRGB(75, 75) == Color.RED.getRGB());
System.out.println(image.getRGB(10, 10) == Color.WHITE.getRGB());`,line),
'true\ntrue','第一个位置落在红线中间，第二处保留面板背景。两条判断都读取了实际画布的像素。','第一个问题问红色，第二个问题问白色。两个判断的目标不同。','分别把坐标带入从 50 到 100 的斜线和远处白色背景。'),
F('把起点和终点写成一条水平线',
'下面要画一条从 (20, y) 到 (120, y) 的水平红线。参数 y 由输入提供。初稿把终点的 x 和 y 放反了，导致线条朝斜下方走。请只修绘制方法里的 drawLine 参数。|程序在 (70, y) 取一个中间像素，还在它正下方 (70, y + 1) 取一个对照像素。第一处应是红色，第二处应保持白色。线条使用默认的单像素绘制。|模板已经插入面板子类，不要在这个方法里反复创建新的窗口。',
`@Override
protected void paintComponent(Graphics g) {
    super.paintComponent(g);
    g.setColor(Color.RED);
    g.drawLine(20, y, ⟦y, 120¦120, y⟧);
}`,
[['40','true true'],['75','true true'],['16','true true']],
'参数顺序是 x1、y1、x2、y2。水平线的两个 y 应完全相同。','坐标和线宽都保持明确，两个相邻像素的不同颜色可以帮助定位线画到了哪里。',s=>swing(`Band p = new Band(y);
p.setBackground(Color.WHITE);
BufferedImage image = preview(p, 170, 125);
System.out.println((image.getRGB(70, y) == Color.RED.getRGB()) + " "
        + (image.getRGB(70, y + 1) == Color.WHITE.getRGB()));`,`class Band extends JPanel {
    private int y;
    Band(int y) { this.y = y; }
`+s+'\n}','int y = in.nextInt();','y','int y'),'只写 Band 里的绘制回调，输入纵坐标 10 到 90'),
C('为什么父类的绘制通常写在最前面',
'本例专门对比保留与注释掉 super.paintComponent 的结果。JPanel 通常由已安装的外观实现负责绘制不透明背景。若跳过这一步，只在小区域画一块橙色，其他区域可能留下之前的图像、未填充的底色，或产生与你预期不同的效果。|正常写法先调用父类，让组件完成基础绘制，再用 g 画自定义内容。若反过来先画橙色，再让不透明背景重画，就可能把自己的图案盖住。|面板上添加的 JLabel 仍是子组件。它有自己的绘制过程，标签文字能出现并不能单独证明整片背景已经正确处理。运行下一个例子时同时看矩形内部和远离矩形的位置。',
P('protected void paintComponent(Graphics g) {\n    super.paintComponent(g);\n    g.setColor(Color.ORANGE);\n    g.fillRect(20, 50, 100, 100);\n}','protected void paintComponent(Graphics g) {\n    g.setColor(Color.ORANGE);\n    g.fillRect(20, 50, 100, 100);\n    super.paintComponent(g);\n}',['先准备背景，再画图','后画的背景可能盖住矩形']),
'如果要验证蓝色背景真的画了出来，哪一处值得取样？','远离矩形和标签的一处空白区域','只有背景应该覆盖到那个位置。','矩形正中央','那里已经被橙色填充。','窗口外面的桌面','本次 Graphics 只负责相应组件区域。','避开所有自定义图形，再检查背景目标。'),
R('把蓝底、标签与橙色矩形叠在同一面板',
'本例创建 MyDrawPanel，构造时设置蓝色背景并加一个 Paint Demo 标签。绘制回调先让父类安排背景，再通过 ~g.fillRect(20, 50, 100, 100)~ 画出橙色区域。这里把标签前景设成白色，让它更容易辨认。|真实绘制时，从 (20, 50) 开始的 100 × 100 个填充位置，会覆盖到 (119, 149)。位于 (120, 100) 的像素已经越过右边界，应该仍是蓝色。|请核对这三个位置，前两项判断是否为橙色，最后一项检查蓝色。画面上看不清一格差异时，用像素测试更可靠。',
swing(`MyDrawPanel panel = new MyDrawPanel();
BufferedImage image = preview(panel, 300, 215);
System.out.println(image.getRGB(20, 50) == Color.ORANGE.getRGB());
System.out.println(image.getRGB(119, 149) == Color.ORANGE.getRGB());
System.out.println(image.getRGB(120, 100) == Color.BLUE.getRGB());`,paint),
'true\ntrue\ntrue','左上角和最后一列最后一行仍是橙色，右边再走一个像素就回到蓝底。','第三行问是否为蓝色，120 是填充区域之外的第一列。','从 20 开始数 100 个横坐标，最后是哪一个？'),
F('把位置和宽高放进对象字段',
'真实界面的矩形位置可能随输入改变。如果把每次使用的横坐标保存在面板字段 left，绘制时就能读取当前值。这个方法可能被系统重复调用，因此不要在里面顺便把 left 增加 10。否则仅仅把窗口遮住再露出来，图形也可能无缘无故移动。|本题把矩形的顶部固定在 30，宽 60、高 40。先取左上角像素，再取右下内部最后一格，最后检查右侧刚好在外的像素。请把错误的宽高次序与起点改回去。',
`class Block extends JPanel {
    private int left;
    Block(int x) { left = x; setBackground(Color.WHITE); }
    @Override
    protected void paintComponent(Graphics g) {
        super.paintComponent(g);
        g.setColor(Color.ORANGE);
        g.fillRect(⟦0, 30, 40, 60¦left, 30, 60, 40⟧);
    }
}`,
[['20','true true true'],['55','true true true'],['0','true true true']],
'第一项用已有字段 left，随后是 y、宽、高。右侧的最后一列为 left + 59。','相同画面状态可以被重新绘制多次，位置取自保存的字段，绘制本身无需修改状态。',s=>swing(`BufferedImage image = preview(new Block(x), 180, 115);
int orange = Color.ORANGE.getRGB();
System.out.println((image.getRGB(x, 30) == orange) + " "
        + (image.getRGB(x + 59, 69) == orange) + " "
        + (image.getRGB(x + 60, 40) == Color.WHITE.getRGB()));`,s,'int x = in.nextInt();','x','int x'),'输入 0 到 100 的横坐标，修复实际填充区域'),
C('改变状态以后，让谁再调用 paintComponent',
'当面板首次显示、尺寸或可见区域变化、按钮改变了图形参数，Swing 都可能需要重新绘制。应用可以在更新状态以后调用 repaint，请求系统在合适的时候重新画。它并不承诺每一次请求都会同步、单独地立刻执行一遍。|绘制回调里的 Graphics 由 Swing 提供，正常业务代码不需要自己发明一份来直接调用 paintComponent。也不要把这次收到的 g 存起来以后再画。这里课堂预览额外建立画布，是为了把真实绘制保存成图像供核对。|一个可靠的思路是，事件发生时改字段并请求重绘，实际画面由绘制函数根据当前字段恢复。这样重绘次数不同也不会改变业务数据。',
T(['发生的动作','安排在哪'],['按钮要求矩形向右移','动作处理里修改横坐标'],['通知界面需要更新','修改后调用 repaint()'],['根据坐标填橙色块','paintComponent(Graphics g)'],['先完成面板背景','绘制回调开头调用 super.paintComponent(g)']),
'点击一次要求右移 10，哪种做法比较可靠？','在动作里给 x 加 10，然后请求 repaint','绘制回调只读取已有的 x。','每执行一次 paintComponent 就给 x 加 10','系统可能因为多种原因重新绘制，移动次数会失控。','只修改按钮文字','这没有改变负责位置的字段。','把数据变更与把已有数据画出来分开。')
],
[swing(`MyDrawPanel p = new MyDrawPanel();
BufferedImage image = preview(p, 300, 260);
System.out.println(p.getComponentCount());
System.out.println(image.getRGB(60, 80) == Color.ORANGE.getRGB());
System.out.println(image.getRGB(220, 200) == Color.BLUE.getRGB());`,paint),'','1\ntrue\ntrue',
[['new MyDrawPanel','面板本身','构造中加入一个标签，并给背景设为蓝色。'],['super.paintComponent','先完成基础绘制','默认不透明 JPanel 先用背景色准备自己的区域。'],['fillRect','再画本例的橙色矩形','起点 (20, 50)，宽高都是 100，图像和像素检查来自同一次绘制。']],
['将矩形横坐标从 20 改成 100，原来 (60, 80) 处的橙色判断会怎样？',['仍为 true','变成 false','变成整数 100'],1,'新起点已经在 60 右边，原位置露出背景。'],'先把 super.paintComponent(g) 注释掉，展开预览核对蓝底是否还在。恢复以后再移动矩形，比较两次的像素检查。'],
['完成一块可定位的画布。输入矩形左上角 x、y。白色底图上绘制橙色实心矩形，宽为 80，高为 45。保留四处取样代码。提交时工具还会独立检查画布上每个像素，指出第一处不符合要求的位置。','输入 x（10 至 120）与 y（10 至 70）。输出四行布尔值，正确图像应全部为 true。预览中还应看见橙色实心区域。',
swing(`BufferedImage image = preview(new Card(x, y), 240, 150);
int filled = Color.ORANGE.getRGB(), bg = Color.WHITE.getRGB();
System.out.println(image.getRGB(x, y) == filled);
System.out.println(image.getRGB(x + 79, y + 44) == filled);
System.out.println(image.getRGB(x + 80, y + 10) == bg);
System.out.println(image.getRGB(x + 10, y + 45) == bg);`,`class Card extends JPanel {
    private int x, y;
    Card(int x, int y) {
        this.x = x;
        this.y = y;
        setBackground(Color.WHITE);
    }
    @Override
    protected void paintComponent(Graphics g) {
        super.paintComponent(g);
        g.setColor(Color.⟦BLUE¦ORANGE⟧);
        g.⟦drawRect(y, x, 45, 80)¦fillRect(x, y, 80, 45)⟧;
    }
}`,'int x = in.nextInt(), y = in.nextInt();','x, y','int x, int y'),
[['20 50','true\ntrue\ntrue\ntrue','普通起点'],['120 70','true\ntrue\ntrue\ntrue','靠近右下方'],['10 10','true\ntrue\ntrue\ntrue','横纵坐标相同时也要核对宽高'],['93 26','true\ntrue\ntrue\ntrue','不对称位置']],
['找到 Card 的 paintComponent，保留父类背景绘制。','设置 Color.ORANGE。drawRect 只画外框，题中要用 fillRect。','按 x、y、80、45 的顺序传入位置与宽高。用预览和像素核对，不要改动检查代码。'],
['在这里 y 从 40 变成 60，而其他绘图参数不动，矩形怎样移动？',['向上 20','向右 20','向下 20'],2,'屏幕坐标默认从左上角开始，纵坐标向下增大。']],
['用这份矩形绘制解释为什么要先调用 super、再设置颜色和填充，为什么更新位置不应写在绘制回调里。','先让 JPanel 完成默认背景绘制，再让自定义图形覆盖需要的像素。系统可能重复请求绘制，坐标应由事件处理或其他状态更新动作决定，回调只根据现有状态重新生成画面。',['能辨认起点、宽高与两个端点','能画出本例的红线与蓝底矩形','能用真实像素核对内外边界'],
[['为什么用 fillRect 而不用 drawRect？','fillRect 填充内部区域。drawRect 画矩形轮廓，边界像素的规则也与填充区域不同。'],['preview 是 Java 标准方法吗？','它由课程程序另外提供，内部用 BufferedImage 和 Swing 的绘制能力得到 PNG。正常窗口由 Swing 安排显示，改完状态通常调用 repaint。']]],{previewFile:true}
)

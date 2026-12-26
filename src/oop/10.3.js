import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
import {swing} from './swing.js'
const flow=`JPanel panel = new JPanel(new FlowLayout(FlowLayout.LEFT, 8, 8));
for (int i = 1; i < 5; ++i) {
    JButton b = new JButton("任务 " + i);
    b.setPreferredSize(new Dimension(88, 32));
    panel.add(b);
}`
const nested=`JPanel root = new JPanel(new FlowLayout(FlowLayout.LEFT, 12, 12));
JButton resume = new JButton("继续");
resume.setPreferredSize(new Dimension(90, 36));
root.add(resume);
JPanel group = new JPanel(new GridLayout(2, 2, 20, 10));
group.setBackground(new Color(44, 86, 177));
group.setPreferredSize(new Dimension(220, 110));
for (int i = 1; i < 5; ++i) group.add(new JButton("B" + i));
root.add(group);`
export default teach('10.3',46,'实际运行 BorderLayout、FlowLayout 和 GridLayout，能从本例的四个按钮推导换行与网格尺寸。会用面板分组，正确设置文字颜色、背景、字体并比较不同窗口宽度。',
[
 ['布局管理器 · Layout manager','由容器使用的一组排布规则，根据可用空间、子组件与偏好尺寸决定组件的位置和大小。','panel.setLayout(new FlowLayout(FlowLayout.LEFT));'],
 ['边界布局 · BorderLayout','通常划分上、下、左、右与中央五个区域。每个区域放一个直接组件，也可以在区域里放面板继续分组。','root.add(bar, BorderLayout.NORTH);'],
 ['流式布局 · FlowLayout','按添加的顺序逐个排列组件，当前行放不下时换到下一行，还可以调整水平对齐和间距。','new FlowLayout(FlowLayout.CENTER, 10, 8)'],
 ['网格布局 · GridLayout','把容器的区域分成等大的格子，按顺序安排每一项。可以指定行列和水平、垂直间距。','new GridLayout(2, 2, 20, 10)']
],
[
C('为什么唯一的按钮会铺满内容区',
'上一节把一个按钮直接交给 JFrame。内容区通常使用 BorderLayout，在没有另给区域时，普通添加会把按钮放在中央。上、下、左、右没有其他内容，中央就能取得大部分空间。|如果你想要的是一行自然宽度的按钮，应该先考虑容器采用的布局规则。FlowLayout 会参考每个按钮想要的尺寸，依次排列，过宽时换行。GridLayout 则在给定空间里划分等大的格子。|本例把三种管理器放在一起。请先看你的要求是“标题在上、内容在中”“自然排成一行”还是“每一格同样大”。确定所要的关系，再选择布局。',
T(['希望看到的关系','合适的起点'],['上面工具栏，中央放主要资料','BorderLayout'],['若干按钮从左到右，不够就换行','FlowLayout'],['四个选择排成两行两列的等大格子','GridLayout']),
'四个操作入口必须等大，排列成两行两列，哪种布局最直接？','GridLayout(2, 2)','它会将容器划分成等大的格子。','只设置窗口标题','标题不负责内容排布。','只把四个按钮全部放在 BorderLayout.CENTER','同一区域应由一个组件负责，多项可以先组成一个面板。','先问尺寸是否要全部相同。'),
R('把本例的四个按钮换成可以算清的尺寸',
'本例循环构造 “任务 1”到“任务 4”。为了在不同 JDK 字体下都能准确判断何时换行，这里给每个按钮一个明确的偏好尺寸，宽 88、高 32。流式布局采用左对齐，水平间距为 8，纵向间距也为 8。|面板宽 240。两只按钮连同间距可以放下，第三只若继续排在右边就超过可用空间。doLayout 要求容器立刻按当前尺寸完成一次排布。|程序通过 getY 比较每个按钮的上边在什么位置。只需判断第一和第二个是否同一高度、第三个是否在下一行。验证后查看画面，试着把四个按钮分别认出来。',
swing(flow+`
panel.setSize(240, 104);
panel.doLayout();
System.out.println(panel.getComponentCount());
System.out.println(panel.getComponent(0).getY() == panel.getComponent(1).getY());
System.out.println(panel.getComponent(2).getY() > panel.getComponent(0).getY());
preview(panel, 240, 104);`),
'4\ntrue\ntrue','四个按钮都已加入。根据宽度与水平间距，每行能放两项，第三项移到下一行。','比较的是按钮实际 y 坐标，同行时相同，下一行时更大。','先算三个 88 加上至少两份 8 是否能挤进 240。'),
F('让操作按钮按添加顺序进入一个网格',
'本例给出 ~new GridLayout(2, 2, 20, 10)~。前两个数字指两行两列，第三个参数规定水平相邻格之间留 20，第四个规定上下之间留 10。下面使用没有额外内边距的 220 × 110 面板。|先减掉中间的一道水平空隙，剩下 200 平分给两列，每格宽度 100。同样地，110 减 10 再分给两行，每格高度 50。请把初稿的一行四列修改成这份要求，验证实际按钮得到的尺寸。|输入是按钮标题的开头，后面再拼接序号，和排布无关。',
`JPanel group = new JPanel(new GridLayout(⟦1, 4¦2, 2⟧, 20, 10));
for (int i = 1; i < 5; ++i) {
    group.add(new JButton(prefix + i));
}
group.setSize(220, 110);
group.doLayout();
System.out.println(group.getComponent(0).getWidth());
System.out.println(group.getComponent(0).getHeight());
System.out.println(group.getComponent(2).getY());`,
[['B','100\n50\n60'],['A','100\n50\n60']],
'前两个参数改成 2, 2。第三个按钮进入第二行，y 等于第一行高度 50 加间距 10。','行列与间隙各自负责不同方向的空间。改变按钮标题以后，网格尺寸仍按容器大小分配。',s=>swing(s+'\npreview(group, 220, 110);','','String prefix = in.next();','prefix','String prefix'),'输入按钮前缀，调整网格布局并核对实际尺寸'),
C('文字颜色、背景颜色和字体分别设置',
'本例用一个“继续”按钮试样式。~setForeground~ 配前景，常影响文字颜色。~setBackground~ 给出背景颜色。Color.BLUE 是预设蓝，~new Color(255, 0, 0)~ 按红绿蓝三个通道建立红色，每个通道在这里可从 0 取到 255。|Font 的构造接收字体名称、样式和字号。Font.SERIF 是逻辑字体名称，ITALIC 表示斜体，BOLD 表示粗体，PLAIN 表示常规。字号使用排版点数，屏幕显示还受缩放和字体影响。|不同系统的 Swing 外观可能对按钮背景做渐变或其他绘制。要检查属性可先读取 getForeground 和 getFont，再看最终图像。课程例程用较柔和的背景与深色文字，另一组醒目的设置也列在下面供对照。',
P('b.setBackground(Color.BLUE);\nb.setForeground(new Color(255, 0, 0));\nb.setFont(new Font(Font.SERIF, Font.ITALIC, 40));','b.setBackground(new Color(226, 236, 255));\nb.setForeground(new Color(32, 63, 117));\nb.setFont(new Font(Font.DIALOG, Font.BOLD, 16));',['本例的颜色与大号斜体','练习中的日常按钮']),
'希望改变按钮上文字的颜色，优先调整哪个属性？','setForeground','前景通常用于控件文字。','setBackground','那主要影响背景区域。','setLayout','布局管理器负责子组件排布。','把文字看作背景前方显示的内容。'),
R('外层允许换行，内部四个按钮保持一起',
'先把下面的面板分两层阅读。灰色窗口里，有一个“继续”按钮和一个蓝色面板。面板里面再放四个按钮。外层采用流式布局，面板自己使用网格布局。|请在心里分别数两次。外层只需要安排 继续 和整个 group 这两个直接子项。group 才负责 B1 到 B4。窗口变窄时，流式布局可以把 group 作为整体移到下一行，内部四个按钮仍然按两行两列排。|这里给 group 明确的偏好尺寸，并在预览时递归安排内部布局。最后检查第四项的实际标题。',
swing(nested+`
System.out.println(root.getComponentCount());
System.out.println(group.getComponentCount());
JButton last = (JButton) group.getComponent(3);
System.out.println(last.getText());
preview(root, 410, 170);`),
'2\n4\nB4','外层两个直接子项，网格里有四个，第 3 号下标对应第四只按钮 B4。','不要把网格内的四项再次加到 root 的直接计数里。','分别数 root.add 和 group.add 在运行时执行的次数。'),
F('改变颜色与字号，不改变排布',
'主程序接收一个介于 12 和 24 的整数字号。请让按钮文字使用红色通道值 32、绿色 63、蓝色 117 的颜色，字体改成输入指定的粗体。程序会读取三个颜色通道、字号与粗体状态来核对。|这次不依赖观察屏幕上的微小色差。颜色和字体本身也都是可以查询的对象，先检查设置有没有真正写入，再去看显示效果，能分清是代码指定错误还是界面外观进行了额外绘制。',
`JButton b = new JButton("继续");
b.setForeground(new Color(⟦117, 63, 32¦32, 63, 117⟧));
b.setFont(new Font(Font.DIALOG, Font.⟦PLAIN, 14¦BOLD, size⟧));
Color c = b.getForeground();
System.out.println(c.getRed() + " " + c.getGreen() + " " + c.getBlue());
System.out.println(b.getFont().getSize() + " " + b.getFont().isBold());`,
[['16','32 63 117\n16 true'],['22','32 63 117\n22 true']],
'颜色构造按 R、G、B 顺序。字体中间参数用 Font.BOLD，最后一项使用变量 size。','颜色与字号作为控件属性独立保存。布局管理器仍然可以参考字体变化后的偏好尺寸。',s=>swing(s+'\nJPanel p = new JPanel();\np.add(b);\npreview(p, 240, 80);','','int size = in.nextInt();','size','int size'),'输入一个字号，修改按钮的前景颜色和字体'),
C('窗口变窄时，先确认谁负责哪一块',
'一个实际窗口通常不只用一种布局。可以让最外层 BorderLayout 将标题区放在 NORTH，中央是主内容面板，SOUTH 留一条操作栏。操作栏内部再用 FlowLayout 靠右放按钮，主面板里还可以放 GridLayout。|BorderLayout 的五块区域并不限制整扇窗口最多只能有五个可见控件。每个区域都可以放一个继续装组件的面板，这正是面板体现的层次组织。|改变容器的尺寸时，布局管理器会按相应规则重新安排。想让一组控件永远一起移动，先把它们交给同一个内部面板。需要手动画图的位置则要参考当前画布的大小，下一节会单独处理坐标。',
T(['想保留的关系','谁来负责'],['工具栏总在最上方','外层 BorderLayout 的 NORTH'],['工具栏中的按钮从左排到右','内部 FlowLayout'],['四个操作始终组成同一组','内部面板与 GridLayout'],['空余区域随窗口放大','BorderLayout 的 CENTER']),
'标题、四个网格按钮、一条操作栏共六个控件，为什么仍能使用 BorderLayout？','把四个按钮先放进一个子面板，再把面板放入中央','外层只看直接加入各区域的组件。','因为 BorderLayout 自动创建第六个区域','常用区域仍为五个。','因为按钮无需加入任何容器','控件仍然需要明确的包含关系。','先画出各区域，再把内部的网格画进中央面板。')
],
[swing(nested+`
resume.setForeground(new Color(32, 63, 117));
resume.setFont(new Font(Font.DIALOG, Font.BOLD, 16));
preview(root, width, 215);
System.out.println(root.getComponentCount() + " " + group.getComponentCount());
System.out.println(group.getY() > resume.getY() ? "换行" : "同一行");`,'','int width = in.nextInt();','width','int width'),'410','2 4\n同一行',
[['new FlowLayout','外部是流式','继续 和整组四个按钮作为两个整体排列。'],['new GridLayout','内部是网格','保留示例的两行两列和 20、10 两个间隔。'],['preview(root','使用真实宽度','给不同宽度运行，查看 group 是否整体进入下一行。']],
['若把输入从 410 缩成 280，内部四个按钮会变成外层独立的四项吗？',['会，改成四行','不会，group 整体换行','会自动减少两个按钮'],1,'容器层级没有变化，变化的是 group 在外层布局中的位置。'],'分别使用 410、280 两种宽度运行并展开预览，比较按钮组上的蓝色间隙与整体位置。'],
['完成分组按钮面板。外层为左对齐 FlowLayout，先放一只宽 90 高 36 的 继续 按钮，再放偏好尺寸为 220 × 110 的网格面板。四个按钮 B1 到 B4 只加入该面板。输出两层子项数量与网格第一项的实际尺寸。','输入面板预览宽度，取 280 至 500。第一行外层数量与网格数量，第二行第一格宽与高。网格为两行两列，横向间距 20、纵向间距 10。',
swing(nested.replace('GridLayout(2, 2, 20, 10)','GridLayout(⟦1, 4, 0, 0¦2, 2, 20, 10⟧)').replace('group.add(new JButton','⟦root¦group⟧.add(new JButton')+`
preview(root, width, 215);
System.out.println(root.getComponentCount() + " " + group.getComponentCount());
if (group.getComponentCount() > 0) {
    java.awt.Component first = group.getComponent(0);
    System.out.println(first.getWidth() + " " + first.getHeight());
}`,'','int width = in.nextInt();','width','int width'),
[['410','2 4\n100 50','两层组件数量、网格间距'],['280','2 4\n100 50','整体换行不改变网格'],['500','2 4\n100 50','空间充裕时仍然分组']],
['GridLayout 的四个构造参数顺序为行、列、水平间距、垂直间距。','循环里的四次 add 交给 group，不是外面的 root。','root 只接收 继续 与 group。预览代码完成布局后再查询第一格的实际尺寸。'],
['本例中四个按钮能一起移到下一行，决定这一点的最重要安排是什么？',['它们被同一个 panel 作为整体带入外层布局','把所有按钮都设置为红色','按钮文字相同'],0,'外层管理器只负责安排直接子组件。']],
['结合一个 继续 和内部四个按钮，说明两层布局怎样分别发挥作用。','外层 FlowLayout 依据可用宽度安置 继续 与整块面板。内部 GridLayout 独立将四项排成等大的两行两列。改变外层宽度时，面板可以整体换行，内部仍保持网格。',['能比较三种常用布局','能计算网格大小和间距','能把颜色与字体设置到正确组件'],
[['为什么改了 setSize 后按钮实际大小还有变化？','当组件交给布局管理器后，容器布局可能根据偏好尺寸与可用空间重新分配大小。应从管理器的规则开始调整。'],['GridLayout 中给四个按钮设置不同偏好尺寸，最后仍一样大吗？','在同一份实际布局里网格会把它们放入等大格子。偏好尺寸可能影响整体偏好大小，但格子仍按布局规则分配。']]],{previewFile:true}
)

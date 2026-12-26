import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
import {swing} from './swing.js'
const menu=`JMenuBar bar = new JMenuBar();
JMenu file = new JMenu("File");
file.add(new JMenuItem("Load"));
file.add(new JMenuItem("Export"));
bar.add(file);
bar.add(new JMenu("Help"));
f.setJMenuBar(bar);`
const frame=body=>`JFrame f = new JFrame("任务控制台");
try {
    f.setDefaultCloseOperation(JFrame.DISPOSE_ON_CLOSE);
${body.split('\n').map(l=>'    '+l).join('\n')}
} finally {
    f.dispose();
}`
export default teach('10.2',42,'按要求创建 JFrame 主窗口，配置标题、尺寸、位置、菜单与关闭方式。能让按钮进入内容区，通过一次真实的按钮动作观察界面状态改变，并分清显示、布局和事件处理的职责。',
[
 ['顶层容器 · JFrame','桌面主窗口，可以有标题、菜单栏和内容区域。普通的 Swing 控件主要加入其内容区域。','JFrame f = new JFrame("任务控制台");'],
 ['内容面板 · Content pane','窗口用来承载普通组件的区域。通过 f.add 添加普通组件时，JFrame 通常会把操作转交给内容区。','f.getContentPane().add(button);'],
 ['菜单栏 · JMenuBar','用于承载菜单。菜单中再加入具体的菜单项，最后把菜单栏交给窗口。','JMenuBar bar = new JMenuBar();\nf.setJMenuBar(bar);'],
 ['关闭操作 · Close operation','规定用户关闭窗口时采取的动作。独立程序退出和只释放当前窗口应按实际用途选择。','f.setDefaultCloseOperation(JFrame.DISPOSE_ON_CLOSE);']
],
[
C('先看一扇空窗口有哪些部分',
'本例把窗口拆成标题栏、图标、最小化与关闭等窗口按钮、可选菜单栏以及内容区。一个 JFrame 是可以独立存在的顶层容器。标题栏等装饰通常由桌面环境参与绘制，内容区则用来放自己的 Swing 组件。|本例先创建标题为 任务控制台 的窗口，设置宽 480、高 320，再处理关闭方式，最后调用 setVisible(true)。写在最后便于先把内容安装好再让用户看到。窗口外部尺寸还可能包含边框、标题栏等，所以里面能用的面积不一定正好是 480 乘 320。|本工具的评测程序会真实创建窗口对象，但不让它弹出抢走操作焦点。下面的课堂例子预览内部组件，随包的独立窗口工程才会实际显示桌面窗口。',
`// 独立窗口中的关键动作，放到事件派发线程执行
JFrame f = new JFrame("任务控制台");
f.setSize(480, 320);
f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
f.setVisible(true);`,
'主窗口已经创建并设置了尺寸，哪一步明确请求把它显示给用户？','f.setVisible(true)','创建与配置完成后还要请求显示。','f.setSize(480, 320)','这里只是设置尺寸。','new JButton("运行")','按钮对象也要安装到容器中才会出现在窗口里。','找出与“可见”含义相同的方法名。'),
R('只创建一个窗口，先核对标题和内容区',
'下面创建一份真实 JFrame，设置本例的尺寸，在窗口内容区加入文本为 运行 的 JButton。完成后通过 getTitle、getWidth 和 getHeight 核对窗口属性，再询问内容区有多少直接子组件。|代码使用 ~try ... finally~ 保证这次观察之后调用 dispose 释放窗口。因为是自动练习，不需要用户手动点关闭，也不用 EXIT_ON_CLOSE 去结束别的任务。预览只呈现内容区，不包含系统的标题栏。|观察输出时，最后一项统计的是 ~f.getContentPane()~ 内部的直接控件数。JFrame 自己还有管理标题与内容的内部结构，所以不要把两个层级混为一谈。',
swing(frame(`f.setSize(480, 320);
f.add(new JButton("运行"));
System.out.println(f.getTitle());
System.out.println(f.getWidth() + " " + f.getHeight());
System.out.println(f.getContentPane().getComponentCount());
preview((JComponent) f.getContentPane(), 400, 110);`)),
'任务控制台\n480 320\n1','外层标题和尺寸来自窗口本身。内容区只增加一个按钮。预览为了节省课堂空间单独采用较小的高度。','getWidth 与 getHeight 读取窗口设定，不是最后一行的预览尺寸。','分别圈出两处数字，一处设置外层窗口，一处只决定预览画布。'),
F('给空窗口加一个真正可见的按钮',
'初稿已经通过 new 创建按钮，按钮也有文字，但内容区目前没有接收它。请补上窗口标题和按钮安装动作，让程序报告“练习窗口”、一个内容组件和实际输入的按钮文字。|窗口由外层代码建立，名字是 f。只改这几条组装语句，末尾辅助代码会在释放之前绘制内容区。~f.add(b)~ 是本例的简写，相当于把普通组件交给内容区。',
`f.setTitle("⟦窗口¦练习窗口⟧");
JButton b = new JButton(text);
⟦// 将按钮放进内容区¦f.add(b);⟧
System.out.println(f.getTitle());
System.out.println(f.getContentPane().getComponentCount());
System.out.println(b.getText());`,
[['运行','练习窗口\n1\n运行'],['确认','练习窗口\n1\n确认']],
'使用 f.setTitle("练习窗口") 和 f.add(b)。按钮上显示的 text 已由输入传入。','一个已经有文字的 JButton 在加入内容区后，才会参与显示与布局。',s=>swing(frame(s+'\npreview((JComponent) f.getContentPane(), 340, 95);'),'','String text = in.next();','text','String text'),'使用已创建的 JFrame f，输入按钮文字'),
C('窗口关闭与整个程序退出是一回事吗',
'本例的独立演示只有一扇主窗口，使用 JFrame.EXIT_ON_CLOSE，关闭它时应用按退出策略结束。若你正在写一个有其他功能的程序，关闭其中一份资料窗口未必意味着所有工作都要结束。|DISPOSE_ON_CLOSE 的含义是处理关闭请求时释放这扇窗口。HIDE_ON_CLOSE 侧重于把它藏起来，资源与对象还可能保留。主动执行 dispose() 也可以明确结束这份窗口的使用。|另一种常见的组织方式是 ~class MyWindow extends JFrame~。可以把创建主窗口的各项设置收在构造方法里。~super("课程")~ 调用父类构造设置标题，随后也可以使用 setTitle 更新。先前的继承与构造知识在这里都有直接用途。',
T(['操作','本例所表达的意图'],['setLocation(600, 300)','给出桌面上的窗口位置'],['setSize(480, 320)','设置窗口尺寸'],['setLocationRelativeTo(null)','常用来将窗口居中'],['setVisible(true)','请求显示'],['dispose()','释放窗口相关资源']),
'只是临时录入一条资料，主应用应继续工作，适合哪项结束动作？','让临时窗口 dispose','只结束当前临时任务，保留主界面的工作。','对整个应用请求退出','会中断其他仍需继续的功能。','创建另一个相同窗口','没有处理先前的窗口。','先问用户想关闭的是这份任务还是整个应用。'),
R('把菜单项放进正确的那一层',
'本例建立 File 与 Help 两个菜单，File 里放 Load 和 Export。我们保留英文控件文字以便对照，分别表示文件、帮助、载入、导出。|先 new 菜单栏 bar，再创建菜单 file，将两个 JMenuItem 加进 file。接着把 file 和 Help 加进 bar，最后用 setJMenuBar 把整个菜单栏交给窗口。|请分清 getMenuCount 在数顶层菜单，getItemCount 在数 File 内部的菜单项。它们不是内容区中普通按钮的数量。预览使用真实的窗口根面板，菜单项只有展开时才能看见。',
swing(frame(menu+`
f.add(new JLabel("课程资料", JLabel.CENTER));
System.out.println(f.getJMenuBar().getMenuCount());
System.out.println(file.getItemCount());
System.out.println(file.getItem(1).getText());
preview(f.getRootPane(), 400, 135);`)),
'2\n2\nExport','两个顶层菜单，File 中有两个操作，下标为 1 的是第二个菜单项 Export。','File 的两个操作都归属于它自己。Help 是另一个顶层菜单。','为 bar 和 file 各列出调用 add 时给它们的对象。'),
F('让按钮接收一次真实的点击动作',
'按钮即使出现在面板上，也不会自动知道点击时要做什么。这里先做一个最小实验，看看一条操作怎样真的改变界面。addActionListener 把处理逻辑登记给按钮，~e -> ...~ 可以先读成“发生这次动作时，去执行右边的操作”。|本题使用 doClick(0) 让按钮真实触发一次动作，避免等待人工点击。初稿的处理仍把标签改成“待确认”。请改为“已确认 姓名”。|末尾输出 label.getText()，代表点击后的真实组件状态。在独立窗口中，使用者可以亲手点击，无需写 doClick。',
`JLabel label = new JLabel("待确认");
JButton button = new JButton("确认");
button.addActionListener(e -> label.setText(⟦"待确认"¦"已确认 " + name⟧));
button.doClick(0);
System.out.println(label.getText());`,
[['Alice','已确认 Alice'],['陈','已确认 陈']],
'在 label.setText 里把指定文字与 name 拼起来。监听器登记后才能收到这次点击。','按钮和标签是不同的组件。监听器收到动作时修改标签，随后读取到更新结果。',s=>swing(s+'\nJPanel p = new JPanel();\np.add(label);\np.add(button);\npreview(p, 330, 70);','','String name = in.next();','name','String name'),'输入姓名，补全按钮点击后对标签文字的修改'),
C('按钮占满窗口和点击没有反应，应该分别查哪里',
'当直接把唯一按钮添加到 JFrame 的内容区时，默认的 BorderLayout 通常把它放在中央。没有其他区域占用空间，中央就会得到大块可用区域。按钮因此可能显得过大。这里实际上已经有默认布局规则在工作。|若希望按钮保持合适的大小并按顺序排开，可以换成 FlowLayout，或者把按钮加入一个有自己布局的面板。下一节会比较这些情况。|而点击后没有预期结果，是另一条问题路线。先检查是否已对这个按钮添加监听器、处理器修改的是否为画面上那份组件。改变窗口大小不会自动给按钮增加动作。',
T(['看到的现象','优先检查'],['标题对了却没有按钮','是否 add 到实际显示的容器'],['一个按钮几乎占满区域','内容区当前的布局管理器'],['点按钮不更新姓名','事件处理与被更新的目标'],['关闭后任务仍留在后台','关闭策略与窗口释放']),
'按钮已经显示且大小合适，点击却没有改变标签，最有价值的检查是什么？','监听器是否连接到该按钮并修改了目标标签','当前主要问题发生在动作以后。','再加一个同名按钮','把同名对象加进来只会更难追踪。','只改 setSize','尺寸设置无法安排业务响应。','把外观、布局和行为重新分成三列。')
],
[swing(frame(`f.setTitle("工具窗口");
f.setSize(480, 320);
f.setLocation(600, 300);
`+menu+`
JButton b = new JButton("运行");
f.add(b);
System.out.println(f.getTitle());
System.out.println(bar.getMenuCount() + " " + file.getItemCount());
System.out.println(b.getText());
preview(f.getRootPane(), 400, 170);`)),'','工具窗口\n2 2\n运行',
[['f.setTitle','窗口配置','标题、尺寸和位置属于 JFrame。评测中窗口保持隐藏。'],['f.setJMenuBar','安装菜单栏','菜单文件与帮助独立于普通按钮。'],['f.add(b)','安装按钮','默认中央区域让按钮占据剩余内容空间。']],
['把 Help 菜单删除，File 内的操作数也会减少吗？',['会删掉 Load','不会，改变的是顶层菜单数','两个计数都会变成零'],1,'Help 是菜单栏中的另一份直接子项，不在 File 里。'],'把按钮文字改成“开始练习”，再次运行。核对标题与菜单数是否仍来自原有窗口属性。'],
['完成一次窗口组装。标题设置为输入标题，文件菜单下保留“打开”和“另存为”，再加入“帮助”菜单。在内容区放一个按钮，依照第二个输入设定文字。打印窗口标题、顶层菜单数与文件菜单项数、按钮文字与内容区直接子项数。','输入标题与按钮文字两个无空格单词。输出三行，第二行两个整数，第三行按钮文字和组件数。',
swing(frame(`f.setTitle(⟦"主窗口"¦title⟧);
JMenuBar bar = new JMenuBar();
JMenu file = new JMenu("文件");
file.add(new JMenuItem("打开"));
⟦// 另存为¦file.add(new JMenuItem("另存为"));⟧
bar.add(file);
⟦// 加入帮助菜单¦bar.add(new JMenu("帮助"));⟧
f.setJMenuBar(bar);
JButton b = new JButton(text);
⟦// 安装按钮¦f.add(b);⟧
System.out.println(f.getTitle());
System.out.println(bar.getMenuCount() + " " + file.getItemCount());
System.out.println(b.getText() + " " + f.getContentPane().getComponentCount());
preview(f.getRootPane(), 400, 165);`),'','String title = in.next(), text = in.next();','title, text','String title, String text'),
[['课程 开始','课程\n2 2\n开始 1','标题与菜单层级'],['Java 运行','Java\n2 2\n运行 1','英文控件文字'],['名册 登记','名册\n2 2\n登记 1','按钮加入内容区']],
['窗口已有变量 f，使用 f.setTitle(title) 写入输入值。','JMenuItem 交给 file，另一个 JMenu 交给 bar。','JButton b 交给 f.add，保留预览和 finally 释放。'],
['文件菜单中的“另存为”应该添加给哪个对象？',['JMenu file','JButton b','直接放进窗口标题'],0,'菜单项属于某份菜单，菜单才属于菜单栏。']],
['为什么一扇 JFrame 能有两个顶层菜单、两个菜单项和一个内容组件，却不应把它们都算成五个同层控件？','JMenuBar 管顶层菜单，File 这个 JMenu 又管理两个子项。普通按钮单独在窗口内容区。每次统计只看相应容器自己的直接成员。',['能创建和释放 JFrame','能按层次安装菜单与按钮','能分开排查外观和动作'],
[['预览为什么看不到标题栏？','课堂里由 Swing 将根面板或内容区画到图像，不包含系统桌面负责的外框。真实标题通过 getTitle 检查，独立工程中可以直接看桌面窗口。'],['为什么窗口设完可见才加组件有时看不到变化？','初次组装可先添加并安排组件再显示。运行中动态增删还可能需要让布局重新验证并请求重绘。']]],{previewFile:true}
)

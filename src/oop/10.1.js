import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
import {swing,small,title,button} from './swing.js'
export default teach('10.1',41,'从控制台的读写迁移到 Swing。能分清界面元素、布局与行为，读懂组件和容器的包含关系，用真实的 JPanel、JLabel、JTextField 与 JButton 构建第一份可预览的界面。',
[
 ['图形用户界面 · GUI','用窗口、文字、输入框、按钮等图形元素显示资料并接收操作。程序还要决定它们怎样排列，以及操作发生时要做什么。','JLabel label = new JLabel("姓名");'],
 ['组件 · Component','可以放进界面的元素，例如显示文字的标签、可编辑的输入框和按钮。','JButton confirm = new JButton("确认");'],
 ['容器 · Container','能够接收其他组件并安排它们的区域。JPanel 既能作为一个组件放到别处，也能继续容纳子组件。','JPanel panel = new JPanel();\npanel.add(confirm);'],
 ['事件 · Event','用户点击、输入等动作产生的通知。若希望界面执行某段逻辑，还需要安排相应处理。','button.addActionListener(...);']
],
[
C('把控制台的输入、处理、输出放到一张界面上',
'想做一个可以填写姓名并显示报名结果的小程序。在控制台里，我们可能先打印“姓名”，接着用 Scanner 读文字，再用 println 显示欢迎语。换到图形界面，标签可以长期说明这里填什么，输入框让使用者编辑，按钮表示什么时候确认，结果区负责显示反馈。|本例把界面分为三个方面。第一，使用者能看见并操作哪些元素。第二，这些元素怎样排列。第三，发生点击或输入变化时执行什么动作。只完成第一、二项，程序可能已经很好看，却还不会处理真正的交互。|本组课使用真实的 Java Swing。应用内验证会将组件画成可查看的静态预览，代码改完重新运行就能看到变化。需要实际点击窗口时，可以使用随包工程实验里的 Swing 示例。',
T(['控制台任务','界面里的一种安排'],['提示用户填姓名','JLabel 标签'],['取得一段单行文字','JTextField 输入框'],['确认当前操作','JButton 按钮'],['展示多行反馈','JTextArea 文本区域']),
'做好按钮外观和位置以后，点击却没有更新资料，首先要检查什么？','是否给点击安排了相应的处理','元素与布局已经形成，还需要行为。','必须换成另一种按钮颜色','颜色只影响显示。','必须把整个窗口改成字符串','显示组件和事件处理是图形程序的基本组成。','把元素、排列和操作后的动作分别列出来。'),
R('先把一个标签和一个按钮交给面板',
'下面真正创建一个 JPanel，再创建 JLabel 和 JButton。它们起初是三份独立对象。只有执行 panel.add，面板才会把那项组件放进自己的子组件集合。这里的 getComponentCount 统计直接添加到面板中的组件数量。|程序末尾的 preview 是本工具为课堂准备的辅助方法。它给面板一个尺寸，安排布局，再让 Java 将实际组件绘制到图像中。它并不是 JPanel 自带的 Java 标准方法。点“用 JDK 验证”后，可同时查看真实输出和画面。|完整代码还用 SwingUtilities 将界面操作交给事件派发线程。现在把注意力放在 build 里的组件语句，最后一节会拆解执行线程。',
swing(`JPanel panel = new JPanel();
JLabel label = new JLabel("姓名");
JButton button = new JButton("确认");
System.out.println(panel.getComponentCount());
panel.add(label);
panel.add(button);
System.out.println(panel.getComponentCount());
System.out.println(button.getText());
preview(panel, 320, 75);`),
'0\n2\n确认','创建组件不会自动加入面板。两次 add 以后恰有两项，按钮保存的文字为确认。','第一行统计发生在 add 之前，最后一行来自按钮的 getText。','沿着每一条 panel.add 数一遍，new 本身不要算在添加次数中。'),
F('让已经创建好的输入框真正出现在面板里',
'主程序已经准备姓名字符串 name。我们希望从左到右排出“姓名”标签、保存这份文字的输入框和一个确认按钮。输入框由 ~new JTextField(name, 10)~ 创建，第二个参数用于给出合适的显示列数，不能把它当成严格的输入字数上限。|初稿只把两个组件放进面板。请把遗漏的一项加入正确位置。虽然 input.getText() 仍然能取得文字，只有让容器真正持有它，它才会参与这次展示和布局。',
`JPanel panel = new JPanel();
JLabel label = new JLabel("姓名");
JTextField input = new JTextField(name, 10);
JButton button = new JButton("确认");
panel.add(label);
⟦// 放入输入框¦panel.add(input);⟧
panel.add(button);
System.out.println(panel.getComponentCount());
System.out.println(input.getText());`,
[['Lin','3\nLin'],['小陈','3\n小陈']],
'在加入标签以后、加入按钮以前，调用 panel.add(input)。','对象存在、可以查询值和对象已经进入画面是不同的事实。添加到容器以后才成为它的一项子组件。',s=>swing(s+'\npreview(panel, 390, 85);','','String name = in.next();','name','String name'),'只编辑 build 内的组件语句。输入一个姓名单词，已传给 name'),
C('读懂 AWT、Swing 与 JavaFX 的关系',
'本例先介绍三组常见的 Java 图形技术。AWT 是较早的图形工具包，提供 Component、Container、Window、布局管理、颜色和绘图等基础。Swing 建立在这些基础之上，提供 JButton、JLabel、JPanel 等类型。本课仍会同时导入 java.awt 与 javax.swing 中的类。|JavaFX 是另一套界面工具。这些例程使用 Swing，不要求你再配置 JavaFX。看见相似的控件名时先认准包名，以免从另一套类库拿来不相容的类型。|从类型关系可以看出 JFrame 经由 AWT 的 Frame、Window 成为顶层容器。它与 JPanel 都能装组件，但 JFrame 并非 JComponent 的子类。',
T(['类名','所属包','这里的用途'],['Component、Container','java.awt','界面元素与容器基础'],['Color、Font、FlowLayout','java.awt','外观和布局'],['JLabel、JButton、JPanel','javax.swing','标签、按钮与面板'],['JFrame、JDialog','javax.swing','主窗口与临时对话框']),
'程序同时使用 javax.swing.JButton 和 java.awt.FlowLayout，组合是否合理？','合理，Swing 会使用 AWT 的布局能力','控件和布局管理器承担不同任务。','不合理，所有名字必须来自同一个包','Java 允许导入多种类型。','必须先安装 JavaFX','这里没有使用 JavaFX 控件。','先看一个名字代表控件还是负责安排控件的对象。'),
R('一个面板也可以成为另一个容器的子组件',
'本例把整份界面拆成外层窗口、内部面板、按钮、标签和文本框。为了在这一页看清数量，我们用 outer 面板模拟外层内容区，用 form 面板将两项输入相关的组件组合在一起。|outer.add(form) 在外层只增加一项。form 内部已经有标签和输入框，不会把这两个组件自动平铺进 outer 的直接子项中。外面再放一个按钮，就会有两项直接子组件。|请分开数这两层，再看 input.getText 从哪一个组件取得文字。末尾会输出预览图，可以核对嵌套关系与实际排布。',
swing(`JPanel outer = new JPanel();
JPanel form = new JPanel();
JTextField input = new JTextField("Alice", 8);
form.add(new JLabel("姓名"));
form.add(input);
outer.add(form);
outer.add(new JButton("保存"));
System.out.println(outer.getComponentCount());
System.out.println(form.getComponentCount());
System.out.println(input.getText());
preview(outer, 360, 85);`),
'2\n2\nAlice','outer 的直接子项为 form 和按钮，form 的直接子项为标签和文本框。取文字的对象是 input。','一个子面板在外层按一个整体计算。不要把所有后代都加到第一行。','把 add 左侧的变量分别按 outer 与 form 分组。'),
F('选择适合多行文字的组件',
'两行课程反馈需要同时保留。JTextField 用于单行编辑，JTextArea 支持多行输入和显示。主程序传入两个不含空格的单词，要求将它们放在同一个多行区域里，并用换行分成上下两行。|这里给文本区域设置两行、十六列作为偏好尺寸，再通过 setEditable(false) 让它作为只读反馈区。不能编辑不等于看不见，仍然要把组件加进面板。|最后打印实际组件数和 getText 取得的完整字符串。要让显示与输出都保留换行，不能仅靠界面上自动折行。',
`JPanel root = new JPanel();
JTextArea notes = new JTextArea(2, 16);
notes.setEditable(false);
notes.setText(a + ⟦" "¦"\\n"⟧ + b);
⟦// 将反馈区加入面板¦root.add(notes);⟧
System.out.println(root.getComponentCount());
System.out.println(notes.getText());`,
[['Java Swing','1\nJava\nSwing'],['第一行 第二行','1\n第一行\n第二行']],
'两个值之间使用字符串 "\\n"。创建后用 root.add(notes) 把区域放入面板。','同一块 JTextArea 可以保存两行文字，外层面板只需要包含一个组件。',s=>swing(s+'\npreview(root, 350, 90);','','String a = in.next(), b = in.next();','a, b','String a, String b'),'输入两个短单词，使用给出的 a、b 和面板'),
C('哪些工作留给下一节的窗口',
'我们已经能创建一些真实的组件，但 JPanel 本身不会自动变成带标题栏、最小化和关闭按钮的桌面窗口。通常还要有一个顶层容器 JFrame，给它安排标题、合适的内容区域和关闭行为。|本例还列出 JOptionPane 和 JFileChooser。前者用于标准化的提示或询问，后者可以让使用者选择文件路径。为了避免课堂评测被等待用户输入的弹窗卡住，这里的自动练习会直接给出数据，交互式窗口另有可运行示例。|先搭好组件层次，再调布局，最后加行为。遇到问题时也可以反过来逐项查，控件是否已加入正确容器，是否有可用大小，是否绑定了动作。',
T(['需求','优先观察'],['一个固定提示','JLabel'],['一行可编辑文字','JTextField'],['一个可包含其他组件的区域','JPanel'],['带标题的主窗口','JFrame'],['标准确认问题','JOptionPane']),
'已经有一个 panel，想把它作为桌面主窗口的内容，需要哪种角色？','顶层容器 JFrame','它负责窗口层面的功能，面板负责内部区域。','再定义一个 int 字段','数字不能自动成为桌面窗口。','只调用 panel.getComponentCount()','这个查询只能检查已有子项数量。','观察桌面应用最外面的标题栏与里面的内容是否同一层。')
],
[swing(small+'\n'+title+`
JTextField input = new JTextField(name, 10);
`+button+`
panel.add(title);
panel.add(input);
panel.add(button);
System.out.println(panel.getComponentCount());
System.out.println(input.getText());
System.out.println(button.getText());
preview(panel, 470, 94);`,'','String name = in.next();','name','String name'),'Alice','3\nAlice\n确认',
[['static void build','先读这一段','name 来自输入区，线程调度与图像存储暂时由辅助代码完成。'],['panel.add(title)','按次序装入','依次加入标题、输入框、按钮。'],['preview(panel','查看实际绘制','这一步让 Java 绘制面板，结果区显示本次运行生成的画面。']],
['若只删掉 panel.add(input)，input.getText() 还能返回 Alice 吗？',['不能，引用消失','可以，但面板不再包含这个输入框','会返回按钮文字'],1,'对象仍然存在，只是没有放进显示层次。'],'把按钮文字换为“保存”，修改一个姓名后运行。查看实际生成的预览和最后一行控制台文字是否都改变。'],
['补全一张姓名登记面板。按顺序放入标签“姓名”、显示输入姓名的 JTextField 与按钮“登记”。输出直接组件数、输入框内容、按钮文字各一行，保留最后的 preview 调用查看实际画面。','输入一个不含空格的姓名，输出三行。练习预览不弹出新窗口。',
swing(small+`
JLabel label = new JLabel("姓名");
JTextField input = new JTextField(⟦"未填"¦name⟧, 10);
JButton button = new JButton("⟦确定¦登记⟧");
panel.add(label);
⟦// 加入输入框¦panel.add(input);⟧
panel.add(button);
System.out.println(panel.getComponentCount());
System.out.println(input.getText());
System.out.println(button.getText());
preview(panel, 420, 90);`,'','String name = in.next();','name','String name'),
[['Alice','3\nAlice\n登记','三个直接子组件'],['林','3\n林\n登记','中文姓名'],['Zhang','3\nZhang\n登记','保留真实输入']],
['只改 build 里面的组件代码，保留入口和 preview 辅助方法。','用 name 构造输入框，在标签和按钮之间加入它。','确认按钮构造参数为“登记”。运行后展开画面核对实际组件的次序。'],
['JPanel 与 JButton 的关系可以怎样描述？',['JPanel 可以装入按钮，也可以被外层容器接收','按钮必须在 main 内直接打印','面板不能有其他组件'],0,'面板同时具有组件和容器两种角色。']],
['将控制台版姓名登记改成 Swing 时，界面元素、布局、行为三项各要做什么？','选择标签、文本框和按钮作为元素，使用容器与布局管理器安排它们的位置。再给按钮绑定处理，让用户确认时读取输入并更新反馈。能够看见按钮是第一步，动作还要另行实现。',['能认出常见 Swing 组件','能用 add 建立包含关系','能通过代码与画面检查实际结果'],
[['预览图上的按钮可以直接点吗？','这里显示的是本次 Java 绘制的静态画面。修改代码后重新运行可以观察变化，随包的 Swing 窗口工程提供真正可以点击的示例。'],['为什么源代码里先出现后面才讲的 SwingUtilities？','常见 Swing 操作应在事件派发线程上完成。示例从第一节就安排好这部分，先练组件，最后一节再逐句拆解。']]],{previewFile:true}
)

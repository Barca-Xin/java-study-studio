import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
import {swing} from './swing.js'
const classify=`static String classify(String s) {
    if (s == null) return "取消";
    if (s.trim().isEmpty()) return "空白";
    return "填写 " + s.trim();
}`
const choose=`String word = in.next();
String answer = word;
if (word.equals("CANCEL")) answer = null;
if (word.equals("BLANK")) answer = "   ";`
const confirmInput=`String action = in.next();
int choice = JOptionPane.CLOSED_OPTION;
if (action.equals("Y")) choice = JOptionPane.YES_OPTION;
if (action.equals("N")) choice = JOptionPane.NO_OPTION;
if (action.equals("C")) choice = JOptionPane.CANCEL_OPTION;`
const decision=`static String decision(int r) {
    if (r == JOptionPane.YES_OPTION) return "保存";
    if (r == JOptionPane.NO_OPTION) return "不保存";
    if (r == JOptionPane.CANCEL_OPTION) return "取消";
    return "关闭";
}`
export default teach('10.5',42,'对照本例的三类 JOptionPane 入口，分清输入的取消、空文字、有效内容以及确认框的几种选择。能把依赖用户选择的逻辑拆出，在程序里独立测试。',
[
 ['输入对话框 · Input dialog','请求输入一段文字。常用的字符串返回形式在取消时交回 null，确认时交回输入内容。','String s = JOptionPane.showInputDialog(parent, "请输入姓名");'],
 ['消息对话框 · Message dialog','向使用者展示信息，例如成功结果、警告或错误。消息类型帮助表达用途。','JOptionPane.showMessageDialog(parent, text);'],
 ['确认对话框 · Confirm dialog','让使用者在若干给定选项中作决定。返回整数结果，按对应的命名常量判断。','int r = JOptionPane.showConfirmDialog(parent, "保存吗？");'],
 ['关闭选项 · CLOSED_OPTION','使用窗口关闭按钮等方式结束确认对话框时可能得到的结果。涉及保存操作时，不能把它自动当作同意。','if (r == JOptionPane.CLOSED_OPTION) { ... }']
],
[
C('先判断你希望对话框带回什么',
'本例列出三种常用调用。想让使用者键入一个姓名，就需要一份文字结果。想让使用者看到这条记录已存好，只需传出消息。若下一步要决定是否保存，则需要一项明确的选择。|~showInputDialog~ 的常见简写能交回 String，~showMessageDialog~ 负责展示，~showConfirmDialog~ 则会依照使用者选择给出一个整数标记。它们都由 JOptionPane 提供，但承担的任务不同。|为了让练习可以自动提交，课堂用输入区提供相应选择，代码仍会操作真实的 JOptionPane 组件或处理同样的返回值，预览不会等待人工关闭。独立的 Swing 工程可以亲手点击这些对话框。',
T(['想完成的任务','入口','得到什么'],['询问姓名','showInputDialog','String 或 null'],['告知保存结果','showMessageDialog','本例不需要交回数据'],['决定是否保存','showConfirmDialog','对应选择的整数常量']),
'想让“取消”和“确认但没填字”走两种处理，先从哪个入口取得资料？','showInputDialog 的字符串返回形式','能看到 null 与实际取得的空字符串的区别。','showMessageDialog','主要用来显示信息。','只执行 System.out.println','这里没有从界面取得输入结果。','先决定需要的是一段文字、一项选择还是纯显示。'),
R('输入框上的取消，和真的键入 null 一样吗',
'本例中，输入窗口如果按取消，程序收到的是空引用 null。如果用户亲手输入四个英文字母 null，再按确认，收到的却是一段长度为 4 的文字。若什么也没输入就按确认，得到的可能是长度为 0 的字符串。|常见错误是直接调用 ~s.trim()~，没有先排除 null。取消时根本没有可接收这个方法的字符串，就会发生 NullPointerException。下面把界面返回后要做的工作单独写成 classify。|主程序分别模拟取消、确认空白和输入了文字 null。把三条结果写下来，注意最后一行确实包含四个字母。',
J(`System.out.println(classify(null));
System.out.println(classify("   "));
System.out.println(classify("null"));`,classify),
'取消\n空白\n填写 null','先识别空引用，再看整理过的字符串长度。最后的 "null" 只是一段普通输入。','第一项没有任何对象，第二项是确实存在的字符串。','把有没有对象与对象里有没有有效文字分成两道检查。'),
F('用户取消时，保留原有名称',
'已有一条名称为 Java 的课程。若用户取消改名，就保留原文。确认提交只有普通空格时，也不覆盖原文，要求给出“请填写名称”。有效输入先去掉两侧普通空格，再更新。|本题把对话框得到的值转换成可以重复测试的三类输入，CANCEL 代表空引用，BLANK 代表空白，其他单词作为真实新名称。请修改处理方法，先判是否为空引用，再询问文字内容。|最常见的两个故障是调用 null.trim() 和把取消直接拼成了 "null"。',
`static String rename(String old, String answer) {
    ⟦// 先辨别取消¦if (answer == null) return old;⟧
    String clean = answer.trim();
    if (clean.isEmpty()) return ⟦old¦"请填写名称"⟧;
    return clean;
}`,
[['CANCEL','Java'],['BLANK','请填写名称'],['Swing','Swing'],['null','null']],
'先判断 answer == null，再调用 trim。空白文字专门交回提示，有效文字交回清理后的结果。','取消与空白体现两种意图。这里方法交回的是要向用户显示的反馈，空白反馈不需要写入课程原字段。',s=>J(choose+'\nSystem.out.println(rename("Java", answer));',s),'输入 CANCEL、BLANK 或一个新名称，输出应显示的内容'),
C('父窗口、问题、标题和消息风格',
'本例的较完整调用首先接收 parent，用它说明对话框与哪个窗口关联。课堂的最小独立示例有时传 null。已有主窗口时，优先使用要关联的实际组件，使弹窗与当前任务的位置和归属更清楚。|后面分别传显示内容、标题和消息类型。QUESTION_MESSAGE 常用来询问。INFORMATION_MESSAGE 表示告知，WARNING_MESSAGE 提醒注意，ERROR_MESSAGE 表示失败，PLAIN_MESSAGE 更接近不加特定图标的普通内容。|消息类型会参与显示样式，不能代替实际逻辑。选择一个错误图标，并不会自动验证输入是否合法。下面两条是独立程序使用的典型写法，课堂自动验证不直接弹出模态窗口。',
`String s = JOptionPane.showInputDialog(
    frame, "请输入姓名", "登记", JOptionPane.QUESTION_MESSAGE);
JOptionPane.showMessageDialog(
    frame, "已保存", "登记", JOptionPane.INFORMATION_MESSAGE);`,
'已经保存成功，只想告诉用户结果，合适的组合是什么？','showMessageDialog 与 INFORMATION_MESSAGE','这里没有要求用户再作一次选择。','showInputDialog 并等待第二次输入','没有额外文字需要收集。','直接选择 ERROR_MESSAGE','这会和成功的实际含义冲突。','把收集信息和给出反馈分开。'),
R('确认框的按钮组合与按下的结果要分清',
'本例的 YES_NO_CANCEL_OPTION 规定窗口应显示哪些备选按钮。用户实际选择后，程序会获得 YES_OPTION、NO_OPTION 或 CANCEL_OPTION 等结果。直接关闭还可能得到 CLOSED_OPTION。|下面准备一份真正的 JOptionPane 供预览。setOptionType 决定可选择的按钮组合，setMessage 设置问题。这里只模拟用户选了“否”，将 NO_OPTION 作为结果交给处理方法。|请按程序写出第一行对按钮配置的检查，以及第二行对当前结果的说明。预览中按钮文字可能随系统语言变化，我们的业务判断使用命名常量，不依赖屏幕上的文字。',
swing(`JOptionPane pane = new JOptionPane();
pane.setMessage("要保存本次修改吗？");
pane.setMessageType(JOptionPane.QUESTION_MESSAGE);
pane.setOptionType(JOptionPane.YES_NO_CANCEL_OPTION);
System.out.println(pane.getOptionType() == JOptionPane.YES_NO_CANCEL_OPTION);
System.out.println(decision(JOptionPane.NO_OPTION));
preview(pane, 370, 135);`,'','','','',decision),
'true\n不保存','选项组合包含是、否和取消，模拟得到的选择是 NO_OPTION。组合常量与具体结果承担不同职责。','第一行在检查配置，第二行才检查用户选择。','分别看 getOptionType 问了什么、decision 的参数是什么。'),
F('只有明确同意，才执行保存动作',
'现在需要将对话框结果翻译成 SAVE、DISCARD 或 KEEP。“是”表示确认保存，“否”表示本次不保存并放弃本次修改，“取消”或直接关闭则保留当前编辑现场。这里把具体语义写在题面中，不要求你凭按钮文字猜。|输入 Y、N、C、X 会在已给代码中转换成 JOptionPane 的实际常量。请在处理方法里明确识别 YES_OPTION，不能只检查“不等于 NO”，否则取消和关闭都可能误触发保存。|代码使用常量名，阅读时无须背下系统选用的数字。',
`static String apply(int answer) {
    if (answer ⟦!= JOptionPane.NO_OPTION¦== JOptionPane.YES_OPTION⟧) return "SAVE";
    if (answer == JOptionPane.NO_OPTION) return "DISCARD";
    return "KEEP";
}`,
[['C','KEEP'],['X','KEEP'],['Y','SAVE'],['N','DISCARD']],
'第一项只判断 answer == JOptionPane.YES_OPTION。把取消与关闭留给最后的 KEEP。','处理不可轻易撤销的动作时，只在收到明确的肯定结果后再继续，关闭窗口也有独立的含义。',s=>J(confirmInput+'\nSystem.out.println(apply(choice));',s),'输入 Y、N、C 或 X，分别模拟是、否、取消与关闭'),
C('把弹窗本身与收到结果之后的计算分开',
'如果所有判断都挤在 showInputDialog 后面，每次想试取消、空白、正常输入，都要手动开关窗口。把这些判断写成接收 String 或 int 的小方法，就能把边界情况作为普通输入反复测试，遇到新的问题也容易定位。|主窗口负责在正确时机提出问题，处理方法决定下一步显示或保存什么。标准 JOptionPane 的静态显示方法通常在操作完成后自行关闭相应窗口。若自己创建 JDialog，临时任务结束后应安排 dispose。|接下来把这些动作交给事件派发线程，避免在错误的线程里修改组件，或让一次很慢的操作卡住整扇窗口。',
T(['输入或选择','本节采用的处理'],['空引用 null','取消输入，保留原状态'],['字符串只含普通空格','提示重新填写'],['YES_OPTION','按题意执行确认动作'],['CANCEL_OPTION 或 CLOSED_OPTION','按题意保留现场']),
'为什么同一份处理方法既能在自动练习中验证，也能放进真正的窗口？','它只依赖已经得到的输入结果与约定','输入可以来自测试数据，也可以来自真实对话框。','因为弹窗一定不需要用户操作','真正的交互式弹窗仍可能等待使用者。','因为所有按钮返回同一整数','不同的选择具有不同含义。','想想哪一行获得值，哪一行决定如何使用值。')
],
[swing(`JOptionPane pane = new JOptionPane("要保存本次修改吗？",
        JOptionPane.QUESTION_MESSAGE, JOptionPane.YES_NO_CANCEL_OPTION);
System.out.println(pane.getMessage());
System.out.println(decision(choice));
preview(pane, 390, 145);`,'',confirmInput+'\nfinal int selected = choice;','selected','int choice',decision),'C','要保存本次修改吗？\n取消',
[['JOptionPane pane','真实对话框组件','自动实验绘制问题与按钮，使用输入区的字母约定模拟选择。'],['decision(choice)','把结果交给独立方法','选择的含义由处理程序解释。'],['JOptionPane.CANCEL_OPTION','保留取消入口','主动取消与关闭窗口分别能得到反馈。']],
['把输入 C 换成 X，第二行应该是什么？',['保存','关闭','不保存'],1,'X 在测试适配部分转成 CLOSED_OPTION。'],'依次输入 Y、N、C、X 核对四种结果。到随包窗口工程中实际点击确认框，观察关闭按钮的处理。'],
['完善改名流程。本来叫 Java，CANCEL 代表输入时取消，BLANK 代表只输入空格。有效名称还要经过一次确认。只有 Y 才采用新名称，N、C、X 都保留 Java。第一行打印最终名称，第二行打印对应状态。','输入名称标志或新名称，再输入 Y、N、C、X 之一。取消输入为 CANCEL，空白为 INVALID，确认保存为 SAVED，其余为 KEPT。',
J(choose+'\n'+confirmInput+`
String name = "Java";
String status;
if (answer == null) status = "CANCEL";
else if (⟦answer.isEmpty()¦answer.trim().isEmpty()⟧) status = "INVALID";
else if (choice ⟦!= JOptionPane.NO_OPTION¦== JOptionPane.YES_OPTION⟧) {
    name = answer.trim();
    status = "SAVED";
} else status = "KEPT";
System.out.println(name);
System.out.println(status);`),
[['BLANK Y','Java\nINVALID','空白不能确认保存'],['CANCEL Y','Java\nCANCEL','输入阶段取消'],['Swing Y','Swing\nSAVED','有效且明确同意'],['OOP N','Java\nKEPT','选择否'],['GUI C','Java\nKEPT','确认阶段取消'],['Lab X','Java\nKEPT','关闭确认框']],
['先处理没有字符串的情况，再调用 trim 和 isEmpty。','不要把“不等于否”当成“明确是”。','只有 choice == JOptionPane.YES_OPTION 才能修改已保存的名称。'],
['确认输入的是空字符串，而不是点击取消，常见字符串返回形式会给出什么？',['一份长度为 0 的字符串','一律给 null','一定是整数 0'],0,'取消对应空引用，确认空内容可以得到实际的空字符串。']],
['把取消、只输入空格、输入合法文字后关闭确认框三个情况分别说清楚。','取消输入交回 null，不能继续调字符串方法。空格输入是实际字符串，整理后为空，需要提示。已输入合法文字但没有明确同意保存时，按本题约定保留原名称。',['能区分三种对话框职责','能区分 null、空白与文字 null','能让保存只响应明确确认'],
[['为什么不直接背 YES、NO、CANCEL 的整数值？','使用命名常量能明确适用于哪一种选择，也不容易把设置按钮组合的常量和实际结果混淆。'],['课堂会自动弹出确认框让我按按钮吗？','课堂批量评测会用输入区提供的选择，不阻塞等待。运行随包的桌面窗口示例可以实际操作对话框。']]]
)

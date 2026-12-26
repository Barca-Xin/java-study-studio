import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
import {swing} from './swing.js'
const input=`String token = in.next();
String answer = token.equals("CANCEL") ? null :
        token.equals("BLANK") ? "   " : token;`
const demo=`JPanel panel = new JPanel(new FlowLayout(FlowLayout.CENTER, 12, 24));
panel.setBackground(new Color(236, 244, 252));
JLabel status = new JLabel("未登记");
status.setFont(new Font(Font.DIALOG, Font.BOLD, 16));
status.setForeground(new Color(27, 77, 113));
JButton button = new JButton("登记");
panel.add(status);
panel.add(button);
button.addActionListener(e -> {
    System.out.println(SwingUtilities.isEventDispatchThread());
    status.setText("已登记 " + name);
});
button.doClick(0);
System.out.println(status.getText());
System.out.println(panel.getComponentCount());
preview(panel, 380, 90);`
export default teach('10.6',51,'把主窗口创建交给事件派发线程，比较具名 Runnable、匿名类与简短写法。能让一次按钮操作安全更新主面板，解释何时释放临时窗口、何时将耗时任务移出界面线程。',
[
 ['事件派发线程 · EDT','Swing 用来依次处理许多界面事件与绘制工作的线程。通常把组件创建和状态更新安排在这里，任务应尽快返回。','SwingUtilities.isEventDispatchThread()'],
 ['可运行任务 · Runnable','只需提供 public void run() 的任务约定。把任务交给相应的调度方法，和直接调用 run 是两件事。','class StartUI implements Runnable { public void run() { ... } }'],
 ['稍后执行 · invokeLater','把 Runnable 安排到事件派发线程的队列中。提交者无需停在原地等待该任务结束。','SwingUtilities.invokeLater(new StartUI());'],
 ['执行并等待 · invokeAndWait','在当前的非事件线程中提交工作，并等待事件线程处理完。课堂预览用它等待图像生成，不能从 EDT 自己调用。','SwingUtilities.invokeAndWait(task);']
],
[
C('为什么窗口能看见，拖动和点击却没有反应',
'先回看前面的小程序。main 是一条开始执行程序的线程，Swing 还会安排事件派发线程，简称 EDT。许多按钮动作、窗口更新和绘制都要等这条线程处理。|可以先想象一组排队的短任务。一个点击处理开始以后，如果它在里面做很慢的文件读取、数据库请求或故意等待几秒，后面的绘制和下一次点击就会排队。使用者看到的现象是窗口像卡住了一样。|因此有两条同时要做的事。通常把 Swing 组件的创建与更新交给事件线程，又要让交到它手里的工作保持简短。耗时计算交给适合的后台工作，取得结果后再安排更新界面。不能仅把慢操作包进 invokeLater 就指望它不影响响应。',
D('按钮事件的路线',['收到动作','button.addActionListener(...);','一个点击等待处理','处理动作通常在事件派发线程执行。'],['更新短消息','status.setText("已登记");','组件状态改变','让任务尽快交回控制，后面的绘制才有机会运行。'],['慢操作另行安排','// 后台完成数据读取后再更新界面','长任务不要堵住 EDT','若所有工作都塞到同一条事件线程，其他界面行为就要等待。']),
'按钮点击后要读取一份很慢的报告，哪种安排更合适？','让耗时读取在后台进行，拿到结果再交回 EDT 更新组件','界面仍有机会处理其他短任务。','在 EDT 里先等五秒再开始读取','等待也占用当前执行事件的时间。','只把慢操作改成 invokeLater 就在 EDT 中直接做完','延后开始没有改变它最终会占用的线程。','问一下正在排队的重绘什么时候才轮得到。'),
R('先用布尔值确认代码到底跑在哪条线程',
'本例准备一个实现 Runnable 的类，把工作写到 run 方法中。main 只负责创建任务对象，并通过 SwingUtilities.invokeLater 把它交给事件派发线程。没有任何窗口必须弹出，仍然可以用 ~isEventDispatchThread()~ 观察位置。|第一条 println 位于提交任务之前，所以它先执行。第二条写在 run 中，等 EDT 取到任务时才输出。这里刻意不在提交之后再安排另一条竞争输出，以免把一次偶然的调度顺序当成语言保证。|请判断两个位置是不是事件线程。直接调用 task.run() 与通过 invokeLater 提交的区别，会在下一步动手验证。',
J(`System.out.println(SwingUtilities.isEventDispatchThread());
StartUI task = new StartUI();
SwingUtilities.invokeLater(task);`,'',`class StartUI implements Runnable {
    @Override
    public void run() {
        System.out.println(SwingUtilities.isEventDispatchThread());
    }
}`),
'false\ntrue','程序入口 main 本身不在 EDT。传给 invokeLater 的 run 由 EDT 执行。','检查发生在两个不同的位置。new StartUI 只是创建任务，并没有自己安排执行。','第一次打印在提交之前，第二次打印在提交的任务里面。'),
F('仅仅调用 run，为什么没有换到界面线程',
'主方法已经读入一个姓名，创建了名为 task 的 Runnable。任务内部会先检查当前线程，再显示收到的文字。初稿直接写 task.run()，这只是在当前 main 调用一项普通方法，收到的布尔值仍然是 false。|请通过 SwingUtilities.invokeLater 提交它。为了保证这一轮输出容易核对，main 不会再打印其他内容。运行程序时无须另开显示器或手工按按钮。|这里任务已经携带自己的输入文字，控件代码依赖的资料应在提交前准备好。',
`String name = in.next();
Runnable task = new StartUI(name);
⟦task.run();¦SwingUtilities.invokeLater(task);⟧`,
[['Lin','true Lin'],['Alice','true Alice']],
'把 task 作为参数交给 SwingUtilities.invokeLater。不要把 task.run() 的结果交过去，它是 void。','实现 Runnable 只提供任务内容，谁来执行由调用方式决定。',s=>J('Scanner in = new Scanner(System.in);\n'+s,'',`class StartUI implements Runnable {
    private final String name;
    StartUI(String name) { this.name = name; }
    public void run() {
        System.out.println(SwingUtilities.isEventDispatchThread() + " " + name);
    }
}`),'在 main 中提交已有任务，输入姓名单词'),
C('具名类、匿名类和简短表达式如何对应',
'本例不再单独给任务起类名，而在调用位置写 ~new Runnable() { ... }~，大括号中的匿名类仍然提供一个 public void run。外边最后那对括号与分号用于结束整个 invokeLater 调用。|本例把建窗口的工作收进 StudioFrame 子类构造。匿名任务的 run 里就只需创建并显示 StudioFrame。在只需要实现一个抽象动作的 Runnable 上，Java 8 起也可以使用简短的 Lambda 写法 ~() -> new StudioFrame().setVisible(true)~。|课堂辅助程序中常使用 invokeAndWait，让普通入口等界面任务生成结果后再结束。它与 invokeLater 对等待的处理不同，不要从 EDT 再调用它等待自己完成任务。',
P('SwingUtilities.invokeLater(new Runnable() {\n    @Override\n    public void run() {\n        new StudioFrame().setVisible(true);\n    }\n});','SwingUtilities.invokeLater(() -> new StudioFrame().setVisible(true));',['本例的匿名类','相同任务的简短表达']),
'这两种写法真正交给事件队列的共同工作是什么？','在事件派发线程里构造 StudioFrame','写法有长短，提交的窗口任务意图一致。','让 main 反复构造很多扇窗口','每条提交只提交当次任务。','把所有按钮动作都搬到主线程','invokeLater 把工作交给 EDT。','只读 run 的花括号内部与箭头右方。'),
R('在事件线程里触发一次动作并核对画面',
'这次把已有知识接在一起。build 已经由课堂入口通过 invokeAndWait 安排到 EDT。方法内建立标签与按钮，给按钮登记一个简单动作。触发时先看当前是否在事件线程，再把标签从“等待”更新为“完成”。|课堂使用 doClick(0) 触发一次按钮动作，便于反复检验。它是在已安排到事件线程的这段代码中调用的。随后打印标签的实际文字，并让 Swing 绘制这一刻的面板。|事件处理本身很短，里面既没有读取磁盘，也没有长时间等待。通过输出和画面两种证据，分别检查执行位置与可见状态。',
swing(`JPanel panel = new JPanel();
JLabel label = new JLabel("等待");
JButton b = new JButton("提交");
panel.add(label);
panel.add(b);
b.addActionListener(e -> {
    System.out.println(SwingUtilities.isEventDispatchThread());
    label.setText("完成");
});
System.out.println(label.getText());
b.doClick(0);
System.out.println(label.getText());
preview(panel, 320, 80);`),
'等待\ntrue\n完成','动作之前看到等待。监听器在 EDT 上检查得到 true，更新之后主流程复查标签得到完成。','第一次输出位于 doClick 之前，第二次来自事件处理内部。','按登记监听器、触发动作、读取新文字三个时间点画线。'),
F('确认有效输入以后才更新主界面',
'值来自一份临时输入任务。用户可能取消，也可能提交空白。如果用户取消，原标签“未登记”应原样保留。若确认的内容只有空格，就提示“请填写姓名”。有效时先整理文字，再把姓名放到主窗口现有的标签上。|不要每次输入都重新创建一个新窗口。这里使用已经存在的 JLabel status 来表达状态。输入适配部分会把 CANCEL 和 BLANK 变成真实的 null 和空格字符串，其他单词被原样交给方法。|修改判断顺序时首先考虑 null 能不能调用 trim。',
`JLabel status = new JLabel("未登记");
⟦status.setText("已登记 " + answer);¦if (answer != null) {
    String name = answer.trim();
    if (name.isEmpty()) status.setText("请填写姓名");
    else status.setText("已登记 " + name);
}⟧
System.out.println(status.getText());`,
[['CANCEL','未登记'],['BLANK','请填写姓名'],['Alice','已登记 Alice']],
'取消时不要碰原标签。只有在 answer 非空引用的分支内，才去调用 trim 与 isEmpty。','界面仍使用原来的状态组件，变化只发生在任务有明确新结果的时候。',s=>swing(s+'\nJPanel p = new JPanel();\np.add(status);\npreview(p, 300, 72);','',input,'answer','String answer'),'在事件线程内操作已有标签，输入 CANCEL、BLANK 或普通姓名'),
C('从使用者的角度审查独立窗口',
'本例提出一条适用于本课程项目的设计。把主要功能放进同一扇 JFrame，临时任务可以由 JDialog 或标准对话框承担，用完及时释放。一个登录或录入动作不必额外留下一串互不相关的主窗口。|在自己的练习里尝试三次，打开临时任务后取消，提交一份有效资料，再打开临时任务后直接关闭。观察主窗口的姓名和反馈是否符合约定，是否出现多余窗口，是否还能继续点击。|若有耗时任务，用后台工作机制处理，并在 EDT 更新状态。遇到界面冻结先检查事件线程在做什么。随包工程提供一份可实际点击的窗口示例，可以对照本节预览从数据流、显示和线程三个方面复查。',
T(['审查项目','可以做的检查'],['主窗口是否稳定','多次操作仍使用原来的主要内容区'],['临时任务是否结束','确认、取消、关闭以后没有多余窗口'],['状态是否可信','取消时原资料未被覆盖'],['界面是否响应','没有在动作里长时间等待或重复计算']),
'对本课的登记程序，连续点击三次修改姓名，理想结果是什么？','主界面保留，临时对话框每次完成后退出','主要状态集中在同一窗口，临时流程能够结束。','每次都留下一个新的独立主窗口','很难确定当前哪一份资料才有效。','为避免重复点击，让事件线程长时间等待','这会让界面失去响应。','沿着一次操作的开始、完成和取消分别检查。')
],
[swing(demo,'','String name = in.next();','name','String name'),'Alice','true\n已登记 Alice\n2',
[['static void build','界面工作入口','从 main 提交到事件线程。面板、按钮和标签都在这里创建。'],['addActionListener','只做短时间的更新','取得收到的姓名，让现有标签显示结果。'],['preview(panel','画面与控制台相互核对','这次实际点击后截取组件绘制结果，面板中仍只有两项。']],
['把输入换成 Bob，又执行一次，程序需要新增一个主窗口吗？',['需要多一个窗口保存姓名','不需要，改变已有标签即可','只有名字长度相同才行'],1,'界面组件可以表达更新后的状态。'],'在 doClick(0) 之前打印一次 status.getText()。分别核对点击前、点击后和实际预览，查看哪个时刻才写入姓名。'],
['完成一个主面板的确认动作。已有“未登记”标签和“确认”按钮。CANCEL 保留原文，BLANK 显示“请填写姓名”，普通姓名显示“已登记 姓名”。让按钮在事件线程上执行一次动作，输出线程检查、最终标签和组件数，保留预览代码。','输入 CANCEL、BLANK 或一个姓名。第一行 true，第二行状态文字，第三行应为 2。',
swing(`JPanel panel = new JPanel(new FlowLayout(FlowLayout.CENTER, 12, 24));
JLabel status = new JLabel("未登记");
JButton button = new JButton("确认");
panel.add(status);
panel.add(button);
button.addActionListener(e -> {
    System.out.println(SwingUtilities.isEventDispatchThread());
    ⟦status.setText("已登记 " + answer);¦if (answer == null) return;
    String name = answer.trim();
    status.setText(name.isEmpty() ? "请填写姓名" : "已登记 " + name);⟧
});
button.doClick(0);
System.out.println(status.getText());
System.out.println(panel.getComponentCount());
preview(panel, 380, 90);`,'',input,'answer','String answer'),
[['CANCEL','true\n未登记\n2','取消不覆盖原文'],['BLANK','true\n请填写姓名\n2','空白单独反馈'],['Alice','true\n已登记 Alice\n2','姓名显示'],['陈宁','true\n已登记 陈宁\n2','中文界面文字']],
['修改 addActionListener 内的动作，保留已有的事件线程入口。','收到 null 时提前 return，不改标签。','其余先 trim，再按是否为空选择提示或登记文字。不要再创建一份新标签。'],
['为什么把窗口创建交给 invokeLater 后，还要避免在按钮监听器里做长时间的工作？',['事件处理也使用 EDT，长任务仍会阻塞其他事件和绘制','按钮不允许执行任何方法','所有后台操作都必须由 main 打印'],0,'将界面动作安排到正确线程并让它尽快结束，两件事同样重要。']],
['从应用入口到一次改名完成，说明 Swing 中各项工作的归属。','main 准备并提交界面任务。EDT 创建主窗口与组件，响应按钮事件。临时对话取得输入以后按确认、空白与取消分别处理，更新原来的标签并结束临时任务。耗时工作留给后台，显示更新交回 EDT。',['能核对线程与调度方式','能处理一次真实按钮动作','能检查主窗口与临时对话的生命周期'],
[['为什么学习工具入口选 invokeAndWait，独立窗口推荐 invokeLater？','预览程序从普通入口提交短任务并等待图像完成，便于自动核对。独立窗口启动不必等界面创建结束再做检查，用 invokeLater 就能提交。两者都把任务安排给 EDT。'],['所有 Swing 方法都毫无例外只能在 EDT 调用吗？','通常在 EDT 创建和操作组件，除非具体 API 明确说明某项调用可以安全地从其他线程使用。不要凭一次看起来正常就假定跨线程写入一直安全。']]],{project:true,previewFile:true}
)

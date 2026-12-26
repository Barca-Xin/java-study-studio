import {unit,C,W,L,P,T,D,J} from './shared.js'
const stage='enum Stage { NEW, PAID, SENT, CANCELLED }'
const next=`static Stage next(Stage s, String action) {
    switch (s) {
        case NEW:
            if (action.equals("PAY")) return Stage.PAID;
            if (action.equals("CANCEL")) return Stage.CANCELLED;
            break;
        case PAID:
            if (action.equals("SHIP")) return Stage.SENT;
            break;
        default:
            break;
    }
    return s;
}`
export default unit(
['11.1','把有限的状态交给类型检查','枚举与 switch',43,'用 enum 表达有限的业务状态，在输入边界解析文字，借助 switch 和状态转移表拒绝不合法操作。'],
[
C('字符串拼错时谁能第一时间发现',
'下一批需求是给订单标记状态，待付款、已付款、已发货和已取消。若直接保存 String，程序里把 PAID 写成 PADI，编译器仍然把它看成合法文字，错误也许几天后才被某个查询发现。|如果这个位置只能在事先约定的几个状态中选择，可以定义 ~enum~。枚举类型给每种允许的情况取一个固定名称。~Stage.PAID~ 是这个类型里真正声明过的一个常量，写成 Stage.PADI 就会在编译时被指出。|使用者输入的文字仍然可能拼错，因此枚举并不能替代输入验证。它的作用是让通过检查、进入程序内部的状态更难被随意写坏。',
P('String stage = "PADI";\n// 仍是合法字符串','enum Stage { NEW, PAID, SENT, CANCELLED }\n// 在方法里\nStage stage = Stage.PAID;',['自由文字','有限状态']),
'哪一项更适合直接定义为枚举？','订单当前所处的四种状态','状态集合明确，编写代码时就可以列出所有允许的名字。','顾客自填的收货地址','地址有哪些可能取值，程序编写时很难枚举完整。用合适的数据结构保存更灵活。','任意商品售价','价格是带单位的数值，需要运算和范围检查。把全部可能价格逐项列出来不现实。','问问业务负责人能否现在就给出一张完整的选项清单。若能，枚举很可能是一个合适的起点。'),
W('枚举用 ==，字符串用 equals，矛盾吗',
'每一个枚举常量代表该枚举里唯一的一项。你拿到的 Stage.PAID 与别处引用的 Stage.PAID 指向同一个常量，所以可以用 == 直接比较。同样拼写的两个普通 String，却可能是不同对象，比较内容还是要用 equals。|~Stage.valueOf("PAID")~ 把一个准确的枚举名称转成对应常量。它区分大小写，不会自动把小写改成大写。传入未定义的名字会抛出 IllegalArgumentException。~name()~ 则给出定义时的名称。|先看下面两次比较。最后一行只显示名称，不含类型前缀 Stage.。',
'enum Stage { NEW, PAID, SENT }\n// 在 main 里\nStage a = Stage.PAID;\nStage b = Stage.valueOf("PAID");\nSystem.out.println(a == b);\nSystem.out.println(b == Stage.NEW);\nSystem.out.println(a.name());',
'分三行写出实际结果。','true\nfalse\nPAID','valueOf 找到的是同一个 PAID 常量。它和 NEW 是两个不同的常量，name 只返回 PAID。','第一个比较中的两个变量都指向定义好的同一项。最后一行按大写的声明名字填写。','把枚举想成一张不能临时加项的选择表。你和同事在同一张表上都指第 2 项，指的是同一个选项。'),
L('从不可信的输入得到可靠的状态',
'外部给出一个状态名称。允许首尾普通空格，但名字必须和声明一致。成功时打印标准名称，未知时输出 UNKNOWN。|输入来自键盘，编译器看不到这次会收到哪些字符。把可能失败的 valueOf 放在小范围 try 内，就能在边界上处理错误，而后续代码可继续使用明确的 Stage 类型。|本次不允许自行忽略大小写。如果将来业务要求支持大小写混输，可以再显式统一格式。',
`String text = in.nextLine().trim();
⟦Stage s = Stage.valueOf(text);
System.out.println(s.name());¦try {
    Stage s = Stage.valueOf(text);
    System.out.println(s.name());
} catch (IllegalArgumentException e) {
    System.out.println("UNKNOWN");
}⟧`,[['paid','UNKNOWN'],[' PAID ','PAID'],['SENT','SENT'],['RETURNED','UNKNOWN']],
'当传入的名字不是枚举中的一项时，valueOf 会抛出 IllegalArgumentException。接住它并输出 UNKNOWN。','这条分界很实用。输入处处理不确定的字符串，业务方法只接收一组受限制的状态。',J('Scanner in = new Scanner(System.in);\n__EDIT__','',stage)),
C('switch 做的是哪一种选择',
'第 3 章用 if 处理过“超过多少”“同时满足哪些条件”。如果只是根据同一个值选择不同动作，可以使用 ~switch~。括号中是要检查的值，case 后面列出一种匹配情况。|本课程为了兼容 JDK 8，先学冒号形式。匹配到一个 case 后，从那里开始执行。若没有 break 或 return，就可能继续执行后面的语句，这叫贯穿。default 在没有 case 匹配时提供备用路径。这里约定传进来的状态不为 null。|下面把每种情况都写成直接 return。方法一旦交回文字就结束，不需要再写 break。枚举的 case 名字在这种写法里直接使用 PAID，不加 Stage 前缀。',
'static String label(Stage s) {\n    switch (s) {\n        case NEW: return "待付款";\n        case PAID: return "已付款";\n        case SENT: return "已发货";\n        default: return "已取消";\n    }\n}',
'如果后面又增加 RETURNED，保留当前 default 可能带来什么问题？','新状态可能被错误显示成已取消','把某个业务状态交给 default 兜底可能掩盖新情况。可以明确写出 CANCELLED，再让默认分支报告未处理的值。','新增枚举项一定会删除所有旧常量','增加一项不会自动删除其他名字。要检查的是使用这些值的判断是否仍然完整。','每次调用都会把所有标签连接起来','这里每个分支都执行 return，一旦命中方法就结束。','假设列表里加了一种新状态，却没有更新打印说明。现在还有哪个出口会接住它？'),
W('亲手追一次意外贯穿',
'如果 case 中用的是修改变量，没有 return，是否应该继续执行下面一段就要由你明确决定。为了观察，把下面程序里的状态设为 NEW，沿着匹配到的入口一直向下走，直到遇见 break。|即使内容缩进成不同的分支，Java 也不会在下一行出现 case 时自动停下来。若你有意让多个状态执行同一段，可以把两个空 case 标签并排放在公共动作前。|本例有意漏掉一处 break。第二次把状态换成 PAID，比较两条路线。',
'int value = 0;\nswitch (s) {\n    case NEW: value += 1;\n    case PAID: value += 2; break;\n    default: value += 5;\n}\nSystem.out.println(value);',
'分别以 NEW 与 PAID 独立运行，结果各是多少？分两行写。','3\n2','NEW 从加 1 开始又继续加 2。PAID 直接从加 2 开始，两条路径都被后面的 break 截住。','先不考虑每个标签的含义，找到起点后逐句执行，直到真正出现 break。','把 case 当成可以进入的门。进门之后，遇到下一个门牌不会自动离开，遇到出口 break 才离开。'),
C('状态合法，下一步动作却未必合法',
'仅仅保证状态名称在枚举内还不够。订单从 NEW 可以付款进入 PAID，或者取消进入 CANCELLED。只有 PAID 才能发货进入 SENT。本课不讨论退款，已付款后不允许直接取消。|把“现在处于什么状态”和“收到什么动作”分开表示。状态是事实，动作是希望发生的改变。拒绝时返回旧状态，调用者就能判断没有发生转移。本题约定没有“成功但仍留在原状态”的动作。|下面三个操作都发生在同一张订单上。每次决定下一状态时，要读上次已经保存的结果。',
D('动作后的状态',['过早发货','NEW  +  SHIP','NEW','还没有付款，拒绝，不改变状态。'],['正常付款','NEW  +  PAY','PAID','付款成功后，今后就不能按新单来取消。'],['付款后发货','PAID  +  SHIP','SENT','发货是允许的转移，结束后不再接收重复发货。']),
'同一张已发货订单再次收到 SHIP，本课应怎么处理？','拒绝，保留 SENT','收到同一动作两次不应发出两份商品。明确限制起始状态有助于避免重复执行。','回到 PAID 再发一次','这会凭空产生一次新的发货请求，项目里没有这样的规则。','把状态改成 NEW','重新开单是另一个动作，现有订单已经完成。','在纸上画一个箭头，从 PAID 指向 SENT。看看有没有一条从 SENT 再次执行 SHIP 的箭头。'),
L('让代码逐项表达状态转移',
'请补全 next 方法。只允许 NEW 收到 PAY 变成 PAID，NEW 收到 CANCEL 变成 CANCELLED，PAID 收到 SHIP 变成 SENT。其他组合保持原状。|主程序把合法枚举名和本次动作交进来。现在只编写规则，输入合法性已经由外层负责。可以在 switch 的每个分支直接返回，也可以用 break 之后统一返回 s。|特别测试先发货、已取消再付款等不合理顺序。只跑正常的下单链条无法证明状态不会被错误改动。',
`static Stage next(Stage s, String action) {
    switch (s) {
        case NEW:
            if (action.equals("PAY")) return Stage.PAID;
            ⟦// 补充取消动作¦if (action.equals("CANCEL")) return Stage.CANCELLED;⟧
            break;
        case PAID:
            ⟦// 付款后才可发货¦if (action.equals("SHIP")) return Stage.SENT;⟧
            break;
        default:
            break;
    }
    return s;
}`,[['NEW CANCEL','CANCELLED'],['PAID SHIP','SENT'],['NEW SHIP','NEW'],['CANCELLED PAY','CANCELLED'],['PAID CANCEL','PAID']],
'先定位 case，再判断动作。若当前分支没有匹配，break 离开 switch，外面统一返回原状态。','现在可以把方法在同一张订单上连续调用多次。每次把交回的状态作为下一轮的输入。',J('Stage s = Stage.valueOf(in.next());\nSystem.out.println(next(s, in.next()).name());','__EDIT__',stage),'实现一条订单的状态变化'),
C('把程序里的名字和长期保存的代号分开',
'每个枚举常量还有一个方法 ordinal()，表示它在声明中的顺序，从 0 开始。它方便某些内部操作，但把这个顺序当成长期存档代号会变得脆弱。后来在中间插入一个新状态，后面状态的位置就会整体改变。|用 name 保存有可读性，但改动枚举名称也需要兼容旧文件。更稳定的方案是给每一项分配一个不会随名称和顺序变化的外部编号，例如字符串 P。枚举也能有字段和构造方法。|下方每个常量后的小括号用来传入外部编号。最后一个常量之后的分号把常量清单和后面的成员分开。',
'enum Stage {\n    NEW("N"), PAID("P"), SENT("S");\n    final String key;\n    Stage(String key) { this.key = key; }\n}',
'如果把 REVIEW 加入 NEW 和 PAID 之间，哪种旧记录最容易被误读？','只存 ordinal 得到的 1','原来 1 对应 PAID。插入新项后，1 对应 REVIEW。如果没有版本迁移就会认错。','明确约定并保持不变的外部编号 P','只要读取与写入都按固定编号映射，声明顺序的变化不会影响它。','会自动按名称检查的旧记录 PAID','如果 PAID 名称没变，按名称读取仍可以找到它。改变的是声明位置。','把车票上的站点写成“路线第 2 站”。若在前方加一站，同一个序号还代表原来的站点吗？')
],
['订单状态用枚举以后，是否就不用检查能不能发货了？','枚举限制状态可取的名字。是否允许发货还取决于当前状态和业务规则，必须检查 PAID 等前置条件。',['会在输入处安全解析枚举','能推演 switch 中的 break','能写出拒绝后不改变状态的规则'],
[['为什么 enum 可以用 ==？','每个常量在对应的枚举类型中代表唯一的那一项。直接比较常量引用即可。普通字符串的内容相同却可能是两个不同实例。'],['新版本 Java 里的箭头形式呢？','在支持 switch 表达式的版本中，可以写 case NEW -> ... 来明确选择结果。为了让 JDK 8 也能运行，主线用传统形式。换版本时先弄清贯穿、默认分支和返回值的差别。']]],
[J(`Stage s = Stage.NEW;
int n = in.nextInt();
for (int i = 0; i < n; i++) {
    String action = in.next();
    Stage changed = next(s, action);
    if (changed == s) System.out.println("DENIED");
    else System.out.println(changed.name());
    s = changed;
}`,next,stage),'4 SHIP PAY SHIP SHIP','DENIED\nPAID\nSENT\nDENIED',
[['Stage s = Stage.NEW','记录起点','只有一份当前状态，每轮动作接着上一轮的结果处理。'],['switch (s)','先看现在是什么状态','匹配状态后再决定是否接受 action。'],['s = changed','让结果真正生效','如果漏掉这句，下一轮仍会使用原来的状态。']],
['输入 2 CANCEL PAY，第二行是什么？',['PAID','DENIED','NEW'],1,'取消后保留 CANCELLED，后续付款没有允许的转移。'],'临时删掉 s = changed;，再尝试输入 2 PAY SHIP，观察第二轮失败的原因。'],
['给设备维修单实现状态管理。开始为 OPEN。OPEN 收到 START 进入 ACTIVE，ACTIVE 收到 FINISH 进入 DONE，ACTIVE 收到 PAUSE 回到 OPEN。其他动作拒绝。每次成功打印新状态名，失败打印 DENIED。','输入 n（0 至 30），后面是 n 个动作单词。大小写敏感。处理完所有动作以后，另起一行输出 FINAL 和空格以及最后的状态。',
J(`State s = State.OPEN;
int n = in.nextInt();
for (int i = 0; i < n; i++) {
    State next = move(s, in.next());
    if (s == next) System.out.println("DENIED");
    else System.out.println(next.name());
    ⟦// 保存新状态¦s = next;⟧
}
System.out.println("FINAL " + s.name());`,`static State move(State s, String action) {
    ⟦// 实现状态转移¦switch (s) {
        case OPEN:
            if (action.equals("START")) return State.ACTIVE;
            break;
        case ACTIVE:
            if (action.equals("FINISH")) return State.DONE;
            if (action.equals("PAUSE")) return State.OPEN;
            break;
        default:
            break;
    }⟧
    return s;
}`,'enum State { OPEN, ACTIVE, DONE }'),
[['3 START FINISH START','ACTIVE\nDONE\nDENIED\nFINAL DONE','结束后禁止重开'],['2 FINISH PAUSE','DENIED\nDENIED\nFINAL OPEN','起点拒绝'],['4 START PAUSE START FINISH','ACTIVE\nOPEN\nACTIVE\nDONE\nFINAL DONE','暂停后重试'],['0','FINAL OPEN','没有动作'],['3 START START FOO','ACTIVE\nDENIED\nDENIED\nFINAL ACTIVE','重复和未知动作']],
['把状态和动作列成二列表，先找三条成功路线。','让每个成功动作直接返回指定枚举，其余情况返回旧值。','主循环每一轮最后都要执行 s = next;。'],
['原有枚举顺序发生改变后，最不适合直接用作长期文件标识的是哪一项？',['ordinal() 的位置数','明确约定的固定外部编号','保留不改的名称'],0,'ordinal 依赖声明顺序，顺序改变以后同一个数字可能对应另一项。'] ]
)

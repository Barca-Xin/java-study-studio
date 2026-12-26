import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
export default teach('1.17',32,'根据离散值选择 switch 分支，能解释共享 case、default、遗漏 break 的贯穿现象，以及字符与字符串两种写法。',
[
 ['选择表达式 · Selector','switch 括号中的表达式在进入时确定这次用于查找入口的值。主线使用兼容 JDK 8 的整数、字符和字符串写法。','switch (grade) { case \'A\': break; default: break; }'],
 ['分支标签 · case','给某个确定的备选值标记进入位置。几个连续标签可以共用后面的同一段处理逻辑。','case 2:\ncase 3:\ncase 4:\n    System.out.println("常用");\n    break;'],
 ['贯穿 · Fall-through','传统冒号式 switch 命中标签后会继续向下执行，直到 break、其他转移语句或结构结束。','case 1: System.out.print("A");\ncase 2: System.out.print("B"); break;']
],
[
C('把录音轨道配置翻译成分支',
'上一节我们问一个数落在哪个范围里。这次遇到几种明确的数量。录音工程只有一条音轨时要显示 SINGLE，恰好有 16 轨时显示 LARGE，2、3、4 轨共用 REGULAR，其余统一显示 OTHER。|传统 ~switch~ 先取得括号中的值，再找到与它相等的 case 标签。如果没有匹配的 case，而程序准备了 default，就从 default 处开始。冒号本身只标记入口，标签后的代码仍然要靠实际的指令来控制执行到哪里停止。|对于带复杂范围关系的分档，if 往往更直观。若值都能提前逐个说出，比如菜单编号、星期代号或字符等级，switch 很适合把这些选择列清楚。',
D('查找入口',['16 轨','case 16:\n    System.out.println("LARGE");\n    break;','LARGE','查到 16 的标签并进入。'],['3 轨','case 2:\ncase 3:\ncase 4:\n    System.out.println("REGULAR");\n    break;','REGULAR','从 3 的标签开始向后找到共用的语句。'],['5 轨','default:\n    System.out.println("OTHER");','OTHER','没有对应 case 时才从 default 进入。']),
'如果输入为 3，共用 case 2、3、4 后面的一条输出会打印几次？','一次','选择一个入口，向后只遇到一条打印语句。','三次','标签本身不会重复执行输出。','没有输出','case 3 虽然没有紧接自己的语句，却能继续进入共用部分。','沿着 case 3 的冒号向下读到第一条真实指令。'),
R('没有 break，下一段还会不会运行',
'本例用字符成绩展示了一种容易误判的情况。某人得到 D，程序在 D 标签下面打印 PASS。随后立刻是 F 标签，下面写着 PRACTISE。如果没有 break，D 那段执行完成后，Java 会不会再比较一次当前等级是不是 F？|传统 switch 只在进入时根据选择值寻找入口。进入以后遇到下一个标签，不会因为它写的是别的值就自动跳过。只有真正遇到 break 才会离开这个 switch。|下面最后一行写在整个 switch 之外，无论从哪一段离开都会来到它。请先按实际代码预测，不要替它补上心里想要的 break。',
`char grade = 'D';
switch (grade) {
    case 'A':
        System.out.println("GREAT");
        break;
    case 'D':
        System.out.println("PASS");
    case 'F':
        System.out.println("PRACTISE");
        break;
    default:
        System.out.println("UNKNOWN");
}
System.out.println("END");`,
'PASS\nPRACTISE\nEND','在 D 处进入，打印 PASS 后直接来到 F 后的指令。那里的 break 跳过 default，再执行外面的 END。','D 和 F 之间没有停止动作。最后还要考虑 switch 外部的输出。','找到 D 的标记，然后像读一段普通顺序代码那样向下读，直到第一个 break。'),
B('只让需要共享的两个等级共用输出',
'输入一个单独的成绩字母。A 输出 EXCELLENT，B 和 C 都输出 GOOD，D 输出 PASS，F 输出 RETRY，其余输出 UNKNOWN。每次只需一行。|保留 B 和 C 共用输出的位置，找到另一个本不应该继续向下的分支。测试时先给字母 D，再给 F。若只测试 F，就无法发现前一个分支有没有多打印。',
`char grade = in.next().charAt(0);
switch (grade) {
    case 'A': System.out.println("EXCELLENT"); break;
    case 'B':
    case 'C': System.out.println("GOOD"); break;
    case 'D': System.out.println("PASS"); ⟦¦break;⟧
    case 'F': System.out.println("RETRY"); break;
    default: System.out.println("UNKNOWN");
}`,
[['D','PASS'],['B','GOOD'],['C','GOOD'],['F','RETRY'],['X','UNKNOWN'],['A','EXCELLENT']],
'在打印 PASS 之后结束当前选择。不要在 B 标签后立刻写 break，否则它会在打印 GOOD 前离开。','相邻标签共享一段逻辑可以很清楚。已经执行过完整动作后仍然跑进下一段，则需要检查是否漏掉 break。'),
C('字符 case 和文字 case 怎样对应',
'~\'A\'~ 是一个 char，~"A"~ 是一个 String。如果读取的是完整的颜色单词，就应该在 switch 里使用字符串类型的标签，例如 "red" 和 "blue"。字符串 switch 从 Java 7 起可以使用，适合我们这套兼容 Java 8 的主线。|字符串标签按文字内容匹配，区分大小写。"blue" 可以命中对应标签，"Blue" 不会自动转成小写。读取代码时还要注意是否可能出现 null。传统字符串 switch 遇到空引用可能发生异常，本题保证至少有一个真实输入单词。|离散标签也有类型要求。这里普通的 int、char 与 String 能用于各自的选择，不能把 double 测量值照搬进这套传统语法。',
P("char grade = 'A';\nswitch (grade) { case 'A': break; }",'String color = "blue";\nswitch (color) { case "blue": break; }',['字符等级','颜色单词']),
'输入整个单词 "blue"，保存在 String 中。该怎样写一个对应标签？','case "blue":','选择值是字符串，完整单词使用双引号。',"case 'blue':",'单个 char 字面量不能包含这四个普通字母。',"case 'b':",'它是一个字符，也没有表达整个单词。','先找选择表达式的类型，再判断标签需要一个字符还是一段文字。'),
R('default 在中间，也只有一个进入位置',
'通常把 default 放在最后，这样更容易阅读。为了看清它的含义，本例刻意让它出现在中间。没有命中的情况会从这里开始，能否继续落到下一段仍由 break 等语句决定。|本次提供的是 green，没有匹配的颜色标签。请注意这里第一句调用 print，第二条可能运行的输出用 println。两段内容有没有换行也要按实际动作处理。|再想想输入 blue 时会不会因为 default 在前就一定执行它。入口是按匹配结果找到的，和从上到下问一串 if 不一样。',
`String color = in.next();
switch (color) {
    case "red":
        System.out.println("R");
        break;
    default:
        System.out.print("?");
    case "blue":
        System.out.println("B");
        break;
}`,
'?B','green 进入 default 后先输出问号，没有 break，于是继续写出 B。本次只换行一次。','不要在问号后主动换行，第一句是 print。','从 default 对应的位置向下顺着找，看到哪一个 break 才会退出？','green'),
B('补全颜色翻译器',
'输入英文单词 red、blue、green 中的一种，其他值不识别。输出对应的小写色名所代表的中文颜色，依次为红、蓝、绿。其他单词输出未知。输入区使用大写首字母也应视作未知。|不要用三个不同的变量接收同一次请求。只读一次，再让同一个选择值与不同标签比对。补充之前遗漏的蓝色处理与其他值的默认回复。',
`String color = in.next();
switch (color) {
    case "red": System.out.println("红"); break;
    ⟦// 在此处理蓝色¦case "blue": System.out.println("蓝"); break;⟧
    case "green": System.out.println("绿"); break;
    ⟦¦default: System.out.println("未知");⟧
}`,
[['blue','蓝'],['green','绿'],['red','红'],['Blue','未知'],['yellow','未知']],
'蓝色使用 case "blue":，执行输出后加 break。没有匹配的情况交给 default。','输入只被读取了一次。没有命中时仍然有明确的结果，大小写也遵守题面。'),
C('何时该把条件问题写成 switch',
'假设问题换成按连续温度分档，30 到 60 之间有许多个可能值。把每个数都写成一个 case 虽然有时可行，却遮住了真正的上下界。有多项逻辑组合时，用 if 表达“预约有效且有空位”也更加直接。|另外，普通 case 标签必须是符合要求的常量，不能写成 ~case score >= 60:~ 来代替一项区间判断。选择值只负责指出这次从哪里开始。|完成后可以在版本对照里查看后续 JDK 的 switch 表达式。主课先掌握带冒号的传统写法及贯穿规则，看到箭头式写法时再核对它的行为。',
T(['需要表达','容易读清的写法'],['只接受 A、B、C 三个操作','switch 枚举标签'],['价格达到门槛且拥有资格','if 与逻辑表达式'],['多个菜单编号执行相同操作','相邻 case 共用语句']),
'判断成绩是否在 60 至 79 之间，最清楚的主线写法是什么？','if (score >= 60 && score < 80)','两个比较明确表达范围端点。','case 60..79:','传统 Java 语法没有这种范围标签。','switch (score >= 60)','这里的判断结果为 boolean，也没有表达上限。','先区分问题需要检查一组固定的值，还是要检查一个区间。')
],
[J(`int n = in.nextInt();
switch (n) {
    case 1: System.out.println("SINGLE"); break;
    case 2: case 3: case 4:
        System.out.println("REGULAR");
        break;
    case 16: System.out.println("LARGE"); break;
    default: System.out.println("OTHER");
}`),'3','REGULAR',
[['switch (n)','只取一次数量','先按音轨数量找对应的配置。'],['case 2','共享处理','2、3、4 三种情况都会走到同一条打印语句。'],['default','其他值','没有命中前面的标签时打印 OTHER。']],
['输入 5 会显示什么？',['REGULAR','OTHER','LARGE'],1,'共享标签只列出了 2、3 和 4。'],'分别用示例中的 16、3 和 5 运行，再删掉 REGULAR 后的 break，观察哪组出现额外输出。'],
['整理开放时间。输入一个表示星期的整数，1 至 5 输出 WEEKDAY，6 与 7 输出 WEEKEND，其余输出 INVALID。第二行总是输出 END。请在传统 switch 中组织共享入口和跳出位置。','输入一个 int，输出恰好两行。',
J(`int day = in.nextInt();
switch (day) {
    case 1: case 2: case 3: case 4: case 5:
        System.out.println("WEEKDAY");
        ⟦¦break;⟧
    case 6: ⟦¦case 7:⟧
        System.out.println("WEEKEND");
        break;
    default:
        System.out.println("INVALID");
}
System.out.println("END");`),
[['1','WEEKDAY\nEND','工作日不能贯穿'],['5','WEEKDAY\nEND','工作日末尾'],['6','WEEKEND\nEND','第一个周末日'],['7','WEEKEND\nEND','第二个周末日'],['0','INVALID\nEND','未识别编号']],
['先判断哪几种号码需要共同进入一条输出。','工作日打印后要结束选择，6 和 7 则要共用周末分支。','把 END 放在整个 switch 之后，所有情况都会执行它。'],
['冒号式 switch 从一个标签进入后，遇到下一个不同标签却没有 break，会怎样？',['重新检查一次选择值','自动退出','可能继续执行下面的语句'],2,'进入位置已经确定，后续会顺序执行，直到真正遇到控制转移或结构结束。']],
['相邻 case 共用输出和遗漏 break 造成的贯穿，怎样判断哪种是预期的？','先确定每个值该输出几条信息，再沿着命中标签向下追。共用入口之前通常还没有执行完整动作，若已经完成该值的动作仍继续执行其他动作，就检查是否需要 break。',['能找出执行入口','能使用整数、字符与字符串标签','能识别贯穿与默认分支'],
[['每个 case 后都必须写 break 吗？','语法不强制。若需要在此结束选择，就要安排 break 或其他适用的转移。最后一段自然到末尾也能结束。'],['没有 default 会怎样？','普通语句形式下，未匹配到任何 case 时可以跳过整个结构。若题目要求对每个输入作答，通常需要兜底。']]]
)

import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const read=`static int readBatchSize(String text) throws Exception {
    int n = Integer.parseInt(text);
    if (n <= 0) throw new Exception("需要正整数");
    return n;
}`
export default teach('7.6',40,'用本例中的正整数读取任务区分 throw 与 throws。能把输入、验证和恢复放在合适的位置，按实际可能传播的受检异常写方法声明。',
[
 ['主动抛出 · throw','在当前执行位置把一个异常对象抛出，正常路线在这里中断，转去寻找相匹配的处理者。','throw new Exception("需要正整数");'],
 ['异常声明 · throws','写在方法参数列表之后，说明调用可能向外传播哪些异常类型。它本身不创建对象也不执行捕获。','static int readBatchSize(String s) throws Exception { ... }'],
 ['调用者 · Caller','发起本次方法请求的一层代码。被调用方法未在本层处理的异常可能沿调用路线继续交给它。','try { int n = readBatchSize(text); }']
],
[
C('文本解析成功了，为什么还需要拒绝输入',
'上一节输入 −2 完全可以用 Integer.parseInt 变成整数。可是现在本例要求输入 positive integer，即严格大于零的整数。一个数据可以符合语言的数值格式，却没有满足这次任务的业务要求。|把两道检查分别写出来。先问整段文字能不能表示 int，再问当前整数是否大于零。第一步失败由 parseInt 报告，第二步的约束只有我们自己知道，需要由程序的判断来表达。|如果所有事情都在同一个输入循环里完成，直接打印提示后 continue 往往就够了。若希望写一项可复用的读取方法，只在成功时交回整数，失败时让外层决定怎么通知用户，就可以主动抛出异常。',
D('两道检查',['输入 1.5','Integer.parseInt("1.5")','格式不通过','还没有得到整数，进不了正数判断。'],['输入 −2','int n = -2;\nif (n <= 0) { ... }','格式通过，范围不通过','需要由自己的规则报告这份失败。'],['输入 7','return 7;','成功交回整数','两道检查均已通过。']),
'输入 0 为什么需要另写一次判断？','0 能被解析为整数，却不是正整数','解析只确认整数格式与范围，不知道当前任务要求严格大于零。','parseInt 不支持字符 0','它可以正确返回整数零。','0 会自动抛 ArithmeticException','此处没有执行除零。','分开检查“是整数吗”和“大于零吗”。'),
R('new 创建信息，throw 改变接下来的路线',
'我们先把判断与处理写在同一个方法。~new Exception(...)~ 构造一份异常对象，括号里给出详细说明。放在 throw 后面时，这份对象才会被主动抛出。|输入为 −2。parseInt 正常返回，条件 n <= 0 成立，于是 throw 使后面的“接受”输出被跳过。catch 中的 e 接收到刚才的对象，getMessage 又能取得构造时传进去的文字。|本例用这一写法先呈现语法。若只是当前循环打印一次提示，实际开发完全可以使用更简单的 if 分支。下一步才把检查移到不同的方法层里。',
`String text = in.next();
try {
    int n = Integer.parseInt(text);
    if (n <= 0) {
        throw new Exception(n + " <= 0 !");
    }
    System.out.println("接受 " + n);
} catch (Exception e) {
    System.out.println("拒绝 " + e.getMessage());
}
System.out.println("下一项");`,
'拒绝 -2 <= 0 !\n下一项','主动抛出后立刻转向匹配的捕获。getMessage 保留创建时的说明，处理完仍能继续。','“接受”在 throw 之后，这次执行不会走到它。','先看 n 的正负，再顺着 catch 的参数 e 找信息。','-2'),
F('把正数要求移到方法边界',
'现在把“解析并要求为正”组织成 readBatchSize。调用者只愿意接收有效的正整数，若失败由它自己打印错误提示。方法头的 ~throws Exception~ 告诉外界，存在交不出正常结果的路线。|初稿已经能拒绝负数，却放过了零。请按“严格大于零”修复判断，使用 throw 抛出带有错误数值的异常。正数应继续走到 return。题目这一轮只输入合法整数文字，先专心检查范围。',
`static int readBatchSize(String text) throws Exception {
    int n = Integer.parseInt(text);
    if (⟦n < 0¦n <= 0⟧) {
        throw new Exception("非正数 " + n);
    }
    return n;
}`,
[['0','非正数 0'],['-2','非正数 -2'],['4','接受 4']],
'需要拒绝负数和零。若 n <= 0 就执行 throw，剩下的自然都是正数。','抛出时本次调用没有正常返回 int，调用者改走异常处理。验证通过则使用正常返回值。',s=>J(`String text = in.next();
try {
    System.out.println("接受 " + readBatchSize(text));
} catch (Exception e) {
    System.out.println(e.getMessage());
}`,s),'输入整数文字，严格要求大于 0'),
C('放在声明里的复数形式，和写在语句里的动作',
'把方法头和方法体分开看。~throws Exception~ 出现在形参列表之后，写的是类型。意思是调用此方法时，可能有对应类型的异常从这里传出来。声明本身不会让每次调用一定失败，也没有把任何异常处理掉。|~throw new Exception("...")~ 是具体的一条语句，给出的是异常对象。只有实际走到这条语句才会发生这次主动抛出。还能写 ~throw e~ 把手里的异常对象继续传出去。|如果可能向外传播多种受检异常，可以用逗号列出相应类型，例如 ~throws IOException, InvalidBatchSize~。RuntimeException 等非受检类型不要求强制写进 throws。下一节会真正定义第二个名字。',
T(['位置','后面写什么','作用'],['声明头的 throws','异常类型，可有多项','告诉调用者可能的失败'],['方法体的 throw','一份可抛出的对象','此刻打断正常执行'],['catch 中的参数','类型和变量名','匹配并接收传来的对象']),
'只在方法头写 throws Exception，且方法体正常返回，调用时会怎样？','可以正常得到返回值','声明表示可能性，不能替代具体的抛出行为。','自动建立一个新异常','没有写 new 或触发异常的执行步骤。','自动把所有异常都捕获','声明只说明可能继续向外传播。','注意“可能”与“现在就做”两个动词。'),
R('失败如何穿过中间一层',
'这次 main 调用 register，register 再调用 readBatchSize。最内层发现输入 0，抛出一份带文字的 Exception。中间层虽然声明了 throws，却没有相符的 catch，因此调用不会正常回到“登记”那条输出。|继续往外，main 里恰好用 try 包住 register，匹配的 catch 于是接住同一个异常。它能够取回最初的说明，再决定让用户重新输入或取消这一项。|向上追时，记住每个方法在失败操作以前出现的输出不会撤回，之后尚未执行的普通语句才会被跳过。',
J(`System.out.println("开始");
try {
    register("0");
} catch (Exception e) {
    System.out.println("提示 " + e.getMessage());
}
System.out.println("结束");`,read+`
static void register(String text) throws Exception {
    System.out.println("检查");
    int n = readBatchSize(text);
    System.out.println("登记 " + n);
}`),
'开始\n检查\n提示 需要正整数\n结束','检查已经打印。readBatchSize 没有返回有效数字，register 继续向外传播，入口负责显示提示。','throws 不会接住失败，register 中的登记语句没有执行。','先画 main → register → readBatchSize，再标出哪一层真正有 catch。'),
F('在知道该怎样恢复的那一层捕获',
'主程序已经准备好三条输入。让内部 requirePositive 只负责检查整数并交回它，遇到非正值就报告一个带有“拒绝 数值”的异常。外部循环的 catch 负责打印说明并继续下一次。|初稿在失败时直接 return 0。由于调用者约定只要正常返回就打印“通过”，它会把 0 当作有效资料。改成 throw 才能让外部明确分辨本次没有可用结果。|本题先用本例中的普通 Exception，下一节会把这种业务情况命名为更具体的类型。',
`static int requirePositive(int n) throws Exception {
    if (n <= 0) {
        ⟦return 0;¦throw new Exception("拒绝 " + n);⟧
    }
    return n;
}`,
[['4 0 2','通过 4\n拒绝 0\n通过 2'],['-3 -1 8','拒绝 -3\n拒绝 -1\n通过 8']],
'在不合格的分支用 throw new Exception(...)。给出的文字里需要包含输入 n。','上层没有得到伪造的有效数值，能正确选择失败路线，并继续读取后面的输入。',s=>J(`for (int i = 0; i < 3; i++) {
    int n = in.nextInt();
    try {
        int ok = requirePositive(n);
        System.out.println("通过 " + ok);
    } catch (Exception e) {
        System.out.println(e.getMessage());
    }
}`,s),'输入三个整数，内部方法只验证，主程序负责显示结果'),
C('没有处理者时，到底会停掉什么',
'本例讨论一路无人捕获的情况。若异常超出当前线程的入口，会交给未捕获异常处理机制，这条线程通常终止。我们目前的控制台例子只有主要的一条执行路线，所以经常表现为程序结束。|图形界面等程序可能有多个线程。一条任务失败并不保证其他线程也一起停止，更不能指望应用状态自动变得正确。应当在理解任务的边界上安排可操作的反馈与必要的清理。|不要为了让界面看似运行正常，就在每个地方放一个空的 catch。也不必对每一种程序缺陷都假装能够恢复。合理的选择可能是换输入、结束当前任务、向外报告，或者定位并修正代码本身。',
T(['所在位置','可以承担的职责'],['解析或校验方法','发现条件不符合要求，说明原因'],['中间调用者','能处理就处理，否则按要求声明传播'],['输入循环或界面入口','提示重试、终止当前操作或给出反馈']),
'中间方法不掌握重新输入的流程，却收到需要交给外层处理的受检异常，合理的做法是什么？','按要求声明传播，让合适的调用者处理','避免中间层伪装成功，同时保留原来原因。','用空 catch 吞掉并返回成功','调用方失去可用反馈。','只写一条 import','导入类型不会改变异常路线。','哪一层真正知道用户接下来还能做什么？')
],
[J(`while (in.hasNextLine()) {
    String text = in.nextLine();
    try {
        int n = readBatchSize(text);
        System.out.println("接受 " + n);
    } catch (NumberFormatException e) {
        System.out.println("不是整数");
    } catch (Exception e) {
        System.out.println(e.getMessage());
    }
}`,read),'-2\n1.5\n4','需要正整数\n不是整数\n接受 4',
[['throws Exception','声明责任','校验方法可能把受检异常交给调用者。'],['throw new Exception','触发失败','只在得到非正整数时主动抛出。'],['catch (NumberFormatException','按类型反馈','文字格式问题先单独处理，范围问题由后面的分支接住。']],
['为什么要把 NumberFormatException 的分支写在 Exception 之前？',['前者包含后者','精确分支若放在父类型之后就不可达','每个 catch 都会执行'],1,'Exception 可以匹配数字格式异常，必须先留出专门处理的机会。'],'将输入换成 0、+7、2147483648 三行。判断哪些是范围问题，哪些是文本无法解析为 int。'],
['编写座位编号校验方法。编号范围为 1 到 30。合法时把编号返回给 main 打印 SEAT 和号码。超出范围时主动抛出 Exception，消息为 RANGE。不是整数时由更具体的 catch 打印 FORMAT。每条单独处理。','三个空格分隔的输入单词，按顺序输出三行。',
J(`for (int i = 0; i < 3; i++) {
    String text = in.next();
    try {
        System.out.println("SEAT " + seat(text));
    } catch (NumberFormatException e) {
        System.out.println("FORMAT");
    } catch (Exception e) {
        System.out.println(e.getMessage());
    }
}`,`static int seat(String text) throws Exception {
    int n = Integer.parseInt(text);
    if (⟦n < 0¦n < 1 || n > 30⟧) {
        ⟦return 0;¦throw new Exception("RANGE");⟧
    }
    return n;
}`),
[['0 1 31','RANGE\nSEAT 1\nRANGE','两个越界方向与下限'],['1.5 30 A','FORMAT\nSEAT 30\nFORMAT','格式与上限'],['-2 10 3','RANGE\nSEAT 10\nSEAT 3','范围错误后继续'],['5 6 7','SEAT 5\nSEAT 6\nSEAT 7','全部正常']],
['先调用 parseInt，无法得到整数时由调用者的格式分支处理。','小于 1 或大于 30 都是范围问题。','判断成立时执行 throw new Exception("RANGE");，通过才 return n。'],
['throws 的职责是什么？',['立即抛出一个对象','声明方法可能继续向外传播的异常类型','保证下层绝不会失败'],1,'真正发出异常的动作可能是 throw，也可能由调用的代码或运行时触发。']],
['用 1.5、0 和 7 说明 readBatchSize 有哪几条离开方式。','1.5 在解析时就出现数字格式异常。0 解析成功但不符合正数要求，由我们的 throw 主动报告。7 完成两项检查，能正常交回整数。调用者根据路线决定显示什么并继续。',['能区分 throw、throws 与 catch','能为被调用者和调用者划分责任','能处理连续输入中的不同失败'],
[['能把所有方法都声明成 throws Exception 吗？','过宽的声明会让调用者难以知道怎样精确恢复，也可能违反重写约定。当前先沿用示例，再用下一节的具体异常缩小范围。'],['为什么不在刚 throw 之后立刻用自己的 catch 接住？','有时可以，但若本层只想给出普通提示，直接使用条件通常更清楚。跨越方法边界报告失败时，异常的用途更明显。']]]
)

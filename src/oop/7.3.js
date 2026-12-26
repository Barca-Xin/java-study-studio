import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const calc=`static void calculate(String text) {
    try {
        int d = Integer.parseInt(text);
        int q = 100 / d;
        System.out.println(q);
    } catch (ArithmeticException e) {
        System.out.println("除数为零");
    } finally {
        System.out.println("清理");
    }
    System.out.println("本层继续");
}`
export default teach('7.3',45,'沿三条不同路线推演 try、catch 与 finally，能确定异常发生后哪些语句被跳过、由哪一层接收，以及返回之前清理动作何时执行。',
[
 ['尝试区 · try','包住可能改变正常执行路线的操作。某一步抛出异常时，当前 try 中尚未执行的普通语句会被跳过。','try { int q = 100 / d; }'],
 ['捕获处理 · catch','按照异常对象的类型匹配处理分支。参数 e 接收传来的异常对象，可据此给出有意义的反馈。','catch (ArithmeticException e) { System.out.println("除数为零"); }'],
 ['离开前的动作 · finally','在正常离开或因异常、返回等方式离开相应结构时执行的一段代码。常用于必要清理。','finally { System.out.println("清理"); }'],
 ['异常传播 · Propagation','本层没有接住异常时，完成相应清理后继续向外寻找能接住它的处理位置。','main → calculate → 异常返回 main']
],
[
C('用同一个算式看三条执行路线',
'主程序把一段文字交给 calculate。它先用 ~Integer.parseInt~ 尝试取得整数，再计算 100 除以这个数的商。本层只准备了处理整数除零的 catch，外面的 main 则负责处理文字无法转换成整数的情况。|先点“输入 4”，按步骤看一次正常执行，再切换为 0 和 1.5。0 可以读成整数，失败发生在除法。1.5 无法读成整数，连除法都没有机会执行。图中列出关键语句，浅灰色的行在这条路线中不执行。|特别找一下三个时刻，哪一行首先没有正常做完，哪个 catch 真正接住了问题，清理和后续输出又按什么先后出现。完整代码可以在本节例程里运行。',
T(['输入文字','最先出现的情况','负责处理的位置'],['4','正常得到 25','不进入 catch'],['0','ArithmeticException','calculate 里的 catch'],['1.5','NumberFormatException','main 里的 catch']),
'输入 1.5 时，为什么本层的 ArithmeticException 处理不能接住问题？','先发生的是数字格式异常，类型不匹配','Integer.parseInt 已经失败，还没执行除法。','所有异常都只能在 main 里捕获','本层只要有相符的处理同样可以接住。','因为 finally 出现在前面','是否匹配取决于捕获的类型。','先确定 1.5 能否按整数解析。'),
R('第一条路线，正常完成 try',
'代码进入 try 以后，先打印进入提示，再计算 100 除以 4 并显示结果。没有发生异常时，catch 中的语句不会执行，因为没有任何异常对象需要它接收。|如果声明了 finally，程序在离开整个 try 结构之前还要执行它。这个例子里用一句“清理”让这个时刻显现出来。实际项目中可以在这里安排合适的收尾动作，而不必每次成功都打印一句清理。|最后还有一行“随后”。它写在整个结构的外面，与 finally 内的语句明确分开。请根据顺序写出全部四行。',
`int d = 4;
try {
    System.out.println("进入");
    System.out.println(100 / d);
} catch (ArithmeticException e) {
    System.out.println("除数为零");
} finally {
    System.out.println("清理");
}
System.out.println("随后");`,
'进入\n25\n清理\n随后','正常完成 try，跳过 catch，执行 finally 后进入外面的普通语句。','catch 只在对应失败时执行。finally 在本次正常路径同样会执行。','先遮住整个 catch 段再读一遍。'),
B('第二条路线，接住整数除零',
'输入一个整数 d。计算 12 / d，成功时打印商后再打印“成功”。若发生算术异常，应当只在 catch 里打印“除数为零”。两种情况都要打印“收尾”，最后打印“继续”。|注意原来写在 try 内部、位于出错操作后面的语句会被跳过。catch 处理完不会跳回原位置重算。若把成功提示写在整个 try 外面，失败时也会误报成功。|请把成功提示放进合适的位置，同时在清理区补上一行。',
`int d = in.nextInt();
try {
    int q = 12 / d;
    System.out.println(q);
    ⟦¦System.out.println("成功");⟧
} catch (ArithmeticException e) {
    System.out.println("除数为零");
} finally {
    ⟦¦System.out.println("收尾");⟧
}
⟦System.out.println("成功");¦⟧
System.out.println("继续");`,
[['0','除数为零\n收尾\n继续'],['4','3\n成功\n收尾\n继续'],['-3','-4\n成功\n收尾\n继续']],
'成功提示跟在 try 中打印商的语句之后。finally 只放两条路径都应做的收尾。','抛出后离开 try 余下的语句，进入匹配处理，再执行 finally。处理正常完成后，外面的继续提示才会出现。'),
C('第三条路线，本层没有匹配的 catch',
'回到 1.5。calculate 中的 catch 只处理算术异常，数字格式异常与它不匹配。本层不能把错误当成已经处理过的情况继续下走。它先执行本层的 finally，随后这次方法调用以异常方式结束。|于是 calculate 的普通后续语句“本层继续”被跳过。控制回到调用 calculate 的上层，若调用正处在一个能处理数字格式异常的 try 中，对应的 catch 得到同一个异常对象。外层处理完毕后，能继续执行外层后续。|如果一路找不到处理者，异常最终交给当前线程的未捕获异常处理机制，该线程通常会结束。单线程控制台程序往往随之停止。',
D('从内层返回入口',['第一处失败','Integer.parseInt("1.5")','NumberFormatException','还没开始除法。'],['本层收尾','finally { ... }','清理','当前层不匹配的 catch 没有执行。'],['外层处理','catch (NumberFormatException e)','不是整数','main 明确准备了这种类型的处理。'],['外层后续','System.out.println("结束");','结束','处理正常结束，回到外层普通路线。']),
'calculate 里位于整个 try 之后的“本层继续”在这条路线中会打印吗？','不会，该方法正以未处理的异常离开','外层捕获后不会跳回已经中断的内层方法。','会，finally 一结束就必定执行下一行','有待传播的异常时，要继续沿外层寻找处理者。','会，外面捕获以后会重跑 calculate','没有明确重试代码就不会重新调用。','把内层的普通后续和外层的普通后续分开画。'),
R('遇到 return，什么时候才真的回到调用者',
'本例特别提醒，即使 try 或 catch 中出现 return，离开这段结构时仍然要执行 finally。可以把本例读作“先算出打算交回的整数，再处理收尾，最后让调用者拿到这个整数”。|当 d 为 0 时，计算 return 右侧的 12 / d 自己就会失败，所以正常的返回值还没有得到。匹配的 catch 会准备另一个返回值 −1。这里的 −1 只用于观察路线，不能在所有计算任务里都当成失败标志。|外层的 println 需要先拿到 compute 的结果才能打印。猜一猜两次收尾文字与两个返回数值的先后。',
J(`System.out.println(compute(4));
System.out.println(compute(0));`,`static int compute(int d) {
    try {
        return 12 / d;
    } catch (ArithmeticException e) {
        return -1;
    } finally {
        System.out.println("离开");
    }
}`),
'离开\n3\n离开\n-1','两次都在实际交回结果前执行 finally，主程序收到值后才完成自己的打印。','每组先是收尾文字，再是 main 取得的计算结果。','外部 println 必须等参数表达式求值结束。'),
F('保留真正结果，别让清理语句抢走返回值',
'初稿在 finally 中也写了 return。这样即便 try 已经准备好正常结果，或 catch 已经准备好错误文字，新出现的控制转移仍会覆盖原来的去向。更严重时，它还可能把本该继续传播的异常盖住。|请让 finally 只负责打印“已处理”，随后让方法原先准备的结果到达 main。输入为非零时交回整数商对应的文字，输入为零时交回 ERROR。|这里的 String.valueOf 把整数结果转换为字符串，确保两条正常返回路径提供的是同一种类型。',
`static String run(int d) {
    try {
        return String.valueOf(20 / d);
    } catch (ArithmeticException e) {
        return "ERROR";
    } finally {
        System.out.println("已处理");
        ⟦return "结束";¦⟧
    }
}`,
[['5','已处理\n4'],['0','已处理\nERROR'],['-4','已处理\n-5']],
'删除 finally 中的 return，保留它的 println。原本的两个返回值已经在前面准备妥当。','当 finally 正常结束，原先的返回意图能够继续。尽量避免在这个清理位置再发起新的控制转移。',s=>J('System.out.println(run(in.nextInt()));',s),'输入除数，先打印清理记录，再由 main 输出真正结果'),
C('按任务决定要不要写 finally',
'普通 try 结构后需要至少一个 catch 或一个 finally。可以有多个按类型安排的 catch，但 finally 最多一个，放在所有 catch 后面。第九讲还会使用带资源声明的 try，它有适合自动关闭资源的另一套语法。|当程序正常执行到离开结构的过程，finally 在正常结束、异常退出或 return 时都有机会执行。但如果进程被强制中止，或控制一直停留在一个永不退出的循环里，就不能指望清理一定发生。|只想处理用户输错数字时，单独的 try 与 catch 通常已经足够。不必为了凑齐关键字再写一个空的 finally。真实资源要根据其关闭要求来安排。',
T(['路线','可能的执行顺序'],['try 正常结束','try → finally → 后续'],['出现匹配异常且处理正常结束','try 前段 → catch → finally → 后续'],['出现不匹配异常','try 前段 → finally → 向外传播'],['准备返回且清理正常完成','计算返回值 → finally → 交回结果']),
'普通 try 后有一个匹配的 catch，但没有需要清理的动作，能省略 finally 吗？','可以，保留 try 与 catch 即可','普通结构有合适的处理分支就能成立。','不能，所有 try 都要有 finally','这种要求过严。','必须改成只有 finally','没有对应捕获就无法完成原来的恢复。','判断是否有离开前必须执行的工作。')
],
[J(`String text = in.next();
try {
    calculate(text);
} catch (NumberFormatException e) {
    System.out.println("不是整数");
}
System.out.println("结束");`,calc),'1.5','清理\n不是整数\n结束',
[['Integer.parseInt','从内层开始','1.5 无法解析为整数。当前的 ArithmeticException 捕获不匹配。'],['"清理"','仍然离开内层','先执行这层的 finally，再继续传播。'],['catch (NumberFormatException','外层接手','main 处理数字格式异常，再打印结束。']],
['输入换成 0，哪一句又能出现？',['不是整数','本层继续','25'],1,'0 是合法整数，除法异常由内层接住，于是可以执行本层的后续。'],'用 4、0、1.5 各运行一次，拿三次输出对照本节开头的路线图，核对“清理”在每条路径里的先后。'],
['完成两层除法报告。内层把输入解析成整数并打印 100 除以它的商，遇到整数除零打印 ZERO。离开内层处理区时总要打印 CLEAN。内层正常结束时再打印 LOCAL。若输入不是整数，交给 main 打印 FORMAT。末尾统一打印 END。','输入一个短单词。按实际经过的路线每条记录占一行。',
J(`String s = in.next();
try {
    compute(s);
} catch (NumberFormatException e) {
    System.out.println("FORMAT");
}
System.out.println("END");`,`static void compute(String s) {
    try {
        int n = Integer.parseInt(s);
        System.out.println(100 / n);
    } catch (⟦RuntimeException¦ArithmeticException⟧ e) {
        System.out.println("ZERO");
    } finally {
        ⟦// 清理记录¦System.out.println("CLEAN");⟧
    }
    System.out.println("LOCAL");
}`),
[['1.5','CLEAN\nFORMAT\nEND','本层不接格式错误'],['0','ZERO\nCLEAN\nLOCAL\nEND','算术异常在本层处理'],['4','25\nCLEAN\nLOCAL\nEND','正常计算'],['abc','CLEAN\nFORMAT\nEND','文字格式失败'],['-2','-50\nCLEAN\nLOCAL\nEND','负的有效整数']],
['内层如果捕获 RuntimeException，就会把数字格式错误也误当成除零。','精确捕获 ArithmeticException。数字格式异常会自动沿外层继续。','finally 中打印 CLEAN，LOCAL 则必须放在整个内层结构之后。'],
['计算时抛出异常，内层没有合适捕获且 finally 正常结束，接下来怎样？',['继续执行普通的下一行','按原异常向外传播','自动重试'],1,'只有异常在当前层已被正常处理，才会沿当前层的普通路线继续。']],
['分别讲出输入 4、0、1.5 时，calculate 之后还能到达哪些位置。','4 正常算出 25，执行清理和本层继续。0 到达算术捕获，清理后也会继续。1.5 在解析时失败，内层只做清理，跳到外层数字格式捕获。三条路线最终都能达到 main 的结束提示。',['能找出失败后被跳过的语句','能识别匹配的捕获位置','能解释正常清理与返回顺序'],
[['catch 处理后会不会重新执行原来失败的那句？','不会自动重试。需要的话应在外面安排可终止的循环，并准备下一次需要的新输入。'],['finally 可不可以再抛一个新异常？','语法上可能，但它会使原先的异常或返回结果被覆盖。清理时要特别留意这类情况，能用自动资源管理时优先采用它。']]]
)

import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
export default teach('7.4',39,'跟着本例从输入 1.5 的异常报告查到 Integer.parseInt 的使用约定，能用逐行读取和局部捕获让一次格式错误不妨碍后续有效输入。',
[
 ['解析 · Parse','按指定规则把一段文字读成程序可以计算的值。解析整数需要整段文字能表示合法范围里的整数。','int n = Integer.parseInt("-12");'],
 ['数字格式异常 · NumberFormatException','数字文本不符合要求或超出所需类型的可表示范围时，整数解析可能抛出的非受检异常。','Integer.parseInt("1.5")'],
 ['逐行读取 · nextLine','从当前位置取得一行剩余内容并越过相应行结束标记。配合 hasNextLine 可在输入用尽后停止。','while (in.hasNextLine()) {\n    String s = in.nextLine();\n}']
],
[
C('先找到负责失败的那一步',
'本例先让 Scanner 的 nextLine 接收输入，再执行 ~Integer.parseInt(s)~。如果本次输入是 1.5，第一步成功了。文字完全可以包含一个小数点，nextLine 无须判断它是否为整数。|第二步才要求把整段文字读成十进制 int。1.5 中间的点不符合这条规则，parseInt 也不会自动把它四舍五入或截成 1。这里将出现 NumberFormatException。|第一次阅读异常报告时，先认出类型，再从几行调用信息中找到自己写的文件名。前面几行可能来自 Java 类库，最靠近失败处的那一行用户代码能告诉我们是哪次调用把这份文字交了进去。',
D('从文字到数字',['读入','String s = in.nextLine();','s 保存 "1.5"','读取文本正常完成。'],['尝试转换','int i = Integer.parseInt(s);','NumberFormatException','没有一个可交给 i 的正常整数结果。'],['跳过正常输出','System.out.println(i);','不会执行','若此处没有安排处理，异常会向外传播。']),
'输入 1.5 时，这份程序先成功做完了哪项操作？','把文字读进字符串 s','小数点可以出现在字符串里。','自动截成整数 1','parseInt 没有这样的截断规则。','成功打印整数后才报错','转换这一步已经中断。','分清是谁读文字，谁要求它符合整数规则。'),
R('阅读方法说明并检查正号、负号与零',
'试着读一份简短 API 说明。~public static int parseInt(String s)~ 表示可以按 Integer 类名调用，输入是一段字符串，成功时交回 int。开头允许一个普通的正号或负号，后面需要可解析的数字，最后得到的值还不能超过 int 范围。|不指定进制的这项方法使用十进制。字符串 "010" 在这里会得到十，和 Java 源码中某些以零开头的整数字面量规则不同。加号和前导零属于表示方法，变成整数再打印时通常不会保留。|下面三行都是合法输入。请写出实际保存的十进制整数。',
`System.out.println(Integer.parseInt("+03"));
System.out.println(Integer.parseInt("-12"));
System.out.println(Integer.parseInt("010"));`,
'3\n-12\n10','正号和多余的前导零没有成为结果的一部分，负号保留数值的正负含义，默认按十进制解析。','最后一项是一段交给 parseInt 的字符串，和直接在源代码中写 010 不同。','先去掉表示用的双引号，再判断每段文字所表达的数学整数。'),
B('给单次转换安排一个合适的处理',
'先只处理一整行。合法时打印解析后的整数。若包含小数点、字母或数值超出 int 范围，统一打印 WRONG。这里要求按原始文字严格解析，暂时不移除首尾空格。|初稿的 catch 写成了 ArithmeticException。输入 "1.5" 并没有执行整数除法，出现的异常属于另一个类型。请改成负责数字格式的那项，不要只用笼统的 Exception 让其他错误也被当作格式问题。',
`String s = in.nextLine();
try {
    int i = Integer.parseInt(s);
    System.out.println(i);
} catch (⟦ArithmeticException¦NumberFormatException⟧ e) {
    System.out.println("WRONG");
}`,
[['1.5','WRONG'],['3','3'],['-12','-12'],['2147483648','WRONG'],['2147483647','2147483647'],['abc','WRONG']],
'对照 parseInt 的失败约定，使用 catch (NumberFormatException e)。','这份处理只针对无法转换为 int 的情况。2147483648 虽然由数字构成，也超过了 int 正方向的上限。'),
C('同一份 catch 放在循环里还是外面',
'本例连续给出 3、1.5、4，目标是中间报错以后还能读到最后的 4。若把整个 while 包进一个 try，第二次解析失败会直接跳到包围循环的 catch。待 catch 正常结束，程序已经离开那条 while。|若把 try 和 catch 都放在每轮读取里面，一行出错只结束这一轮中未完成的尝试。处理完这一行，就能回到循环条件，读下一行。|交互式程序有时会用 while(true)。本工具允许把多行内容一次填进输入区，所以用 hasNextLine() 判断是否还有下一行，读完自然退出，保留原来逐项恢复的目的。',
P('try {\n    while (in.hasNextLine()) {\n        int n = Integer.parseInt(in.nextLine());\n        System.out.println(n);\n    }\n} catch (NumberFormatException e) {\n    System.out.println("WRONG");\n}','while (in.hasNextLine()) {\n    String s = in.nextLine();\n    try {\n        System.out.println(Integer.parseInt(s));\n    } catch (NumberFormatException e) {\n        System.out.println("WRONG");\n    }\n}',['一次失败就离开循环','每行各有一次处理机会']),
'对 3、1.5、4 三行输入，哪边在错误之后还能处理 4？','右边','每次处理结束仍处在 while 的循环体中。','左边','异常跳到循环外面的 catch 后不会自动回到 while。','两边都会自动重试 1.5','没有任何一段要求重新解析同一行。','找到 catch 的右大括号，再看自己是否仍在 while 内部。'),
R('让一行坏数据不影响下一次输入',
'下面直接输入三行，第一行 3、第二行 1.5、第三行 4。读到一行以后，nextLine 已将读取位置移到下一行开头。这意味着解析失败时，出错文字已经从输入中被取走，无须手动再丢弃下一行。|每个合法整数输出“读到”与数值，无法解析时只输出“请输入整数”。处理完最后一行，hasNextLine 再检查得到 false，程序离开循环。|假如在 catch 中又调用了一次 nextLine，接下来准备好的 4 可能会被跳过。请先按当前代码推演。',
`while (in.hasNextLine()) {
    String s = in.nextLine();
    try {
        int n = Integer.parseInt(s);
        System.out.println("读到 " + n);
    } catch (NumberFormatException e) {
        System.out.println("请输入整数");
    }
}
System.out.println("结束");`,
'读到 3\n请输入整数\n读到 4\n结束','第二行只触发本轮处理，第三行仍能正常转换。输入耗尽以后打印结束。','解析失败前已经读取了第二行。第三行不会被重试或丢弃。','把输入拆成三张纸，每次调用 nextLine 就取走一张。','3\n1.5\n4'),
B('同意去掉首尾空格，再拒绝内部的小数点',
'现在调整输入规则。每一行两端允许有普通空格，判断前先调用 trim 去掉它们。空行或全是普通空格的行，整理后没有任何数字，依然不能作为整数。行中间的空格和小数点同样不在允许范围内。|程序只统计成功与失败的行数。成功计数应当发生在 parseInt 正常返回之后，若提前放在转换前，失败的行就会同时被计入两边。请修复这两处。',
`int ok = 0, bad = 0;
while (in.hasNextLine()) {
    String s = in.nextLine();
    try {
        ⟦ok++;
        Integer.parseInt(s);¦Integer.parseInt(s.trim());
        ok++;⟧
    } catch (NumberFormatException e) {
        bad++;
    }
}
System.out.println(ok + " " + bad);`,
[['3\n1.5\n4','2 1'],['  7  \nabc\n +08','2 1'],['1\n\n2','2 1'],['1 2\n-3','1 1'],['2147483648','0 1']],
'先解析 s.trim()，成功之后才执行 ok++。catch 中只增加 bad。','每次处理一整行，首尾空格按约定整理，内部非法字符仍然被拒绝。一行只会被计入一类。'),
C('再读输入时，别停在同一份错误数据上',
'示例先取走一整行，再尝试转换，因此失败后直接进入下一轮就可以。如果换成 Scanner.nextInt() 直接要求读一个整数，遇到不符合格式的单词时可能出现 InputMismatchException。此时不匹配的单词可能仍然留在那里。若只捕获后原样重来，就可能再次遇到同一个单词。|可以按照输入约定先检查 hasNextInt，不合格时明确用 next 取走这个单词。也可以继续采用本节的逐行解析。选用哪种方式，要看任务以一行还是一个单词作为一份资料。|排查重复报错时，追踪读取位置和转换位置。每一轮都要有机会向后移动或明确退出。',
T(['方式','失败时的关键差别'],['nextLine 后 parseInt','当前行已经取走，解析失败不会把行放回'],['nextInt 直接读数字','格式不匹配时需留意原单词是否还在'],['hasNextInt 再决定','不合格时可另用 next 消费当前单词']),
'采用本节的逐行解析方案，catch 里无条件再执行 nextLine 可能造成什么？','跳过下一份本来可以处理的输入','出错的那一行已由前面的 nextLine 取走。','把出错行自动恢复成整数','额外读取并不会修正原内容。','只是清除一个一定存在的空格','nextLine 可能继续取走后面整行。','先定位输入是在哪条语句被消耗的。')
],
[J(`while (in.hasNextLine()) {
    String s = in.nextLine();
    try {
        int quantity = Integer.parseInt(s);
        System.out.println("数量 " + quantity);
    } catch (NumberFormatException e) {
        System.out.println("格式不符");
    }
}`),'3\n1.5\n4','数量 3\n格式不符\n数量 4',
[['hasNextLine','用输入结束来停下','按输入区中已经提供的行数处理，读完即可退出。'],['parseInt','逐行尝试','第一与第三行能得到整数，第二行在这里发生异常。'],['catch (NumberFormatException','本轮恢复','显示“格式不符”提示，随后仍在循环内部。']],
['如果给最后一行改成 +04，会显示什么？',['数量 +04','数量 4','格式不符'],1,'读取的是数值 4，打印得到正常的十进制表示。'],'在 1.5 与 4 之间再插入一行空白。观察会多一条什么提示，再试着给有效整数两侧留空格。'],
['逐行读取若干条输入。移除每行两端普通空格，能解析为 int 的行打印 OK 和对应整数，解析失败打印 BAD。最后输出成功行数和失败行数。空白行也算一条失败资料。','多行输入，最多 100 行。每个有效值输出如 OK 3，失败输出 BAD。最后一行输出成功数、空格、失败数。',
J(`int ok = 0, bad = 0;
while (in.hasNextLine()) {
    String line = in.nextLine();
    try {
        int n = Integer.parseInt(⟦line¦line.trim()⟧);
        System.out.println("OK " + n);
        ok++;
    } catch (NumberFormatException e) {
        ⟦break;¦System.out.println("BAD");
        bad++;⟧
    }
}
System.out.println(ok + " " + bad);`),
[['3\n1.5\n4','OK 3\nBAD\nOK 4\n2 1','本例的三次输入'],['oops\n-2\n +03 ','BAD\nOK -2\nOK 3\n2 1','失败后恢复并整理空格'],['1\n\n2','OK 1\nBAD\nOK 2\n2 1','中间空行保留'],['2147483648\n-2147483648','BAD\nOK -2147483648\n1 1','超过上界与合法下界'],['','0 0','没有输入时直接汇总']],
['每次先调用 nextLine，使用整理过的 line.trim() 进行解析。','失败时打印 BAD 并增加 bad，不能直接 break。','不要在 catch 里再读下一行。外层 while 会继续取得新的资料。'],
['为什么 Integer.parseInt("1.5") 不会自动得到 1？',['它要求能按整数规则解析的完整文本','它只接受正整数','它会自动转成 double'],0,'parseInt 负责按整数格式解析字符串，不进行浮点数到整数的截断。']],
['怎样让 1.5 的失败只影响当前这一行？','在循环中先取走一整行，将本轮转换放进自己的 try。只捕获数字格式异常并提示，处理正常结束后回到循环检查，下一轮能拿到后续的 4。',['能读懂 parseInt 的参数、结果和异常','能正确安排 catch 与循环的相对位置','能检查每轮是否向前消费输入'],
[['parseInt 会自动去掉前后空格吗？','这个入口不会替你清理普通空格。只有题面允许时，再显式调用 trim 后解析。'],['全是数字也会触发 NumberFormatException 吗？','会。比如 2147483648 已经超过 int 正向上限，无法交回合法 int。如果目标确实更大，应选合适的类型和解析方法。']]]
)

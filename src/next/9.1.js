import {unit,C,W,L,P,T,D,J} from './shared.js'

export default unit(
['9.1','读懂报错，保住下一笔记录','异常与恢复',42,'从异常类型、消息和调用路径定位故障，在能处理它的范围里捕获异常并继续工作。'],
[
C('程序能编译，为什么运行到第二行输入就停了',
'上一章的订单都按格式输入。真实的录入框可能先收到 12，接着收到字母 O 和数字 2 组成的 O2，最后才收到 15。对 O2 调用 Integer.parseInt 时，Java 无法按十进制整数解释这段文字。|这类运行过程中打断正常执行的情况，可以通过~异常~报告。抛出异常时，当前计算没有正常得到返回值，Java 会寻找能够处理该异常的代码。如果一直找不到，当前线程会因为未处理的异常而终止。|回想以前遇到的错误。写漏分号、转换失败和少算一次，是三种发生时机不同的问题。先判断问题的种类，才能选择排查方法。',
D('问题发生在哪一阶段',['少了分号','int n = 3','编译未通过','结构不完整，程序尚未开始执行。'],['输入不合法','int n = Integer.parseInt("O2");','数字格式异常','写法合法，但实际的字符串不能被解释成整数。'],['规则写错','int due = 20 + 5;\n// 本应减 5','结果为 25','程序正常运行，只有和期望结果比较才看得到差异。']),
'程序在读到 O2 时停下，最应该先查哪部分？','参与转换的实际字符串和转换语句','这一次编译已经结束，问题由具体数据触发。先保留这份输入，便于重复验证修复。','在所有语句末尾再加一个分号','若缺少必要分号，程序通常还没开始运行。为什么第一次输入 12 能顺利转换？','把计算总价的加法换成乘法','当前连数量都未成功得到。要先找到第一处中断，再去检查后面业务规则是否正确。','把程序分成三道门。先检查写法，再执行，最后对结果。输入 12 通过、换成 O2 才停，你已经穿过了哪一道门？'),
C('从一大段英文里找三条线索',
'看到异常信息时，先找异常类型。~NumberFormatException~ 指向数字格式问题。再看消息中的实际输入，确认它和你以为读到的内容是否相同。最后找到第一处自己写的类名和行号。|调用栈通常会先列出靠近异常发生位置的调用，再列出调用它的上层方法。最靠前的几行可能全是 Java 库内部代码，先找到你能编辑的那个位置。|下方是为了读懂结构而缩短的示意，实际行号随代码而变。请从第一个 Main 位置开始查起。编译错误的行号与运行异常的调用栈承担不同工作。',
'NumberFormatException: For input string: "O2"\n    at java.lang.Integer.parseInt(...)\n    at Main.quantity(Main.java:8)\n    at Main.bill(Main.java:15)\n    at Main.main(Main.java:24)',
'最先打开哪一行最有帮助？','第 8 行，quantity 的转换处','这是调用路径里最接近失败位置的课程代码。先核对收到的值，再沿上层找来源。','第 24 行，因为 main 是入口','从入口也能追查，但它离失败处最远。先找哪一行实际调用了可能失败的方法。','修改 Integer.parseInt 的库实现','库方法按约定拒绝了非法内容。先看看我们的代码为什么把这样的字符串交给它。','把报错想成一条转交记录。沿着它从失败处往外读，到第一处自己可以修改的代码就停下。'),
W('try 和 catch 怎样改变执行路线',
'用 ~try~ 的花括号围住可能失败的操作。若正常完成，后面的 catch 就跳过。若在 try 中抛出与 catch 声明匹配的异常，控制会直接转到处理代码，失败那一行之后还没执行的 try 内语句不会补做。|~catch (NumberFormatException e)~ 中的 e 是本次异常对象的局部名字。可以借助 e.getMessage() 读取详细消息。面向用户的输出通常更适合告诉他该如何改，本次用 INVALID 表示数字不合法。|下面在三个位置各放一条文字标记。顺着 "x" 这次失败的路径走，不要把 try 中的所有语句都算进输出。',
'System.out.println("开始");\ntry {\n    int n = Integer.parseInt("x");\n    System.out.println(n);\n} catch (NumberFormatException e) {\n    System.out.println("INVALID");\n}\nSystem.out.println("结束");',
'请按实际顺序写出所有打印的内容。','开始\nINVALID\n结束','转换失败直接转入 catch。处理过程正常结束后，继续执行整个结构下面的“结束”。','n 没有得到一个有效整数。程序不会把它默认为 0 再打印，转入 catch 后下一行是什么？','把 try 部分中出错位置后面的字都暂时遮住。再从匹配的 catch 里面接着读。'),
L('把一次可能失败的转换包起来',
'我们希望用户输入一个整数时，程序输出它的两倍。若输入不是 int 能表示的十进制整数，打印 INVALID。为了把注意力放在输入上，乘法使用 2L，避免把正确的大整数翻倍时先溢出。|先把读取的一整行单独保存。再让 try 只包围转换及紧随其后的正常输出，这样能清晰地看出哪一段失败后要转去哪里。',
`String raw = in.nextLine();
⟦int n = Integer.parseInt(raw);
System.out.println(2L * n);¦try {
    int n = Integer.parseInt(raw);
    System.out.println(2L * n);
} catch (NumberFormatException e) {
    System.out.println("INVALID");
}⟧`,[['O2','INVALID'],['-5','-10'],['2147483647','4294967294'],['9999999999999','INVALID']],
'在转换前写 try {，把两句正常操作包起来。在右花括号后写 catch (NumberFormatException e) { ... }。','格式合法和数值范围都是 parseInt 要检查的内容。即使全是数字，超过 int 范围时也会进入 catch。'),
C('一张坏票，为什么可能让后面整批都丢失',
'假设要处理三行输入。若把整个 for 循环包在一个 try 中，第二次出现异常时会直接跳到循环外的 catch。异常已经处理了，但第三次循环也没有机会再执行。|如果业务约定是“每行独立，一行失败不影响下一行”，可以把 try 和 catch 放在循环体内。每一轮先读完本行，再转换。一旦失败，本轮交给 catch，下一轮仍从新的输入开始。|请特别看两种程序里，catch 的右花括号和 for 的右花括号谁在外面。两种写法都有用途，取决于允许从哪里恢复。',
P('try {\n    for (String s : rows) {\n        System.out.println(Integer.parseInt(s));\n    }\n} catch (NumberFormatException e) {\n    System.out.println("X");\n}','for (String s : rows) {\n    try {\n        System.out.println(Integer.parseInt(s));\n    } catch (NumberFormatException e) {\n        System.out.println("X");\n    }\n}',['整批只有一次恢复机会','每条都有处理机会']),
'若 rows 为 "3"、"bad"、"9"，只有哪边还会输出 9？','右边','本轮 catch 执行完仍在 for 的范围里，下一轮可以继续。','左边','异常把控制交到了 for 外面。进入左边的 catch 后，循环还有入口能继续第三轮吗？','两边都不会','catch 的正常结束并不一定代表方法结束。先看右边处理完这一条以后，外部还有哪层结构。','把每份表都装进一个独立文件夹。哪种安排允许你把坏表放到一旁以后继续翻下一份？'),
W('程序能继续，也要告诉调用者发生了什么',
'如果 catch 里什么都不做，统计结果可能悄悄少算几条。对需要批处理的程序，可以同时记录成功数据的合计与错误条数。这样使用者知道是否需要重新提交。|本例允许负数，只要能转成整数就加入总额。“无法转换”和“业务不接受”还没有混在一起。下一节会处理格式正确但数值不被允许的情况。|把输入分成成功和失败两列。成功时更新 sum，失败时只更新 bad。最后分别读取它们的值。',
'String[] rows = {"10", "x", "-2", "8杯", "3"};\nlong sum = 0;\nint bad = 0;\nfor (String row : rows) {\n    try {\n        sum += Integer.parseInt(row);\n    } catch (NumberFormatException e) {\n        bad++;\n    }\n}',
'最终 sum 和 bad 分别是多少？分两行写。','11\n2','10、−2、3 都能转为整数。x 和 8杯 不合法，后者不会只截取前面的 8。','parseInt 允许负号，遇到其他单位文字会拒绝整条。先重新分好两列。','先用笔圈出能完整读成整数的字符串。圈内的数相加，圈外只计个数。'),
L('做一个能继续处理的导入器',
'输入头是记录数，随后每行一个可能带首尾空格的整数。输出每一行转换后的整数，失败的行输出 BAD。按照输入顺序逐行处理，一行失败不能丢掉剩余记录。|先消耗读完 n 后的行尾。每次用 nextLine 把这一整条取走，再 trim 后交给 parseInt。这样即使转换失败，下一轮也不会重复读取同一条坏数据。',
`int n = in.nextInt();
in.nextLine();
for (int i = 0; i < n; i++) {
    String line = in.nextLine().trim();
    ⟦System.out.println(Integer.parseInt(line));¦try {
        System.out.println(Integer.parseInt(line));
    } catch (NumberFormatException e) {
        System.out.println("BAD");
    }⟧
}`,[['3\n2\nx\n7','2\nBAD\n7'],['2\n 008 \n-4','8\n-4'],['3\nbad\n\n9','BAD\nBAD\n9']],
'把 try 和 catch 放在循环体内，并让读取整行发生在转换之前。空行 trim 后是空字符串，转换时同样会失败。','你已经把“遇到错误继续处理下一条”写成程序可以验证的行为。特别保留一组错误之后还有正确记录的用例。')
],
['给同学解释，为什么有了 catch 还是可能丢掉后面的记录？','异常发生后会离开尚未执行完的 try。如果整批循环都在 try 内，catch 在外面，剩余循环就被跳过了。需要逐条恢复时，每条记录都要有独立的处理范围。',['能找到异常中的用户代码位置','能沿正常和失败两条路线读程序','能让一条坏输入不影响下一条'],
[['为什么不直接 catch (Exception e)？','在这一步我们已经知道可能要恢复的是数字格式错误。捕获范围过大会把程序自己的空指针、越界等缺陷也错误地当成输入问题，导致真正的错误更难被看见。'],['用 nextInt 遇到非数字也能这样循环吗？','nextInt 遇到不匹配的输入时可能把原来的无效项留在输入中。若只重复调用它，下一次仍会失败。先取整行或用 next 取走一项，再做转换，恢复位置更清楚。']]],
[J(`int n = in.nextInt();
long sum = 0;
int bad = 0;
for (int i = 0; i < n; i++) {
    String text = in.next();
    try {
        int value = Integer.parseInt(text);
        sum += value;
    } catch (NumberFormatException e) {
        bad++;
    }
}
System.out.println(sum);
System.out.println(bad);`),'4 10 ERR 02 7','19\n1',
[['in.next()','先取走一项','保证下一轮从新字段开始。'],['Integer.parseInt','走正常路径','合法时创建 value 并更新 sum。'],['bad++','找出中断范围','转换出错跳过 sum 的更新，记录错误后进入下一轮。']],
['输入 3 bad 6 4，合计是多少？',['0','10','无法运行'],1,'每轮都有独立的 catch，第一条无效不会影响后两条。'],'把整个循环放进同一个 try，并把 catch 移到外面，对比输入 3 bad 6 4 的行为。'],
['逐行读取一批整数。忽略首尾普通空格。能完整转成 int 的行计入成功数和合计，不能转换的行计入失败数。遇到坏行继续处理。','第一行 n（0 至 30），接下来恰有 n 行，可能有空行或超大整数。依次输出成功条数、失败条数、成功整数之和，各占一行。允许负号，合计用 long。',
J(`int n = in.nextInt();
in.nextLine();
long sum = 0;
int good = 0;
int bad = 0;
for (int i = 0; i < n; i++) {
    String row = in.nextLine();
    ⟦// 独立处理当前记录¦try {
        int x = Integer.parseInt(row.trim());
        sum += x;
        good++;
    } catch (NumberFormatException e) {
        bad++;
    }⟧
}
System.out.println(good);
System.out.println(bad);
System.out.println(sum);`),
[['4\n8\nbad\n 2 \n-3','3\n1\n7','中途出错仍需继续'],['0','0\n0\n0','没有数据'],['3\n\nx\n5','1\n2\n5','空行和文字'],['3\n2147483647\n1\n999999999999','2\n1\n2147483648','读取范围与合计范围不同'],['2\n  09  \n8 3','1\n1\n9','整行只允许一个整数']],
['不要用 next() 替代 nextLine()，否则空行和含空格的一整行无法正确识别。','先完成转换，成功以后才增加 good。','在每轮内部 catch NumberFormatException，只在 catch 中增加 bad。'],
['以下哪个输入对 Integer.parseInt 来说是合法十进制整数？',['"3.0"','"-3"','"3件"'],1,'负号可以表示负整数，小数点和单位都不属于这里的整数写法。'] ]
)

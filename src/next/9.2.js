import {unit,C,W,L,P,T,D,J} from './shared.js'

export default unit(
['9.2','把失败原因传给能处理它的人','校验、throw 与 throws',43,'区分输入格式与业务约束，主动报告非法参数，在恰当的调用层捕获，并理解方法声明中的异常约定。'],
[
C('格式合法的整数，也可能不能用',
'昨天我们让程序读到 O2 时拒绝这一条。现在顾客要求购买 −2 杯。它可以通过 Integer.parseInt，因为它确实是一个合法的整数，却不符合购买数量必须大于 0 的要求。|先辨认两个层次。能否从原始文字得到一个数，属于格式问题。这个数在当前操作中是否允许，属于业务规则。把两道检查分开，用户才知道该改字符还是改数量。|下面还规定一次最多买 50 杯。从同一份表中分别挑出“转换失败”“转换成功但超出范围”“可以执行”三类输入。',
D('下一步应该做什么',['含字母','Integer.parseInt("2O")','格式错误','末尾是英文字母 O，数字转换没有成功。'],['零件订单','int n = Integer.parseInt("0");','范围错误','转换成功，但不满足 1 到 50 的业务约束。'],['有效数量','int n = Integer.parseInt("20");','接受 20','两次检查都通过，才可以改变库存。']),
'如果输入是 51，需要给出什么反馈？','说明允许的数量范围','它是可解释的整数。告诉用户允许 1 至 50，比笼统的“输入错误”更能帮助修正。','说输入不是整数','试着单独执行 Integer.parseInt("51")。这一步本身能否得到有效结果？','按 50 件自动成交','截到上限会改变顾客请求的数量。只有业务明确约定可以调整时才这样处理，本题要求拒绝。','表格里填了一个真实存在的日期，却不是可以预约的日期。数字写法和业务是否允许，是两道不同的检查。'),
W('用 throw 主动报告不合法的调用',
'有些方法要求调用者必须给合法参数。若条件不成立，继续做下去会造成错误结果，可以用 ~throw new IllegalArgumentException(...)~ 主动抛出一个异常对象。括号里的文字说明为什么拒绝。|throw 执行后，当前方法不再沿正常路线继续，也不会假装返回 0。Java 沿调用路径寻找合适的 catch。这个效果和普通的 return false 不同，调用者要用异常处理机制接住它。|下方只展示一次调用。注意赋值右侧若没正常完成，左侧变量就得不到结果。',`static int valid(int n) {
    if (n < 1) throw new IllegalArgumentException("至少一件");
    return n;
}
// main 中
try {
    int x = valid(0);
    System.out.println(x);
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}
System.out.println("下一笔");`,
'分两行写出实际显示的文字。','至少一件\n下一笔','valid 主动报告失败，try 里的打印被跳过。catch 读取异常携带的消息，之后主程序还能继续。','throw 不会把 0 交还给调用者。先找 catch 中真正打印的文字，再读整个结构下面的语句。','想象柜台收到一张“至少一件”的退回单。没有合法数量可录入，但处理完这张退回单还可以接待下一位。'),
C('为什么 catch 的顺序也会影响结果',
'NumberFormatException 是 IllegalArgumentException 的一个子类。所以处理器看到 NumberFormatException 时，也可以把它当成更宽泛的 IllegalArgumentException。|同一组 catch 会按书写顺序寻找第一个匹配的处理器。如果你先写较宽的类型，后面的子类型就再也没有机会接到异常，编译器会提示这个分支已经被捕获。|本题希望数字格式有单独反馈，就把更具体的格式异常放在前面，随后再处理其他非法参数。若 try 的范围很大，别把不相关库函数的异常误认为用户输入错误。',
P('catch (NumberFormatException e) {\n    System.out.println("FORMAT");\n} catch (IllegalArgumentException e) {\n    System.out.println("RANGE");\n}','catch (IllegalArgumentException e) {\n    System.out.println("RANGE");\n} catch (NumberFormatException e) {\n    System.out.println("FORMAT");\n}',['窄类型先接收','宽类型先接收']),
'想保留 FORMAT 和 RANGE 两种不同答复，应该采用哪种顺序？','左边，先具体再宽泛','先给特殊情况一个机会，剩下的非法参数交给第二层。','右边，先宽泛再具体','较宽泛的异常类型能接住它的子类，后面那个分支还有哪一种输入可以到达？','顺序任意，Java 会自动重排','Java 按写出的顺序匹配，不能指望它重新排列两个处理器。','先设一个“所有订单问题”窗口，再在后面设一个“数量格式问题”窗口。若第一处已经接收了全部问题，第二处还会接到谁？'),
L('让调用者区分格式错与数量错',
'外层程序已经写好两个 catch，分别显示 FORMAT 和 RANGE。请补全 parseQty，先把给定字符串转换成整数，再要求它在 1 到 50 之间。遇到范围错误，明确抛出 IllegalArgumentException。|注意不要把所有错误都转换成同一个值，否则外面已经安排好的两个反馈分支就失去了作用。请用 1、50、0、51 和含字母的编号逐个核对。',
`static int parseQty(String s) {
    int n = Integer.parseInt(s);
    ⟦// 若 n 小于 1 或大于 50，抛出异常¦if (n < 1 || n > 50) {
        throw new IllegalArgumentException("range");
    }⟧
    return n;
}`,[['0','RANGE'],['51','RANGE'],['2O','FORMAT'],['50','50'],['1','1']],
'条件内部写 throw new IllegalArgumentException("range");。数字转换失败时 parseInt 自己会给出更具体的异常。','低层代码知道哪条规则被违反，外层代码负责把不同原因展示给使用者。',J('try {\n    System.out.println(parseQty(in.next()));\n} catch (NumberFormatException e) {\n    System.out.println("FORMAT");\n} catch (IllegalArgumentException e) {\n    System.out.println("RANGE");\n}','__EDIT__'),'补全 parseQty 方法'),
C('throw 与 throws 只差一个字母',
'下一节读文件时，即使路径在代码里写得很好，文件也可能已经被移动，或者暂时无法读取。~IOException~ 是一种受检异常，编译器要求可能发生它的代码作出安排。要么在合适的地方捕获并处理，要么在声明中写 ~throws IOException~，把这项责任传给调用者。|throw 是现在抛出一个具体的异常对象。throws 是在方法签名里提前说清楚，调用这个方法可能需要处理哪类异常。光写 throws 不会创建异常，也不会自动恢复。|刚才的 IllegalArgumentException 和 NumberFormatException 都属于 RuntimeException 这一支，编译器不强制写进 throws。它们仍然可能在运行时发生。',P('static void load() throws IOException {\n    throw new IOException("无法读取");\n}','try {\n    load();\n} catch (IOException e) {\n    System.out.println("稍后重试");\n}',['低层在签名中声明','上层在调用处处理']),
'某个方法只用 throws IOException 把问题传给上层，是否说明读取一定成功？','不说明，它只声明了一种失败可能','上层仍要决定怎样对待这次失败。声明和实际采取恢复动作是两步。','是，编译器会帮它重试','代码里没有重试循环。仅仅声明某个异常不产生额外的业务动作。','一定失败，throws 就是抛出','真正执行抛出的关键字是 throw。一个声明了 throws 的方法也可能顺利完成。','“有可能晚到”和“现在已经晚到”是两句话。签名中的声明说明可能性，真正执行 throw 才报告这次失败。'),
W('无论成功还是失败，都想做的一件事',
'一条输入处理结束后，无论成功还是被拒绝，都希望更新“已处理条数”。可以考虑 ~finally~，它通常会在离开 try 和 catch 的过程中执行，包括即将 return 的情形。|它适合做必须完成的清理或收尾，不适合用新的 return 掩盖前面的返回结果或异常。若进程被强制终止，也不能依赖 finally 一定执行。文件开关会在下一节用更合适的自动关闭结构。|现在按两条输入模拟，每次先从 try 开始。遇到非法文字时，记录 catch 打印什么，再看最后一段。',`String[] rows = {"5", "x"};
for (String row : rows) {
    try {
        System.out.println(Integer.parseInt(row));
    } catch (NumberFormatException e) {
        System.out.println("BAD");
    } finally {
        System.out.println("END");
    }
}`,
'依次写出四行输出。','5\nEND\nBAD\nEND','成功时不进入 catch，失败时进入 catch。两次正常离开这一组结构都会执行 finally。','请按一整轮一整轮写。第一轮结束时就会出现 END，不会等到整个循环完成。','把 finally 想成每一份单据处理完都要盖的结束章，哪怕这张单据的结论是拒绝。'),
L('没有数据时，怎样把决定交给调用者',
'下面模拟从存档里拿到一条商品代码。为了先学清方法间的异常约定，这一步用一行文字代替真实文件。若 trim 之后为空，loadCode 主动抛出 IOException。否则返回清理后的代号。|main 已经准备好捕获 IOException 并显示 MISSING。草稿已经用 throw 报告空数据。先运行一次，检查为什么编译器还要求声明或处理。然后补足声明，让调用者接住它。',
`static String loadCode(String line) ⟦¦throws IOException⟧ {
    String value = line.trim();
    if (value.isEmpty()) throw new IOException("empty");
    return value;
}`,[['   ','MISSING'],[' A7 ','A7'],['T','T']],
'在方法的圆括号后面、左花括号前写 throws IOException。方法体里判断内容为空时 throw new IOException("empty");。','由 main 把底层异常翻译成“没有记录”。下一节会将模拟换成真正的 UTF-8 文件。',J('try {\n    System.out.println(loadCode(in.nextLine()));\n} catch (IOException e) {\n    System.out.println("MISSING");\n}','__EDIT__'),'写方法声明和报告失败的语句')
],
['一个方法声明 throws IOException 和在内部捕获 IOException，分别把恢复责任放在哪里？','声明 throws 让调用者处理或继续向上声明。内部 catch 可以在这一层恢复、转换或继续抛出，选择应取决于哪一层掌握足够的信息。',['能区分非法格式和非法业务值','能解释 throw 与 throws','能选择具体处理器并跟踪 finally'],
[['是否每一次用户输错都必须抛异常？','不必。容易预见、便于直接判断的业务结果也可以用返回值表达。比如库存不足是常见情况，sell 返回 false 就很清楚。异常适合从当前无法完成工作的层次向上报告问题。'],['为什么 main 写 throws 以后还能编译？','它把可能的失败继续交给运行环境。如果实际异常没有在任何一层处理，用户通常会看到一段错误信息。正式应用应当在合适的边界提供能理解的反馈。']]],
[J(`String text = in.nextLine();
try {
    int n = quantity(text);
    System.out.println("OK " + n);
} catch (NumberFormatException e) {
    System.out.println("FORMAT");
} catch (IllegalArgumentException e) {
    System.out.println("RANGE");
} finally {
    System.out.println("END");
}`,`static int quantity(String s) {
    int n = Integer.parseInt(s.trim());
    if (n < 1 || n > 50) {
        throw new IllegalArgumentException("quantity");
    }
    return n;
}`),'51','RANGE\nEND',
[['int n = quantity','观察控制权变化','调用进入 quantity。若方法没有正常返回，OK 那一行也不会执行。'],['throw new','业务规则主动拒绝','51 可以正常转成整数，但不在 1 到 50 的范围内。'],['finally','比较三条路径','无论输入 9、bad 或 51，都会在最后显示 END。']],
['输入 bad，会先打印哪行？',['OK bad','RANGE','FORMAT'],2,'parseInt 先失败，最具体的格式异常在第一个 catch 得到处理。'],'把两个 catch 对调，观察编译器怎样提醒已经被覆盖的分支，再恢复原代码。'],
['给每个输入字段分类。先用 Integer.parseInt 转换，转换失败输出 FORMAT。若值不在 0 到 100 内输出 RANGE。合法时输出 OK 和一个空格及整数。最后单独打印合法记录数。','输入字段数 n（1 至 20），后面 n 个不含空白的字段。格式按 parseInt 判断，例如 +7 可转换，过大的整数视为 FORMAT。每个字段都要得到一行反馈。',
J(`int n = in.nextInt();
int good = 0;
for (int i = 0; i < n; i++) {
    String text = in.next();
    ⟦// 按格式、范围分别处理¦try {
        int x = score(text);
        good++;
        System.out.println("OK " + x);
    } catch (NumberFormatException e) {
        System.out.println("FORMAT");
    } catch (IllegalArgumentException e) {
        System.out.println("RANGE");
    }⟧
}
System.out.println(good);`,`static int score(String s) {
    int x = Integer.parseInt(s);
    ⟦// 超出范围就抛出 IllegalArgumentException¦if (x < 0 || x > 100) throw new IllegalArgumentException("score");⟧
    return x;
}`),
[['4 80 x -1 100','OK 80\nFORMAT\nRANGE\nOK 100\n2','三种分支'],['3 0 100 101','OK 0\nOK 100\nRANGE\n2','上下界'],['2 z 9999999999999','FORMAT\nFORMAT\n0','不可转换'],['3 +7 -3 008','OK 7\nRANGE\nOK 8\n2','符号和前导零']],
['读取一个字段以后，在本轮内部 try 调用 score。','先接 NumberFormatException，再接 IllegalArgumentException。','只在 score 正常返回时增加 good。'],
['哪项操作真正创建并报告一次失败？',['throws IOException','throw new IOException("missing");','声明变量 IOException e;'],1,'throws 描述可能性，throw 交出实际异常对象。'] ]
)

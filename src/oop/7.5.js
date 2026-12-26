import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const shareLoad=`static void shareLoad(int units, int groups) {
    int share = -1;
    try {
        share = units / groups;
    } catch (ArithmeticException e) {
        System.out.println(e.getClass().getSimpleName());
    } finally {
        System.out.println(units + " / " + groups + " = " + share);
    }
}`
export default teach('7.5',41,'沿着分配器的失败路线，选择合适的捕获顺序。能从异常对象取出信息，沿调用栈定位自己代码中的出错点，并区分错误报告与正常结果。',
[
 ['捕获顺序 · Catch order','多个 catch 按书写顺序尝试匹配。子类型的专门处理要排在能够覆盖它的父类型之前。','catch (ArithmeticException e) { ... }\ncatch (RuntimeException e) { ... }'],
 ['异常消息 · getMessage','异常对象携带的详细说明字符串。有时可能没有给出具体文字，不能只靠一段固定英文判断类型。','String message = e.getMessage();'],
 ['调用栈信息 · Stack trace','异常所携带的调用位置记录。通常从靠近异常产生的位置向外列出调用者。','e.printStackTrace();']
],
[
C('先处理具体情况，再考虑更一般的情况',
'本例把 ~catch (Exception e)~ 放在前面，再写 ~catch (ArithmeticException e)~。考虑一个整数除零异常。它既是 ArithmeticException，也属于 RuntimeException，继续向上还是 Exception。第一个宽泛的捕获已经可以接住它。|同一组 try 的 catch 只选择第一个匹配分支。因此第二个更窄的分支永远没有机会被选中。这种父类在前、把后面子类完全覆盖的写法会在编译时被拒绝。|把具体算术异常放在前面，剩余的其他合适类型再交给更一般的分支。对于互不包含的兄弟类型，没有谁一定要先于谁。若没有合理的统一处理方式，也不必强加一个宽泛捕获。',
P('catch (Exception e) { ... }\ncatch (ArithmeticException e) { ... }','catch (ArithmeticException e) { ... }\ncatch (Exception e) { ... }',['窄分支已被覆盖','具体情况先得到机会']),
'左侧代码为什么会被拒绝？','第一个处理范围已经包含第二个分支能处理的全部对象','后面的算术分支无法到达。','每个 try 只能有一个 catch','可以有多条可达的捕获分支。','ArithmeticException 不是异常','它属于 RuntimeException 这一支。','沿异常继承树从算术异常往上找。'),
R('回到 share 初值为 −1 的例子',
'本例给 shareLoad 中的 share 一个备用初值 −1。若 100 除以 4，右边先算出 25，再写入 share。若 100 除以 0，右侧运算会中断，赋值本身来不及完成。|catch 接住这次算术异常，先打印错误类型。随后 finally 仍会打印 share，显示的是此前保留下来的初值。不要把 −1 理解成 Java 规定的除零结果。例如 −4 除以 4 本来就能正常得出 −1。|这里用异常类名代替可能随实现变化的整段消息，便于提交练习稳定核对。下方例程还会直接使用 getMessage。',
J(`shareLoad(100, 4);
shareLoad(100, 0);
System.out.println("完成");`,shareLoad),
'100 / 4 = 25\nArithmeticException\n100 / 0 = -1\n完成','第二次赋值右侧失败，share 保留 −1。捕获先打印类型，清理区再显示当时的变量值。','第二次的错误提示早于 finally 中的算式。−1 来自初始化。','先看 share 是在哪一行第一次有值的。'),
B('将格式错误与算术错误分成两条反馈',
'输入一段文字，先解析成整数再算 100 除以它。文字不合法，输出 FORMAT。成功解析但为零，输出 ZERO。其他合法情况下只输出整数商。|初稿把第一组和第二组提示写反。请沿着不同实参找到真正产生异常的语句。NumberFormatException 与 ArithmeticException 都属于运行时异常，但两者之间没有父子包含关系，可以分别捕获。|注意不要在一个宽泛的 RuntimeException 后再接这两个具体类型。',
`String text = in.next();
try {
    int n = Integer.parseInt(text);
    System.out.println(100 / n);
} catch (NumberFormatException e) {
    System.out.println("⟦ZERO¦FORMAT⟧");
} catch (ArithmeticException e) {
    System.out.println("⟦FORMAT¦ZERO⟧");
}`,
[['0','ZERO'],['1.5','FORMAT'],['5','20'],['abc','FORMAT']],
'解析失败与除法失败由两个不同的类型报告。ZERO 只给算术异常。','每次最多选一条匹配的 catch。输入 1.5 时根本不会进入那一步除法。'),
C('怎样从一段长报告中找自己该改的那一行',
'看下方缩短后的报告。第一行给出异常全名和一段说明，ArithmeticException 提示运算出现问题。后面每行以 at 开始，指出当时正执行的方法、源文件和行号。这里的数字只用来示范读法，编辑代码后实际行号会跟着变化。|从靠近异常产生处的一端读。Main.shareLoad 的第 8 行执行了失败操作，Main.main 的第 18 行则负责发起这次调用。先检查第 8 行表达式是怎样失败的，再回到第 18 行追问为什么它会收到 0。|若顶部有多条 java.lang 或其他类库记录，就继续往下找到第一条自己项目里的位置。调用者信息能帮你找到错误数据从哪里进入。',
`java.lang.ArithmeticException: / by zero
    at Main.shareLoad(Main.java:8)
    at Main.main(Main.java:18)`,
'这份报告要先去哪个位置查看实际的除法语句？','Main.java 第 8 行的 shareLoad','第一处本项目的栈记录已经指向该方法。','Main.java 第 18 行的 main','这一行是上层调用处，适合接着追数据来源。','程序的最后一行','报告中有更明确的位置。','读最靠近异常名的第一条 at。'),
R('用方法名核对调用链，不背固定行号',
'~getMessage()~ 只尝试取出一段简短说明，~printStackTrace()~ 会输出异常及其调用栈，通常交给标准错误流。这里为了观察顺序，先用另外的 getStackTrace() 得到一组位置记录，再分别取前两项的方法名。|中括号里的 0 和 1 暂时读作“第一项”和“第二项”。第八讲会解释为什么数组下标从 0 开始。本例由 main 调用 shareLoad，让一次整数除零在 shareLoad 内部发生，随后从外层捕获。|为了使异常位置可以稳定观察，我们让同一条除法只触发一次，不输出可能因 JDK 不同而变化的完整行号。',
J(`try {
    shareLoad(100, 0);
} catch (ArithmeticException e) {
    System.out.println(e.getClass().getSimpleName());
    System.out.println(e.getStackTrace()[0].getMethodName());
    System.out.println(e.getStackTrace()[1].getMethodName());
}`,`static void shareLoad(int a, int b) {
    System.out.println(a / b);
}`),
'ArithmeticException\nshareLoad\nmain','先打印类型，再看到失败发生的 shareLoad 和调用它的 main。正常商没有机会被打印。','异常的栈记录从靠近产生位置的方向向外排列，而非 main 写在最前。','确认是哪一条表达式真正执行了除法。'),
F('让用户提示稳定，让调试信息保留细节',
'开发时我们可以读取原始消息和调用栈，但给学习者展示结果时，最好让他们知道下一步怎么改。下面要求返回正常整数商，失败时分别给出中文提示。不要把具体英文消息当作判断条件。|在这个范围已明确的小方法中，先用一个 catch 处理整数除以零，再用另一个处理数字文本。原来的 catch 把两者都变成“调用失败”，很难知道应该改除数还是改输入的格式。请按类型分别回应。|这里保留返回结果为 −1 的合法情况，防止正常的 −1 和失败混淆。',
`static String report(String text) {
    try {
        return String.valueOf(12 / Integer.parseInt(text));
    } catch (⟦RuntimeException e) {
        return "调用失败";¦ArithmeticException e) {
        return "除数不能为零";
    } catch (NumberFormatException e) {
        return "请填写整数";⟧
    }
}`,
[['0','除数不能为零'],['1.5','请填写整数'],['-12','-1'],['3','4']],
'不要依赖消息文字。用对应的异常类型选择回复，并保留正常时的 return。','针对类型给出可行动的提示，允许合法的负数结果按原意返回。',s=>J('System.out.println(report(in.next()));',s),'输入一个除数字符串，返回商或具体的中文提示'),
C('标准输出和错误报告分别是给谁看的',
'本例同时打印了错误说明和调用栈。默认的 ~e.printStackTrace()~ 常写到 System.err，而普通的 System.out.println 写到标准输出。两条通道被工具合并显示时，视觉先后不一定严格反映源码的跨通道顺序。|在练习里，先用给定格式输出题目要求的内容。调试阶段需要追原因时可以临时输出详细异常，核对类型、方法与文件位置。面向最终用户则避免展示无关的内部路径等细节。|还要避免只写一个空 catch。它虽然可能让程序继续，却会把失败悄悄跳过，使后来出现的错误数据更难追查。',
T(['想看到什么','查看哪里'],['发生了哪一类失败','异常类型或 e.getClass().getSimpleName()'],['错误的简短说明','e.getMessage()'],['哪条调用路线触发它','栈信息与源码位置'],['用户接下来能怎么改','由处理程序给出具体反馈']),
'要按类型决定用户提示，最稳妥的做法是哪项？','用相应的 catch 接住具体异常，再组织提示','不同 JDK 或类库的详细消息可能不同。','只比较某段固定英文消息','消息不是可靠的类型判定入口。','所有异常都忽略','这样既没有反馈也可能丢失重要线索。','选择比消息文字更稳定的分类信息。')
],
[J(`shareLoad(100, 4);
shareLoad(100, 0);
shareLoad(-4, 4);
System.out.println("分配结束");`,shareLoad.replace('e.getClass().getSimpleName()','"原因 " + e.getMessage()')),'','100 / 4 = 25\n原因 / by zero\n100 / 0 = -1\n-4 / 4 = -1\n分配结束',
[['int share','初值来自程序','−1 只是示例程序自己准备的备用值。'],['getMessage()','观察原始消息','本工具所测运行环境的整数除零消息为 / by zero，业务判断仍按类型。'],['finally','成功与失败都会显示','第三条合法计算也得到 −1，对照第二条可知仅看数字不够。']],
['第三次调用也出现 −1，它与除零时的 −1 一样吗？',['都表示失败','第三次是实际计算结果，第二次是初值','第三次也是异常'],1,'−4 除以 4 是合法整数运算，第二次没有完成赋值。'],'在 catch 中临时加入 e.printStackTrace();，观察异常名和自己文件中的两次调用位置。再删除这句，保留原来的标准输出。'],
['依次处理三份除数文字。用 100 除以解析得到的整数。若格式不对打印 FORMAT，若除数为零打印 ZERO，成功则打印商。每次最后都要在单独一行写 DONE。','输入三个单词，以空格分隔。每个单词恰好产生两行输出，共六行。',
J(`for (int i = 0; i < 3; i++) {
    String text = in.next();
    try {
        int d = Integer.parseInt(text);
        System.out.println(100 / d);
    } catch (⟦RuntimeException e) {
        System.out.println("ERROR");¦NumberFormatException e) {
        System.out.println("FORMAT");
    } catch (ArithmeticException e) {
        System.out.println("ZERO");⟧
    } finally {
        ⟦¦System.out.println("DONE");⟧
    }
}`),
[['4 0 1.5','25\nDONE\nZERO\nDONE\nFORMAT\nDONE','三种路线逐个处理'],['a -100 2','FORMAT\nDONE\n-1\nDONE\n50\nDONE','真实的 −1 属于成功'],['0 0 0','ZERO\nDONE\nZERO\nDONE\nZERO\nDONE','重复算术异常'],['5 10 20','20\nDONE\n10\nDONE\n5\nDONE','连续成功']],
['两个 catch 分别按数字格式异常和算术异常写，不能让笼统的 RuntimeException 先截住全部情况。','每个 catch 只负责相应的一句输出。','把 DONE 写进 finally，三种正常退出路径都会经过。'],
['为什么不能把 catch(Exception e) 写在 catch(ArithmeticException e) 前面？',['父类型先匹配会让后面的子类型分支不可到达','因为 Exception 不是类型','catch 必须永远只有一个'],0,'编译器会检查同一组捕获分支的覆盖关系。']],
['一段报告上写 shareLoad 第 8 行、main 第 18 行，应该怎样借这两处调试？','先到靠近失败的 shareLoad 第 8 行核对除法和当前除数，再沿调用者回到 main 第 18 行寻找哪次调用给了不合法的数据。补充一组能复现的输入，再选择合适的处理方式。',['能把具体捕获放在上层类型之前','能区别异常消息和栈记录','能避免将合法的 −1 误当成失败'],
[['getMessage 一定有内容吗？','不一定，异常可以没有详细消息。类型与调用位置往往仍能给出有用的线索。'],['两个完全无关的异常也必须按某个固定先后写吗？','这里要求的是不能让前面的处理覆盖后面的全部可能。互不包含的类型可以按可读性安排。']]]
)

import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
export default teach('7.2',38,'在 Throwable、Error、Exception 与 RuntimeException 的关系中定位常见异常。能区分编译器要求处理的受检异常和未强制声明的非受检类型，并选取合适的处理位置。',
[
 ['可抛出类型 · Throwable','Java 中能够被抛出的对象所属的共同根类型。Error 和 Exception 是两条重要分支。','Throwable issue = new ArithmeticException("除数为零");'],
 ['受检异常 · Checked exception','编译器要求可能向外传播的这类异常得到捕获，或者由所在方法声明可向调用者传播。常见例子是 IOException。','void read() throws IOException { ... }'],
 ['非受检异常 · Unchecked exception','RuntimeException 及其子类、Error 及其子类属于非受检类型。编译器不强制你捕获或声明这些类型。','int value = Integer.parseInt(text);']
],
[
C('一个异常对象里可以保存什么',
'出错时，我们希望知道失败种类、详细原因和执行到哪里。Java 可以用对象表达这一份信息。运行时本身能够在某些条件下触发异常，类库代码和我们写的程序也可以主动创建并抛出异常对象。|把上一讲的继承关系带进来。ArithmeticException 是一个具体类型，表示某些算术操作无法按要求完成。它向上是 RuntimeException，再到 Exception，最上面是 Throwable。另一条重要分支是 Error，通常表示程序不宜按常规业务错误处理的严重问题。|常见的输入问题大多属于 Exception 这一支。沿着类型关系继续向上找到 Throwable，就能理解为什么不能说所有可抛出的情况都属于 Exception。',
`Throwable
├─ Error
│  └─ OutOfMemoryError
└─ Exception
   ├─ IOException
   │  └─ FileNotFoundException
   ├─ AWTException
   └─ RuntimeException
      ├─ ArithmeticException
      ├─ IndexOutOfBoundsException
      └─ NoSuchElementException
         └─ InputMismatchException`,
'若只问 Exception 和 Error 的共同上级，图中哪一个最合适？','Throwable','两条分支都由 Throwable 派生。','RuntimeException','它处在 Exception 下面。','IOException','它只是 Exception 的一个具体分支。','找出两条路径第一次汇合的地方。'),
R('建立对象与真正抛出之间有一步距离',
'上一讲已经会创建一个普通对象。异常类也可以用 new 构造。这里只创建一份 ArithmeticException，把“除数为零”作为说明文字，并把引用存到一般的 Exception 变量。|构造这一份资料后，我们可以读取消息，或者用 instanceof 检查它属于哪一支。注意这段程序里没有真的让它沿着调用路径抛出去。仅仅创建一个异常对象，不会自动跳过下面的语句。|请沿刚才的继承树判断两次检查是否为真。最后再核对程序有没有走到末尾。',
`Exception issue = new ArithmeticException("除数为零");
System.out.println(issue.getMessage());
System.out.println(issue instanceof RuntimeException);
System.out.println(issue instanceof Throwable);
System.out.println("仍在继续");`,
'除数为零\ntrue\ntrue\n仍在继续','创建对象与抛出对象是不同的动作。算术异常同时属于这两层祖先。','变量 issue 的声明比实际类型更一般，判断时要看 new 后面的类型。','这份代码里有没有执行整数除零或 throw 指令？'),
F('顺着输入异常的父类关系查类型',
'本例把 InputMismatchException 放在 NoSuchElementException 下面。使用 Scanner 的某些读取方法时，找不到合适的输入内容，可能遇到这一组类型。两者再向上都属于 RuntimeException。|主程序会创建一份类型信息交给你。输入 M 代表类型不匹配，N 代表缺少元素，A 代表整数算术异常。请判断它是不是 NoSuchElementException 这一支的实例。|不要只拿类名字符串做精确比较。要把这个分支里更具体的后代也算进来。',
`static boolean missingBranch(Exception e) {
    return e instanceof ⟦InputMismatchException¦NoSuchElementException⟧;
}`,
[['N','true'],['M','true'],['A','false']],
'目标是整个 NoSuchElementException 分支。instanceof 用父类就能覆盖它的子类。','这也是后面 catch 使用一个上层类型能接收多种相关异常的基础。',s=>J(`String kind = in.next();
Exception e;
if (kind.equals("M")) e = new InputMismatchException();
else if (kind.equals("N")) e = new NoSuchElementException();
else e = new ArithmeticException();
System.out.println(missingBranch(e));`,s),'输入 M、N 或 A，判断是否属于缺少元素这一支'),
C('“受检”说的是编译器的要求',
'给一个方法写上 ~throws IOException~，相当于告诉调用者这次读写可能把一种受检异常交出来。普通调用点要么准备处理代码，要么在允许的地方继续声明，告知自己的调用者。如果两边都没有，编译器就会要求补齐。|反过来，~Integer.parseInt("1.5")~ 可能抛 NumberFormatException。它属于 RuntimeException 分支，编译器允许在没有 catch 或 throws 的情况下写出这条调用。能通过编译，并不保证运行时一定成功。|异常本身发生在执行中。“受检”强调的是编译期间会核对你有没有安排责任，不能简单理解成受检异常只在编译阶段发生。',
T(['可能出现的类型','是否强制捕获或声明','常见来源'],['IOException','是','流和文件操作'],['FileNotFoundException','是','找不到可打开的文件'],['ArithmeticException','否','整数除以零'],['NumberFormatException','否','文本解析整数失败'],['Error 分支','否','严重的运行环境问题']),
'调用一个声明可能抛 IOException 的普通方法，当前方法既没有相应处理也没有声明，通常会怎样？','编译器要求捕获或声明','受检异常的责任必须能在源码中找到。','先运行，只有文件真丢了才检查源码','编译检查会在这之前发生。','只要导入 IOException 就足够','import 只让短名可用。','把类型名称可用与失败后怎么处理分开。'),
R('同属 Exception，为什么落在不同分支',
'先用可以安全运行的例子观察两类情况。下方分别创建 FileNotFoundException 与 NumberFormatException，仍然只拿对象来观察类型关系。文件未找到属于 IOException 中的一种，数字格式不合规则属于 RuntimeException 的后代。|注意 java.io 下的异常常需明确导入，java.lang 下的常见异常可以直接使用短名。导入只影响能不能使用这个名字。创建一份异常对象，与调用声明会把它抛出去的方法不同。|请写出四个布尔值。尽量在脑中沿父类关系查找，避免仅凭名字中有没有单词 Runtime 来判断。',
J(`Exception a = new FileNotFoundException("缺少资料");
Exception b = new NumberFormatException("1.5");
System.out.println(a instanceof IOException);
System.out.println(a instanceof RuntimeException);
System.out.println(b instanceof RuntimeException);
System.out.println(b instanceof Exception);`),
'true\nfalse\ntrue\ntrue','文件异常属于 IOException，却不在 RuntimeException 下。格式异常同时属于 RuntimeException 和 Exception。','两个变量都能接收 Exception 的子类，不表示两份对象都属于 RuntimeException。','分别为 a 和 b 画一条向上的祖先路径。'),
F('按编译器是否强制要求分类',
'主程序会交来一个已经存在的 Throwable。请把 RuntimeException 整支和 Error 整支标为 UNCHECKED，其余示例标为 CHECKED。输入只会产生表中给定的非空对象。|本题用代码帮助复习分类，实际开发中应阅读方法声明并有针对性地捕获可能处理的异常，不要把捕获 Throwable 当作通用补救。这里连 Error 也只是构造一份普通的演示对象，没有制造内存耗尽等严重故障。',
`static String category(Throwable t) {
    if (⟦t instanceof RuntimeException¦t instanceof RuntimeException || t instanceof Error⟧) {
        return "UNCHECKED";
    }
    return "CHECKED";
}`,
[['E','UNCHECKED'],['A','UNCHECKED'],['F','CHECKED'],['I','CHECKED']],
'两个非受检分支用逻辑或连接。FileNotFoundException 是 IOException 的子类。','非受检表示编译器不强制捕获或声明。Error 通常不适合交给日常业务分支继续处理。',s=>J(`String code = in.next();
Throwable t;
if (code.equals("E")) t = new Error("示例");
else if (code.equals("A")) t = new ArithmeticException();
else if (code.equals("F")) t = new FileNotFoundException();
else t = new IOException();
System.out.println(category(t));`,s),'输入 E 表示 Error、A 算术异常、F 文件未找到、I 输入输出异常'),
C('类型分类不能替你决定恢复方式',
'本例用程序缺陷和外部意外帮助记忆两组情况。这个方向可以帮助入门，但并没有严格的一一对应。例如用户输错数字，parseInt 抛出的格式异常属于非受检分支，程序仍然可以给出提示并接受下一次输入。|反过来，即使文件问题属于受检异常，也不保证当前方法有能力直接修好它。知道文件用途的上层代码可能更适合询问用户是否改选其他文件。底层方法只说明读写失败并把原因继续传递。|选择处理位置时，问一问此处是否知道该如何恢复，能否给出有效提示，是否还需要释放资源。下一节就把这些决定落实成 try、catch 和 finally 的执行路线。',
T(['场景','可以考虑的处理'],['键入的小数不符合整数要求','提示格式，允许再次输入'],['程序员误写数组下标','根据错误位置修正访问范围'],['用户指定文件不存在','请使用者核对选择或结束本次导入'],['运行环境严重失效','不要假定捕获后还能可靠继续']),
'遇到非受检的数字格式异常，是否绝对不能捕获？','不是，能明确恢复时可以有针对性地处理','编译器不强制和业务上是否合适是两个问题。','一定要让程序终止','有些错误输入可以安全地提示并继续。','全部改成 Error 就能恢复','改类型名不能替代真实的处理办法。','是否能够给用户一次重新输入的机会？')
],
[J(`Exception a = new ArithmeticException("除数为零");
Exception b = new FileNotFoundException("找不到名单");
inspect(a);
inspect(b);`,`static void inspect(Exception e) {
    System.out.println(e.getClass().getSimpleName());
    System.out.println(e.getMessage());
    System.out.println(e instanceof RuntimeException);
}`),'','ArithmeticException\n除数为零\ntrue\nFileNotFoundException\n找不到名单\nfalse',
[['Exception a','两种具体对象','只构造和检查，不抛出。'],['getMessage()','提取说明','返回创建时交给它的文字。'],['instanceof RuntimeException','定位分支','本例两个对象都属于 Exception，只有第一种还属于运行时异常分支。']],
['把第二种改成 NumberFormatException，第二组最后一行是什么？',['true','false','null'],0,'数字格式异常也是 RuntimeException 的后代。'],'把第一个对象换成 new Exception("通用说明")，比较类名、详细消息和运行时分支判断。'],
['制作一份异常类型学习卡。输入标志决定构造哪种异常对象，先打印它的类短名，再输出 CHECKED 或 UNCHECKED。这里仅分类，不实际抛出。','F 表示文件未找到，I 表示一般输入输出异常，N 表示数字格式异常，A 表示算术异常，E 表示 Error。输出两行。',
J(`String kind = in.next();
Throwable t;
if (kind.equals("F")) t = new FileNotFoundException();
else if (kind.equals("I")) t = new IOException();
else if (kind.equals("N")) t = new NumberFormatException();
else if (kind.equals("A")) t = new ArithmeticException();
else t = new Error();
System.out.println(⟦"Throwable"¦t.getClass().getSimpleName()⟧);
boolean free = ⟦t instanceof Error¦t instanceof RuntimeException || t instanceof Error⟧;
System.out.println(free ? "UNCHECKED" : "CHECKED");`),
[['N','NumberFormatException\nUNCHECKED','格式异常是运行时异常'],['F','FileNotFoundException\nCHECKED','文件异常沿 IOException 判断'],['I','IOException\nCHECKED','一般输入输出问题'],['A','ArithmeticException\nUNCHECKED','算术异常'],['E','Error\nUNCHECKED','另一个非受检分支']],
['第一行询问实际类的短名，使用 t.getClass().getSimpleName()。','沿树查找 RuntimeException 与 Error 两支。','只要属于其中一支就打印 UNCHECKED，用逻辑或连接。'],
['受检异常的编译要求具体指什么？',['异常只在编译时发生','检查可能传播的异常是否已捕获或声明','每个方法都要捕获 Error'],1,'异常发生在运行阶段，编译阶段检查相应责任有没有安排。']],
['IOException 与 NumberFormatException 为什么都能在运行时发生，却有不同的编译要求？','二者都属于 Exception。IOException 不在 RuntimeException 分支，属于受检类型，可能传播时要捕获或声明。NumberFormatException 属于 RuntimeException，编译器不强制这项安排，但根据需求仍可处理。',['能画出 Throwable 两个重要分支','能按继承关系判断是否受检','能把类型分类与恢复策略分开'],
[['写 import java.io.IOException 是不是就处理了异常？','不是。import 只是帮助代码按短名找到类型。处理要靠 catch，向调用者说明可能传播则使用 throws。'],['new Exception("失败") 会马上让程序终止吗？','只创建这个对象时程序仍然可以继续。真正执行 throw 或运行中的某个动作触发异常后，普通控制路线才会被打断。']]]
)

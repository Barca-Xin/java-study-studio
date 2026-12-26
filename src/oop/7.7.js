import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const problem=`class InvalidBatchSize extends Exception {
    public InvalidBatchSize(String msg) {
        super(msg);
    }
}`
const read=`static int readBatchSize(String text) throws InvalidBatchSize {
    int n = Integer.parseInt(text);
    if (n <= 0) {
        throw new InvalidBatchSize("批次数 " + n + " 不合格");
    }
    return n;
}`
const loop=`while (in.hasNext()) {
    String text = in.next();
    try {
        int n = readBatchSize(text);
        System.out.println("通过 " + n);
    } catch (InvalidBatchSize e) {
        System.out.println("范围 " + e.getMessage());
    } catch (NumberFormatException e) {
        System.out.println("格式 " + text);
    }
}`
export default teach('7.7',42,'按示例实现 InvalidBatchSize。能把错误说明交给父类构造，在调用端按类型区分格式错误和范围错误，并为需要恢复的场景附带有用的数据。',
[
 ['自定义异常 · Custom exception','用一种失败类型表示一个明确条件。给特定失败情况起一个能表达含义的类型名。继承 Exception 而不继承 RuntimeException 的这个例子属于受检异常。','class InvalidBatchSize extends Exception { ... }'],
 ['消息转交 · super(message)','在异常子类构造中调用父类的消息构造，让使用者可通过 getMessage 取得原来的说明。','InvalidBatchSize(String msg) { super(msg); }'],
 ['精确捕获 · Specific catch','根据失败类型安排动作，代码不必通过搜索错误消息里的某几个字来猜测原因。','catch (InvalidBatchSize e) { ... }']
],
[
C('为什么再定义一种异常',
'在上一节，通用的 Exception 可以带出“需要正整数”的消息。假如接下来还有一项失败是“编号重复”，另一项失败是“登记已关闭”，它们都用同一个通用类型，调用者很难靠类型区分接下来应该怎么办。|当一种情况对使用者有明确而不同的恢复办法时，可以为它建立专门的异常类。本例把非正数命名为 InvalidBatchSize。类名表达发生了什么，消息则可以说明本次输入的具体数值。|格式不合要求仍然交给 Integer.parseInt 已有的 NumberFormatException，这样无需把所有情况重做一遍。若只是一个简单的局部条件，不必为每次判断都新建异常类型。',
T(['输入','先出现的问题','对应类型'],['1.5','这段文字不能解析为 int','NumberFormatException'],['-2','已经取得整数，但不是正数','InvalidBatchSize'],['7','符合两条要求','正常返回 int']),
'如果用户输入 −2，最有区分度的失败名称是哪一个？','InvalidBatchSize','它表达的是已经获取整数、却没有满足大于零的要求。','NumberFormatException','−2 是一份可以合法解析的整数文字。','ArithmeticException','这里只检查符号，没有进行非法算术运算。','先判断 parseInt 能否交回答案。'),
R('把消息交给父类，随后由外部读取',
'自定义异常也是普通的类继承。我们写 ~class InvalidBatchSize extends Exception~，再给它一个能接收字符串的构造。里面那条 ~super(msg)~ 用的是父类 Exception 的消息构造，作用是保留一段可取回的详细说明。|先只建立一个异常对象，不急着抛出。下面通过一般的 Exception 引用去观察它的实际类型、说明和是否属于 RuntimeException 分支。|因为这份自定义类型直接继承 Exception，且没有沿 RuntimeException 分支派生，所以后面若让它从方法中抛出，就需要按受检异常规则安排处理或声明。',
J(`Exception e = new InvalidBatchSize("批次数 -2 不合格");
System.out.println(e.getClass().getSimpleName());
System.out.println(e.getMessage());
System.out.println(e instanceof RuntimeException);`,'',problem),
'InvalidBatchSize\n批次数 -2 不合格\nfalse','实际对象是新类型。父类构造保存了文字，所以 getMessage 能取回。它不属于运行时异常分支。','声明为 Exception 不会改变对象实际的类。最后问的是 RuntimeException 分支。','沿它的 extends 关系画到 Exception，再看有没有经过 RuntimeException。'),
F('修复一份丢了具体数值的异常报告',
'这份类已经可以编译，构造方法也接收了 msg。问题是它调用 super()，没有把收到的说明向父类传递。主程序创建一份带有实际输入数字的异常，使用 getMessage 读取时却得不到这段信息。|请只改构造调用。不要重写 getMessage 去返回固定结果，每次输入可能不同。注意 Exception 父类提供多个构造，调用哪个取决于 super 后面的实参列表。',
`class InvalidBatchSize extends Exception {
    public InvalidBatchSize(String msg) {
        super(⟦¦msg⟧);
    }
}`,
[['-2','非正数 -2'],['0','非正数 0'],['-18','非正数 -18']],
'把当前构造收到的 msg 原样交给 super(msg)。','调用者提供细节，父类保存它，继承来的 getMessage 可以直接使用。',s=>J(`int n = in.nextInt();
InvalidBatchSize e = new InvalidBatchSize("非正数 " + n);
System.out.println(e.getMessage());`,'',s),'输入一个非正整数，检查异常说明'),
C('什么地方发现，什么地方处理',
'把完整程序拆成四个角色。InvalidBatchSize 的声明负责给这种问题命名。readBatchSize 先把文字解析成 int，再判断 n <= 0，此时它知道有必要主动报告。~throw new InvalidBatchSize(...)~ 就发生在条件成立的分支。|这个方法不负责和使用者反复对话，在方法头写 ~throws InvalidBatchSize~。外面的输入循环则知道如何显示一条反馈并继续读取，负责捕获它。同时还要单独考虑格式异常。|没有强制写上 throws NumberFormatException，并不表示 parseInt 不会失败。它属于非受检类型，仍然可以被外层专门捕获。',
D('四个位置',['定义','class InvalidBatchSize extends Exception { ... }','建立一种受检类型','通过父类消息构造保留说明。'],['声明','int readBatchSize(String s) throws InvalidBatchSize','可能报告范围问题','调用者从方法头就能看到这个约定。'],['触发','if (n <= 0) throw new InvalidBatchSize(...);','仅限不符合要求的整数','格式不对时还没有到这一步。'],['恢复','catch (InvalidBatchSize e) { ... }','由输入层显示说明','上层继续处理下一条输入。']),
'如果 readBatchSize 直接抛出了这种受检异常又没有在内部捕获，方法头最合适的声明是什么？','throws InvalidBatchSize','如实说明本层可能传播的专门类型。','throw InvalidBatchSize','方法头需要复数形式 throws。','什么都不声明，和所有 RuntimeException 一样','本例继承的是 Exception，属于受检类型。','从新类型的直接父类判断编译责任。'),
R('用 −2 和 −2.5 走两条不同路径',
'本例用一对很像的输入提醒我们，−2 和 −2.5 并不在同一处失败。前者已经是整数，可以进入正数检查。后者含小数点，在 parseInt 那句就引发格式异常。|本例把每个输入当作一个单词取走。前两次捕获各自完成后，下一轮都从新的数据开始。第三项 4 可以正常交回。请观察两条 catch 的参数，InvalidBatchSize 和 NumberFormatException 彼此没有父子包含关系。|为了让提示在不同 JDK 上都容易理解，格式错误直接显示原始输入文字，范围错误则读取我们自己提供的消息。',
J(loop,read,problem),
'范围 批次数 -2 不合格\n格式 -2.5\n通过 4','−2 走自定义范围分支，−2.5 由数字解析报告，最后一项合法。','失败的那轮没有取得正整数，正常的通过提示不会执行。','先写下来每份文字能否由 parseInt 取得整数。','-2 -2.5 4'),
F('除了文字，还可以保留出错的数据',
'如果界面希望把输入框定位到刚才拒绝的编号，靠拆解“不是正数 −12”这一整段提示去找数字并不稳妥。异常也是对象，可以在里面增加一个专门的 int 字段，再提供只读查询。|本例构造直接接收一个非正整数，把它同时用于组织消息和初始化字段。主程序用 getValue 取得原值，再用 getMessage 得到完整说明。两条用途不同，不要把数字转换成绝对值或不小心把形参赋给自己。|父类构造调用仍按兼容写法放在开头，随后填写本类字段。',
`class InvalidBatchSize extends Exception {
    private final int value;
    InvalidBatchSize(int value) {
        super("需要正数 " + value);
        this.value = ⟦0¦value⟧;
    }
    int getValue() { return ⟦-1¦value⟧; }
}`,
[['-12','-12\n需要正数 -12'],['0','0\n需要正数 0'],['-3','-3\n需要正数 -3']],
'给 this.value 赋原参数 value，查询方法 return value。','程序能直接读取数值，展示时又能取得清楚的消息，二者都不依赖解析提示文本。',s=>J(`int n = in.nextInt();
try {
    throw new InvalidBatchSize(n);
} catch (InvalidBatchSize e) {
    System.out.println(e.getValue());
    System.out.println(e.getMessage());
}`,'',s),'输入一个非正数，让异常同时保留整数和文字说明'),
C('什么时候值得有自己的异常类',
'若只需在同一个小循环里告诉使用者输错了，一个 if 或既有的合适异常往往已经足够。若业务里有明确的一类失败，上层要单独处理它，或需要附带额外的结构化数据，自定义类型就会更有帮助。|继承 Exception 表示这里要让调用者在编译时显式面对这份失败。也可以为某些编程约定问题设计 RuntimeException 子类，那会改变编译要求。不要只为了省略 throws 就随意改变类别。|处理消息与逻辑也要分开。判断分支时用异常类型或清楚的字段，提供给使用者的中文提示可以按语境改写，而无需让每处调用者跟着改字符串比较。',
T(['情况','可以考虑'],['当前方法中的简单范围提示','局部条件分支'],['数值文本不合格式','既有 NumberFormatException'],['多处业务需要分别识别非正数','专门 InvalidBatchSize'],['需要携带原始数值','在异常对象中加入受控查询']),
'为什么不建议通过 message 是否包含某个中文词来决定处理分支？','提示文字会调整，类型和明确字段更适合表达程序约定','即使换用另一种语言，程序仍能按类型识别。','异常对象禁止保存文字','消息正是常用信息的一种。','异常类型不能被捕获','catch 本来就使用类型选择处理。','想想修改一条对用户显示的提示会不会影响程序路线。')
],
[J(loop,read,'// file: InvalidBatchSize.java\npublic '+problem),'-2 -2.5 4','范围 批次数 -2 不合格\n格式 -2.5\n通过 4',
[['throws InvalidBatchSize','收窄方法声明','上层能清楚识别需要负责的业务失败。'],['throw new InvalidBatchSize','给这次失败具体说明','把整数与提示文字交给专门构造。'],['super(msg)','保留消息','Exception 的构造接住文字，之后可使用 getMessage 取得。']],
['输入改为 0、+2、x 时，分别属于哪三条路线？',['范围、通过、格式','格式、格式、范围','通过、范围、通过'],0,'零不是正数，+2 是有效的正整数，x 不能解析。'],'在异常构造里临时将 super(msg) 改成 super()，检查哪一类提示丢失了详细内容。再恢复原来的写法。'],
['用自定义 InvalidBatchSize 验证数量。能解析但小于等于零时，异常里保存原数值，外层打印 NONPOS 和该数字。无法解析的单词打印 FORMAT。合格时打印 OK 和这个正整数。','输入三个单词。每项对应一行，标签与数字之间一个空格。',
J(`for (int i = 0; i < 3; i++) {
    String text = in.next();
    try {
        int n = positive(text);
        System.out.println("OK " + n);
    } catch (InvalidBatchSize e) {
        System.out.println("NONPOS " + e.getValue());
    } catch (NumberFormatException e) {
        System.out.println("FORMAT");
    }
}`,`static int positive(String s) throws InvalidBatchSize {
    int n = Integer.parseInt(s);
    if (⟦n < 0¦n <= 0⟧) throw new InvalidBatchSize(n);
    return n;
}`,`class InvalidBatchSize extends Exception {
    private final int value;
    InvalidBatchSize(int value) {
        super("非正数 " + value);
        this.value = ⟦0¦value⟧;
    }
    int getValue() { return value; }
}`),
[['-2 -2.5 4','NONPOS -2\nFORMAT\nOK 4','本例中的两种失败与正常值'],['0 +12 abc','NONPOS 0\nOK 12\nFORMAT','零、正号与非法文字'],['1 2 3','OK 1\nOK 2\nOK 3','连续通过'],['-1 -3 -5','NONPOS -1\nNONPOS -3\nNONPOS -5','每次异常都保存自己的值']],
['先保留 parseInt 的原格式异常，不要把它重新包装成非正数问题。','判断 n <= 0 时抛出带当前 n 的 InvalidBatchSize。','异常构造中的 this.value 接住原参数，随后通过 getValue 查询。'],
['为什么调用者可以省略解析 getMessage 字符串这一步？',['异常对象里另有原始值字段和读取方法','Java 会自动从任何错误消息还原整数','getMessage 总是返回 int'],0,'我们有意把结构化信息作为字段保存在异常对象上。']],
['说明 −2.5 和 −2 分别在哪里失败，为什么要有两个 catch。','−2.5 在 parseInt 时已不符合整数格式，出现 NumberFormatException。−2 得到整数后才触发我们定义的非正数异常。两个捕获让界面分别给出格式与取值范围提示。',['能定义受检异常并转交消息','能区分两种异常触发位置','能从异常对象读取自定义字段'],
[['异常类必须自己重写 getMessage 吗？','普通情况不需要。通过 super(msg) 把说明交给 Exception 后，继承到的 getMessage 就能取得它。'],['这两个 catch 有固定先后吗？','InvalidBatchSize 与 NumberFormatException 互不包含，在这个例子里交换顺序也可以。若加一个 Exception 兜底，它应放在具体分支之后。']]]
)

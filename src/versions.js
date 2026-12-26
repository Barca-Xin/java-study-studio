import {J,variants} from './next/shared.js'
// Each pair is tested on the same inputs. The course itself always keeps its Java 8 baseline.
export const pair=(link,level,title,summary,explain,format,classic,modern,tests,hint)=>{
 const build=(source,modern)=>{
    const [starter,answer]=variants(source)
    return {id:'V'+link+'v'+level+(modern?'b':'a'),link,ch:Number(link.split('.')[0]),challenge:true,versionTask:true,modern,level,
      short:'版本对照',time:18,title,goal:summary,brief:summary,format,starter,answer,cases:tests.map(([input,out,what])=>({input,out,what})),
      hints:[hint,explain.split('|').at(-1)],insight:explain.split('|')[0],note:(modern?'这一份选用 JDK '+level+' 起可用的写法。':'这一份使用 JDK 8 可用的写法。')+'两份草稿独立保留，使用相同的输入和期望。请在对照页复查写法与适用前提。'}
 }
 return {title,summary,level,link,explain,classic:build(classic,false),modern:build(modern,true)}
}
export const versionPairs=[
pair('8.1',10,'复制清单，再决定是否允许修改',
'输入两个代号，保留一份不会因为原表清空而丢失内容的只读清单。主程序会先清空来源，再尝试追加一项。第一行打印保留的名单，第二行拒绝追加应打印 LOCKED。',
'var 只让编译器从当前初始化表达式推断局部变量的类型。右边是 List.copyOf 的结果，后面仍然按照具体的静态类型检查，不能随意改成另一种不相容的类型。|旧写法先复制，再提供只读视图。List.copyOf 可以直接取得不可修改的清单，不能含 null，也不会把元素内部一起深复制。这里存放不为空的字符串，两份实现都应与来源的后续改变隔开。',
'两个不含空格的单词。核对总共两行输出，第一行的名称顺序与输入相同。',
J(`List<String> original = new ArrayList<>();
original.add(in.next());
original.add(in.next());
List<String> saved = Collections.unmodifiableList(⟦original¦new ArrayList<>(original)⟧);
original.clear();
System.out.println(saved);
try {
    saved.add("X");
    System.out.println("CHANGED");
} catch (UnsupportedOperationException e) {
    System.out.println("LOCKED");
}`),
J(`var original = new ArrayList<String>();
original.add(in.next());
original.add(in.next());
var saved = ⟦original¦List.copyOf(original)⟧;
original.clear();
System.out.println(saved);
try {
    saved.add("X");
    System.out.println("CHANGED");
} catch (UnsupportedOperationException e) {
    System.out.println("LOCKED");
}`),
[['B A','[B, A]\nLOCKED','原表变化'],['X X','[X, X]\nLOCKED','保留重复'],['LIN BO','[LIN, BO]\nLOCKED','原顺序']],
'不能只限制从 saved 这一个入口修改。还要让 original.clear() 不会改变已经交出的名单。'),
pair('6.1',11,'去掉中文表单两端的空白',
'输入一行文字，只清理首尾的普通空格与全角空格，保留中间的空格。用方括号包住结果并打印。输入还可能包含制表符。',
'trim 根据一段固定的字符范围处理首尾，无法覆盖全角空格。strip 使用 Character.isWhitespace 的空白定义，适合本题所列的字符。它并不等于清除所有可能看起来像空格的 Unicode 符号。|旧版本可以维护左闭右开的区间。两端各自往里移动，检查范围以后再读取字符。全是空白时两个边界可以相等，substring 会交回空串。新写法也需要使用返回的字符串，原文不会被就地改掉。',
'一整行非空输入，字符仅限常见汉字、英文字母、普通空格、制表符和全角空格。只打印一行。',
J(`String text = in.nextLine();
int left = 0, right = text.length();
while (left < right && Character.isWhitespace(text.charAt(left))) left++;
⟦// 从右端继续检查¦while (left < right && Character.isWhitespace(text.charAt(right - 1))) right--;⟧
System.out.println("[" + text.substring(left, right) + "]");`),
J(`String text = in.nextLine();
var cleaned = text.⟦trim¦strip⟧();
System.out.println("[" + cleaned + "]");`),
[['　 Java　','[Java]','全角空格'],['A B','[A B]','保留内部'],['　　','[]','清理后为空'],['\t茶　叶  ','[茶　叶]','混合空白']],
'先用只有一个全角空格和一个字母的输入试。注意保留中间空白。'),
pair('11.1',14,'让 switch 交回一个值',
'输入配送等级和件数。REG 与 CITY 每件收 3 元，FAST 每件 6 元，其他等级输出 BAD。先选出单件费用，再计算整单。',
'传统 switch 语句中，匹配某个标签后可以继续往后执行，因此每个已完成赋值的分支要明确检查 break。相邻两个共用实现的标签可以有意汇入同一段。|新的 switch 表达式可以把选择结果直接作为一个值。箭头分支不会自动进入下一个分支，多个匹配标签可以共用同一个结果。表达式需要覆盖可能的输入。若使用带花括号的计算块，可以用 yield 交回该分支的值。',
'一个等级单词和 1 到 100 的整数，空白分隔。输出总费或 BAD。',
J(`String type = in.next();
int n = in.nextInt(), unit;
switch (type) {
    case "REG":
    case "CITY":
        unit = 3;
        ⟦// 停在这个分支¦break;⟧
    case "FAST":
        unit = 6;
        break;
    default:
        unit = -1;
}
System.out.println(unit < 0 ? "BAD" : String.valueOf(unit * n));`),
J(`String type = in.next();
int n = in.nextInt();
int unit = switch (type) {
    case "REG"⟦¦, "CITY"⟧ -> 3;
    case "FAST" -> 6;
    default -> -1;
};
System.out.println(unit < 0 ? "BAD" : String.valueOf(unit * n));`),
[['CITY 2','6','同价等级'],['FAST 5','30','快速配送'],['REG 7','21','普通配送'],['SLOW 1','BAD','未识别等级']],
'先把每件费用定下来。共用同一价格的两个标签应该指向同一个结果。'),
pair('1.2',15,'保留多行文字的换行与缩进',
'制作一个三行标签模板，第一行是 ITEM，第二行有两个普通空格再接代号，第三行是 END。最后一行允许由 println 完成换行。',
'普通字符串可以用反斜杠和 n 显式表达换行。文本块用三枚双引号标出多行内容，Java 会按公共缩进处理附带空白。留在公共缩进右边的两个额外空格才是这里想保留的数据。|文本块的结束标记跟在最后文字后面和独占下一行时，最后一个换行的含义不同。先看模板再用 formatted 注入代号。没有把不可信的输入当作格式模板解释。',
'输入一个由普通英文字母和数字组成的单词。严格保留第二行前两个空格。',
J(String.raw`String id = in.next();
String label = "ITEM\n⟦¦  ⟧" + id + "\nEND";
System.out.println(label);`),
J(`String id = in.next();
String template = """
        ITEM
        ⟦¦  ⟧%s
        END""";
System.out.println(template.formatted(id));`),
[['B2','ITEM\n  B2\nEND','两格缩进'],['AA','ITEM\n  AA\nEND','不同代号'],['7','ITEM\n  7\nEND','数字标记']],
'普通写法在第一个换行的后面放两个空格。文本块则在第二行的共同缩进后额外保留两个空格。'),
pair('7.2',16,'用记录类表示一条已确认明细',
'输入整数单价与数量，单价 0 到 100000000，数量 0 到 100。用一个只表达这两个数的值对象计算合计，结果需要 long。',
'record Line(int price, int qty) 会为两个分量声明与它们同名的访问方法、构造逻辑以及基于分量的 equals、hashCode 和 toString。它还可以像本题这样提供自己的计算方法。|旧版练习明确写出这一次任务需要的字段、构造和访问方法，未另外定义相等逻辑。两种版本在本题的金额要求上相同。记录类对分量提供浅层的不可重新赋值约束，分量若是可变对象仍需考虑副本。无论选哪种写法，都要在乘法之前提升为 long。',
'输入两个整数，打印合计。请在 Line 内实现 total，避免中间乘积溢出。',
J('Line item = new Line(in.nextInt(), in.nextInt());\nSystem.out.println(item.total());','',`final class Line {
    private final int price, qty;
    Line(int price, int qty) {
        this.price = price;
        this.qty = qty;
    }
    int price() { return price; }
    int qty() { return qty; }
    long total() { return ⟦¦(long) ⟧price() * qty(); }
}`),
J('var item = new Line(in.nextInt(), in.nextInt());\nSystem.out.println(item.total());','',`record Line(int price, int qty) {
    long total() { return ⟦¦(long) ⟧price() * qty(); }
}`),
[['100000000 50','5000000000','先提升再计算'],['7 3','21','普通明细'],['0 9','0','零单价']],
'两种写法的 total 都交回 long，仍需保证表达式里的乘法先用 long 执行。'),
pair('8.5',17,'限制可选的计价类型',
'输入类型词和非负整数 n。FIX 表示固定收费 n，UNIT 表示每件 3 元、共 n 件。程序已建立对应对象，按真实类型求出费用。',
'sealed interface 可以明确列出允许直接实现它的类型。这里限制为 Fixed 与 Units，两个 record 都是最终类型。普通接口可以继续添加其他实现，使用前需根据实际设计决定这种开放性是否必要。|instanceof 的模式变量把类型判断和局部变量绑定放在一起。判断成立的区域才能使用该变量。旧版仍能先做类型检查，再显式转换。这里不把最后一个未知类型偷偷当成另一种价格。',
'输入 FIX 或 UNIT，后接 0 至 1000 的整数。输出按类型算出的总价。',
J(`String kind = in.next();
int n = in.nextInt();
Fee f = kind.equals("FIX") ? new Fixed(n) : new Units(n);
if (f instanceof Fixed) System.out.println(((Fixed) f).price);
else if (f instanceof Units) System.out.println(⟦¦3 * ⟧((Units) f).qty);`,'',`interface Fee {}
final class Fixed implements Fee {
    final int price;
    Fixed(int p) { price = p; }
}
final class Units implements Fee {
    final int qty;
    Units(int n) { qty = n; }
}`),
J(`String kind = in.next();
int n = in.nextInt();
Fee f = kind.equals("FIX") ? new Fixed(n) : new Units(n);
if (f instanceof Fixed x) System.out.println(x.price());
else if (f instanceof Units x) System.out.println(⟦¦3 * ⟧x.qty());`,'',`sealed interface Fee permits Fixed, Units {}
record Fixed(int price) implements Fee {}
record Units(int qty) implements Fee {}`),
[['UNIT 4','12','按件计算'],['FIX 4','4','固定总额'],['UNIT 0','0','无件数'],['FIX 0','0','零价格']],
'固定金额直接读取。按件的对象里保存的是数量，返回前需要乘以每件 3 元。'),
pair('11.3',21,'按具体类型解开不同的消息',
'输入 ADD 或 REMOVE 和一个数量，将它转换成一条入库或出库消息。入库产生正的库存变化，出库产生负的变化。输出这个有符号的数字。',
'当变化类型只有几种时，可以在每个实现里定义相同的动作，也可以在使用处通过模式匹配拆出记录值。下面两份程序分别示范这两条思路。|新写法用受限接口固定两种消息，switch 中的记录模式同时完成匹配和解构。增加第三种直接实现时，要重新检查原 switch 能否覆盖全部类型。这里输入已经建成非空消息，若业务允许 null，还需独立规定处理方式。',
'输入一个操作名以及 1 到 1000 的整数。只输出库存变化量。',
J('String op = in.next();\nint n = in.nextInt();\nChange c = op.equals("ADD") ? new Add(n) : new Remove(n);\nSystem.out.println(c.delta());','',`interface Change { int delta(); }
final class Add implements Change {
    private final int count;
    Add(int n) { count = n; }
    public int delta() { return count; }
}
final class Remove implements Change {
    private final int count;
    Remove(int n) { count = n; }
    public int delta() { return ⟦¦-⟧count; }
}`),
J(`String op = in.next();
int n = in.nextInt();
Change c = op.equals("ADD") ? new Add(n) : new Remove(n);
int delta = switch (c) {
    case Add(int count) -> count;
    case Remove(int count) -> ⟦¦-⟧count;
};
System.out.println(delta);`,'',`sealed interface Change permits Add, Remove {}
record Add(int count) implements Change {}
record Remove(int count) implements Change {}`),
[['REMOVE 7','-7','出库方向'],['ADD 7','7','入库方向'],['REMOVE 1','-1','最小数量']],
'输入的数量始终为正。只有出库那种消息需要把它转换成负的变化量。'),
pair('12.3',21,'启动任务之后，等待关系仍要保留',
'输入两个 0 到 1000 的整数，让工作线程完成它们的乘法，由主线程等待并打印结果。两份程序分别使用传统平台线程和虚拟线程。',
'Thread.startVirtualThread 直接安排启动一个虚拟线程，它仍然是 Thread。很多等待型任务可以少占用长期绑定的平台线程。这里的乘法只是为了方便核对线程间结果，不能从这一个小例子得出虚拟线程能让普通算术更快的结论。|两种写法都要在主线程读取结果前完成 join。仅仅把运行任务的线程种类换掉不会消除共享状态问题。虚拟线程的调试可见范围随 JDK 而异，重点比较最后的结果与主线程等待位置。',
'输入两个整数，输出乘积。等待逻辑已经提供，请在工作任务内部改正计算。',
J(`int a = in.nextInt(), b = in.nextInt();
int[] result = new int[1];
Thread worker = new Thread(() -> result[0] = a ⟦+¦*⟧ b);
worker.start();
worker.join();
System.out.println(result[0]);`,'','','checked'),
J(`int a = in.nextInt(), b = in.nextInt();
int[] result = new int[1];
Thread worker = Thread.startVirtualThread(() -> result[0] = a ⟦+¦*⟧ b);
worker.join();
System.out.println(result[0]);`,'','','checked'),
[['3 5','15','乘法结果'],['0 9','0','零因数'],['1000 1000','1000000','上界']],
'两个版本都把乘积保存在 result[0]。保留已经提供的启动和等待步骤，只改 Lambda 中的运算符。'),
pair('1.1',25,'第一条指令还可以写得更短吗',
'运行一段不需要输入的程序，按顺序输出 Java 与 Ready 两行。观察两种不同年代的入口写法以及控制台结果。',
'这套课程从传统 Main 类与 public static void main(String[] args) 开始，便于不同版本使用同样的内容。较新的 JDK 25 正式支持紧凑源文件和实例 main，这里可以在 Main.java 中直接写 void main()，整个文件仍会由编译器处理。|较短写法减少了第一次读程序时的外层文字。学会原本的类与方法依旧有价值，后面的多文件程序还要明确每个类的名字、成员和访问关系。两份例程都使用已经认识的 System.out，让本次差异只集中在入口。',
'无需输入。第一行 Java，第二行 Ready，大小写保持一致。',
J('System.out.⟦print¦println⟧("Java");\nSystem.out.println("Ready");'),
'void main() {\n    System.out.⟦print¦println⟧("Java");\n    System.out.println("Ready");\n}',
[['','Java\nReady','入口与输出顺序']],
'无论 main 写成哪种形式，print 都不会额外换行。要让下一段文字到下一行，检查第一条调用。')
]
export const versionExercises=versionPairs.flatMap(v=>[v.classic,v.modern])

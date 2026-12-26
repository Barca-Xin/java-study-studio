import {depth as D,J} from './model.js'
export const engineering=[
D('9.1',[
 ['异常传播','某条指令抛出异常时，本次调用会寻找能匹配该异常的 catch。若当前方法不处理，调用者仍有机会处理。原先抛出点后面的语句不会自动补做。','main 调用 parse，parse 抛出异常，控制可能返回到 main 的 catch。'],
 ['堆栈信息','异常文字会列出相关调用位置。先识别异常类型，再找靠前的自己写的代码行，然后顺着下面的调用者追查参数来源。','NumberFormatException\n    ...\n    at Main.parse(Main.java:5)\n    at Main.main(Main.java:12)'],
 ['原因链','包装底层异常时可以将它作为 cause 一起传入。外层说明失败的业务，getCause() 或原始堆栈中的 Caused by 能帮助查到技术原因。','throw new IllegalArgumentException("数量字段无效", cause);']
],[
'出现异常后，程序会从哪一行接着走',
'某行文本的数量字段无法解析。入口调用 read，read 再调用 parseInt。在 parseInt 抛出异常以后，read 没有负责处理它的代码，于是本次 read 无法正常交回结果。连入口中等待这个结果的 println 也不会执行。|调用者用 try 圈出了可能失败的操作。控制流程跳到能接收该异常的 catch，执行恢复动作，再到整个结构后继续。这里不存在“返回到原来失败的那一行，再走一遍”的默认动作。重试必须由程序自己安排。|请检查下面程序里四处可见的输出调用。最外面等待数值的 println 和方法内部最先执行的 println 写在不同地方，真正先发生的是哪一个？',
J(`try {
    System.out.println(read("A3"));
    System.out.println("已入账");
} catch (NumberFormatException ex) {
    System.out.println("有误");
}
System.out.println("下一行");`,`static int read(String text) {
    System.out.println("读取");
    return Integer.parseInt(text);
}`),
'读取\n有误\n下一行','先执行 read 里的“读取”。转换失败后，外面的一次打印得不到参数，后面的“已入账”也被跳过。catch 打印“有误”，结构后继续打印“下一行”。','把从 parseInt 抛出异常，到匹配 catch 之前那些尚未完成的动作都划掉。','先问 read 有没有返回一个整数。没有整数，就无法完成以该整数为实参的打印。'
],[
'在一行错误发生后继续下一行',
'输入 n（1 到 20），再输入 n 个非空单词。把能够解析成 int 的数相加，其余单词逐个输出 BAD 和对应的序号，序号从 1 开始，中间一个空格。最后打印 SUM 和合计。有效数的绝对值不超过 10000。|输入的每一项都要消耗一次。先用 next 取到原始单词，再在循环的这一次内部处理转换失败。把 try 包在整个循环外面会让一项错误结束后续处理。',
`int n = in.nextInt();
int sum = 0;
for (int i = 1; i <= n; i++) {
    String s = in.next();
    ⟦sum += Integer.parseInt(s);¦try {
        sum += Integer.parseInt(s);
    } catch (NumberFormatException ex) {
        System.out.println("BAD " + i);
    }⟧
}
System.out.println("SUM " + sum);`,
[['4 2 x 5 1','BAD 2\nSUM 8'],['3 A B C','BAD 1\nBAD 2\nBAD 3\nSUM 0'],['2 -6 6','SUM 0'],['3 9999999999999 9 D','BAD 1\nBAD 3\nSUM 9']],
'每轮把 parseInt 放进 try。只捕获 NumberFormatException，打印当前 i，然后让 for 继续。','读入动作已完成，坏单词不会再次被读到。失败的一轮不加数，但合计和后面合法的记录都得到保留。'
]),
D('9.2',[
 ['受检异常','多数 Exception 子类属于受检异常，RuntimeException 及其子类除外。可能抛出受检异常的方法，需要捕获它或在签名中声明允许它继续传播。','static void load() throws IOException { ... }'],
 ['throw 与 throws','throw 带一个异常对象，表示此时就中断正常路径。throws 写在方法签名中，列出可能由调用者继续处理的异常类型。','static void check() throws BadOrder {\n    throw new BadOrder("空订单");\n}'],
 ['自定义异常','定义一个异常子类，给调用者提供能按照类型识别的失败原因。调用者可以分别处理格式不合法和业务条件不成立，避免依赖消息文字分支。','class NoStock extends Exception {\n    NoStock(String message) { super(message); }\n}']
],[
'把格式错误和业务错误交给不同的处理分支',
'顾客可能把购买数量输入成 ~two~，也可能确实需要 12 件而仓库只剩 8 件。前一种无法得到整数，后一种整数完全合法。若两次都只显示“输入不对”，工作人员就不知道应该让顾客重新填写，还是先去补货。|我们写一个 ~Shortage~ 异常来表达库存不足。它继承 Exception，属于需要在编译时交代处理方式的受检异常。check 方法声明 ~throws Shortage~，把决定如何回复的责任留给调用者。构造方法中的 super 将文字交给父类，catch 才能通过 getMessage 取出。|这里读取的都是正数量或格式错误的文字。按每次输入走一遍，确定哪些异常会在转换阶段出现，哪些只有转换完成后才有机会出现。',
J(`for (String s : new String[]{"two", "12", "8"}) {
    try {
        check(Integer.parseInt(s));
        System.out.println("OK");
    } catch (NumberFormatException ex) {
        System.out.println("FORMAT");
    } catch (Shortage ex) {
        System.out.println(ex.getMessage());
    }
}`,`static void check(int n) throws Shortage {
    if (n > 8) throw new Shortage("LEFT 8");
}`,`class Shortage extends Exception {
    Shortage(String s) { super(s); }
}`),
'FORMAT\nLEFT 8\nOK','two 在调用 check 前就解析失败。12 成功进入 check，却被库存条件拒绝。8 刚好足够，调用正常结束后打印 OK。','12 是合法数字，不会被第一个 catch 捕获。8 没有超过库存。','将两道检查画成前后两个关口。第一关能读成数，第二关有足够库存。'
],[
'定义一个明确的容量异常',
'行李寄存处有 10 个位置。输入一个单词，可能是 0 到 100 的整数，也可能是非数字。主程序已经处理了格式错误。请写 reserve 方法，数量超过 10 时抛出给定的受检异常 Capacity，消息恰好为 FULL。否则返回剩余数量。|在方法签名上保留 throws，在需要拒绝的分支中使用 throw。只有完整返回值或明确抛出异常的路径才能通过编译。',
`static int reserve(int n) throws Capacity {
    ⟦// 超过容量时报告 FULL¦if (n > 10) throw new Capacity("FULL");⟧
    return 10 - n;
}`,
[['9','1'],['10','0'],['11','FULL'],['0','10'],['ten','FORMAT']],
'判断 n > 10 后，写 throw new Capacity("FULL");。不要在方法里直接把 −1 返回给调用者。','异常类型使入口知道超过容量和数字解析失败分别对应哪一种回复。恰好 10 时合法返回 0，这与失败能清楚区分。',
J('try {\n    System.out.println(reserve(Integer.parseInt(in.next())));\n} catch (Capacity ex) {\n    System.out.println(ex.getMessage());\n} catch (NumberFormatException ex) {\n    System.out.println("FORMAT");\n}','__EDIT__','class Capacity extends Exception {\n    Capacity(String s) { super(s); }\n}','java.util.Scanner'),'只写 reserve 方法'
]),
D('9.3',[
 ['字符流和字节流','字节流处理原始字节。字符流处理文字，读写文件时需要约定编码。图片应按字节保留，文本则还要知道怎样把字节转换成字符。','byte[] bytes = text.getBytes(StandardCharsets.UTF_8);\nString restored = new String(bytes, StandardCharsets.UTF_8);'],
 ['缓冲','把若干次小读写合并，再与底层资源交换数据。flush 会请求输出缓冲把已有内容向下交付，关闭写入器时通常也会刷新。','try (BufferedWriter w = Files.newBufferedWriter(path, StandardCharsets.UTF_8)) {\n    w.write(text);\n}'],
 ['自动关闭资源','try 后的圆括号声明要管理的资源。按从左到右初始化，离开时按相反顺序关闭已成功建立的资源，异常路径同样适用。','try (A first = new A(); B second = new B()) { ... }\n// 先关闭 second，然后关闭 first']
],[
'一个汉字保存到文件里占多少个字节',
'“A茶”在 Java 里有两个 UTF-16 代码单元。写入磁盘时，它到底有多长？文件保存的是一串字节，字节数还要看我们选择了哪一种编码。在 UTF-8 里，基本英文字符 A 使用一个字节，茶在这里使用三个字节，合计四个。|~getBytes~ 负责把字符串按指定编码转换成字节数组，这个过程叫编码。~new String(bytes, charset)~ 反方向还原文字，叫解码。把字节随意在中间切断，或者拿另一套编码来读，都可能丢失原来的文字。|请先分别数 s 的长度与 bytes 的长度。再看最后一行，比较经过编码和解码后的内容是否保持。两端都显式写清 UTF_8，程序就不必猜测不同电脑的默认编码。',
`String s = "A茶";
byte[] bytes = s.getBytes(StandardCharsets.UTF_8);
String copy = new String(bytes, StandardCharsets.UTF_8);
System.out.println(s.length());
System.out.println(bytes.length);
System.out.println(s.equals(copy));`,
'2\n4\ntrue','第一行数 UTF-16 单元，第二行数 UTF-8 编码后的字节。完整的字节使用相同编码还原，字符串内容相同。','先单独计 A 的一个字节和茶的三个字节。最后一行是 equals 的布尔结果。','把“字”和“文件里占的位置”列成两列。一个位置能存一个字节，A 占一格，茶占三格。'
],[
'先按字节核对长度，再还原文字',
'输入一整行商品简称，非空，可能含空格、英文字母和汉字。某数据接口允许名称用 UTF-8 编码后最多 8 字节。先打印字节长度，第二行若未超长则从字节数组恢复并输出原名，超长则打印 TOO LONG。|这里不需要切掉超长部分。若直接保留前八个字节，最后一个汉字可能被截断。先完成完整编码，再进行长度判断。',
`String name = in.nextLine();
byte[] data = name.getBytes(StandardCharsets.UTF_8);
System.out.println(⟦name.length()¦data.length⟧);
if (⟦name.length()¦data.length⟧ <= 8) {
    System.out.println(new String(data, StandardCharsets.UTF_8));
} else {
    System.out.println("TOO LONG");
}`,
[['AB牛奶','8\nAB牛奶'],['咖啡豆','9\nTOO LONG'],['A B','3\nA B'],['123456789','9\nTOO LONG'],['𠮷田','7\n𠮷田']],
'约定限制字节长度，打印和判断都使用 byte 数组的 length 字段。','AB牛奶刚好 8 字节。咖啡豆虽然只有三个常见汉字，按 UTF-8 却需要 9 个字节。按接口实际计量单位检查，才能给出一致结果。'
]),
D('9.4',[
 ['持久化','把程序结束后仍然需要的数据，按约定格式写入可以再次读取的介质。进程退出时，普通变量会消失，存档文件则可供下一次加载。','SAVE 时保存商品和数量，LOAD 时重新建立对象。'],
 ['候选状态','先用独立的数据结构接收并验证新内容。确认所有必要条件均成立后，再一次性替换旧状态。','Map<String,Integer> candidate = readAll();\nvalidate(candidate);\ncurrent = candidate;'],
 ['格式版本','在文件中保留说明数据布局的标记。加载时先认出版本，避免把新格式的字段按旧顺序解释。','STOCK1\nA,20\nB,3']
],[
'文件已经能读，为什么仍然要拒绝它',
'版本更新前，存档第一列是商品代号，第二列是数量。更新后开发者打算在中间加入单价。旧程序如果照原来的位置读取，可能把一个看似正确的整数当成了错误字段。这种问题甚至不会触发解析异常。|一种简单办法是先写入格式标记，例如 ~STOCK1~。读取时先核对它，未知版本就保留现场，等能解释该格式的程序处理。仅仅能把文件解码成文字，无法证明里面的记录对当前业务有意义。|下面真实写入一个两行文件，再用只认识 STOCK1 的逻辑加载。请区分“文件中实际保存的数字”和“程序最终允许使用的数字”。课堂运行在临时练习目录中，不会触碰你其他页面的存档。',
J(`Path p = Paths.get(System.getProperty("lab.dir", "."), "inventory.txt");
Files.write(p, Arrays.asList("STOCK2", "75"), StandardCharsets.UTF_8);
int current = 18;
List<String> lines = Files.readAllLines(p, StandardCharsets.UTF_8);
if (lines.size() == 2 && "STOCK1".equals(lines.get(0))) {
    current = Integer.parseInt(lines.get(1));
}
System.out.println(lines.get(0));
System.out.println(current);`,'','','throws'),
'STOCK2\n18','文件确实包含 STOCK2 和 75。当前读取器不认识 STOCK2，于是没有把第二行解释成库存，原来的 18 仍有效。','第一行直接查看读出的文本，第二行才看程序选择保留的状态。','把版本核对单独算一下。STOCK1 与 STOCK2 不相等，所以赋值语句不会执行。'
],[
'只接受版本和数值都正确的存档',
'程序先把输入的两个单词作为两行写入临时文件，再从里面加载。首行必须为 STOCK1，下一行必须为 1 到 3 个普通数字，代表 0 到 999 的非负库存。合法时输出保存的数量，其他情形保留原数 18。|请在读取后检查行数、标记与数字格式，依次确认才替换 current。这里写入文件是为了每组测试都能独立复现，正式加载器不应该先覆盖待检查的旧存档。',
`List<String> rows = Files.readAllLines(p, StandardCharsets.UTF_8);
int current = 18;
⟦current = Integer.parseInt(rows.get(1));¦if (rows.size() == 2 && "STOCK1".equals(rows.get(0))
        && rows.get(1).matches("[0-9]{1,3}")) {
    current = Integer.parseInt(rows.get(1));
}⟧
System.out.println(current);`,
[['STOCK1 0','0'],['STOCK2 99','18'],['STOCK1 -2','18'],['STOCK1 999','999'],['STOCK1 1010','18'],['STOCK1 03','3']],
'把 rows.size() == 2 写在访问下标之前。检查版本后，再用 matches 限制第二行的字符种类和长度。','文件读取成功、文件格式符合约定、数据语义有效，是三次不同的确认。先验证再赋值可以避免半途破坏旧状态。',
J('Path p = Paths.get(System.getProperty("lab.dir", "."), "inventory.txt");\nFiles.write(p, Arrays.asList(in.next(), in.next()), StandardCharsets.UTF_8);\n__EDIT__','','','throws java.util.List'),'只写读取与校验，Path p 已准备好'
]),
D('9.5',[
 ['断言与运行开关','assert 表达了程序内部理应成立的条件。未启用断言时，表达式甚至可能不执行，业务必须进行的修改不能写在断言里。','assert balance >= 0 : "余额变为负数";'],
 ['预期结果','在运行之前，用题目条件、独立算法或人工核算得到的结果。若测试和被测函数照抄同一公式，可能一起出错。','原价 100 元，满 100 减 10，期望应付 90 元。'],
 ['反例','能证明某个实现没有满足约定的一组具体输入。一个失败样例可以推翻错误假设，但通过几个样例不能证明所有输入都正确。','满百减十误写为 amount > 100，最小的区分输入是 100。']
],[
'让两个实现回答同一组问题',
'把需求简化到“每满两件赠一件”。购买 0 件赠 0 件，购买 1 件也赠 0 件，2 件赠 1 件。若有人把计算公式写成 ~(n + 1) / 2~，偶数输入仍会给出正确结果。只拿偶数来测，可能会产生已经没有问题的错觉。|可以写一个很直白的检查方法，每次从余数里减去 2，能减一次就增加一件赠品。虽然对大输入不够快，但可以作为小范围独立核算。然后让它与准备上线的公式逐项比较，这种办法常称为差分测试。|下面程序只打印出现差异的输入。分析时可以先把输入分为偶数与奇数两类，再逐个列出 0 到 6 中属于失败类别的值。',
J(`for (int n = 0; n <= 6; n++) {
    int fast = (n + 1) / 2;
    if (fast != slow(n)) System.out.println(n);
}`,`static int slow(int n) {
    int gifts = 0;
    while (n >= 2) {
        gifts++;
        n -= 2;
    }
    return gifts;
}`),
'1\n3\n5','偶数加一再整除 2 时仍得到原商。奇数会因为加一刚好凑成下一对，所以多算一件。最小的出错输入是 1。','打印的是购买数量 n，只有两种算法不相同时才打印。','用 n 为 1 做第一次比对。慢方法不能减去 2，快公式却得到 1。之后每次多加 2 仍会保留这个差异。'
],[
'让测试报告第一次不同的位置',
'输入一个正整数 k（2 到 8）。采购规则为每满 k 件赠 1 件。模板的简化实现误用了向上取整。请在 0 到 20 的闭区间逐项验证，输出最小的出错 n、参考值、实际值和出错总次数，四项用空格隔开。|第一次不一致时要保存证据，接下来仍要继续数剩余差异。不要用 break 提前退出，也不要在每次出错时覆盖原来的证据。',
`int k = in.nextInt();
int first = -1, expected = -1, actual = -1, count = 0;
for (int n = 0; n <= 20; n++) {
    int want = slow(n, k);
    int got = (n + k - 1) / k;
    ⟦// 保存第一次偏差，并数出全部偏差¦if (got != want) {
        count++;
        if (first == -1) {
            first = n;
            expected = want;
            actual = got;
        }
    }⟧
}
System.out.println(first + " " + expected + " " + actual + " " + count);`,
[['2','1 0 1 10'],['3','1 0 1 14'],['4','1 0 1 15'],['8','1 0 1 18']],
'先用 got != want 判断是否计数。只在 first 仍为 −1 时给三项证据赋值。','最早出现错误的位置与总共有多少错误是两个问题。在 n 为 k 的正整数倍或为 0 时两个实现都正确，其余输入暴露出差异。',
J('Scanner in = new Scanner(System.in);\n__EDIT__','static int slow(int n, int k) {\n    int count = 0;\n    while (n >= k) { n -= k; count++; }\n    return count;\n}'),'只写 main 中的测试，参考方法 slow 已提供'
]),
D('9.6',[
 ['源文件与公开类型','一个源文件可以声明多个顶层类型。在这套 javac 工程中，公开顶层类名与文件名应一致。合理拆分能让每份文件围绕一种职责变化。','// file: Product.java\npublic class Product { }'],
 ['包 package','包名是类型完整名字的一部分。有包名的类通常在源码目录中对应同名子目录，编译时以源码根或明确文件为起点。','package shop;\npublic class Product { }'],
 ['完全限定名','由包名和类型名等组成的完整名字。两个包中有同名类时，可以用完整名字精确指定其中一个。','java.util.Date  与  java.sql.Date']
],[
'两份源文件之间究竟依赖哪个名字',
'商品计价方法放在 Price.java 中，主程序只负责组织输入输出。编译器要解决两个问题，Main 所说的 Price 究竟是哪个类型，那个类型有没有能够接收当前参数的公开方法。文件在编辑器里的出现顺序并不代表启动顺序。|这里用单独一行 ~// file: Price.java~ 标出分隔。研习室会把它下面的代码放入另一份真实的源文件，交给 javac 一起编译。这个标记只由研习室理解，导出后得到的是分开的实际文件。|程序从 Main.main 入口运行，执行到 Price.total 时才进入另一个类的方法。跟踪返回值，看看 unit、qty 两个形参的名字是否要求与 Main 中的调用变量完全一样。',
J('int count = 3;\nint cost = Price.total(8, count);\nSystem.out.println(cost);\nSystem.out.println(count);','',`// file: Price.java
public class Price {
    public static int total(int unit, int qty) {
        qty++;
        return unit * qty;
    }
}`),
'32\n3','调用传入 8 和 3。Price 里的 qty 变成 4，返回 32。Main 里的 count 是另一份整数变量，仍为 3。跨文件调用仍服从普通方法的按值传递规则。','Price 先修改的是形参 qty，它没有直接给 Main 中的 count 赋值。','把调用和定义放在相邻两行，用箭头按位置连起来。整数值沿箭头传进去，方法结束后只交回 return 的值。'
],[
'按调用者已经使用的签名提供一个工具类',
'Main.java 已经写好，会调用 Code.format(prefix, number)。输入是不含空格的英文前缀和 0 到 99 的整数。要求返回前缀、横杠和恰好两位数字。例如 A 和 4 对应 A-04。请完成 Code.java 中的公开静态方法。|这里试着从调用者往回推。它使用类名而非对象，方法要能通过类调用。它把结果交给字符串变量，所以需要返回文字。只给横杠后面不足两位的数字补零，不要修改输入变量。',
`public class Code {
    public static String format(String prefix, int number) {
        ⟦return prefix + number;¦String digits = number < 10 ? "0" + number : "" + number;
        return prefix + "-" + digits;⟧
    }
}`,
[['A 4','A-04'],['ZONE 12','ZONE-12'],['X 0','X-00'],['T 99','T-99'],['B 10','B-10']],
'先判断 number < 10。需要补零时用文字 "0" 开始拼接。最后把前缀、"-" 和数字串接起来。','Main 无需了解补零细节。只要方法签名与约定保持一致，日后调整格式就能局限在 Code.java 里。',
J('String value = Code.format(in.next(), in.nextInt());\nSystem.out.println(value);','','// file: Code.java\n__EDIT__'),'只写 Code.java，分隔标记已提供'
]),
D('10.1',[
 ['命令协议','一条命令的名称、参数数目、类型、顺序，以及成功或失败时应返回的内容。协议写清楚后，输入者和实现者才能独立核对。','SELL A 2  表示售出 A 两件。回复 SOLD 1600 表示这一笔金额为 1600 分。'],
 ['词法与业务校验','先确认文字能解释成所需的词或整数，再判断这个值能否用于当前操作。格式错误、范围错误和库存错误是不同阶段的问题。','SELL X two  →  ERR FORMAT\nSELL X 0    →  ERR RANGE'],
 ['错误优先级','一行输入同时违反多条规则时，约定对外首先报告哪一种。使用固定的检查顺序，测试才有确定的期望结果。','命令结构 → 编号 → 数字解析 → 范围 → 商品状态']
],[
'相同的坏输入，两个程序为何报出不同原因',
'库存里只有商品 A，指令却是 ~SELL X two~。它至少有两个问题，数量没有写成整数，商品 X 也不存在。若先去仓库检索，会回复 MISSING。如果先处理数字，会回复 FORMAT。二者描述的事实都成立，但发布的程序必须按同一份协议答复。|下面把参数数目、编号字符、整数解析、范围和商品存在分开。第一条失败就返回，因此后面的条件不会被拿来覆盖前面的错误。把失败路径限制在纯检查方法里，还能确保它们不会提前扣减任何库存。|请对每一行写出它能通过的最后一道检查。~Integer.parseInt~ 能识别带正负号的整数，数字能被解析只是说明格式可读，未必表示数量范围合法。',
J('System.out.println(check("SELL X two"));\nSystem.out.println(check("SELL X -3"));\nSystem.out.println(check("SELL X 3"));\nSystem.out.println(check("SELL A +3"));',String.raw`static String check(String line) {
    String[] p = line.trim().split("\\s+");
    if (p.length != 3 || !p[0].equals("SELL")
            || !p[1].matches("[A-Z0-9]{1,12}")) return "FORMAT";
    int n;
    try { n = Integer.parseInt(p[2]); }
    catch (NumberFormatException ex) { return "FORMAT"; }
    if (n < 1 || n > 1000000) return "RANGE";
    if (!p[1].equals("A")) return "MISSING";
    return "READY";
}`),
'FORMAT\nRANGE\nMISSING\nREADY','two 不能解析，−3 可以解析却不在范围内。第三行终于查到 X 不存在。最后一行 +3 能解析为 3，所以进入可继续处理的状态。','遇到一条失败就不要再追下去。尤其是前两行都没有走到查询商品 X 的位置。','把每条命令画成一行，依次在格式、范围、查找三栏打勾。第一个不能画勾的栏决定回复。'
],[
'把补货命令放进同一套检查顺序',
'输入一整行，要求是 IN、商品代号、件数三个字段，允许多个空白分隔和首尾空格。只登记了商品 A。编号为 1 至 12 位大写英文字母或数字，件数按 int 解析并限制在 1 至 1000000。检查顺序与上方相同，输出 FORMAT、RANGE、MISSING 或 READY。|不要在尚未检查长度时直接读取 p[2]。解析数量也要在检查商品是否存在之前完成。把“可执行”和“已执行”分开，这个方法不需要更改库存。',
String.raw`static String inspect(String line) {
    String[] p = line.trim().split("\\s+");
    if (p.length != 3 || !p[0].equals("IN")
            || !p[1].matches("[A-Z0-9]{1,12}")) return "FORMAT";
    ⟦if (!p[1].equals("A")) return "MISSING";¦int n;
    try { n = Integer.parseInt(p[2]); }
    catch (NumberFormatException ex) { return "FORMAT"; }
    if (n < 1 || n > 1000000) return "RANGE";
    if (!p[1].equals("A")) return "MISSING";⟧
    return "READY";
}`,
[['IN X two','FORMAT'],['IN X 0','RANGE'],['IN X 3','MISSING'],['  IN    A 1000000  ','READY'],['IN A','FORMAT'],['IN a 1','FORMAT'],['IN A 1000001','RANGE']],
'先把 p[2] 解析成 int。如果遇到 NumberFormatException 就返回 FORMAT。合法整数接着比较两个边界，最后判断代号 A。','用三条都含 X 的命令，把后面的错误保持不变，只改变数量。这样就能检查错误优先级有没有被颠倒。',
J('System.out.println(inspect(in.nextLine()));','__EDIT__'),'只写 inspect 方法'
]),
D('10.2',[
 ['状态转移','描述一项操作前后的字段值以及允许发生改变的条件。在改动程序之前，先为成功与失败各算一条记录。','库存 8，已售 2。卖 3 件成功后变为 5 和 5。'],
 ['容量检查','要新增 n 且不能超过 limit 时，可以直接把 n 与 limit−当前量 比较。前提是当前量已经处在合法范围。','if (n > LIMIT - sold) return false;'],
 ['计量单位','数值的含义也包括单位。收入统计采用整数分，件数为整数，单价乘数量前先提升到 long，防止中间乘积越界。','long amountInCents = (long) priceInCents * count;']
],[
'只查库存够不够还差哪一道检查',
'假定一种商品还剩 20 件，累计已售为 999998 件，系统允许累计最多 1000000 件。顾客订了 3 件。仓库有足够实物，却无法把新的累计数写成符合约定的值。若先扣减，再尝试增加已售数，失败会造成账实不符。|正确的做法是先算出两种不同的余量。可出售的实物数量由库存决定，可继续登记的销售数量由上限减去已售决定。数量必须同时满足两者。这个例子把相同的限制压缩成上限 10，便于逐步观察。|下面第一笔交易被拒绝，第二笔能否成功取决于第一笔是否真的没有动过数据。把每次调用后的状态和回复都写出来，再检查 ~left + sold~ 是否始终相同。',
J('Stock s = new Stock();\nSystem.out.println(s.sell(3));\nSystem.out.println(s.left + " " + s.sold);\nSystem.out.println(s.sell(2));\nSystem.out.println(s.left + " " + s.sold);','',`class Stock {
    int left = 5;
    int sold = 8;
    boolean sell(int n) {
        if (n <= 0 || n > left || n > 10 - sold) return false;
        left -= n;
        sold += n;
        return true;
    }
}`),
'false\n5 8\ntrue\n3 10','卖 3 件会使 sold 超过 10，拒绝后仍为 5 和 8。卖 2 件刚好达到上限，允许变化为 3 和 10。本例没有补货，两字段之和始终是 13。','货架上有 5 件，但已售计数只剩 2 个位置。第一笔不能留下部分变化。','第一轮先计算 10 − 8。把 3 和这个差比较后，再考虑要不要写入任何一个字段。'
],[
'按规定的先后顺序检查两个上限',
'输入合法的剩余库存、已售数量（都在 0 到 1000000 内）和本次购买数 n（任意 int）。先检查 n 是否在 1 到 1000000，失败回复 RANGE。然后检查库存，不足回复 STOCK。最后检查已售总量，超限回复 LIMIT。成功回复 OK。第二行打印操作后的库存和已售数。|当一笔订单既不够库存，又会使已售超限时，回复的先后由要求决定。任意一次拒绝都不能修改两个字段。',
`String sell(int n) {
    ⟦if (n > left) return "STOCK";¦if (n < 1 || n > 1000000) return "RANGE";
    if (n > left) return "STOCK";
    if (n > 1000000 - sold) return "LIMIT";⟧
    left -= n;
    sold += n;
    return "OK";
}`,
[['5 999998 3','LIMIT\n5 999998'],['5 999998 2','OK\n3 1000000'],['1 1000000 2','STOCK\n1 1000000'],['2 3 -1','RANGE\n2 3'],['20 0 2147483647','RANGE\n20 0'],['10 0 10','OK\n0 10']],
'把三次可能失败的 return 都放在修改字段之前。检查 n > 1000000 - sold，可以直接回答剩余可记数量够不够。','同一题同时检验返回原因和最终状态。若第一行正确而第二行错误，重点回看第一次字段赋值发生在全部检查之前还是之后。',
J('Warehouse w = new Warehouse();\nw.left = in.nextInt();\nw.sold = in.nextInt();\nSystem.out.println(w.sell(in.nextInt()));\nSystem.out.println(w.left + " " + w.sold);','','class Warehouse {\n    int left, sold;\n    __EDIT__\n}'),'只写 Warehouse 内部的 sell 方法'
]),
D('10.3',[
 ['账本与报表','商品保存某一项的真实状态。报表逐项读取并形成汇总，若每次读取报表都会让累计值增长，说明查询产生了意外修改。','int total = 0;\nfor (Item i : items.values()) total += i.left;'],
 ['幂等查询','当底层状态没有变化时，连续执行相同查询应该得到相同的可观察结果，且不会把消费、扣款等动作再做一遍。','REPORT、REPORT 连续两次应返回同一份统计。'],
 ['按键查找','使用 map.get(id) 后先确认结果存在。这里明确约定映射中不存 null 值，所以 null 可以表示没有这个商品。','Item item = items.get(id);\nif (item == null) return "ERR MISSING";']
],[
'第一次报表正确，第二次却翻了一倍',
'计算合计时，累加器应该属于“这一次查询”，还是属于“这间仓库”？仓库里的每个商品已经保存了库存。若另外保留一个从未清零的字段，每次报表都继续往里面加，常见症状就是第一次正确，第二次翻倍，第三次又增加一份。|请区分两类有记忆的数据。商品数量要跨过多次命令保留，而本次求和走到了哪里，只需在一次 report 调用中存在。把容易更新错的第二份合计改为局部变量，通常就不必在每次修改库存时维护两个地方。|下面的程序故意用字段累计。请预测三次查询各自打印的数，再问第三次真正的库存合计应该是多少。不要把“函数交回的值”和“真实业务状态”混为一谈。',
J('Shelf s = new Shelf();\nSystem.out.println(s.report());\nSystem.out.println(s.report());\ns.counts[0]--;\nSystem.out.println(s.report());','',`class Shelf {
    int[] counts = {3, 5};
    int total;
    int report() {
        for (int n : counts) total += n;
        return total;
    }
}`),
'8\n16\n23','total 是字段，调用结束后仍然保留。前两次各加 8，第三次真实库存为 7，却又把 7 加在 16 上。正常报表应该是 8、8、7。','不要在纸上给 total 每次归零。程序中没有这条语句，字段初始化只在创建对象时发生。','在每个调用出口画两列，左边是本次扫描到的数量，右边是前几次扫描遗留的值加上本次结果。'
],[
'修复会积累旧收入的统计方法',
'输入两种商品的单价与累计已售数量，共四个整数，单价 1 到 1000000，已售 0 到 999999。主程序连续查询两次累计收入，再让第一种商品多卖一件，进行第三次查询。三次结果各一行，以整数分输出。|请使收入统计只依赖查询当时的商品状态。乘法的结果可能比 int 能表示的数更大，long 类型应当从哪个位置开始参与计算？',
`long report() {
    ⟦// 使用本次查询自己的累计值¦long sum = 0;⟧
    for (int i = 0; i < prices.length; i++) {
        sum += ⟦prices[i]¦(long) prices[i]⟧ * sold[i];
    }
    return sum;
}`,
[['3 2 5 4','26\n26\n29'],['8 0 9 0','0\n0\n8'],['1000000 999999 1 1','999999000001\n999999000001\n1000000000001'],['11 2 13 2','48\n48\n59']],
'在 report 开头声明 long sum = 0;，让后面的同名变量指向本次调用的局部量。乘法左边先转为 long。','模板里旧字段仍为演示保留。真正整理项目时应删掉已无用途的 sum 字段。新方法不写仓库状态，并把乘法放在 long 中计算。',
J('Sales s = new Sales();\nfor (int i = 0; i < 2; i++) {\n    s.prices[i] = in.nextInt();\n    s.sold[i] = in.nextInt();\n}\nSystem.out.println(s.report());\nSystem.out.println(s.report());\ns.sold[0]++;\nSystem.out.println(s.report());','','class Sales {\n    int[] prices = new int[2], sold = new int[2];\n    long sum;\n    __EDIT__\n}'),'只写 report 方法'
]),
D('10.4',[
 ['完整性校验','确认整份文件的版本、行数、字段类型和取值关系都符合规则。格式校验无法证明内容一定来自可信的生产者。','版本有效 → 每行可解析 → 代号唯一 → 整表替换'],
 ['重复主键','每件商品应有独立代号。第二次出现的同名记录可能是重复、冲突或损坏，直接 put 会覆盖已有证据。','if (next.containsKey(id)) return false;'],
 ['备份与恢复','成功保存以后继续修改内存，旧文件代表的是保存时刻。主动执行 LOAD 恢复最近一次写入的状态，会放弃之后未保存的修改。','保存时 A=8，随后卖出 2 件。加载旧文件后又是 8。']
],[
'最后一行坏掉时，前两行要不要生效',
'读取三条库存记录，前两条完全正常，快读完时发现第三条代号与前面的重复。如果业务要求整份存档共同生效，就不能在读到一条时把它直接写进现在使用的 Map。尤其要留意 ~Map next = current~ 这样的赋值，它只增加了一个能找到原表的名字。|安全的做法是为此次读取创建独立候选表。一行一行解析，发现重复立即停止，调用者只在明确成功后才接替旧表。下例数量已提前保证合法，所以只研究重复检测。|程序第一份文件的问题出在最后一行。第二份修正了重复记录，应该完整接管库存。请检查第二次加载后的结果中还有没有原来的旧商品。完整替换和增量合并又是两种业务约定。',
J(`Map<String, Integer> live = new LinkedHashMap<>();
live.put("OLD", 9);
Map<String, Integer> a = load("A,2", "B,5", "A,7");
if (a != null) live = a;
System.out.println(live);
Map<String, Integer> b = load("A,2", "B,5");
if (b != null) live = b;
System.out.println(live);`,`static Map<String, Integer> load(String... rows) {
    Map<String, Integer> next = new LinkedHashMap<>();
    for (String row : rows) {
        String[] parts = row.split(",", -1);
        if (next.containsKey(parts[0])) return null;
        next.put(parts[0], Integer.parseInt(parts[1]));
    }
    return next;
}`),
'{OLD=9}\n{A=2, B=5}','第一份发现重复就返回 null，候选表不再被使用，原表没有改变。第二次拿到完整的新表，live 改指向它，所以 OLD 完全退出。','第一行不能夹入已经读成功的 A、B。第二行也不应保留原表的 OLD。','把 live 当成目前对外展示的表，把 next 当成本轮核对单。核对单只要有一处问题，就不能替换对外展示的那一份。'
],[
'读完整份简化存档后再决定是否替换',
'输入 n（0 至 10），再给 n 行简化记录，每行必须严格为一个大写英文字母、一个英文逗号、1 至 3 位普通数字，代号不能重复。合法时返回按原顺序登记的全新映射，空文件对应空映射。任意记录非法就返回 null，主程序会保留 {OLD=9}。|和完整项目相比，这里暂时只处理代号和数量，其他字段不参加。请分别处理重复、末尾缺数、额外一列和后面才出现的坏记录。',
`static Map<String, Integer> parse(String[] rows) {
    Map<String, Integer> next = new LinkedHashMap<>();
    for (String row : rows) {
        ⟦if (row.isEmpty()) continue;¦if (!row.matches("[A-Z],[0-9]{1,3}")) return null;
        String[] p = row.split(",", -1);
        if (next.containsKey(p[0])) return null;
        next.put(p[0], Integer.parseInt(p[1]));⟧
    }
    return next;
}`,
[['2\nB,4\nA,09','{B=4, A=9}'],['3\nA,1\nC,3\nA,2','{OLD=9}'],['2\nX,1\nA,','{OLD=9}'],['1\nB,3,5','{OLD=9}'],['0','{}'],['1\na,100','{OLD=9}']],
'用 matches 对整行核对格式。之后切开两个字段，在 put 之前先调用 next.containsKey。','返回 null 表示无法替换，空映射却代表一份有效的空库存。为这两种结果分别准备测试，可以防止把首次空库误判为故障。',
J('Map<String, Integer> live = new LinkedHashMap<>();\nlive.put("OLD", 9);\nint n = Integer.parseInt(in.nextLine());\nString[] lines = new String[n];\nfor (int i = 0; i < n; i++) lines[i] = in.nextLine();\nMap<String, Integer> next = parse(lines);\nif (next != null) live = next;\nSystem.out.println(live);','__EDIT__'),'只写 parse 方法'
]),
D('10.5',[
 ['测试前置条件','一次测试依赖的初始状态。测试若偷偷依赖前一组留下的商品或文件，就可能在单独运行时失败。','每一组测试开始先创建一个新仓库，再登记相同的初始库存。'],
 ['黑盒测试','通过约定好的公开输入和输出检查行为。测试者不必访问内部字段，可以借助下一次查询验证失败后状态。','SELL A 6 预期失败，再用 SHOW A 确认库存仍为 5。'],
 ['变形测试','在难以直接求出结果时，可以检查两次相关输入的结果之间是否符合已知关系。这个关系必须先有明确的适用条件。','固定单价、无优惠、库存充足时，一次买 5 件与分两次买 2、3 件的总收入相同。']
],[
'把一笔交易拆成两笔，哪些结果应该相同',
'某商品始终是每件 7 元，没有折扣、固定手续费或按单收取的费用。库存只有 6 件。一次卖出 5 件，与先卖出 2 件、随后再卖 3 件，最终余量、累计销量和总收入应该一致。这个关系源自同一单价下的乘法分配律。|比较之前必须明确前提。两种买法要从同样的初始状态开始，而且每次都能成功。若两次实验共用一个仓库，第一组已经卖了 5 件，下一组就没有 5 件可以卖。若增加每单服务费，拆单之后的总额也不再理应相同。|下面建立两个独立的仓库。第二个仓库的最后一笔回复只代表该次交易。预测输出时先把每笔收入和累计总额分开，随后才进行比较。',
J(`Till a = new Till();
Till b = new Till();
int one = a.sell(5);
int first = b.sell(2);
int last = b.sell(3);
System.out.println(last);
System.out.println(one == first + last);
System.out.println(a.left == b.left);`,'',`class Till {
    int left = 6;
    int sell(int n) {
        if (n <= 0 || n > left) return -1;
        left -= n;
        return n * 7;
    }
}`),
'21\ntrue\ntrue','第二组最后一笔是 3 × 7，只返回 21。两笔合计 14 加 21 与一次销售的 35 相同。两个仓库都只剩 1 件。','第一行问 last，不是整组累计。第二、三行比较同起点的两种操作序列。','给每个仓库各准备一张纸，分别核对原来 6 件、卖掉几件、每笔收多少钱和最终还剩多少。'
],[
'检验有固定费用时的拆单差额',
'输入商品单价 p、每笔固定费 fee，以及两次正购买数 x、y，均为 1 到 100，fee 还允许为 0。程序把同样总数的商品分别做一次合单和两次拆单收费。请打印拆单总收费减去合单收费，再输出这个差额是否恰好等于一次固定费。|用已有的 charge 方法完成三次调用，再比较两条执行路线。不要直接打印输入的固定费，若实现将来错误地收了两次费用，测试应该能够观察到偏差。',
`int p = in.nextInt();
int fee = in.nextInt();
int x = in.nextInt();
int y = in.nextInt();
int together = charge(p, x + y, fee);
int split = ⟦charge(p, x, fee)¦charge(p, x, fee) + charge(p, y, fee)⟧;
int gap = ⟦together - split¦split - together⟧;
System.out.println(gap);
System.out.println(gap == fee);`,
[['7 2 3 4','2\ntrue'],['2 0 10 10','0\ntrue'],['100 10 1 100','10\ntrue'],['8 1 4 9','1\ntrue']],
'合单收一次费，拆单各收一次。先分别得到两次 charge 的返回值，再相加与合单比较。','在明确约定下，p×x 和 p×y 两项都会抵消，留下多出来的一次固定费用。单看最终输出无法确认实现是否真的做了三次调用，可以在完整程序中自行核查。',
J('Scanner in = new Scanner(System.in);\n__EDIT__','static int charge(int price, int n, int fee) {\n    return price * n + fee;\n}'),'补全 main 中的测试，charge 方法已提供'
]),
D('10.6',[
 ['验收脚本','把一段可复现的用户操作、初始数据和逐行期望写在一起，交给另一个人也能重复判断项目是否符合约定。','NEW A 800 5 → SELL A 2 → SAVE → SELL A 1 → LOAD → SHOW A'],
 ['快照语义','一次保存代表该时刻的数据。保存后继续销售不会自动改写旧快照，重新加载后应回到保存时的状态。','存档 3 件，继续卖 1 件后内存 2 件，重新载入后为 3 件。'],
 ['可复现交付','让另一台符合要求的机器在没有旧产物的目录中，用给出的源码、依赖和命令重建，再用同一组数据得到相同期望。','检查版本 → 编译 → 跑验收数据 → 构建 JAR → 重新启动。']
],[
'交接时，怎样用很短的操作证明存档能恢复',
'只执行 SAVE 然后立刻 LOAD，屏幕上仍显示原来的数量，真的说明加载成功了吗？一个完全没有做任何事的 LOAD 也可能通过这种检查。需要在两次操作之间制造一个能被看见的差别。|下面用内存副本隔离地研究恢复约定。先从 5 件售到 3 件，留下快照。接着卖到 2 件，确认快照仍应保留 3。恢复后再卖出 1 件，检查这次修改是否反过来污染了快照。真实项目中相同的检查要跨文件和进程进行。|每条输出都对应一个明确问题。保存后继续经营的状态是多少，第一次恢复是否取回旧值，第二次恢复能否重复得到同一个值？',
`int[] current = {5};
current[0] -= 2;
int[] saved = Arrays.copyOf(current, 1);
current[0]--;
System.out.println(current[0]);
current = Arrays.copyOf(saved, 1);
System.out.println(current[0]);
current[0]--;
current = Arrays.copyOf(saved, 1);
System.out.println(current[0]);`,
'2\n3\n3','保存时有 3 件。继续卖 1 件变为 2，第一次加载取回 3。恢复时复制了内容，每次再卖都不会改动原快照，所以第二次仍恢复到 3。','saved 从创建以后没有被修改。每次恢复都要追到这个独立的数组，而不是沿用当前销售值。','给当前状态和快照分别画两列。写 SAVE 的那一行把数字抄过去，写 LOAD 时向相反方向再抄回来。'
],[
'对真实文件做一次保存、改变、恢复、再恢复',
'输入初始库存 n、第一次卖出的数量 x、第二次卖出的数量 y，满足 0 ≤ x + y ≤ n ≤ 1000 且 x、y 均非负。第一次交易后写入 inventory.txt，继续销售 y 并输出余量。再从文件恢复并输出，最后把内存改为 −1 模拟丢失，再恢复并输出。|题目限定为一行整数的简化文件。三次输出必须反映各自当时的状态。请展开完整程序核对路径与编码，使用已有的 read 方法和独立的练习目录。这里不会读取完整项目的私人存档。',
`int current = in.nextInt();
int first = in.nextInt();
int second = in.nextInt();
current -= first;
⟦// 只在这个时刻保存¦Files.write(file, Arrays.asList(String.valueOf(current)), StandardCharsets.UTF_8);⟧
current -= second;
System.out.println(current);
⟦// 第一次恢复¦current = read(file);⟧
System.out.println(current);
current = -1;
⟦// 第二次恢复¦current = read(file);⟧
System.out.println(current);`,
[['5 2 1','2\n3\n3'],['10 0 10','0\n10\n10'],['0 0 0','0\n0\n0'],['1000 250 20','730\n750\n750']],
'先 Files.write(file, Arrays.asList(String.valueOf(current)), StandardCharsets.UTF_8)。两处恢复都将 read(file) 的结果写回 current。','两次恢复之间故意破坏内存数据，能排除“刚好已经是期望值”的情况。回到完整项目时，请再导出工程并用两次独立启动验证同一条契约。',
J('Scanner in = new Scanner(System.in);\nPath file = Paths.get(System.getProperty("lab.dir", "."), "inventory.txt");\n__EDIT__','static int read(Path p) throws IOException {\n    return Integer.parseInt(Files.readAllLines(p, StandardCharsets.UTF_8).get(0));\n}','','throws java.util.Arrays'),'补全 main 内的存取，file、read、in 已准备好'
]),
]

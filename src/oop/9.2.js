import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const file='File f = new File(System.getProperty("lab.dir", "."), "mydata.txt");'
export default teach('9.2',45,'按要求实际写出 mydata.txt，使用 PrintWriter、File 与 Scanner 完成一次写入和读回。能核对编码、换行、覆盖行为与关闭顺序，分清文件内容和控制台输出。',
[
 ['文件位置 · File','表示文件或目录路径的对象。构造一个 File 可以描述目标在哪里，实际打开、创建、读取则由后续操作完成。','File f = new File(dir, "mydata.txt");'],
 ['文本写入器 · PrintWriter','把 print、println 或 printf 产生的文字发送到指定目标。以本节给出的文件方式打开会创建或截断文件。','try (PrintWriter out = new PrintWriter(f, "UTF-8")) { ... }'],
 ['字符编码 · Encoding','文字与文件中的字节之间的对应规则。读写同一份中文资料时，本课两端明确使用 UTF-8。','Scanner s = new Scanner(f, "UTF-8");'],
 ['自动关闭资源 · Try-with-resources','在 try 后的圆括号里声明需要关闭的资源，让离开结构时按规则调用 close。','try (Scanner s = new Scanner(f, "UTF-8")) { ... }']
],
[
C('先分清路径、写入器与实际内容',
'本例写出 mydata.txt，本例再用 Scanner 读回来。先认识三个名字。~File f~ 表示我们选定的路径。~PrintWriter out~ 负责把文字写到这份文件。等写入结束，再用 ~Scanner s~ 沿着同一路径取得内容。|普通 Eclipse 项目可以用相对文件名。本工具每次运行会为你准备一个练习目录，通过 ~System.getProperty("lab.dir", ".")~ 取得。第二个参数表示外部普通工程没有这项设置时，就使用当前工作目录。练习时保留给出的目录与文件名。|在工具内每次运行都使用新目录。本节将写和读放在同一次运行里，结果区额外保留这次的文件预览，方便你核对中文、空行与格式。',
D('沿数据方向阅读',['先选位置','File f = new File(dir, "mydata.txt");','一份路径信息','此时并没有执行文本写入。'],['向文件输出','out.println("第一行");','mydata.txt 多一行','out 是正在使用的文件写入器。'],['从文件读取','String text = s.nextLine();','取得第一行','读取后是否还要打印到控制台，由后面的代码决定。']),
'单独执行 new File(dir, "mydata.txt") 能保证此刻已有这份文件及其文字吗？','不能，它首先表示路径','后续打开和写入才会产生文件内容。','能，它会自动写入文件名','构造 File 不会替你猜文字。','能，Scanner 也会自动启动','读取对象还没有创建。','查一查哪一句才打开了写入目标。'),
R('把 采样 完成 先写入文件，再读给控制台',
'下面先建 PrintWriter，指定 UTF-8，调用一次 print 和一次 println。请注意 ~out~ 是我们自己声明的文件写入器，和 ~System.out~ 的目标不同。第一对大括号结束时自动关闭 writer，先完成写入环节。|接着用 Scanner 从同一个 f 打开文本，逐行打印。为了看清控制台的文字来自读取动作，给它加了“读回”前缀。请在预测框只写控制台结果，运行以后再对照文件预览，看看哪几个字符根本没有写进文件。|示例的 main 用 throws IOException 把可能的受检失败交给外层。实际打开失败时，可以结合第七讲安排提示和恢复。',
J(file+`
try (PrintWriter out = new PrintWriter(f, "UTF-8")) {
    out.print("采样");
    out.println(" 完成");
    out.println("文件练习");
}
try (Scanner s = new Scanner(f, "UTF-8")) {
    while (s.hasNextLine()) {
        System.out.println("读回 " + s.nextLine());
    }
}`,'','','throws'),
'读回 采样 完成\n读回 文件练习','文件内只有 采样 完成 与文件练习两行。控制台在读回每行后才额外加上“读回”。','不会有四行控制台输出。前两次 out 打印的去向是文件。','用手先遮住写入区，只看 System.out 可能执行几次。'),
F('修复粘在一起的两行',
'输入两份独立的姓名，希望在 mydata.txt 里各占一行。写入完成后，主程序从文件里按行读取，并逐行显示“第几项 姓名”。初稿在第一次打印后没有换行，所以两条名字粘到一起。|请给文件写入器发送正确的换行。不要用一条 System.out.println 在控制台制造空白，那不会替文件里的文字分行。|离开 try 后写入器会执行关闭操作。程序随后创建读取器，保证是在完成这次写入以后才去取内容。',
`try (PrintWriter out = new PrintWriter(f, "UTF-8")) {
    out.⟦print¦println⟧(first);
    out.println(second);
}`,
[['Lin Wu','1 Lin\n2 Wu'],['甲 乙','1 甲\n2 乙']],
'换行必须交给写文件的 out。两次都可以用 out.println。','文件里面真的出现两行以后，Scanner 才能成功读两次。控制台前面的序号由读取代码额外生成。',s=>J(file+`
String first = in.next(), second = in.next();
`+s+`
try (Scanner lines = new Scanner(f, "UTF-8")) {
    int number = 0;
    while (lines.hasNextLine()) {
        number++;
        System.out.println(number + " " + lines.nextLine());
    }
}`,'','','throws'),'只修改写入代码，输入两个姓名，用已有的 File f'),
C('什么时候关文件，为什么要关',
'无论写入还是读取，完成后都需要让相应的资源关闭。写入器可能先把一部分字符保留在内部缓冲中，关闭会完成相应刷新和资源释放。若打开以后中途遇到异常，末尾的普通 close 语句可能因控制转移而被跳过。|本节使用稍后还会用到的带资源 try。把需要管理的写入器或读取器放进 try 后的小括号，正常结束和异常退出时都会按规则尝试关闭。若有多份资源，关闭顺序通常与声明顺序相反。|打开文件可能失败，例如路径不存在或没有相应权限。PrintWriter 的许多后续写入错误会被记录在内部状态，必要时可以用 checkError 检查。不能只根据程序没有抛异常就断定所有数据都成功保存。',
P('PrintWriter out = new PrintWriter(f, "UTF-8");\nout.println("Java");\nout.close();','try (PrintWriter out = new PrintWriter(f, "UTF-8")) {\n    out.println("Java");\n}',['正常路线显式关闭','离开结构时自动关闭']),
'如果中途有其他语句抛出异常，哪种写法更直接地安排了关闭责任？','带资源的 try','成功建立的资源在离开结构时会得到关闭处理。','只在方法末尾写 close','前面失败后未必会走到那一行。','只把变量赋为 null','清掉引用不等于可靠地关闭底层资源。','查查中途失败后哪一种写法仍有退出处理。'),
R('同一个路径打开第二次，旧内容还在吗',
'在本课采用的 ~new PrintWriter(f, "UTF-8")~ 写法里，若文件本来已存在，重新以这种方式打开会截断原来的内容。不要在个人重要资料上试这件事。下面只使用工具为本次实验分配的临时文件。|第一轮写入 A 与 B 两行，并关闭。第二轮重新打开同一路径，只写一行 C。最后一次 Scanner 会从这份文件的开头读到什么？|若目标确实是接着旧内容写，需要选择明确支持追加的打开方式。开着同一个写入器连续写两行，与关闭后重新采用覆盖方式打开，效果不同。',
J(file+`
try (PrintWriter out = new PrintWriter(f, "UTF-8")) {
    out.println("A");
    out.println("B");
}
try (PrintWriter out = new PrintWriter(f, "UTF-8")) {
    out.println("C");
}
try (Scanner s = new Scanner(f, "UTF-8")) {
    while (s.hasNextLine()) System.out.println(s.nextLine());
}`,'','','throws'),
'C','第二次以同样的覆盖方式打开，旧的 A 与 B 被截断，最终只有 C。','两次 writer 针对同一个 f，第二次并没有要求追加。','先把第一次 close 时的文件写下来，再从第二次打开时重新考虑内容。'),
F('读到末尾时，不丢掉中间的空行',
'主程序已在文件里写入第一份文字、一个空行和最后一份文字。请使用读取器 s 把这三行内容分别取出，每行显示一对方括号，中间放原始内容。|初稿用 next() 逐个取单词，会把中间的空白当作分隔符。文件格式要求空行本身也是一条记录，因此要把判断和取值一起换成按行的版本。|这也能帮助你在真实工作中找出“文件明明有三行，为何只读出了两项”的原因。先核对文件本身，再确认读取单位。',
`try (Scanner s = new Scanner(f, "UTF-8")) {
    while (s.⟦hasNext()¦hasNextLine()⟧) {
        System.out.println("[" + s.⟦next()¦nextLine()⟧ + "]");
    }
}`,
[['A B','[A]\n[]\n[B]'],['Java 中文','[Java]\n[]\n[中文]']],
'按行检查 hasNextLine，并用 nextLine 取回一整行。中间空行会得到空字符串。','空白不再被当成单词之间的分隔符，原来三个行位置都得到保留。',s=>J(file+`
try (PrintWriter out = new PrintWriter(f, "UTF-8")) {
    out.println(in.next());
    out.println();
    out.println(in.next());
}
`+s,'','','throws'),'补全读取部分，写入器已在两个输入之间插入空行'),
C('控制台和文件都需要验收',
'一份程序可以直接把输入打印出来，却根本没有建立文件。也可能文件写得正确，控制台却把第一行漏掉。要证明完成了文本往返，需要分别核对文件中的实际内容和读回之后的输出。|本节提交时会检查两者。练习目录单次使用，本次结果会提取不超过 24000 字节的 UTF-8 文本供你在工具里对照。新的运行从新的练习目录开始。与项目实战中能连续保留 inventory.txt 的实验要分开看。|当出现 FileNotFoundException，先核对读取是否发生在创建之前，目录和文件名是否相同。中文显示乱码时，再比较两端是否都使用 UTF-8。',
T(['现象','先检查'],['找不到文件','是否在相同目录先完成写入'],['两条记录粘成一条','文件 writer 有没有换行'],['中文不正确','读写编码是否一致'],['只剩最后一条','是否反复新建覆盖写入器']),
'控制台结果正确但 mydata.txt 是空文件，哪项值得先查？','数据究竟交给了 out 还是 System.out','写入器和正常控制台使用不同目标。','改控制台字体','字体不会改变磁盘里的实际字节。','给文件改一个不相同的名字','题目会按约定路径检查文件。','从数据产生的那一行沿着点号左边的对象找去向。')
],
[J(file+`
try (PrintWriter out = new PrintWriter(f, "UTF-8")) {
    out.print("采样");
    out.println(" 完成");
    out.printf("采样 完成%n");
    out.printf(java.util.Locale.ROOT, "采样 %-4d 完成 %10.4f%n", 2, 3.4);
    if (out.checkError()) throw new IOException("写入失败");
}
try (Scanner s = new Scanner(f, "UTF-8")) {
    while (s.hasNextLine()) {
        System.out.println("文件内容 " + s.nextLine());
    }
}`,'','','throws'),'','文件内容 采样 完成\n文件内容 采样 完成\n文件内容 采样 2    完成     3.4000',
[['File f','确定练习文件','在独立目录中使用本例的 mydata.txt。'],['PrintWriter out','写出三行','格式化规则和控制台一致，注意前两次调用合成一行。'],['new Scanner(f','按同一编码读回','第二个 try 先打开文本，逐行输出时再附上前缀。']],
['如果只修改输出前缀“文件内容”，磁盘里的三行会变吗？',['会','不会','文件一定消失'],1,'前缀是在读取后才加到 System.out 上的，原文件没有这几个字。'],'把第一条 out.print 改为 out.println，保持其余不动，分别看文件预览和控制台多出了哪一行。'],
['读入两个单词，在本次练习目录的 mydata.txt 中以 UTF-8 分两行保存，顺序不变。关闭写入器后再打开文件，每读到一行就在控制台打印行号、一个空格和原文。提交会同时核对文件与控制台。','两个无空格的单词。文件中每个单词单独一行，不含序号。控制台的行号从 1 开始。',
J(file+`
String a = in.next(), b = in.next();
try (PrintWriter out = new PrintWriter(f, "UTF-8")) {
    out.⟦print¦println⟧(a);
    out.println(b);
}
try (Scanner s = new Scanner(f, "UTF-8")) {
    int i = 0;
    while (s.hasNextLine()) {
        String text = s.nextLine();
        System.out.println(⟦i++¦++i⟧ + " " + text);
    }
}`,'','','throws'),
[['Java OOP','1 Java\n2 OOP','基本文件换行','文件中不要写编号。','Java\nOOP'],['甲 乙','1 甲\n2 乙','中文保持 UTF-8','读写两端编码一致。','甲\n乙'],['abc abc','1 abc\n2 abc','相同单词仍为两行','先让文件保留独立的两行。','abc\nabc']],
['两个输入都要交给文件写入器 out.println。','先结束写入的 try，后面才能稳定读到完整文件。','i 从零开始，打印前先加一，使用 ++i。序号只在 System.out 中出现。'],
['File 对象、PrintWriter 和 Scanner 分别有什么职责？',['表示路径、写入文字、读取并解析','三个对象都会自动创建相同的内容','表明长度、计算、显示'],0,'同一路径可以交给不同方向的数据流工具，职责清楚。']],
['为什么写完 mydata.txt 还要关闭写入器，再打开另一份 Scanner 验证？','写入可能使用缓冲，关闭能完成刷新并释放相关资源。随后从同一个路径按相同编码读取，才是在检查文件里真正留下的文字，控制台临时打印不能单独证明保存成功。',['能说明路径与读写器的关系','能用带资源 try 管理两次打开','能分别检查文件与控制台内容'],
[['只写 new PrintWriter(f) 可以吗？','有这种构造，但默认字符编码可能在不同机器上有差别。为了让中文数据在多种 JDK 上一致，本课明确指定 UTF-8。'],['下一次运行还能直接找到本次 mydata.txt 吗？','这里每次运行都使用新的临时目录。若要在独立项目中保留文件，可导出程序并在自己的练习目录运行，注意同名文件的覆盖行为。']]],{textFile:true}
)

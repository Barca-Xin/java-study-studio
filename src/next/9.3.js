import {unit,C,W,L,P,T,D,J} from './shared.js'
const fileLine='Path file = Paths.get(System.getProperty("lab.dir", "."), "inventory.txt");'
const disk=J('Scanner in = new Scanner(System.in);\n'+fileLine+'\n__EDIT__','','','throws java.nio.file.Files java.util.Arrays java.util.List java.io.BufferedWriter java.nio.charset.StandardCharsets')
export default unit(
['9.3','让程序把一段文字留在磁盘上','文件读写与关闭',45,'分清路径、文件和文件内容，使用 UTF-8 写入并读回文本，用 try 语句可靠关闭资源。'],
[
C('关掉程序，昨天的库存还在哪里',
'前面使用 Map 保存过商品数量。运行一次后得到 TEA 对应 12 件，重新启动程序又回到了空表。即使把 Map 设为 static，它也不会自己跨越两次进程的生命周期。要让下一次还能找回数据，需要把内容放进文件等持久存储。|~Path~ 表示一个位置。~Paths.get(directory, "inventory.txt")~ 用目录和文件名组合出路径。只创建 Path 对象不会触碰磁盘，真正要创建或读取文件，要调用 ~Files~ 提供的操作。|课堂中目录由系统属性 lab.dir 提供，便于和个人文件分开。~System.getProperty("lab.dir", ".")~ 表示如果没有这项设置就使用当前工作目录。你导出的小程序也可以在自己的文件夹中运行。',
D('当前位置的状态',['只创建路径','Path p = Paths.get(folder, "inventory.txt");','一个位置','这句不负责创建文件，也不说明文件一定存在。'],['检查文件','boolean seen = Files.exists(p);','true 或 false','先了解当前是否存在可以识别的路径。实际打开时仍可能失败。'],['写入内容','Files.write(p, Arrays.asList("TEA,12"), StandardCharsets.UTF_8);','一行文本','在目录已存在且有权限的前提下，这次才实际写入。']),
'只运行 Paths.get(...) 后文件还没出现，第一步应检查什么？','有没有真正调用写入或创建操作','路径和文件是不同的东西。拿到一个地址还不能证明那里已经存有数据。','把 Path 改名为 file','变量名有助于读懂用途，不会触发磁盘操作。','把 Map 改成静态变量','静态变量的生命周期仍然局限于这个程序的运行环境。它不会主动生成存档。','你把一个文件夹的地址记在便签上，这个动作本身没有把任何文档放进文件夹。还缺哪一步？'),
C('写进去的是字节，读出来要用同一套规则',
'Java 中的一段 String 是文字。文件存储的是一串字节，把文字编码成字节、再把字节解码成文字都需要一套约定。UTF-8 是常用的文本编码。本课在读和写两处都明确写 ~StandardCharsets.UTF_8~，避免结果随电脑的默认编码改变。|下面使用 ~Arrays.asList~ 把两段文字组成一个固定大小的列表，直接交给 Files.write。这个重载会给每个元素写一个行结束符。Files.readAllLines 返回一个字符串列表，列表里每项不再包含行末的换行符。|这些文件操作可能发生 IOException。先让本节例程的 main 使用 throws IOException 声明，后面再决定发生错误时怎样向用户报告。','Files.write(file, Arrays.asList("绿茶", "咖啡"),\n            StandardCharsets.UTF_8);\nList<String> rows = Files.readAllLines(file, StandardCharsets.UTF_8);',
'若 rows.get(0) 能读出绿茶，为什么还要测试带中文的第二行？','同时验证编码和多行边界','只检查一行不容易发现某些写入时忘分行、读取时没读完的情况。中文也能帮助发现编码不一致。','因为一个中文字符就是一行','字符怎么编码与哪里结束一行是两个独立问题。只有行结束符会把文字分成多行。','因为 UTF-8 只能写一条记录','编码描述字节与文字的关系，不限制能保存多少行。','先在纸上写两条不同的中文记录，再从文件读回来，检查字有没有变、条数有没有变、先后有没有变。'),
L('先写两行，再重新读取它们',
'为确认文件真的能读回来，我们会先把两个输入名称写入同一个文件，再通过 Files.readAllLines 从磁盘取出。程序最后先打印读到的行数，再打印第二行。|路径和编码已经准备好。草稿只把第一项交给写入方法。补入第二项，观察内容相同但位于不同两行的记录仍会被保留两次。|下面每次“运行这几行”都使用独立的练习目录。不要另填你电脑里的文件路径。',
`String first = in.nextLine();
String second = in.nextLine();
Files.write(file, Arrays.asList(⟦first¦first, second⟧), StandardCharsets.UTF_8);
List<String> rows = Files.readAllLines(file, StandardCharsets.UTF_8);
System.out.println(rows.size());
System.out.println(rows.get(1));`,[['红茶\n抹茶','2\n抹茶'],['Hot Tea\nIced Coffee','2\nIced Coffee'],['A\nA','2\nA']],
'把数组列表的参数写成 first, second。第二行在下标 1，前提是文件里真的有两行。','你已经经历了文字进入文件、再回到另一份列表的完整过程。以后排查失败时，也可以先用两条已知记录做一次这样的往返测试。',disk,'已提供 file 路径和 Scanner in'),
W('第二次写入会覆盖还是追加',
'不额外传选项时，本课使用的 Files.write 会在必要时创建文件，若已存在则先截短，再写入新的内容。写一份“当前全部库存”时，通常希望旧的快照被替换。|如果写的是操作历史，每一笔都需要保留，可以明确给出 ~StandardOpenOption.CREATE~ 和 ~StandardOpenOption.APPEND~。前者允许文件不存在时创建，后者让新内容接在已有内容之后。|要避免把快照和日志规则混在一起。如果每次把全部库存都追加一遍，第二天读回的数量可能翻倍。下面按顺序执行三次写入。',
'Files.write(file, Arrays.asList("A"), StandardCharsets.UTF_8);\nFiles.write(file, Arrays.asList("B"), StandardCharsets.UTF_8);\nFiles.write(file, Arrays.asList("C"), StandardCharsets.UTF_8,\n    StandardOpenOption.CREATE, StandardOpenOption.APPEND);',
'重新读回文件，按行写出现在保留的内容。','B\nC','第二次普通写入覆盖了 A。第三次明确追加，所以 B 还在，C 接在下一行。','第一句和第二句都没有 APPEND。请先算完这两次以后文件里还剩什么，再看第三句。','在一块白板上写 A，擦干净改写 B，最后不擦内容，在下一行追加 C。'),
C('文件什么时候才算用完',
'小文件可以一次读成列表。若文件很长，可以打开 ~BufferedReader~ 一次读一行。打开的读取器和写入器占用系统资源，使用结束后需要关闭。写入器还可能暂存一部分内容，关闭过程会尝试把未写出的内容刷到文件里。|把资源声明放在 ~try (...)~ 的圆括号中，离开这段范围时 Java 会自动尝试关闭它。这种语法叫 try-with-resources。即使使用过程中抛出异常，也会走资源关闭流程，异常仍然需要处理或声明。|比较两段代码。先结束写入的 try 再打开 reader，可以保证开始读取前已经完成正常的关闭操作。',
P('try (BufferedWriter out =\n    Files.newBufferedWriter(file, utf8)) {\n    out.write("A");\n    out.newLine();\n}','try (BufferedReader reader =\n    Files.newBufferedReader(file, utf8)) {\n    String first = reader.readLine();\n}',['写入并关闭','重新打开并读取']),
'如果写入器在 try 中间抛出异常，正常情况下 Java 还会尝试关闭它吗？','会，关闭是离开这段结构的一部分','自动关闭负责资源生命周期。是否还要提示保存失败，取决于外层怎样处理异常。','不会，异常总会跳过关闭','普通的最后一行手动 close 确实容易因异常被跳过。这里为什么把声明移到了 try 的括号里？','会自动保证所有内容都已成功写完','尝试关闭和保证每个字节都成功落盘有区别。关闭本身也可能报告失败。','借来的设备放在登记清单上。工作中断时也要按清单归还设备，但归还设备并不表示这次工作一定已经完成。'),
W('读到空行与读到文件末尾',
'~reader.readLine()~ 读到一行时交回这一行的文字，不带行尾分隔符。若这一行什么字也没有，得到的是空字符串。真正没有下一行时，才会返回 null。|常见的循环先取一行，只要不为 null 就处理，再取下一行。若把读取放在循环底部，又在它前面写 continue，就可能不断处理同一行。下面将读取放在条件里，括号内的赋值先完成，再对结果做判断。|假设文件实际有三行。第一行写 A，第二行空白，第三行写 B。我们分别统计所有行和有内容的行。',
'int all = 0, used = 0;\nString line;\nwhile ((line = reader.readLine()) != null) {\n    all++;\n    if (!line.trim().isEmpty()) used++;\n}',
'读完整份文件后，all 和 used 分别是几？各一行。','3\n2','空串仍然是一条已读取的记录，只有 null 结束循环。第二个计数另外排除了没有正文的行。','第一项要把空行也算进去。第二项只统计 trim 后还有字符的行。','一叠三张纸，中间一张没有写字。数纸张和数写了字的纸张，应该得到两个不同的结果。'),
L('用资源管理语句写出两条独立记录',
'下面读取两个商品名，用 BufferedWriter 逐个写入。和接收字符串列表的 Files.write 不同，~out.write(text)~ 只写给出的文字，不会自动为你换行。|请在两条记录之间安排一个换行，并保留自动关闭的结构。读回时先打印行数，再逐项显示。如果仍然只有一行，就检查第一次写入后光标停在了什么地方。',`String a = in.nextLine();
String b = in.nextLine();
try (BufferedWriter out = Files.newBufferedWriter(file, StandardCharsets.UTF_8)) {
    out.write(a);
    ⟦// 在两个名字之间开始新的一行¦out.newLine();⟧
    out.write(b);
}
List<String> data = Files.readAllLines(file, StandardCharsets.UTF_8);
System.out.println(data.size());
for (String item : data) System.out.println(item);`,[['红茶\n青茶','2\n红茶\n青茶'],['A\nB','2\nA\nB'],['Hot tea\nMilk','2\nHot tea\nMilk']],
'在 out.write(a); 与 out.write(b); 中间调用 out.newLine();。不要把换行放在两个名字都写完以后。','文件中的换行和控制台中的换行有相似之处。处理图形界面之外的数据时，也要明确哪些字符被真正写入。',disk,'编辑写入与读回逻辑，文件路径已准备')
],
['写入“当前库存快照”和“每次操作历史”时，为什么不一定选同一个写入选项？','快照保存某一时刻的完整状态，应替换旧的快照。历史记录需要保留过去的每件事，应按顺序追加，读回时再按约定处理。',['能分清位置、内容与编码','会选择覆盖或追加','会区分空行与文件末尾'],
[['readAllLines 会帮我关闭文件吗？','该方法完成整次读取并自行管理它打开的文件。你不持有 reader。若用 newBufferedReader 得到了可继续操作的资源对象，则应使用 try-with-resources 管理它。'],['保存很重要的文件可以直接覆盖吗？','直接覆盖时，途中失败可能让旧内容受损。重要数据应先写另一个临时文件，验证以后再替换，并按需要备份。后面会让你实际练习“验证成功再替换”的思路。']]],
[J(`${fileLine}
String a = in.nextLine();
String b = in.nextLine();
try (BufferedWriter out = Files.newBufferedWriter(file, StandardCharsets.UTF_8)) {
    out.write(a);
    out.newLine();
    out.write(b);
    out.newLine();
}
try (BufferedReader reader = Files.newBufferedReader(file, StandardCharsets.UTF_8)) {
    String line;
    while ((line = reader.readLine()) != null) {
        System.out.println("读到 " + line);
    }
}`,'','','throws'),'茶 12\n牛奶 7','读到 茶 12\n读到 牛奶 7',
[['Path file','只有路径，还没有内容','练习目录由运行环境提供。导出后若没有指定 lab.dir，程序会采用当前目录。'],['out.newLine','分开两条记录','第一句 write 之后手动加入行结束符。'],['reader.readLine','逐行取回','循环最后还会再尝试读取一次。此时返回 null，不会再打印。']],
['去掉第一处 out.newLine() 会怎样？',['仍是两条独立记录','两个名称会连在同一行','文件无法创建'],1,'write 不会自动结束本行。缺少分隔，读取器就会把两份内容当成一条。'],'换两种带中文和空格的商品名，查看数据文件与控制台文字的区别。'],
['制作一个两行商品标签文件。按输入顺序把两行文字分别写入指定的 inventory.txt，随后真正从文件读回。控制台先打印第二行，再打印第一行。提交同时检查文件内容与控制台输出。','输入两行非空文字，每行不超过 40 个字符，可有内部空格。文件编码为 UTF-8。使用已给出的 file 路径。不要改变原文。',
J(`${fileLine}
String a = in.nextLine();
String b = in.nextLine();
⟦// 先保存两行，再从文件读回并倒序打印¦Files.write(file, Arrays.asList(a, b), StandardCharsets.UTF_8);
List<String> lines = Files.readAllLines(file, StandardCharsets.UTF_8);
System.out.println(lines.get(1));
System.out.println(lines.get(0));⟧`,'','','throws'),
[['苹果\n香蕉','香蕉\n苹果','文件顺序与显示相反','检查写入顺序，文件本身应当保留输入的先后。','苹果\n香蕉'],['Hot Tea\nIce Milk','Ice Milk\nHot Tea','内部空格','','Hot Tea\nIce Milk'],['007\n7','7\n007','保留文字编号','','007\n7'],['A\nA','A\nA','相同的两行','','A\nA']],
['用 Arrays.asList(a, b) 表示两条独立的文字。','读取时使用 Files.readAllLines(file, StandardCharsets.UTF_8)。','文件保持 a、b 顺序。打印时先取下标 1，后取下标 0。'],
['BufferedReader.readLine() 返回 null 表示什么？',['已经没有下一行','读到一行只有空格的文字','读到一个空字符串'],0,'空行会返回 ""，文件末尾没有更多可读内容时才返回 null。'] ],{disk:true}
)

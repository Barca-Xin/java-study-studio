import {U,C,W,R,B,L,P,T,D,J} from './academy.js'

export default U(
['14.2','从字节流还原一条完整记录','二进制输入输出',60,'能循环读取数据块，解释实际读取数和流结束标记，使用长度前缀与 UTF-8 正确往返一组记录。'],
[
 ['InputStream 与 OutputStream','分别按字节读取和写出。输入流的 read() 用 int 表示 0 到 255 的字节值，返回 −1 表示已经到达流末尾。','int b;\nwhile ((b = source.read()) != -1) { ... }'],
 ['缓冲区','提前准备的临时数组。read(buf) 告诉你这次实际写进了几个字节。数组长度只是上限，只有从 0 开始的这几格属于新数据。','int n = source.read(buf);\nif (n > 0) target.write(buf, 0, n);'],
 ['长度前缀','在实际内容前先写一个约定好宽度和表示方式的整数，表明接下来的内容有多少字节。读取时先验证范围再分配空间。','out.writeInt(bytes.length);\nout.write(bytes);']
],
[
C('从文本文件走到原始字节',
'前面用 Files.readAllLines 读取文本，程序得到的是一行行已经解码的字符串。如果文件里保存的是图片、录音片段或有自己布局的二进制记录，其中的某个字节恰好等于换行符，也不能把它自动理解为一行的终点。|Java 用 ~InputStream~ 和 ~OutputStream~ 表示一端连续提供字节、另一端接收字节的操作。数据可以来自文件，也可以暂时来自内存数组。今天先在内存练习，便于构造一模一样的原始输入，集中观察每次调用的效果。|一字节有 256 种位组合，单字节 read 需要区分这些值和“没有更多数据”。于是方法返回 int，把 0 到 255 留给正常内容，另用 −1 表示结束。若直接缩到 byte，正常的 255 就可能与结束标记混淆。',
T(['读取内容','返回的 int','含义'],['第一个字节为零','0','有效字节'],['下一字节全部位为 1','255','有效字节'],['已经没有内容','-1','流结束']),
'读取到数值 0 时，复制程序应该怎样做？','保留这个字节并继续读取','0 是合法内容。只有明确的 −1 才表示单字节读取结束。','立即停止，因为 0 就是空','零值和没有数据是不同状态。','跳过 0，继续读下一项','原始数据不能丢掉某一种字节。','想想一串测量值 12、0、13，中间的零也需要被完整保存。'),
R('看见一个字节的无符号数值',
'Java 的 byte 是有符号的。为了构造一个位全部为 1 的字节，可以把 255 明确转换为 byte，变量随后显示为 −1。字节流读取同一组位时使用 int 返回 255。两次观察的位组合相同，解释方式却不同。|~ByteArrayInputStream~ 用一个已经准备好的数组作为输入来源。每次 read() 消耗一个字节，只有走到末尾以后，才会返回代表结束的 −1。本例为了便于观察，直接调用三次，没有把结果放进循环。|第一行打印数组自己保存的第二项，后面三行分别打印读取器的实际结果。请给每一行标出它来的地方，再看为什么两个看起来一样的 −1 并不表达相同的意思。',
`byte[] data = {0, (byte) 255};
System.out.println(data[1]);
ByteArrayInputStream input = new ByteArrayInputStream(data);
System.out.println(input.read());
System.out.println(input.read());
System.out.println(input.read());`,
'-1\n0\n255\n-1','第一个 −1 是 byte 变量的有符号表示。接下来读取 0 和 255 两个正常字节，最后一个 −1 才表示结束。','输入流中只有两个数据字节，打印语句却有四条。注意最初一次访问并没有移动输入流位置。','先只看输出的后三行。正常值按无符号读，最后才读到结束信号。'),
B('用 read 连续读取，不要遇到零就停',
'输入一个非空、不含空格的短单词。练习把它按 UTF-8 编码，在最前面额外放入一个数值为 0 的字节。请连续读取直至结束，打印包括这个零在内的总字节数，再打印最后一个正常字节的无符号值。|不能靠字符串长度判断有多少字节。模板已为你创建原始数据。每次读取都应该先保存结果，用同一个结果检查是否到达末尾，随后再决定是否计数。',
`byte[] word = in.next().getBytes(StandardCharsets.UTF_8);
byte[] data = new byte[word.length + 1];
System.arraycopy(word, 0, data, 1, word.length);
ByteArrayInputStream src = new ByteArrayInputStream(data);
int count = 0, last = -1;
int b;
while ((b = src.read()) ⟦> 0¦!= -1⟧) {
    count++;
    last = b;
}
System.out.println(count);
System.out.println(last);`,
[['A','2\n65'],['AB','3\n66'],['Java','5\n97'],['tea','4\n97']],
'结束条件只认 −1。开头的 0 是真实数据，也应让 count 增加一次。','读到 −1 那一轮不进入循环体，因此 last 总停留在最后一个有效字节。System.arraycopy 把原数组复制到新数组下标 1 开始的位置，第一格保持零。'),
W('换成一批一批读，最后一批可能装不满',
'每读取一个字节就调用一次方法，经常不够经济。可以准备一个三格缓冲区，调用 ~read(buf)~，让读取器最多放进去三个字节。返回的数字 n 决定本次可用的范围 [0,n)。即使还没有走到文件末尾，一次读取也可能比容量少。|这里使用内存读取器把 1、2、3、4、5 依次送来。第一次放入三个值。第二次只剩两个值，写到下标 0 和 1，最后一格不会自动清零。若把整个数组都复制过去，就把上一次的 3 再复制了一遍。|观察下表。每次输出都应该只包含本轮新写入的位置。缓冲区是重复使用的工作空间，不能把所有位置都认作新内容。',
T(['读取次数','缓冲区可见内容','返回值'],['第一次','1 2 3','3'],['第二次','4 5 3','2'],['第三次','4 5 3','-1']),
'若两次有效读取后都错误地复制整个缓冲区，得到哪些字节？用空格分隔。','1 2 3 4 5 3','第一轮复制 1、2、3，第二轮把 4、5 和上轮遗留的 3 一起复制了。正确结果不应包含最后那个 3。','题目问的是错误写法的结果，一共会写两次，每次写三格。','先把两轮的缓冲区整行抄下来，再与本来只有五个字节的数据比较。'),
B('按实际数量复制，最后统一解码',
'输入一整行非空文字，按 UTF-8 变成字节。用三个字节的缓冲区循环读取并追加到 ByteArrayOutputStream，第一行打印复制后总字节数，第二行用 UTF-8 解码打印恢复的原文。|当文字同时包含英文字母和汉字时，一个汉字的三个字节可能横跨两个数据块。先把所有字节正确写入目标，再整体解码，可以避免在字符中间截断的麻烦。真实的大文件文本可以交给保持解码状态的 Reader。',
`String text = in.nextLine();
ByteArrayInputStream source = new ByteArrayInputStream(text.getBytes(StandardCharsets.UTF_8));
ByteArrayOutputStream target = new ByteArrayOutputStream();
byte[] buf = new byte[3];
int n;
while ((n = source.read(buf, 0, buf.length)) != -1) {
    target.write(buf, 0, ⟦buf.length¦n⟧);
}
System.out.println(target.size());
System.out.println(new String(target.toByteArray(), StandardCharsets.UTF_8));`,
[['ABCDE','5\nABCDE'],['A茶B','5\nA茶B'],['ABC','3\nABC'],['Hi','2\nHi'],['牛奶','6\n牛奶']],
'write 的最后一个实参是本次应该交付的字节数。用 read 刚返回的 n，不要用整个缓冲区的长度。','A茶B 一共 5 字节，第一次读取可能只包含茶的前两个字节。完整复制后再统一解码，仍然得到原来的文字。'),
C('多条记录接在一起，接收方怎样知道边界',
'要保存两个名字，一个叫 AB，一个叫 CDE。把字节直接连在一起得到 ABCDE。接收方只看这些字节，还可能认为第一项是 A，第二项是 BCDE。于是要定义一份双方都能遵循的记录协议。|一种方式是在每段文字前写四字节整数，表示后面的 UTF-8 字节数。用 DataOutputStream.writeInt 写入 4 个字节，按高位在前的顺序排列。接收方对应使用 DataInputStream.readInt。两端必须对顺序、长度的单位和字符编码有相同理解。|用“茶”做检查，虽然 Java 字符串长度为 1，UTF-8 却是三个字节。若前缀写成 1，读取器只能拿到汉字的一部分，剩下两字节可能被错误地当成下一条长度开头。',
T(['要存的文字','写入的长度值','记录共占字节'],['AB','2','4 + 2'],['茶','3','4 + 3'],['空文字','0','4 + 0']),
'按上述格式先后存 AB 和茶，整段一共多少字节？','13','两段共 8 字节长度字段，加 2 与 3 字节内容。','5','只累加了原文字节，遗漏了每条记录的长度字段。','11','对茶应按 UTF-8 实际占用的三个字节计算。','把两份记录分别画成前四格和后面的内容，再求总和。'),
R('把写入和读取按同一顺序配好',
'下面将字节输出流包进 DataOutputStream。外层知道怎样按一个个 int、byte 等类型写数据，内层只负责收集字节。读的时候反过来，用同一份字节构造输入流，先读取整数长度，再准备同样大小的数组。|~readFully~ 要求把指定数组读满才正常返回。若数据提前结束，就用 EOFException 告诉调用者记录残缺。这个行为和普通 read 只交回本次读到多少不同。本例由自己生成数据，因此长度一定小且合法。|请注意头部占 4 个字节。第一行打印的是整份二进制记录的字节数，第二行是取出来的长度值，最后才是恢复的字符串。展开验证可以看见 main 将受检异常交给上层的声明。',
J(`ByteArrayOutputStream bytes = new ByteArrayOutputStream();
DataOutputStream out = new DataOutputStream(bytes);
byte[] word = "A茶".getBytes(StandardCharsets.UTF_8);
out.writeInt(word.length);
out.write(word);
out.flush();
System.out.println(bytes.size());
DataInputStream input = new DataInputStream(
        new ByteArrayInputStream(bytes.toByteArray()));
int size = input.readInt();
byte[] data = new byte[size];
input.readFully(data);
System.out.println(size);
System.out.println(new String(data, StandardCharsets.UTF_8));`,'','','throws'),
'8\n4\nA茶','文字有四个 UTF-8 字节，头部也占四字节，总长八个。读取时 readInt 消耗头部，只需再拿到四个字节即可。','第一行和第二行的单位相同，但第一行还包括记录头部。最后一行是恢复后的文字。','把前四个字节画成写了长度 4 的格子，再给 A 和茶分别留 1 格和 3 格。'),
L('面对一条可能已经断掉的记录',
'主程序先接收一个声明长度和一个无空格单词，将声明长度当作四字节整数，再写入单词的 UTF-8 内容。若长度小于 0 或超过 64，直接返回 RANGE。若不足声明长度返回 SHORT。否则返回读出的文字。输入保证未截断的合法部分恰好是完整字符。|分配数组之前先检查长度。创建负长度数组会失败，过大的长度还可能占用无法接受的空间。捕获 EOFException 只处理记录不完整，其他 I/O 错误保留原有的传播方式。',
`static String readName(DataInputStream src) throws IOException {
    int size = src.readInt();
    ⟦return "SHORT";¦if (size < 0 || size > 64) return "RANGE";
    byte[] name = new byte[size];
    try {
        src.readFully(name);
    } catch (EOFException ex) {
        return "SHORT";
    }
    return new String(name, StandardCharsets.UTF_8);⟧
}`,
[['3 ABC','ABC'],['3 茶','茶'],['5 ABC','SHORT'],['-1 A','RANGE'],['65 B','RANGE'],['2 ABCD','AB']],
'先拦住小于 0 和大于 64 的长度，再创建数组。将 src.readFully(name) 放到 try 中，只有实际读满才解码。','长度 2 而后面有四字节时，只消费规定的两个字节。上层若要求整份文件仅一条记录，还需要另行检查有无多余数据。',
J('int length = in.nextInt();\nString text = in.next();\nByteArrayOutputStream buf = new ByteArrayOutputStream();\nDataOutputStream out = new DataOutputStream(buf);\nout.writeInt(length);\nout.write(text.getBytes(StandardCharsets.UTF_8));\nDataInputStream src = new DataInputStream(new ByteArrayInputStream(buf.toByteArray()));\nSystem.out.println(readName(src));','__EDIT__','','throws java.io.EOFException'),'只写 readName 方法'),
C('什么时候用字节，什么时候交给字符读取器',
'若任务是原样转存一份文件，最稳妥的是只复制实际字节。若任务是逐行分析 UTF-8 日志，需要在不同数据块之间保留解码器尚未完成的状态。这时可以用 ~InputStreamReader~ 将字节流变为字符读取器，再用 BufferedReader 提供 readLine。|不要用 available() 推断整个输入的长度或判断是否真的结束。它描述的是估计有多少字节在不阻塞的情况下可以读取。不同来源的实现可能给出很不同的数值。读取到 −1 或按协议读取足够内容才提供相应的结束依据。|最后检查谁负责关闭。若你在方法里自己打开文件流，就让 try-with-resources 明确接手关闭。若一个方法只负责读当前记录，而调用者还要继续读下一条，通常应由持有整条输入流的调用者统一关闭。',
P('target.write(buf, 0, n);','BufferedReader reader = new BufferedReader(\n    new InputStreamReader(src, StandardCharsets.UTF_8));',['复制原始字节','读取 UTF-8 文本']),
'读取一条记录的方法，在返回前是否应无条件关闭调用者提供的输入流？','先看资源所有权，若外层还要读其他记录就应留给外层关闭','谁拥有整段读取流程，谁更清楚什么时候真正使用完毕。','总该关闭，否则每一条都必然泄漏','同一条流可能由外层统一持有，读一条就关闭会阻断后面所有记录。','Java 从来不用关闭文件','磁盘文件和许多其他资源都需要明确的释放方式。','画两条连续记录，读完第一条就关掉底层文件时第二条还从哪里读？')
],
['为什么一次读取返回的个数、缓冲区容量、记录声明的长度要分别保留？','缓冲容量只表示最多能装多少。本次读取个数说明哪一段是新数据。记录声明长度定义协议要求的总数，可能要多次读取才能凑齐。必须检查范围与是否提前结束，再按同一编码还原。',['能处理零字节与结束标记','会按真实读取数复制','能解释长度前缀、范围和残缺记录'],
[['能直接用 writeUTF 和 readUTF 吗？','可以在双方明确采用对应 Java 格式时使用。它使用修改过的 UTF-8 和不同的长度约定，不能与这里的四字节长度加普通 UTF-8 随意混用。'],['为什么内存示例没有每次都关闭字节数组流？','ByteArrayInputStream 和 ByteArrayOutputStream 在内存中工作，关闭对它们本身没有实际影响。换成文件或网络流后要按资源归属安排关闭。']]],
[J(`String text = in.nextLine();
byte[] data = text.getBytes(StandardCharsets.UTF_8);
ByteArrayOutputStream buf = new ByteArrayOutputStream();
DataOutputStream out = new DataOutputStream(buf);
out.writeInt(data.length);
out.write(data);
out.flush();
DataInputStream src = new DataInputStream(new ByteArrayInputStream(buf.toByteArray()));
int n = src.readInt();
byte[] copy = new byte[n];
src.readFully(copy);
System.out.println(buf.size());
System.out.println(new String(copy, StandardCharsets.UTF_8));`,'','','throws'),'A茶','8\nA茶',
[['writeInt','写入字节数量','长度由 UTF-8 数据数组决定。'],['readInt','取出头部','准确消费四个字节，下一次读取从正文开始。'],['readFully','读取指定内容','只有完整获得正文后才按统一字符集解码。']],
['把输入改为 AB，第一行会是多少？',['2','4','6'],2,'四字节头部和两字节内容共六字节。'],'改成三个常用汉字，先估计 UTF-8 长度和总长。调换两次 write 的顺序之前，先思考读取器会把前四个字节当作什么。'],
['实现连续两条独立文字记录的保存和恢复。每条先写四字节 int 长度，再写 UTF-8 内容。输入两行文字，第一行输出合并后总字节数，随后两行依次输出从数据流中重新读出的原文。','输入两行非空文字，每行 UTF-8 长度在 1 到 100 字节之间。保留内部空格。只处理这份程序自己产生的合法记录。请使用提供的二进制读写框架。',
J(`ByteArrayOutputStream bytes = new ByteArrayOutputStream();
DataOutputStream out = new DataOutputStream(bytes);
for (int i = 0; i < 2; i++) {
    byte[] value = in.nextLine().getBytes(StandardCharsets.UTF_8);
    ⟦// 先写长度，再写正文¦out.writeInt(value.length);
    out.write(value);⟧
}
out.flush();
System.out.println(bytes.size());
DataInputStream src = new DataInputStream(new ByteArrayInputStream(bytes.toByteArray()));
for (int i = 0; i < 2; i++) {
    ⟦// 按相同协议读取每一条¦int n = src.readInt();
    byte[] data = new byte[n];
    src.readFully(data);
    System.out.println(new String(data, StandardCharsets.UTF_8));⟧
}`,'','','throws'),
[['AB\n茶','13\nAB\n茶','中英文混合'],['X\nY','10\nX\nY','短记录'],['A B\nC D','14\nA B\nC D','内部空格'],['你好\nJava','18\n你好\nJava','两种长度单位'],['1234567\na','16\n1234567\na','前长后短']],
['先计算每条记录按 UTF-8 编码后的长度。两条记录的头部共用八字节。','每次依次 out.writeInt(value.length) 和 out.write(value)，两次都完成后再读取。','用 readInt 得到 n，创建长度 n 的 byte 数组，readFully 填满再按 UTF-8 解码。'],
['一次 read(buf) 得到 2，而 buf 长度为 16，应该默认写出多少个新字节？',['2','16','其余 14 个'],0,'这次只有前两个位置得到了新内容，其余可能是前一次读取的残留。'] ]

)

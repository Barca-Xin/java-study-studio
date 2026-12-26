import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const classes=`class A {
    void loadBatch() throws FileNotFoundException { }
}
class B extends A {
    @Override
    void loadBatch() { System.out.println("B"); }
}
class D extends A {
    @Override
    void loadBatch() throws RuntimeException { System.out.println("D"); }
}`
const source='interface Source { String read() throws IOException; }'
export default teach('7.8',42,'依据父类或接口的方法声明判断重写时允许出现的受检异常。能解释为何可以不抛或缩小范围，怎样按引用的声明类型为调用安排必要处理。',
[
 ['异常约定 · Throws clause','方法声明中列出的受检异常范围，是调用者准备处理或继续声明时的重要依据。','void loadBatch() throws IOException;'],
 ['收窄 · Narrowing','重写时可只保留原受检异常范围中的更具体类型，或者不再声明可能向外传播的受检异常。','public void loadBatch() throws FileNotFoundException { ... }'],
 ['扩大 · Broadening','在重写中新增原方法未涵盖的受检失败，会令原来的调用者准备不足，编译器通常会拒绝这种声明。','// 父类只声明 IOException 时\n// 子类不能改为 throws Exception']
],
[
C('先从调用者的角度看重写限制',
'想象你拿到一个 A 类型的参数。A.loadBatch 约定最多把 FileNotFoundException 这一类受检失败交出来。你就为找不到文件准备处理，其余正常工作按原计划继续。|后来有人传进一份子类对象。如果它可以悄悄把受检失败扩大为任意 IOException，使用者按 A 写出的代码就可能遇到原约定里没有的一些读写失败，编译时却完全没有被要求准备。|所以本例给出一条重写要求。子类可以少声明，可以沿用原先的类型，也可以只声明其中更具体的受检类型。若要声明一项向外传播的受检失败，它应落在上层已经承诺的允许范围内。',
T(['上层约定','重写声明','本课中的结果'],['throws IOException','无受检声明','允许'],['throws IOException','throws IOException','允许'],['throws IOException','throws FileNotFoundException','允许，范围更小'],['throws IOException','throws Exception','不允许，范围扩大']),
'为什么 FileNotFoundException 可以替换原来的 IOException 声明？','它是 IOException 的子类，旧处理仍能接住','对上层使用者来说，允许的失败种类没有增加。','名字更长所以限制更大','应查看继承关系。','所有受检异常都能随意替换','不能让调用者无准备地接到原约定之外的受检异常。','先画出 FileNotFoundException → IOException → Exception 的关系。'),
R('分析 A、B、D 三个版本',
'父类 A 的 loadBatch 声明可能抛出找不到文件的异常。子类 B 什么受检异常都不声明，直接给出正常结果。子类 D 列出的是 RuntimeException。它属于非受检分支，不受这里收窄受检异常的同一要求约束。|程序为了便于判断，给各个实现增加一句标记。虽然 D 方法头写了 throws RuntimeException，方法体并没有实际抛出，照样可以正常完成。|main 通过共同的 A 变量调用，旁边的处理是按 A 的声明准备的。请看每次被分配进来的实际对象是哪一类。',
J(`A first = new B();
A second = new D();
try {
    first.loadBatch();
    second.loadBatch();
} catch (FileNotFoundException e) {
    System.out.println("文件缺失");
}`,'',classes),
'B\nD','两个实际实现都正常完成。调用者仍按 A 预备好可能的文件缺失处理。','单独出现在声明中的 throws 不会主动产生异常对象。','检查 B 和 D 方法体里实际执行的操作。'),
F('把接口的宽范围具体到“找不到文件”',
'本例换成接口。接口 Source 的 read 允许 IOException，某个具体实现 StudentList 发现自己只需要向外报告 FileNotFoundException。把它写成更具体的受检声明是允许的。|本例用输入标志模拟是否存在名单，暂时不操作硬盘。传入 1 返回 READY，0 时抛出 FileNotFoundException。调用端仍通过 Source 变量使用这份对象，按 IOException 捕获，再打印实际异常的类名。|请根据输入触发正确的失败，不能用一段相同文字冒充异常已经发生。',
`class StudentList implements Source {
    private boolean found;
    StudentList(boolean ok) { found = ok; }
    @Override
    public String read() throws FileNotFoundException {
        if (!found) ⟦return "MISSING";¦throw new FileNotFoundException("名单");⟧
        return "READY";
    }
}`,
[['0','FileNotFoundException'],['1','READY']],
'找不到时执行 throw new FileNotFoundException("名单")，正常时继续 return 原有结果。','IOException 的处理能接住下层更具体的文件缺失。子类声明没有引入超出接口的受检类型。',s=>J(`Source source = new StudentList(in.nextInt() == 1);
try {
    System.out.println(source.read());
} catch (IOException e) {
    System.out.println(e.getClass().getSimpleName());
}`,'',source+'\n'+s),'输入 1 表示名单存在，0 表示未找到'),
C('为什么反着写就会失败',
'本例被拒绝的 C 继承 A，A.loadBatch 只允许 FileNotFoundException，C 却声明 IOException。两种名字都与文件有关，问题出在方向上。IOException 还包括许多其他读写错误，原本只准备处理找不到文件的上层不一定能接住。|本例的接口例子则是 IOException 到 Exception 的扩大，原因相同。若上层根本没有声明任何受检异常，重写时也不能自行向外增加一项 IOException。可以在子类内部处理合适的失败，或重新设计上层约定并重新检查它的调用者。|上层有多个受检类型时，对重写里每一个新声明，逐一确认有上层允许的类型能覆盖它。',
P('class A {\n    void loadBatch() throws FileNotFoundException { }\n}\nclass C extends A {\n    @Override\n    void loadBatch() throws IOException { }\n}','interface A {\n    void loadBatch() throws IOException;\n}\nclass B implements A {\n    public void loadBatch() throws FileNotFoundException { }\n}',['从窄到宽，编译失败','从宽到窄，满足约定']),
'左边最小的合法修正之一是什么？','如果方法体无需抛出受检异常，就删掉子类的 throws IOException','重写允许少声明。','将 IOException 换成 Exception','这样范围还会更大。','只去掉 @Override','签名仍然建立重写关系，限制不会消失。','先确定究竟是哪个方法扩大了范围。'),
R('同一个实现，声明类型影响编译要求',
'现在让 MemorySource 的 read 直接从内存返回一个字符串，它在重写中不声明任何受检异常。局部变量 a 就声明成 MemorySource，编译器看到这一具体声明，因此直接调用 a.read() 时无须因为上层接口单独准备 IOException 处理。|再让 Source b 接收 a。对 b.read() 这次调用，编译器按 Source 的方法约定检查，仍然要求处理或声明 IOException。运行时两边却都指向同一对象，它们会执行同样的具体实现。|这一例把第五讲的两个时间点和这节连在一起。请写出两行结果，区分有 catch 与真的进入 catch。',
J(`MemorySource a = new MemorySource();
Source b = a;
System.out.println(a.read());
try {
    System.out.println(b.read());
} catch (IOException e) {
    System.out.println("失败");
}`,'',source+`
class MemorySource implements Source {
    @Override
    public String read() { return "内存资料"; }
}`),
'内存资料\n内存资料','两次运行落在同一实现。第二次编译时需要准备处理，但这次执行没有抛出异常。','出现 catch 只表示准备好了失败路线。没有异常时直接跳过。','分别观察 a 和 b 的声明，再确认它们是否指向同一个对象。'),
F('在重写内部处理，让外界只收到普通结果',
'现在轮到另一份约定。Label.text 没有允许任何受检异常向外传播。实现类内部使用的 load 却明确声明可能抛 IOException。怎么办？实现类可以根据这里约定的业务含义，在内部捕获，返回“资料暂缺”作为可接受的替代内容。|请把留空的 text 方法补完整。标志为 1 时应返回 load 得到的真实文字，为 0 时采取约定好的替代展示。不要仅仅给 text 添加 throws IOException，接口没有允许这种扩大。|这种做法适用于任务明确允许备用提示的场景，不能在必须准确完成的保存操作中悄悄假装成功。',
`@Override
public String text() {
    ⟦return "资料暂缺";¦try {
        return load();
    } catch (IOException e) {
        return "资料暂缺";
    }⟧
}`,
[['1','课程名单'],['0','资料暂缺']],
'内部 try 先尝试 return load()。用 catch (IOException e) 在这里恢复为题面规定的提示。','受检失败在合适的一层结束传播，text 对外仍然遵守没有新增受检声明的接口约定。',s=>J(`Label name = new MenuLabel(in.nextInt() == 1);
System.out.println(name.text());`,'',`interface Label { String text(); }
class MenuLabel implements Label {
    private boolean found;
    MenuLabel(boolean ok) { found = ok; }
    String load() throws IOException {
        if (!found) throw new IOException("没有资料");
        return "课程名单";
    }
`+s+'\n}'),'只补全 MenuLabel 的 text 方法，输入 1 为成功，0 为加载失败'),
C('按一张表完成最后检查',
'把重写的完整核对顺序整理一下。先看方法名和形参结构是不是需要的实例方法，再看访问范围有没有缩小，返回类型是否相容，原方法是否禁止重写，最后检查每个向外声明的受检异常。|非受检异常可以在没有这类 throws 约定时发生，重写方法也可以声明 RuntimeException。但编译器允许，并不表示可以随意破坏原来承诺的行为。如果调用者给出了完全符合约定的合法输入，实现却无故抛出运行时异常，仍然要查逻辑。|下一讲开始操作数组。下标错误也是 RuntimeException 的后代，我们将通过正确的循环边界预防这类问题，而非靠捕获异常代替结束条件。',
T(['父类为 throws FileNotFoundException','判断'],['子类不声明受检异常','可以'],['子类声明同一种异常','可以'],['子类声明 IOException','不可以，扩大范围'],['子类声明 RuntimeException','不受这里的受检限制']),
'如果接口的 read 没有声明任何受检异常，而实现方法必须调用可能抛 IOException 的底层操作，哪种方案可能符合约定？','在实现里捕获并做约定允许的恢复','异常不再作为新增受检失败向外传播。','直接在重写中加 throws IOException','扩大了对外受检失败范围。','去掉接口方法的 public','这无法解决调用责任，并可能引入其他访问问题。','检查这项受检异常是否最终离开了重写方法。')
],
[J(`run(new Missing());
run(new Memory());`,`static void run(Source s) {
    try {
        System.out.println(s.read());
    } catch (IOException e) {
        System.out.println(e.getClass().getSimpleName());
    }
}`,source+`
class Missing implements Source {
    public String read() throws FileNotFoundException {
        throw new FileNotFoundException("缺少文件");
    }
}
class Memory implements Source {
    public String read() { return "READY"; }
}`),'','FileNotFoundException\nREADY',
[['run(new Missing','第一种实现','只报告文件未找到，属于接口允许的范围。'],['catch (IOException','共同处理','能接住更具体的失败，处理后返回 main。'],['class Memory','第二种实现','不声明受检异常，正常返回已有资料。']],
['若把 Missing.read 的 throws 改成 Exception，方法体保持不动，会怎样？',['照常编译','重写的声明扩大，不能通过编译','只是文字提示改变'],1,'编译器检查声明向外承诺的整个受检范围，方法体眼前只抛一种也不改变这项限制。'],'把 Source.read 声明收窄到 FileNotFoundException，对照两份实现。再删除接口中的整个 throws 声明，观察哪个实现首先发生冲突。'],
['Source.read 允许 IOException。FileSource 只在标志为 0 时抛出更具体的 FileNotFoundException。Memory 读取时不声明受检异常。完成两份实现，主入口按统一约定读取并打印文件结果和内存结果。','输入一个 0 或 1 和一个不含空格的内容单词。文件存在时第一行 FILE 加空格与内容，否则 MISSING。第二行总是 MEM 加空格与内容。',
J(`boolean ready = in.nextInt() == 1;
String text = in.next();
print(new FileSource(ready, text));
print(new Memory(text));`,`static void print(Source source) {
    try {
        System.out.println(source.read());
    } catch (FileNotFoundException e) {
        System.out.println("MISSING");
    } catch (IOException e) {
        System.out.println("IO");
    }
}`,source+`
class FileSource implements Source {
    private boolean found;
    private String data;
    FileSource(boolean ok, String s) { found = ok; data = s; }
    @Override
    public String read() throws FileNotFoundException {
        ⟦// 缺失时报告具体异常¦if (!found) throw new FileNotFoundException("缺失");⟧
        return "FILE " + data;
    }
}
class Memory implements Source {
    private String data;
    Memory(String s) { data = s; }
    @Override
    public String read() { return ⟦data¦"MEM " + data⟧; }
}`),
[['0 Java','MISSING\nMEM Java','第一种失败仍处理第二种'],['1 OOP','FILE OOP\nMEM OOP','两种都成功'],['0 名单','MISSING\nMEM 名单','保留中文内容'],['1 Test','FILE Test\nMEM Test','数据由实参决定']],
['FileSource.read 已经声明更具体的受检类型，标志为 false 时真正抛出它。','Memory.read 不用增加 throws，交回 "MEM " 与 data 的拼接。','入口先捕获 FileNotFoundException 再处理 IOException，顺序不能调换。'],
['上层声明 throws IOException，重写通常不能新增哪一项受检声明？',['不再声明受检异常','throws FileNotFoundException','throws Exception'],2,'Exception 的范围比 IOException 更大，会让上层调用者没有准备。']],
['从使用者角度解释受检异常为何允许缩小，而不允许任意扩大。','调用者按父类或接口声明准备处理。若具体实现不抛，或只抛被原来类型涵盖的子类，先前准备依然有效。若扩大到新的受检情况，就无法保证使用者已安排处理或声明。',['能用异常类型树比较范围','能结合声明类型确定调用要求','能在重写内部处理不允许外传的失败'],
[['覆盖时可以把受检异常换成完全无关的受检异常吗？','除非原声明中某个允许的类型也涵盖这项新异常，否则不可以。应在本层处理，或协调修改真正的上层约定。'],['去掉 @Override 就能绕过限制吗？','不能。方法声明是否建立重写关系并不由注解决定。注解只是帮助验证原本的意图。']]],{project:true}
)

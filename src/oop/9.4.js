import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const bin='File f = new File(System.getProperty("lab.dir", "."), "mydata.bin");'
const saveOne=`try (ObjectOutputStream out = new ObjectOutputStream(new FileOutputStream(f))) {
    out.writeObject(original);
}`
const plain=`class Coverage implements Serializable {
    private static final long serialVersionUID = 1L;
    private int x, y;
    private double radius;
    Coverage(int x, int y, double r) { this.x = x; this.y = y; radius = r; }
    double getRadius() { return radius; }
}`
const graph=`class Location implements Serializable {
    private static final long serialVersionUID = 1L;
    int x, y;
    Location(int x, int y) { this.x = x; this.y = y; }
}
class Coverage implements Serializable {
    private static final long serialVersionUID = 1L;
    Location center;
    double radius;
    Coverage(Location p, double r) { center = p; radius = r; }
}`
export default teach('9.4',52,'完成本例中的 Coverage 对象文件读写，理解 Serializable、对象流、返回类型和异常处理。能验证共享圆心的恢复，区分保留的数据、对象身份与临时字段。',
[
 ['序列化 · Serialization','把对象中需要保留的状态及相应的引用关系写成字节表示。本课仅在自己的练习进程内写入和恢复。','out.writeObject(circle);'],
 ['反序列化 · Deserialization','按照已有类型与对象流的约定重建资料。只对可信、已知来源的数据进行，示例只读本次自己写出的文件。','Object raw = reader.readObject();'],
 ['可序列化标记 · Serializable','java.io 包中的标记接口。它不要求你额外实现某个普通方法，用于说明该类支持这套序列化机制。','class Coverage implements Serializable { ... }'],
 ['临时字段 · transient','使用默认对象序列化时，标成 transient 的实例字段不作为普通持久状态写入。','private transient int views;']
],
[
C('换一种保存方式，先明确要保存哪些信息',
'上一节为了把圆写成文字，我们约定了括号、标签、空格、坐标和半径。现在若多个圆都通过 Location 引用同一个圆心，除了保存各项数值，我们还可能希望记住两条引用原来通向同一个点。这已经超出逐行打印几个数的范围。|本例开始使用 Java 对象流。类通过 implements Serializable 表达它支持这种机制。ObjectOutputStream 把状态和引用关系写入字节流，ObjectInputStream 从相应数据中恢复对象。|本节有一个重要前提。所有读回资料都是本次练习由自己的 Java 程序刚刚写出的文件或内存字节。不要把别人发来的不明二进制文件直接交给 readObject。先在受控的示例里理解原理。',
T(['任务','这份程序采用的类'],['确定文件位置','File'],['把字节送到文件','FileOutputStream'],['按对象形式写入字节','ObjectOutputStream'],['打开文件字节','FileInputStream'],['从字节读取对象','ObjectInputStream']),
'如果一个 Coverage 通过普通字段保存 Location，想按默认方式完整保存这份关系，首先检查什么？','两类对象是否都满足相应序列化要求','默认写入会继续沿普通对象字段处理关联对象。','只需要给 toString 加括号','那是上一节的文本约定。','只要把文件名改成 .bin','扩展名不会自动改变写入内容。','从圆的字段沿箭头继续找圆心。'),
R('先写一份圆，关闭后再读回来',
'本例把两层输出流和两层输入流分别写开。可以这样读，外面的对象流懂得怎样把 Java 对象组织成字节，里面的文件流知道把字节送到哪个文件。读取时方向相反。|下面将四份资源分别放进两组带资源的 try。输出结束先关闭外面的对象流，再结束相应的文件资源，然后才进入读取阶段。读回的引用保存在 copy 中，原始圆叫作 original。|请观察 getRadius 的结果和对象身份比较。文件预览会显示字节数，字节数可能随类定义和环境变化，不作为本题固定答案。',
J(bin+`
Coverage original = new Coverage(12, 45, 16.0);
`+saveOne+`
try (ObjectInputStream reader = new ObjectInputStream(new FileInputStream(f))) {
    Coverage copy = (Coverage) reader.readObject();
    System.out.println(copy.getRadius());
    System.out.println(original == copy);
}`,'',plain,'checked'),
'16.0\nfalse','读回的圆保留半径。这里由反序列化重建的是另一份普通 Coverage 实例，与先前对象的身份不同。','不是把对象引用的机器地址永久写入文件。恢复后用字段值与原实例对照。','先看半径是否保留，再问目标还是原来的那份实例吗？'),
F('先弄清 readObject 交给我们的是什么类型',
'同一种 ObjectInputStream 可以用来读取不同类型的对象，所以 readObject 的声明结果为 Object。如果接下来想使用 Coverage 的 getRadius，就需要把它作为合适的具体类型使用。|本练习从自己刚写出的流中读一份资料。标志 C 表示实际写的是圆，T 表示写的是一个字符串。请在已经读回以后检查 raw 是否属于 Coverage，匹配时交回半径，否则交回 OTHER。|这一步用于验证已经读出的对象能不能支持某种操作。它不能代替在读入之前核对数据来源，反序列化本身已经发生。',
`static String radiusOf(Object raw) {
    if (⟦raw != null¦raw instanceof Coverage⟧) {
        Coverage c = (Coverage) raw;
        return String.valueOf(c.getRadius());
    }
    return "OTHER";
}`,
[['T 7','OTHER'],['C 16','16.0'],['C 0','0.0']],
'仅检查非空不足以排除字符串。先用 raw instanceof Coverage 确认对象类型，再做显式引用转换。','通过 Object 变量可以暂时接收不同对象，需要圆专有操作时再检查与转换。',s=>J(bin+`
String kind = in.next();
int r = in.nextInt();
try (ObjectOutputStream out = new ObjectOutputStream(new FileOutputStream(f))) {
    if (kind.equals("C")) out.writeObject(new Coverage(0, 0, r));
    else out.writeObject("其他资料");
}
try (ObjectInputStream reader = new ObjectInputStream(new FileInputStream(f))) {
    System.out.println(radiusOf(reader.readObject()));
}`,s,plain,'checked'),'补全读回后的类型检查。C 或 T 之后再输入半径整数'),
C('哪些失败来自读写，哪些来自类型',
'文件路径打不开、对象流不完整、遇到不能按默认方式序列化的对象，都可能表现为 IOException 或它的某一种子类。例如 Coverage 已经实现 Serializable，但普通的 center 指向一个没有支持序列化的 Location，写入时就可能出现 NotSerializableException。|readObject 还可能报告 ClassNotFoundException。读回一份按类型描述保存的数据时，程序需要能够找到相应的类。类可用但版本不兼容，则可能出现 InvalidClassException。|示例里声明 ~private static final long serialVersionUID = 1L~，用于明确序列版本标识。这个数字不保证任意大改动都能兼容。给陌生数据硬改版本值也不是解决方式。学习阶段先让写入和读取使用同一份受控类定义。',
T(['现象','需要检查'],['NotSerializableException','沿普通字段找遗漏 Serializable 的目标'],['ClassNotFoundException','读取端是否能加载对应类型'],['InvalidClassException','序列版本与类型定义是否相容'],['ClassCastException','实际读出的对象能否当作目标类使用']),
'如果文件已成功读回一个字符串，却未经检查直接把它强制转换成 Coverage，更接近哪一种错误？','ClassCastException','读取已经成功，失败发生在引用类型转换这一步。','ClassNotFoundException','程序已经能处理相应的字符串类型。','文件路径不存在','若文件未打开，就不会顺利读回对象。','把读数据与转换引用拆成两条语句看。'),
R('两份圆共享一份点，读回以后还共享吗',
'本例说明，默认写入一份对象时，会继续处理普通引用字段所指向的相关对象。我们把两个圆放在同一个数组里，一次写进同一条对象流。两个圆原本指向同一个 Location，流还会记录这个共享关系。|恢复后比较两个圆的 center。它们仍然共享一份重建出来的点，但这份点和程序一开始的 old 不是同一个实例。通过恢复后的第一份圆修改横坐标，第二份圆也会看到这个变化。|为了只观察一份小数据，本例改用内存字节流。它不改变对象流的作用，区别只是字节的存放目标由文件换成内存。',
J(`Location old = new Location(10, 20);
Coverage[] pair = {new Coverage(old, 3), new Coverage(old, 5)};
ByteArrayOutputStream bytes = new ByteArrayOutputStream();
try (ObjectOutputStream out = new ObjectOutputStream(bytes)) {
    out.writeObject(pair);
}
try (ObjectInputStream reader = new ObjectInputStream(
        new ByteArrayInputStream(bytes.toByteArray()))) {
    Coverage[] a = (Coverage[]) reader.readObject();
    System.out.println(a[0].center == a[1].center);
    System.out.println(a[0].center == old);
    a[0].center.x = 40;
    System.out.println(a[1].center.x + " " + old.x);
}`,'',graph,'checked'),
'true\nfalse\n40 10','恢复后的两个圆共享一个新点。它与原先的 old 分开，所以修改后一处读到 40，原来仍是 10。','区分读回对象之间的共享关系，和读回对象与旧对象的身份关系。','分别画保存前的一组对象与恢复后的另一组对象，每组内部都只有一个共享点。'),
F('只把真正需要的字段带到下一份对象里',
'一份圆形资料保存半径，同时还有只为本次显示使用的浏览次数 views。重新加载以后，半径应保留，而浏览次数要从零开始。在默认序列化中可以给这种不需要写入的字段加 transient。|主程序会先写入一个非零的浏览次数，再将这份记录放进对象文件读回。默认机制不恢复 transient 实例字段，这里的 int 因而是零。静态字段属于类，也不会作为每个对象的普通实例状态单独写入。|标记的目标是 views，不要把需要保留的半径也标成临时。',
`class Coverage implements Serializable {
    private static final long serialVersionUID = 1L;
    double radius;
    ⟦¦transient ⟧int views;
    Coverage(double r, int n) { radius = r; views = n; }
}`,
[['16 7','16.0 0'],['2 5','2.0 0'],['0 0','0.0 0']],
'把 transient 放在 int views 声明前面。radius 继续作为普通实例字段保存。','默认读回保留半径，临时计数没有从旧对象恢复。它的 int 初始值为零。',s=>J(bin+`
Coverage original = new Coverage(in.nextInt(), in.nextInt());
`+saveOne+`
try (ObjectInputStream reader = new ObjectInputStream(new FileInputStream(f))) {
    Coverage c = (Coverage) reader.readObject();
    System.out.println(c.radius + " " + c.views);
}`,'',s,'checked'),'输入非负半径和本次浏览次数，修正需要保留的字段'),
C('从例子走到真实项目，先确认资料来源',
'Java 对象流会按类型信息重建对象，过程中可能执行相关类定义的恢复逻辑。因此不能把来源不明的字节当成普通文字随手打开。这里所有实验都先在本次运行中创建，再在同一受控环境里读回。不要把练习里的 readObject 直接接到外部上传文件或未知网络输入上。|若只是需要一份方便核对的配置，明确字段的文本格式可能更简单。若需要长期保存许多可查询的记录，也可以使用后两节的数据库。根据用途选择保存方式。|本例提到 ArrayList 也可序列化，仍需要逐项检查其中存放的对象能否满足要求。容器自己支持这项能力，不能自动让每一个元素都支持。',
T(['需要保留什么','本节的判断'],['一行可读的圆资料','可用明确的文本格式'],['自己程序中的嵌套对象与共享关系','在受控条件下练习对象流'],['临时统计数字','可考虑 transient'],['多条按编号查询的数据','继续了解数据库']),
'一个 ArrayList 本身支持序列化，但里面有不支持的普通元素，能否据此保证整份列表一定写入成功？','不能，默认写入还会沿引用处理实际元素','关联对象也必须满足相应要求。','能，容器会自动替元素实现接口','标记接口不会自动传播到不相关的元素类上。','写文件后改个扩展名就能解决','扩展名不会改变对象的类型能力。','沿着列表到每一项画出要写出的对象关系。')
],
[J(bin+`
Coverage c1 = new Coverage(12, 45, 16.0);
try (FileOutputStream fo = new FileOutputStream(f);
     ObjectOutputStream out = new ObjectOutputStream(fo)) {
    out.writeObject(c1);
} catch (IOException e) {
    System.err.println(e.getMessage());
    return;
}
try (FileInputStream fi = new FileInputStream(f);
     ObjectInputStream reader = new ObjectInputStream(fi)) {
    Coverage c2 = (Coverage) reader.readObject();
    System.out.println("读回半径 " + c2.getRadius());
    System.out.println(c1 == c2);
} catch (IOException e) {
    System.err.println(e.getMessage());
} catch (ClassNotFoundException e) {
    System.err.println(e.getMessage());
}`,'',plain),'','读回半径 16.0\nfalse',
[['ObjectOutputStream out','把对象写入文件字节流','内层 fo 管文件，外层 out 管对象格式。'],['reader.readObject','从自己写出的文件恢复','先取得 Object 类型的返回结果，再按本例已知类型转为 Coverage。'],['catch (ClassNotFoundException','为什么读取多一种失败','重建对象时还要能取得相应的类定义。']],
['两次读取都能拿到相同半径，就说明它和原对象是同一实例吗？',['一定是','不能这样断定','只有半径为零才相同'],1,'普通 Coverage 在读回时重新建立了对象。'],'先修改半径再运行，观察文件字节数和读回字段。二进制大小并不等于人看到的数字字符数。'],
['创建两个共享同一 Location 的圆，将数组写到 mydata.bin，再读回。第一行判断读回的两圆是否共享圆心，第二行判断重建的圆心是否就是旧点。把读回第一份的横坐标改成 next，第三行打印读回第二份的横坐标和原始横坐标。','输入三个整数 x、y、next，均在 −100 到 100 之间。输出两行布尔值和一行两个整数。本题只读自己的本次输出。',
J(bin+`
Location old = new Location(in.nextInt(), in.nextInt());
int next = in.nextInt();
Coverage[] pair = {
    new Coverage(old, 3),
    new Coverage(⟦new Location(old.x, old.y)¦old⟧, 5)
};
try (ObjectOutputStream out = new ObjectOutputStream(new FileOutputStream(f))) {
    out.writeObject(pair);
}
try (ObjectInputStream reader = new ObjectInputStream(new FileInputStream(f))) {
    Coverage[] a = (Coverage[]) reader.readObject();
    System.out.println(a[0].center == a[1].center);
    System.out.println(a[0].center == old);
    ⟦old.x¦a[0].center.x⟧ = next;
    System.out.println(a[1].center.x + " " + old.x);
}`,'',graph,'checked'),
[['10 20 40','true\nfalse\n40 10','共享关系与两组身份'],['-5 0 7','true\nfalse\n7 -5','负坐标'],['2 3 2','true\nfalse\n2 2','数值相同也要区分身份'],['0 0 -4','true\nfalse\n-4 0','原点保持不变']],
['两个圆的构造都传同一份 old，不要新建第二个坐标相同的点。','把整个数组通过同一条对象流保存和恢复。','在读回后的第一份圆上写 a[0].center.x = next，原点 old 保持不动。'],
['第二个圆也能看到新横坐标，是因为哪一项关系被保留了？',['两个圆原本引用同一个点，读回后仍共享同一份新点','文件里保存了原机器的可直接使用地址','所有坐标都是 static'],0,'对象流在这次一起写入的对象关系中保留共享引用。']],
['从一份 Coverage 中的 center 字段出发，解释对象流怎样处理嵌套状态，又为何不能随便读取不明文件。','默认对象流沿着普通字段把有关联且能序列化的对象一起写出，重建时还能还原同一组数据中的共享关系。反序列化依赖类型和恢复过程，来源不明的数据不能当一般文字直接处理。只用可信的受控资料。',['能组合文件流与对象流','能分辨类型转换与读取异常','能验证共享关系和临时字段'],
[['为什么保存了 Serializable 的 Coverage 仍可能失败？','圆心或其他普通关联对象也会沿引用被处理。检查每一份需保存的对象是否支持相应机制，或明确哪些确实是临时资料。'],['是否必须把 readObject 直接写成 (Coverage) reader.readObject()？','可以先接成 Object，再验证类型，确定相容后显式转换。只有要按 Coverage 使用时才需要取得合适的具体类型。']]],{project:true,binaryFile:true}
)

import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const objectBox=`class Box {
    private Object data;
    Box(Object data) { this.data = data; }
    Object getData() { return data; }
    void setData(Object data) { this.data = data; }
}`
const box=`class Box<T> {
    private T data;
    Box(T data) { this.data = data; }
    T getData() { return data; }
    void setData(T data) { this.data = data; }
}`
const pair=`class Pair<K, V> {
    private K key;
    private V value;
    Pair(K key, V value) { this.key = key; this.value = value; }
    K key() { return key; }
    V value() { return value; }
}`
export default teach('8.7',48,'从两个几乎相同的 Box 推导出 Box<T>，能让字段、构造参数和返回类型彼此对应。会为一对数据定义两个类型参数，并用上界表达需要某种能力的类型。',
[
 ['类型形参 · Type parameter','在类名后的尖括号里声明一个代表类型的名字，随后字段与方法可以在允许的位置使用。','class Box<T> { private T data; }'],
 ['类型实参 · Type argument','使用这份泛型定义时，选择具体的引用类型交给类型形参。','Box<Boolean> flag = new Box<>(true);'],
 ['多个类型参数 · Multiple type parameters','各个位置可以需要不同类型。K 和 V 是两个独立的类型名字，调用时按顺序指定。','Pair<String, Integer> p = new Pair<>("Alice", 22);'],
 ['类型上界 · Upper bound','限制能选用的类型，同时告诉编译器该类型至少可以执行哪些操作。','class PetBox<T extends Animal> { ... }']
],
[
C('两个 Box 里真正变化的只有哪些字',
'本例的 Box 保存 int，可以在构造时收到 1，再通过 setData 更新成 2。本例几乎原封不动，只把 int 改成 boolean，测试数据换成 true 和 false。把两份源文件放在一起看，保存、读取、替换的步骤一模一样。|若要在同一包里同时保留两种非泛型类，可以分别起名 IntBox、BoolBox。以后想装学生、字符串、圆，又要再加许多份。每次维护同样的 getData 和 setData 时，重复就会变成负担。|先标出字段类型、构造参数类型、读取结果以及设置参数四个位置。下一步我们要让同一个类型选择同时决定这四处。',
P('class IntBox {\n    private int data;\n    IntBox(int data) { this.data = data; }\n    int getData() { return data; }\n    void setData(int data) { this.data = data; }\n}','class BoolBox {\n    private boolean data;\n    BoolBox(boolean data) { this.data = data; }\n    boolean getData() { return data; }\n    void setData(boolean data) { this.data = data; }\n}',['原始整数版本','原始布尔版本']),
'要合并两套操作，最适合让使用者在不同场合选择什么？','保存、读取与设置共同使用的数据类型','四个位置变化有规律，可以用同一个类型参数表达。','每一个字段的拼写','字段可以统一叫 data。','把读取和写入顺序随机改变','两份代码的操作次序本来就相同。','用手遮住 int 与 boolean，看看其余代码还差多少。'),
R('先试 Object，发现原来的麻烦又回来了',
'本例先让一个 Box 的字段、构造输入、返回值和更新参数全部使用 Object。于是同一个类可以交替存放整型包装对象和布尔包装对象。|读取时问题又出现了。取到的是 Object，若要把结果用作整数运算，必须确定当前值可以作为 Integer，再完成拆箱。若调用者中途换成 Boolean，依旧按 Integer 读取就可能出现异常。|本例没有故意制造崩溃，每次在转换之前都保证实际类型相符。请按两次写入核对保存的包装类与对应值。',
J(`Box b = new Box(1);
int n = (Integer) b.getData();
System.out.println(n + 1);
b.setData(true);
boolean ok = (Boolean) b.getData();
System.out.println(!ok);
System.out.println(b.getData().getClass().getSimpleName());`,'',objectBox),
'2\nfalse\nBoolean','整数拆箱后加一得到 2，后来存入 true，取反为 false，盒内保存的仍然是 Boolean。','最后检查的是对象本身的实际类型，临时对 ok 取反没有写回盒内。','把构造结束和执行 setData 后的两份状态分别记录。'),
F('把四处数据类型连到同一个 T 上',
'本例把 Box 写成 ~class Box<T>~。T 是在这份类定义中代表“以后由使用者选定的引用类型”的名字。字段 data、构造形参、getData 的返回类型与 setData 的形参都使用同一个 T。|主程序会分别使用两份 Box，一份装整数、一份装布尔值。请把 setter 里同名形参的错误赋值修正。保留这四处 T。构造声明仍直接写 Box(T data)，不要在构造名字后再写一份 <T>。|运行后看看同一份代码怎样为两种完全不同的类型完成更新。',
box.replace('void setData(T data) { this.data = data; }','void setData(T data) { ⟦data = data;¦this.data = data;⟧ }'),
[['1 2 true false','2 false'],['9 0 false true','0 true']],
'把 setter 中赋值的左边改成 this.data。写回的是该对象自己的 T 字段。','同一套操作保留了整数与布尔值各自的静态类型。两份 Box 并不共用 data。',s=>J(`Box<Integer> a = new Box<>(in.nextInt());
a.setData(in.nextInt());
Box<Boolean> b = new Box<>(in.nextBoolean());
b.setData(in.nextBoolean());
System.out.println(a.getData() + " " + b.getData());`,'',s),'输入原整数、新整数、原布尔值、新布尔值，核对更新结果'),
C('把 Box<Integer> 按类型替换来阅读',
'初学时可以在纸上把 T 依次换成选定的类型读一遍。拿到 ~Box<Integer>~，可以把 getData 理解成返回 Integer，把 setData 理解成接收 Integer。换到 ~Box<Boolean>~，这组位置就按 Boolean 检查。|这是一种阅读与编译检查的思路，不意味着运行时一定为每个类型再生成一套独立的类文件。Java 的许多泛型类型信息会在编译处理中经历类型擦除。程序员因此不用在每个使用点亲手转型，也不能由此直接断言程序总会更快。|T 是一种惯用写法，可以改成别的合法名字，但声明与所有使用处必须对应。通常会让 E 表示元素、K 与 V 表示键和值。',
T(['使用时的声明','getData 的结果','可交给 setData 的例子'],['Box<Integer>','Integer','2 经装箱'],['Box<Boolean>','Boolean','false 经装箱'],['Box<String>','String','"Java"']),
'已经声明 Box<Boolean> b，尝试 b.setData(2) 会怎样？','不能通过正常的泛型类型检查','这里需要 Boolean 或能对应它的 boolean，整数 2 不符合。','自动把非零转成 true','Java 没有这里需要的这种隐式转换。','临时重新选择 T 为 Integer','该变量使用的类型实参已经确定。','把类定义中的 T 换成 Boolean，再看形参类型。'),
R('两个类型参数分别接住什么',
'本例举出 HashMap<K,V>。先不展开映射的全部操作，只看一对独立类型如何协作。下面自己定义 Pair<K,V>，第一个字段保存 key，第二个字段保存 value。|当写 ~Pair<String, Integer>~ 时，key 可以是姓名，value 可以是年龄。再写 ~Pair<Integer, String>~，顺序改变，编号变成整数键，课程名成为文字值。每次取出的结果都能直接参与自己类型支持的操作。|注意代码中 a.value() 先与整数 1 相加，b.value() 则能请求字符串 length。尖括号里两个位置决定了这次能进行什么计算。',
J(`Pair<String, Integer> a = new Pair<>("Alice", 22);
Pair<Integer, String> b = new Pair<>(7, "Java");
System.out.println(a.key() + " " + (a.value() + 1));
System.out.println(b.key() + " " + b.value().length());`,'',pair),
'Alice 23\n7 4','第一份的第二项是 Integer，拆箱后可加一。第二份的第二项是字符串，Java 的长度为 4。','把两个变量的 K 与 V 分别标清，名字相同的 value() 在不同使用位置有不同的结果类型。','对第一份用 K=String、V=Integer，第二份反过来写。'),
F('给类型参数规定一条能用的能力',
'如果只是保存与取出，无约束的 T 已经够用。现在想在盒子里写一项 label，直接向里面的数据询问动物名字 getName。随便一份 T 不一定有这个方法，编译器无法放行。|本例写 ~Box<T extends Animal>~，本题为了和上面普通盒子区分，改名为 PetBox。上界告诉编译器，T 只能选 Animal 或相容的子类型。于是内部可以安全使用 Animal 所提供的公开成员。|主程序实际放入 Cat 和 Dog。请让 label 向保存的那一份对象发请求，输出它自己的名字。示例保证放入非空对象。',
`class PetBox<T extends Animal> {
    private T data;
    PetBox(T data) { this.data = data; }
    T getData() { return data; }
    String label() {
        return ⟦"Animal"¦data.getName()⟧;
    }
}`,
[['Mia Max','Mia Max'],['Q Bai','Q Bai']],
'有了 T extends Animal，data 至少具备 Animal 的 getName，直接请求这个方法即可。','类型上界一面限制可传入的类型，另一面让实现知道可以依赖哪些操作。',s=>J(`PetBox<Cat> a = new PetBox<>(new Cat(in.next()));
PetBox<Dog> b = new PetBox<>(new Dog(in.next()));
System.out.println(a.label() + " " + b.label());`,'',`class Animal {
    private String name;
    Animal(String n) { name = n; }
    public String getName() { return name; }
}
class Cat extends Animal { Cat(String s) { super(s); } }
class Dog extends Animal { Dog(String s) { super(s); } }
`+s),'输入猫和狗的名字，借助上界实现 label'),
C('先决定由谁选类型，再决定需要哪条上界',
'普通 Box<T> 可以保存 String、Integer，也能选择自定义 Student。若写 PetBox<T extends Animal>，想再传一个 String 就不满足要求。没有需要的动物行为时，不应无缘无故把通用盒子收窄成动物专用。|类型上界也可以写接口。下一节要比较一个数组里哪个元素更大，需要一种“能和同类比较”的能力，就会用到 ~T extends Comparable<T>~。这里的 extends 表示类型参数上界，即使后面是接口也用 extends。|若同时处理两份不一定同类型的信息，分别引入 K 和 V 比把全部内容交给 Object 更能表达约束。先把使用者的调用写一遍，再从这些调用反推每个位置需要的类型。',
T(['用途','类型设计'],['保存与取回一项，无额外能力','Box<T>'],['独立的键与值','Pair<K,V>'],['内部要读动物姓名','PetBox<T extends Animal>'],['内部要按相同类型比较','T extends Comparable<T>']),
'一个盒子内部只保存数据并原样返回，应优先选择什么？','无额外上界的 Box<T>','它保留每次使用的类型约束，没有强加不必要的能力。','所有 T 都必须继承 Animal','这样无法再用于姓名字符串或数字。','固定成 Object 并让每个调用者自己转换','容易重新引入上节的重复转型问题。','先问实现究竟要对保存的值调用什么操作。')
],
[J(`Box<Integer> quota = new Box<>(6);
Box<Boolean> open = new Box<>(true);
System.out.println(quota.getData() + " " + open.getData());
quota.setData(quota.getData() - 2);
open.setData(quota.getData() > 4);
System.out.println(quota.getData() + " " + open.getData());`,'',box),'','6 true\n4 false',
[['Box<Integer>','保存数量','quota 用同一套读写方法接收整数。'],['Box<Boolean>','记录是否继续','open 只接收布尔值，后面将把比较结论写给它。'],['open.setData','两个盒子一起完成一次判断','取出最新的 4，与门槛 4 严格比较，再写回布尔值。']],
['若最后一个判断允许恰好剩余四份，第二行将是什么？',['6 true','4 true','4 false'],1,'更新后的整数是 4，将严格大于改为大于等于后，结论为 true。'],'把起始数量改成 8，先预测两个盒子的值。尝试把整数设到 open 中，比较这次编译结果。'],
['为班级名册补全一份 Pair<K,V>。第一项保存不变的学生姓名，第二项保存可以更新的整数成绩。主程序还会用同一份 Pair 保存整数编号和课程文字，确认两项类型可以独立选择。','输入姓名、原成绩、新成绩、整数编号、课程名，空格分隔。第一行输出姓名与新成绩，第二行输出编号与课程名。',
J(`Pair<String, Integer> student = new Pair<>(in.next(), in.nextInt());
student.setValue(in.nextInt());
Pair<Integer, String> lesson = new Pair<>(in.nextInt(), in.next());
System.out.println(student.key() + " " + student.value());
System.out.println(lesson.key() + " " + lesson.value());`,'',`class Pair<K, V> {
    private final K key;
    private V value;
    Pair(K key, V value) {
        this.key = ⟦null¦key⟧;
        this.value = value;
    }
    K key() { return key; }
    V value() { return value; }
    void setValue(V value) { ⟦value = value;¦this.value = value;⟧ }
}`),
[['Bob 60 88 7 Java','Bob 88\n7 Java','姓名键与整数键'],['Mei 0 100 12 OOP','Mei 100\n12 OOP','更新只改第二项'],['Li 80 80 0 入门','Li 80\n0 入门','相同成绩和中文课程']],
['先按 K、V 的顺序分清两处形参。','构造给 this.key 写入形参 key，这份字段是 final。','setValue 每次只给 this.value 写新值。不要给形参自己赋值。'],
['若 Pair<String, Integer> 中的方法返回 V，那么调用者得到什么静态类型？',['String','Integer','只能是 Object'],1,'第二个类型实参 Integer 对应 V 的所有使用位置。']],
['从 IntBox、BoolBox 与 Object 版 Box 出发，说明泛型为什么有用。','两种专用类在多个位置重复同一套逻辑。Object 版虽然合并代码，却丢失了保存和取回必须同类型的约束。Box<T> 用一个名字连接各处，使用者选择 T 后，编译器就能按该类型检查。',['能从重复代码提取类型参数','能独立选择两个类型实参','能为特定能力设置上界'],
[['T、K、V 是 Java 关键字吗？','不是，它们是常用的类型参数名字。换成其他清楚的合法名称也可以，声明与使用保持一致。'],['泛型保证运行一定更快吗？','主要收益是让很多类型问题提早暴露并复用代码。运行速度仍受数据表示、装箱与实际操作等影响，需要测量，不能从泛型写法单独推出。']]]
)

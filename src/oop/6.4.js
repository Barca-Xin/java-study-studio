import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const animal=`interface Animal {
    void speak();
    static void info() { System.out.println("动物接口"); }
    default void breathe() { System.out.println("呼吸"); }
}`
const dog=`class Dog implements Animal {
    @Override
    public void speak() { System.out.println("Woof"); }
}`
export default teach('6.4',42,'逐一判断接口抽象方法、默认方法、静态方法与私有方法由谁提供、怎样调用，并能在兼容 JDK 8 的主程序里让不同类沿用或重写默认实现。',
[
 ['默认方法 · Default method','Java 8 起，接口可以用 default 为实例操作提供方法体，实现类可以沿用或按规则重写。','default String breathe() { return "呼吸"; }'],
 ['接口静态方法 · Static method','属于声明它的接口，直接用接口名调用。不会像默认实例方法那样被实现类继承。','static String info() { return "动物接口"; }\nAnimal.info();'],
 ['接口私有方法 · Private method','Java 9 起可以在接口内部用私有实例或私有静态方法复用实现细节。它们不作为实现类要重写的公开要求。','private String prepareVoice() { return "准备"; }']
],
[
C('接口里是否所有方法都必须留空',
'上一节为了先看清约定，SpeedControl 只列出两个没有方法体的请求。本例补充了其他选择。假设定义 Animal 接口，speak 的声音因类型而异，需要由每种动物提供。某些通用动作则可以先给一份基础实现。另有一项说明整个接口用途的 info，根本不需要指定某只动物。|这三件事可以分别写成抽象方法、默认方法、静态方法。判断时先看有没有方法体，再看声明前面的关键字，以及调用者要不要一个具体对象。|下面沿用本例的 Animal 名称。本节独立程序把它定义为接口，上一节的巡检机器人课使用另一份独立的代码，不会与这个类型冲突。',
T(['接口中的写法','哪一方提供方法体','通常怎样调用'],['void speak();','具体实现类','a.speak()'],['default void breathe() { … }','接口提供，可被重写','a.breathe()'],['static void info() { … }','接口本身','Animal.info()'],['private void prepareVoice() { … }','接口内部，Java 9 起','在适用的接口方法体中复用']),
'希望不用创建动物就能打印一条接口说明，最合适的是哪项？','static 的 info 方法','不依赖具体接收者，按接口名调用。','抽象的 speak','必须由实现类提供合适的声音。','只允许内部用的 private 方法','外部调用者不能按名字访问它。','区分“某一只动物做事情”和“这个类型提供的工具”。'),
R('一个实现类只写了 speak，其他调用从哪里来',
'本例的 Animal 还给出 breathe 和 info。先用可以在 JDK 8 上执行的部分。默认方法带 default，拥有完整方法体。Dog 没有自己重写 breathe，便能通过实例直接沿用。speak 则仍需要它提供公开实现。|静态的 info 由接口提供，使用 ~Animal.info()~。不要依赖 ~Dog.info()~ 来寻找接口的静态方法，也不要写 ~a.info()~ 把它当作实例调用。|请按主程序的三行请求依次输出。例子统一用中文说明动作，Woof 是本例中使用的犬吠标记。',
J(`Animal a = new Dog();
Animal.info();
a.breathe();
a.speak();`,'',animal+'\n'+dog),
'动物接口\n呼吸\nWoof','先调用接口静态说明，再通过对象沿用默认方法，最后进入 Dog 实现的 speak。','三行的提供者分别为 Animal、Animal、Dog。','找出每个入口是在 interface 还是在 class 的大括号中提供了方法体。'),
F('保留默认行为，只提供自己的声音',
'给 Animal 增加一个可以返回指定声音的 VoiceAnimal。它在创建时收到一个简短单词，之后调用 speak 时打印这个单词。接口已经给出了通用呼吸行为，这个类无须为它另写一遍。|主程序将先要求呼吸，再要求发声。请修改唯一需要自己实现的部分。注意接口里原声明的返回类型为 void，不能把 return text 当成打印指令。',
`class VoiceAnimal implements Animal {
    private String text;
    VoiceAnimal(String text) { this.text = text; }
    @Override
    public void speak() { System.out.println(⟦"固定声音"¦text⟧); }
}`,
[['Woof','呼吸\nWoof'],['Meow','呼吸\nMeow']],
'直接把已保存在字段 text 中的内容交给 println。breathe 由接口提供。','默认实现已经完成共同动作，具体类只需要准备当前类型的声音。',s=>J(`Animal a = new VoiceAnimal(in.next());
a.breathe();
a.speak();`,'',animal+'\n'+s),'输入一个声音单词，主程序依次调用 breathe 与 speak'),
C('想重写默认行为时要保留什么',
'默认方法能直接使用，也可以由实现类按自己的规则重新实现。比如 Bird 想在呼吸时显示“鸟类呼吸”，可以给出 ~@Override public void breathe()~。写在类里时不用再重复 default。|若希望先使用接口已有的一段默认实现，再补充文字，在直接实现本节 Animal 的类里可以写 ~Animal.super.breathe()~。这里必须指出是哪个直接上层接口，不能把它当成普通父类里的 super.breathe。|若同时实现两个互不相属的接口且它们都提供了冲突的默认实现，类通常要自己明确解决选择。先看下面这个只有一个直接接口的版本。',
P('class Bird implements Animal {\n    public void speak() { }\n    public void breathe() {\n        System.out.println("鸟类呼吸");\n    }\n}','class Bird implements Animal {\n    public void speak() { }\n    public void breathe() {\n        Animal.super.breathe();\n        System.out.println("完成");\n    }\n}',['完全提供自己的做法','沿用默认动作再追加']),
'右边版本的 breathe 调用一次，会先发生什么？','执行 Animal 提供的默认呼吸动作','显式指定直接接口的默认实现。','直接再次调用 Bird 自己','这里不是普通的 this.breathe() 调用。','先执行静态 info','代码中没有请求 info。','找到带接口名和 super 的那一行。'),
R('两个默认方法同名时，自己明确选择',
'同一个学生可以既参加阅读小组又参加实验小组。若两个互不继承的接口都给出一个无参 label 默认实现，一个回答“阅读”，另一个回答“实验”，成员类不能简单地把冲突留给调用者。|这里由实现类 Student 明确重写 label。它依次复用两个直接接口给出的默认结果，并在中间增加一个加号。最后把同一个学生分别交给两种接口变量。|请观察两次调用是否会按变量的名字自动拆成两种标签。实际对象已经有自己的统一实现，两次实例请求都会使用它。',
J(`Student s = new Student();
Reading r = s;
Lab l = s;
System.out.println(r.label());
System.out.println(l.label());`,'',`interface Reading {
    default String label() { return "阅读"; }
}
interface Lab {
    default String label() { return "实验"; }
}
class Student implements Reading, Lab {
    @Override
    public String label() {
        return Reading.super.label() + "+" + Lab.super.label();
    }
}`),
'阅读+实验\n阅读+实验','实现类明确合并两份默认行为，两条引用都发起相同的实例请求。','两个结果都由 Student 自己的重写决定。默认实现只在它内部被显式调用。','先读 Student.label 返回的完整文字，再判断两个变量指向谁。'),
F('把接口工具与默认行为接在一起',
'设置速度时，我们约定不能小于零。接口提供一个独立的静态工具 normalize，负责将负数换成 0。默认方法 stop 则可以直接调用接口约定的 changeSpeed，因为执行默认方法时已经有一个具体接收者。|请把两个入口补全。实际的速度字段仍由 Scooter 自己保存。主程序会先设置输入值并读取，再调用默认的 stop 后读取一次。注意 normalize 要按接口名使用。',
`interface SpeedControl {
    int speed();
    void changeSpeed(int speed);
    static int normalize(int n) {
        return ⟦n¦Math.max(0, n)⟧;
    }
    default void stop() {
        ⟦// 请求当前对象停下¦changeSpeed(0);⟧
    }
}`,
[['-9','0 0'],['6','6 0'],['0','0 0']],
'normalize 可返回 Math.max(0, n)。默认 stop 有当前对象，能调用 changeSpeed(0)。','静态方法只按输入计算，默认方法则通过当前实例已有的抽象操作落实行为。',s=>J(`SpeedControl m = new Scooter();
m.changeSpeed(in.nextInt());
int first = m.speed();
m.stop();
System.out.println(first + " " + m.speed());`,'',s+`
class Scooter implements SpeedControl {
    private int speed;
    public int speed() { return speed; }
    public void changeSpeed(int n) { speed = SpeedControl.normalize(n); }
}`),'补全接口的两个方法，输入一个速度整数'),
C('Java 9 增加的内部帮助方法',
'最后比较两种帮助方法。Java 9 起，接口可以把内部共享步骤放进 private 实例方法或 private static 静态方法。私有实例方法有当前接收者，能由合适的实例方法使用。私有静态方法不依赖接收者，可以服务于接口内的静态或实例代码。|下方的 prepareVoice 适合在默认方法里调用，log 负责给消息加上标记。仅仅在接口中声明它们不会自动打印任何内容，必须由某个实际执行的入口调用。实现类无需也不能把这些私有帮助方法当作公开约定来重写。|如果你用 JDK 8，可以在版本对照页做左列练习。装有更新 JDK 时再运行右列。同一个类可以承担多种角色。把每个角色最需要的一组操作整理清楚，就能同时遵守多份相容的接口约定。',
`// 仅作 Java 9 及以上的阅读示例
interface Voice {
    void speak();
    private void prepareVoice() { log("准备"); }
    private static void log(String s) {
        System.out.println("[LOG] " + s);
    }
    default void perform() {
        prepareVoice();
        speak();
    }
}`,
'对 JDK 8 与 JDK 9 都要能编译的接口，哪一项不能直接放在两者共用的源码里？','private 的接口帮助方法','本节两种私有接口方法从 Java 9 才支持。','带方法体的 default 方法','Java 8 已经支持。','公开的接口静态方法','Java 8 也支持。','看该成员最早由哪个 Java 版本提供。')
],
[J(`Animal d = new Dog();
Animal b = new Bird();
Animal.info();
d.breathe();
d.speak();
b.breathe();
b.speak();`,'',animal+'\n'+dog+`
class Bird implements Animal {
    @Override
    public void speak() { System.out.println("Chirp"); }
    @Override
    public void breathe() {
        Animal.super.breathe();
        System.out.println("鸟类动作");
    }
}`),'','动物接口\n呼吸\nWoof\n呼吸\n鸟类动作\nChirp',
[['Animal.info','按接口名使用静态操作','不需要指定 Dog 或 Bird。'],['d.breathe','沿用默认动作','Dog 只提供自己的声音。'],['Animal.super.breathe','明确复用默认实现','Bird 先执行一遍原动作，再补一行专门的动作。']],
['如果只删除 Bird 中的 Animal.super.breathe()，输出会少哪一项？',['动物接口','第二次出现的呼吸','Woof'],1,'鸟类自己的重写仍可执行，但不再请求默认动作。'],'单独把 Dog 的 public void speak() 前的 public 去掉，编译观察为什么访问范围变窄。修改回来再运行。'],
['设计一个可显示的标牌接口。text 从实现类取得文字。默认 display 负责把文字放入方括号，静态 wrap 实际完成加括号。主程序要求先打印原始文字，再打印带方括号的结果。','输入一个不含空格的单词或中文短语。输出两行，第二行使用半角方括号。',
J(`Label item = new Tag(in.next());
System.out.println(item.text());
System.out.println(item.display());`,'',`interface Label {
    String text();
    static String wrap(String s) { return ⟦s¦"[" + s + "]"⟧; }
    default String display() { return ⟦text()¦Label.wrap(text())⟧; }
}
class Tag implements Label {
    private String value;
    Tag(String value) { this.value = value; }
    @Override
    public String text() { return ⟦"demo"¦value⟧; }
}`),
[['Java','Java\n[Java]','实现类给出内容'],['课程','课程\n[课程]','中文结果'],['A17','A17\n[A17]','编号文字保留']],
['在 Tag.text 里返回字段 value。','让 Label.wrap 接收任意字符串并返回带方括号的文字。','默认方法直接调用 Label.wrap(text())，先取实例文字，再应用静态工具。'],
['实现类没有写接口已经提供的无冲突默认方法时，通常会怎样？',['必须保持抽象','沿用接口默认实现','只能使用静态方法'],1,'default 已经给出一份可供实例使用的实现。']],
['请依次说明 speak、breathe、info、prepareVoice 四项方法由谁实现以及谁能调用。','speak 是交给具体实现的公开要求。breathe 由接口提供默认行为，实例可沿用或重写。info 按接口名调用，属于接口本身。Java 9 的 private prepareVoice 则留在接口内部供合适的方法复用。',['能区分接口抽象、默认、静态成员','能显式选择接口默认实现','知道私有接口帮助方法的版本边界'],
[['为什么 default 不等于第三讲的默认访问范围？','这里 default 是接口实例方法的关键字，表示提供默认实现。普通类成员不写访问修饰符时才用包访问来理解。'],['接口里的 private static 方法可以通过接口名在 main 里直接调用吗？','本例 main 在接口外部，不能直接访问私有成员。可以由接口内部公开的静态方法或默认方法调用它。']]]
)

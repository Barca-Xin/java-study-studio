import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const processor=`abstract class FileProcessor {
    private String file;
    FileProcessor(String file) { this.file = file; }
    protected String name() { return file; }
    public void openFile() { System.out.println("打开 " + file); }
    public void closeFile() { System.out.println("关闭 " + file); }
    public abstract void process();
}`
const meal=`abstract class Meal {
    public final void prepare() {
        collect();
        process();
        serve();
    }
    private void collect() { System.out.println("准备食材"); }
    protected abstract void process();
    private void serve() { System.out.println("上桌"); }
}`
const pizza=`class Pizza extends Meal {
    @Override
    protected void process() { System.out.println("烘烤披萨"); }
}`
const salad=`class Salad extends Meal {
    @Override
    protected void process() { System.out.println("混合蔬菜"); }
}`
const animal=`abstract class Animal {
    private String name;
    Animal(String name) { this.name = name; }
    public void introduce() {
        System.out.print(name + " ");
        makeSound();
    }
    public abstract void makeSound();
}
class Dog extends Animal {
    Dog(String name) { super(name); }
    @Override
    public void makeSound() { System.out.println("Woof"); }
}
class Cat extends Animal {
    Cat(String name) { super(name); }
    @Override
    public void makeSound() { System.out.println("Meow"); }
}`
export default teach('6.2',43,'把本例的动物发声、文件处理和备餐流程分成三种抽象类用法。能在父类保存共享状态、复用通用代码，并用 final 固定顺序、用抽象方法留下可变步骤。',
[
 ['共同实现 · Shared implementation','当多个相关类型需要完全相同的一段操作时，可以把它放进父类已实现的方法，供子类一起使用。','public void openFile() { System.out.println("打开"); }'],
 ['模板方法 · Template method','在一个方法里把整个过程按次序写清楚，让其中的某些动作由子类提供。本例用 final 保持整个流程稳定。','public final void prepare() { collect(); process(); serve(); }'],
 ['变化步骤 · Abstract step','父类知道何时需要这一步，却需要由子类决定怎么做。在这里用 protected abstract 声明。','protected abstract void process();']
],
[
C('把“都要做”与“做法完全一致”分开',
'先从一个很短的 Animal 例子入手。Dog 和 Cat 都能发声，因此可以在 Animal 中写一个共同请求 makeSound。但说“狗和猫都能发声”，并不意味着它们每次发出的声音要完全一样。这里适合让父类给出抽象方法，让不同子类补上实现。|再看本例。处理 日志 与 CSV 文件时，打开和关闭的示范步骤是一致的，真正不同的是中间怎样处理内容。于是共同部分可以直接由抽象父类写出方法体。|本例再往前一步，连操作先后都由父类确定。请带着三个问题读下面的代码，各类都要完成什么？哪些代码可以完全相同？是否还要求按固定次序执行？',
T(['任务','共同之处','保留给子类'],['Animal','都能 makeSound','具体发什么声音'],['FileProcessor','打开、关闭步骤一致','处理何种内容'],['Meal','准备、加工、上桌有固定次序','中间的具体加工动作']),
'所有动物都必须能响应 makeSound，但父类不知道具体声音，怎样表达最好？','在 Animal 中声明抽象 makeSound','共同约定明确，具体声音由子类选择。','把所有声音都固定成 Woof','猫与其他类型无法得到合适结果。','每个子类完全使用不同的方法名','调用者就无法通过 Animal 统一发出请求。','是否有足够的信息写出所有子类都适用的实现？'),
R('抽象类也有构造方法和实例字段',
'上一节我们不能直接 new Animal，但具体动物仍然需要保存自己的名字。下面让 Animal 在构造中接收并保存姓名，子类的构造通过 super 把名字交给它。|父类中的 introduce 已经能够打印名字和一个空格，随后调用抽象的 makeSound。运行到这里，接收者实际是 Dog 还是 Cat 将决定哪份代码执行。本例中的 Woof 对应犬吠，Meow 对应猫叫。|请看两层输出怎么连在一起。父类用 print 暂不换行，子类用 println 完成整行。两只动物共享的是实现代码，名字仍然保存在各自的对象中。',
J(`Animal a = new Dog("Max");
Animal b = new Cat("Mia");
a.introduce();
b.introduce();`,'',animal),
'Max Woof\nMia Meow','父类构造保留各自的名字。introduce 负责开头，makeSound 根据实际对象输出声音。','父类打印姓名后只有一个空格，换行发生在具体动物发声后。','先跟着 a 完成一次 introduce，再切换到 b。'),
F('给父类已有的文件操作补中间一步',
'本例的 FileProcessor 已经准备 openFile 和 closeFile，两者先只用输出文字演示。具体类 LogProcessor 与 CsvProcessor 要做的处理不同，所以 process 暂时是抽象的。|主程序会按照“打开、处理、关闭”调用。输入一个文件名，让中间一行变成“处理 日志 文件名”。文件名已由父类保存，你可以调用 name() 取得它。这里先练对象协作，不会打开你的真实文件，第九讲再操作文件流。',
`class LogProcessor extends FileProcessor {
    LogProcessor(String file) { super(file); }
    @Override
    public void process() {
        System.out.println(⟦"处理"¦"处理 日志 " + name()⟧);
    }
}`,
[['studio.log','打开 studio.log\n处理 日志 studio.log\n关闭 studio.log'],['a.log','打开 a.log\n处理 日志 a.log\n关闭 a.log']],
'父类提供 name()。只补写 process 一行，打开和关闭已经由调用者安排。','子类没有复制公共的文件名字段与首尾处理。中间步骤由具体格式自己完成。',s=>J(`FileProcessor fp = new LogProcessor(in.next());
fp.openFile();
fp.process();
fp.closeFile();`,'',processor+'\n'+s),'输入无空格的 日志 文件名，补中间一条处理消息'),
C('如果调用者把三步的先后写反了',
'刚才主程序知道要先打开再处理、最后关闭。如果有十个地方都得手动写这三次调用，其中一个忘了关闭或者先让对象处理再打开，抽象的 process 并不会自动纠正顺序。|用 Meal 来说明固定流程。父类提供 prepare，它自己依次调用 collect、process、serve。首尾步骤写成私有方法，中间一步留给具体的 Pizza 或 Salad。|当整体次序是必须遵守的约定，就可以把 prepare 声明为 final，防止某个子类重写这份流程。中间的 process 仍然可以并且必须由具体类实现。这种把步骤顺序放在一个方法里的安排常称为模板方法。',
P('meal.collect();\nmeal.process();\nmeal.serve();\n// 假设三步都交给外面调用','public final void prepare() {\n    collect();\n    process();\n    serve();\n}',['次序由每个使用者自行记住','次序集中在父类的公开入口']),
'在保留统一流程的同时让每份菜有自己的加工方式，哪项应当留作抽象方法？','process','它是两种菜品做法不同的部分。','prepare','这样会把三步次序重新交还给各个子类。','所有步骤都做成 private abstract','私有方法不能按这里的要求交给独立子类重写。','问问哪一步是所有人都知道要做、却必须交给具体类决定如何做的。'),
R('按同一顺序完成两种不同的准备',
'让程序在同一份 prepare 里复用两个确定的步骤。main 只看见两份 Meal，分别调用一次 prepare。这个方法是 final，两次都会使用同一个流程。|当执行到私有的 collect 和 serve，采用父类已写好的动作。当执行到 protected 的抽象 process，接收者第一次是 Pizza，就输出烘烤步骤。第二次是 Salad，改为混合蔬菜。|输出题中每一行都是单独一次 println。注意两个完整流程会先后结束，程序不会把两份菜的第一步合在一起执行。这里的操作名称采用中文，方便对照 1、2、3 的位置。',
J(`Meal a = new Pizza();
Meal b = new Salad();
a.prepare();
b.prepare();`,'',meal+'\n'+pizza+'\n'+salad),
'准备食材\n烘烤披萨\n上桌\n准备食材\n混合蔬菜\n上桌','两次流程首尾完全相同，中间分别进入两种具体的实现。','一共完整调用两次 prepare，每次三行，先完成 a 再执行 b。','将 prepare 摊成三行，只替换每次的第二行。'),
F('只增加一种菜，不触碰原有流程',
'在既有 Meal 上再添加 Soup。父类的 prepare 已经规定先后次序。新类只需要保存本次食材，在 process 打印“煮 食材”。|不要让 process 重复打印准备或上桌。也不要额外调用 prepare，这会导致流程再次进入当前 process。把焦点放在变化的那条语句上，检查无论输入什么，整份结果都只有三行。|这里用 protected 是为了允许子类从继承关系中提供实现。访问范围可以按规则放宽，不能改为 private。',
`class Soup extends Meal {
    private String item;
    Soup(String item) { this.item = item; }
    @Override
    protected void process() {
        ⟦System.out.println("上桌");¦System.out.println("煮 " + item);⟧
    }
}`,
[['南瓜','准备食材\n煮 南瓜\n上桌'],['番茄','准备食材\n煮 番茄\n上桌']],
'使用字段 item 和一个普通空格，打印第二步所需的“煮 食材”。','加入新类型而保留公共流程，既复用了首尾，又没有破坏步骤次序。',s=>J(`Meal order = new Soup(in.next());
order.prepare();`,'',meal+'\n'+s),'输入一个食材单词，补全 Soup 的第二步'),
C('当步骤真的可能失败，固定顺序还差什么',
'本例中的处理器用几条 println 来演示流程，便于专注观察方法调用。真实程序在中间读取文件时，文件可能损坏或突然无法读取。如果 process 因异常中断，尾部一条普通 closeFile 不一定有机会执行。|下一讲会学习异常传播和 finally，后面还会使用自动资源管理。把某些代码写进 final 方法，能防止子类重写这个方法，但不保证运行中所有语句无论如何都会执行。final 和 finally 分别解决不同问题。|设计抽象类时，先写出哪些初始资料应共同持有，哪些步骤确定，哪些需要变化。若以后出现异常风险，还要说明如何退出以及哪些资源必须清理。',
T(['声明','本例中的任务'],['private String name','每个对象独有的共享结构'],['public final void prepare()','子类不能重写总体流程'],['private void collect()','父类掌握这一步的做法'],['protected abstract void process()','具体类必须补齐的变化点']),
'把 prepare 声明为 final 能保证哪件事？','子类不能重新定义 prepare 的实现','它约束重写，不能替代针对失败情况的清理机制。','process 中断也绝对能执行末尾语句','运行时异常可能改变控制流程。','子类再也不能提供 process','final 放在 prepare，process 仍为抽象。','先确定 final 直接修饰哪个声明。')
],
[J(`FileProcessor a = new LogProcessor("studio.log");
FileProcessor b = new CsvProcessor("list.csv");
a.run();
b.run();`,'',processor.replace('    public abstract void process();',`    public abstract void process();
    public final void run() {
        openFile();
        process();
        closeFile();
    }`)+`
class LogProcessor extends FileProcessor {
    LogProcessor(String file) { super(file); }
    @Override
    public void process() { System.out.println("处理 日志 " + name()); }
}
class CsvProcessor extends FileProcessor {
    CsvProcessor(String file) { super(file); }
    @Override
    public void process() { System.out.println("处理 CSV " + name()); }
}`),'','打开 studio.log\n处理 日志 studio.log\n关闭 studio.log\n打开 list.csv\n处理 CSV list.csv\n关闭 list.csv',
[['a.run()','统一入口','调用者只需要发出运行请求，示例过程以文字模拟。'],['final void run','查顺序','父类明确规定打开、处理、关闭的正常路径。'],['class CsvProcessor','替换变化点','只为另一种文件提供不同的处理文字。']],
['这里连续处理两份文件，openFile 的方法体需要写几份？',['两份','一份','每次运行重新生成'],1,'公共操作写在父类中，使用不同实例各自保存的文件名。'],'在 openFile 开头加一个统一标记，观察两种文件是否都得到相同前缀。'],
['完成本例中的固定备餐流程。输入 P 表示 Pizza，S 表示 Salad。父类依次执行“准备食材”、具体加工、“上桌”。披萨中间打印“烘烤披萨”，沙拉打印“混合蔬菜”。连续处理两个订单。','两个以空格分隔的 P 或 S 标志。每份订单恰好三行，前一份完成后再做后一份。',
J(`for (int i = 0; i < 2; i++) {
    Meal order;
    if (in.next().equals("P")) order = new Pizza();
    else order = new Salad();
    order.prepare();
}`,'',meal.replace('        process();','        ⟦// 补上加工步骤¦process();⟧')+'\n'+pizza.replace('烘烤披萨','⟦披萨¦烘烤披萨⟧')+'\n'+salad.replace('混合蔬菜','⟦沙拉¦混合蔬菜⟧')),
[['P S','准备食材\n烘烤披萨\n上桌\n准备食材\n混合蔬菜\n上桌','不同订单'],['S P','准备食材\n混合蔬菜\n上桌\n准备食材\n烘烤披萨\n上桌','交换顺序'],['S S','准备食材\n混合蔬菜\n上桌\n准备食材\n混合蔬菜\n上桌','同样订单两次']],
['先在 Meal.prepare 中按顺序调用三个步骤。','Pizza.process 和 Salad.process 只打印中间的具体动作。','不要在子类中复制首尾或重写 final prepare。'],
['抽象类为什么可以有构造方法？',['可以直接 new 抽象类','创建具体子类时需要初始化共同状态','构造必须永远为空'],1,'父类的构造参与同一对象的初始化，即使父类本身不允许直接实例化。']],
['用 Meal 解释 public final、private 和 protected abstract 三种安排怎样从同一需求推导出来。','使用者需要一个公开入口，固定顺序要求它不能被重写，因此 prepare 使用 public final。首尾动作只在父类内使用，设为 private。中间动作待不同菜品补齐，使用 protected abstract。',['能分开共同约定与共同实现','能从抽象类调用具体子类行为','能为固定流程安排正确的可见性'],
[['抽象类里的方法必须全部抽象吗？','不需要。正是因为它也能安排字段、构造与具体方法，才适合复用共同的代码。'],['一个方法能同时写 abstract 和 final 吗？','在这里不行。抽象操作要求后续具体类型提供实现，而 final 又不允许继续重写这项方法。']]]
)

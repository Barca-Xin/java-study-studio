import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const movable=`interface SpeedControl {
    double speed();
    void changeSpeed(double speed);
}`
const car=`class Transport { }
class Cart extends Transport implements SpeedControl {
    private double speed;
    @Override
    public double speed() { return speed; }
    @Override
    public void changeSpeed(double speed) { this.speed = speed; }
}`
const edible='interface Inspectable { void inspect(); }'
const rabbit=`class Machine { }
class Rover extends Machine implements SpeedControl, Inspectable {
    private double speed;
    @Override
    public double speed() { return speed; }
    @Override
    public void changeSpeed(double v) { speed = v; }
    @Override
    public void inspect() { System.out.println("自检完成"); }
}`
const all=[movable,edible,car,rabbit].join('\n')
export default teach('6.3',40,'从本例的 Cart 和 Rover 推导出 SpeedControl。能保留原有父类、实现一个或多个接口，并通过同一个方法停止不同类型的对象。',
[
 ['接口 · Interface','用一个类型表达一组可以请求的操作。本节先用公开抽象方法声明，让不同类自行提供实现。','interface SpeedControl { double speed(); void changeSpeed(double speed); }'],
 ['实现 · implements','类使用 implements 声明自己承担哪些接口约定。具体类需要具备各项尚未实现的抽象操作。','class Cart extends Transport implements SpeedControl { ... }'],
 ['多个接口 · Multiple interfaces','一个类保留一个直接父类的同时，还可以在 implements 后面列出多个接口，用逗号分隔。','class Rover extends Machine implements SpeedControl, Inspectable { ... }']
],
[
C('快递车与机器人都能停下来，需要同一个父类吗',
'本例假设有一辆车和一台巡检机器人。快递车属于 Transport，机器人属于设备 Machine。现在程序只需要完成一件事，把某个可以移动的对象的速度设成零。为了共享这项要求，就让汽车继承设备或者让机器人继承交通工具，显然都不合适。|我们可以给这项能力单独起名 SpeedControl，意思是可移动。能接受速度查询 speed，也能通过 changeSpeed 调整速度的对象，可以让自己的类明确实现这个接口。|这样车和机器人原有的继承关系都保留下来。执行停止操作的代码只需要知道如何设速度，至于车怎样保存速度、机器人怎样改变速度，可以交给两种实现分别负责。',
T(['具体类型','直接父类','要提供的能力'],['Cart','Transport','SpeedControl'],['Rover','Machine','SpeedControl、Inspectable']),
'只要求把速度设为零，停止操作最需要依赖什么？','能够接收速度设置的 SpeedControl 接口','不会迫使所有移动对象都属于同一个具体类别。','只能接受 Cart','这样无法服务于机器人等其他可移动对象。','让所有设备都变成 Transport','会扭曲原来的类型关系。','从要调用的动作反推需要哪份约定。'),
R('把接口上的两项承诺写成实际方法',
'接口用 interface 声明。下面方法头没有 public，普通未写方法体的接口实例方法默认就是公开抽象的。它们规定参数与返回值，末尾用分号表示这里不提供具体实现。|Cart 使用 implements 表达承诺。它自己声明 double speed 字段，两个方法分别负责读取和修改。实现时写 public，才能保持接口要求的公开访问范围。~@Override~ 在这里同样能让编译器帮忙核对。|先把车交给一个 SpeedControl 变量，第一次读速度，再做一次修改。与抽象类一样，真正创建的是具体 Cart。',
J(`SpeedControl m = new Cart();
System.out.println(m.speed());
m.changeSpeed(12.5);
System.out.println(m.speed());`,'',movable+'\n'+car),
'0.0\n12.5','Cart 中的实例字段起初为 0.0，设置以后同一对象的查询显示 12.5。','接口没有给每辆车准备速度数据。实际保存它的是 Cart 的字段。','看真正被 new 的类，再找到它的 speed。'),
F('修复一次没有保存下来的速度变化',
'请让一辆车把每次收到的速度保存到本车字段。主程序会从输入读两个非负整数，连续调用两次，分别查询并输出本次速度。Java 会在调用时把整型速度扩大为 double。|初稿中同名参数自己给自己赋值，看上去实现了接口要求，实际状态却始终不变。请把写入目标明确为当前车的字段。这里保留原有的 Transport 父类与 SpeedControl 接口。',
car.replace('class Transport { }\n','').replace('this.speed = speed;','⟦speed = speed;¦this.speed = speed;⟧'),
[['20 0','20.0 0.0'],['5 7','5.0 7.0'],['0 8','0.0 8.0']],
'打开 changeSpeed 方法，左侧使用 this.speed，右侧仍然是调用者传入的形参。','编译器确认了方法的形状，运行两次才能验证它履行了保存速度的实际约定。',s=>J(`SpeedControl m = new Cart();
m.changeSpeed(in.nextInt());
double first = m.speed();
m.changeSpeed(in.nextInt());
System.out.println(first + " " + m.speed());`,'',movable+'\nclass Transport { }\n'+s),'只修改 Cart，输入两次设置的非负速度'),
C('一条实线与两条虚线分别表示什么',
'本例的类图把 Cart 指向 Transport 的关系画为实线，把 Cart 指向 SpeedControl 画为虚线，箭头都使用空心三角。实线表达类的继承，虚线表达类对接口约定的实现。Rover 也有自己的实线父类 Machine，又有两条虚线。|本例给 Rover 增加了 Inspectable 接口，在这里用一个简单的 inspect 方法演示第二种能力。我们只让它打印一条已完成自检。SpeedControl 不需要知道 inspect 如何工作，Inspectable 也不要求速度。|把图还原成 Java 时，若同时写 extends 与 implements，父类放在前面，接口列表接在后面。直接父类只有一个，接口列表可以有多个。',
P('class Cart extends Transport\n        implements SpeedControl { ... }','class Rover extends Machine\n        implements SpeedControl, Inspectable { ... }',['一个父类与一项接口','一个父类与两项接口']),
'Rover 同时实现两个接口，哪种声明顺序正确？','class Rover extends Machine implements SpeedControl, Inspectable','父类与接口用不同的关键字，接口间可以用逗号。','class Rover extends Machine, SpeedControl, Inspectable','普通类不能把接口塞到多个直接父类的位置。','class Rover implements Machine extends SpeedControl','Machine 在本例中是类，位置放反了。','从图里先找实线终点，再列出虚线终点。'),
R('同一台机器人，通过两种能力使用',
'接下来只创建一次 Rover，把同一引用分别赋给 SpeedControl 和 Inspectable 变量。第一份声明让调用者知道可以读写速度，第二份让调用者知道能够请求 inspect。这里两项职责共用一个接收者。|尽管目标对象相同，仍不能从 SpeedControl 变量直接写 m.inspect()，因为 SpeedControl 的声明中没有这一项操作。使用方式取决于手中的接口类型，实际执行的方法来自实现类。|下方先设置速度，再通过第二个入口输出一次文字，最后从最初的 Rover 变量检查速度。特意让 inspect 只记录动作，不修改速度。',
J(`Rover r = new Rover();
SpeedControl m = r;
Inspectable e = r;
m.changeSpeed(4.0);
e.inspect();
System.out.println(r.speed());
System.out.println(r == m);`,'',movable+'\n'+edible+'\n'+rabbit),
'自检完成\n4.0\ntrue','两份接口变量仍然指向同一台机器人。inspect 打印一条记录，并没有改变先前设置的速度。','首先实际产生输出的是 inspect，最后比较的两份引用没有再次 new。','沿着 m 追到 r 指向的对象，再检查 r.speed()。'),
F('一份停止指令处理两种实现',
'尝试把后面会用到的 halt 先写出来。一辆车和一台机器人各有自己的速度字段。主程序先把它们设置为输入值，只对指定的一方发出停止指令。|halt 收到一份 SpeedControl 引用，直接使用接口允许的 changeSpeed，将它设成 0.0。不要在方法里另建一辆车，也不必判断传入的是哪个实现类。|结果按汽车、机器人的顺序输出。若两边都归零，说明停止动作超出了指定范围。',
`static void halt(SpeedControl m) {
    ⟦new Cart().changeSpeed(0.0);¦m.changeSpeed(0.0);⟧
}`,
[['12 5 C','0.0 5.0'],['8 3 R','8.0 0.0'],['0 1 R','0.0 0.0']],
'需要修改的是刚传入的目标 m。使用同一条 m.changeSpeed(0.0) 即可。','接口只要求对象能接收调速请求，真正修改哪一份状态由传来的引用决定。',s=>J(`Cart c = new Cart();
Rover r = new Rover();
c.changeSpeed(in.nextInt());
r.changeSpeed(in.nextInt());
if (in.next().equals("C")) halt(c);
else halt(r);
System.out.println(c.speed() + " " + r.speed());`,s,all),'输入车速、机器人速度与 C 或 R，只停止选中的目标'),
C('实现接口时，必须补齐哪些内容',
'不能直接用 ~new SpeedControl()~ 创造一个只有约定的接口实例。可以创建一个具体的 Cart，再让 SpeedControl 变量接住它。如果一个类还缺少必须的抽象方法实现，可以先保留为抽象类，再让未来的具体子类补齐。已有可继承的合适实现时，也无需重复手写。|接口还可以声明常量，例如 ~double STOPPED = 0.0;~。接口中的字段隐含 public static final，不能借它为每辆车单独保存会变化的 speed。真正的速度仍应放在具体对象的字段里。|目前先学会最普通的公开抽象操作。下一节会介绍接口里还能写哪些带方法体的成员，以及不同 JDK 的支持范围。',
T(['需求','适合放在哪里'],['每个移动对象都要能查询速度','SpeedControl 中的 speed 声明'],['当前这辆车的实际速度','Cart 的实例字段'],['共同认可的静止速度常量','接口常量或合适的公共常量'],['具体怎样更新车辆速度','Cart 的 changeSpeed 实现']),
'如果一个普通具体类 implements SpeedControl，却缺少所需的 changeSpeed 实现且未能继承到它，结果如何？','编译失败，需要补齐实现或让类保持抽象','声明承担接口约定后，具体类需要实际提供所需能力。','运行时自动生成字段和方法','编译器不会替实现类猜业务规则。','只要存在 speed 就会自动配对','两个方法分别是独立的要求。','逐项核对接口列表与类里实际可用的实现。')
],
[J(`Cart c = new Cart();
Rover r = new Rover();
c.changeSpeed(60);
r.changeSpeed(8);
System.out.println(c.speed() + " " + r.speed());
halt(c);
System.out.println(c.speed() + " " + r.speed());
halt(r);
System.out.println(c.speed() + " " + r.speed());`,'static void halt(SpeedControl m) { m.changeSpeed(0.0); }',all),'','60.0 8.0\n0.0 8.0\n0.0 0.0',
[['halt(c)','第一次停止','接口参数接收汽车引用，汽车的速度降为零。'],['halt(r)','第二次停止','同一方法这次收到机器人的引用。'],['class Rover','两份约定','保留 Machine 父类，并分别实现 SpeedControl 与 Inspectable。']],
['如果去掉 halt(c)，但仍然停止 r，最后一行是什么？',['0.0 0.0','60.0 0.0','0.0 8.0'],1,'两类对象并没有共享一个速度字段。'],'把两条停止指令调换，观察哪一行受到影响。再通过 Inspectable e = r 调用 inspect，确认它属于另一项能力。'],
['用一个接收 SpeedControl 的方法把指定对象的速度减为原来的一半。主程序会先处理汽车，再处理机器人，分别显示调整后两者的速度。奇数速度也要保留半个单位。','输入两个 0 到 100 的整数，依次为车速与机器人速度。输出两行，每行先车后兔，以一个空格分隔。',
J(`SpeedControl c = new Cart();
SpeedControl r = new Rover();
c.changeSpeed(in.nextInt());
r.changeSpeed(in.nextInt());
slow(c);
System.out.println(c.speed() + " " + r.speed());
slow(r);
System.out.println(c.speed() + " " + r.speed());`,`static void slow(SpeedControl m) {
    double old = ⟦0.0¦m.speed()⟧;
    ⟦// 写回一半的速度¦m.changeSpeed(old / 2.0);⟧
}`,all),
[['11 7','5.5 7.0\n5.5 3.5','每次只修改一个目标'],['60 8','30.0 8.0\n30.0 4.0','整除速度'],['0 3','0.0 3.0\n0.0 1.5','零速不受影响'],['1 0','0.5 0.0\n0.5 0.0','半个单位']],
['方法能使用 SpeedControl 声明的两个操作，无需区分 Cart 和 Rover。','用 m.speed() 取到真实旧值。','通过 m.changeSpeed(old / 2.0) 修改当前对象，不要用 new 创建别的实例。'],
['一个类有了直接父类，还可以实现几个接口？',['不能再实现','可以实现多个相容的接口','只能实现一个'],1,'类的单继承限制和接口的多实现机制可以同时成立。']],
['为什么 Cart 和 Rover 无须改变原有父类，也能被同一条停止指令处理？','两类各自实现 SpeedControl，承诺提供公开的速度设置与查询。停止方法只要求参数具备这项约定，收到哪份对象引用，就通过它调用相应的具体实现。',['能还原类图中实线与虚线','能用 public 实现接口方法','能用一个接口参数操作不同对象'],
[['只写出同名方法，忘了 implements SpeedControl 可以直接赋给 SpeedControl 吗？','如果没有通过其他父类或接口建立这份实现关系，仅仅方法名和形状碰巧相同还不够。'],['接口也有成员变量，是不是可以用来存每辆车的速度？','这里的接口字段是公开静态常量。需要为每个对象分别改变的 speed 应放在实现类的实例字段中。']]]
)

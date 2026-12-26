import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const movable=`interface SpeedControl {
    double speed();
    void changeSpeed(double speed);
}`
const rabbit=`interface Inspectable { void inspect(); }
class Machine { }
class Rover extends Machine implements SpeedControl, Inspectable {
    private double speed;
    public double speed() { return speed; }
    public void changeSpeed(double v) { speed = v; }
    public void inspect() { System.out.println("已完成自检"); }
}`
const car=`class Transport { }
class Cart extends Transport implements SpeedControl {
    private double speed;
    public double speed() { return speed; }
    public void changeSpeed(double v) { speed = v; }
}
class ExpressCart extends Cart { }`
const all=[movable,car,rabbit].join('\n')
const stop='static void halt(SpeedControl m) { m.changeSpeed(0.0); }'
export default teach('6.5',37,'按要求区分接口的实现方和使用方。能把 Cart、ExpressCart 和 Rover 传入同一个 SpeedControl 入口，知道为什么 Transport 不会自动成为 SpeedControl，并能用小型替代对象验证调用方。',
[
 ['实现方 · Implementation','声明 implements 并提供约定行为的一方。怎样保存状态、怎样完成操作，可以由具体类型决定。','class Cart implements SpeedControl { ... }'],
 ['使用方 · Client','根据接口约定发出调用的代码。只接收 SpeedControl 时，无须了解对象的具体字段和实现来源。','void halt(SpeedControl m) { m.changeSpeed(0.0); }'],
 ['行为约定 · Contract','除了方法名、参数与返回类型，还包含调用者可以依赖的含义，例如设置 0 表示停止，单位需要双方事先说清。','SpeedControl m = new ExpressCart();']
],
[
C('假如两个人同时开发，先约定什么',
'本例把程序分成两边。一边负责写 Cart 和 Rover，另一边负责让所有可移动对象停止。后一边不必等到所有车型和设备的代码都写完才开始，只要事先约定如何设置速度。|接口写明 ~void changeSpeed(double newSpeed)~ 和 ~double speed()~。还要用文字说明 0 表示停止，什么数值有效，采用什么单位。方法头能够让编译器核对类型和参数，数字的业务含义仍要双方约定。|这种对外提供的操作构成两方之间使用的应用程序编程接口，也就是 API。这里的接口在同一个本地 Java 程序里就能使用，不需要联网。',
T(['使用方要知道','实现方自己决定'],['怎样请求停止','内部用哪个字段保存速度'],['查询结果的单位','是否先换算再存储'],['参数不符合要求时会怎样','校验写在哪个内部方法']),
'如果实现方把字段 speed 改名为 velocity，但公开操作及含义完全不变，规范使用方需要改哪里？','通常无需修改','它只依赖双方说好的方法和行为。','把所有 m.changeSpeed 改成 m.velocity','字段名不是这份接口的公开约定。','必须知道新字段的实际地址','调用方只需要得到可用的对象引用。','查一查停止方法内部有没有直接写过实现方的字段名。'),
R('同一对象换一份接口声明',
'本例把 Rover 交给 Inspectable 变量。这个变量可以请求 inspect，虽然创建时实际类型是 Rover。现在让原来的 Rover 引用也能作为 SpeedControl 使用。从两份接口变量发出的请求都由同一个对象接收。|本例让 inspect 用一条输出记录处理动作，让 changeSpeed 改变速度字段。先把速度设为 3.5，再通过另一接口做记录，最后让统一的停止方法将它设为 0。|请按实际产生输出的先后写三行。注意 changeSpeed 本身只改状态，不会自动打印一个数字。',
J(`Rover r = new Rover();
Inspectable e = r;
SpeedControl m = r;
m.changeSpeed(3.5);
e.inspect();
System.out.println(r.speed());
halt(m);
System.out.println(r.speed());`,stop,movable+'\n'+rabbit),
'已完成自检\n3.5\n0.0','接口变量 e、m 与 r 都指向同一个对象。inspect 先打印，随后查询停止前后的速度。','先看到已完成自检，停止前为 3.5，停止后才为 0.0。','只在实际的 println 旁标注输出。'),
F('把一条错误绑定到汽车的命令改成通用操作',
'我们要验证 halt 对任何传入的实现都有效。主程序故意传入一辆 ExpressCart 或一只 Rover，事先设置一个非零速度。|初稿内部新建了一辆 Cart，再让它停下。这条命令能编译，也确实让一辆车处于停止状态，却没有完成使用者交付的任务。请把调用目标改成形参实际指向的那一份对象。下面的两个测试会分别覆盖两个分支。',
`static void halt(SpeedControl target) {
    ⟦SpeedControl other = new Cart();
    other.changeSpeed(0.0);¦target.changeSpeed(0.0);⟧
}`,
[['T 30','0.0'],['R 5','0.0'],['R 0','0.0']],
'调用者把目标交给了 target，使用它已有的 changeSpeed，不需要 new 其他对象。','方法只依赖接口，目标从调用者传入。切换实现类不会影响停止命令。',s=>J(`SpeedControl target;
if (in.next().equals("T")) target = new ExpressCart();
else target = new Rover();
target.changeSpeed(in.nextInt());
halt(target);
System.out.println(target.speed());`,s,all),'输入 T 选加急配送车或 R 选机器人，再输入初速度'),
C('ExpressCart 没写 implements，为什么仍然可以',
'本例把 Cart 声明为 ~extends Transport implements SpeedControl~，再让 ExpressCart 继承 Cart。ExpressCart 本身不用重复写 implements，就已经是 SpeedControl 的一种实现。它可以沿用汽车的公开速度方法，也可以在符合规则时重写。|这个方向不能反过来推。Cart 主动承担了接口约定，不能由此断定它的父类 Transport 也承担了这份约定。主程序若拿到普通 Transport 对象，不能直接把它交给只接受 SpeedControl 的入口。|有时其他类也恰好写了同样名字和签名的两个方法。若没有直接声明实现关系，也没有从祖先取得这份接口关系，Java 不会只凭长得像就自动把它当作 SpeedControl。',
T(['类型声明','本例能否作为 SpeedControl'],['class Transport { }','不能'],['class Cart extends Transport implements SpeedControl','可以，明确实现'],['class ExpressCart extends Cart','可以，从父类取得'],['class Rover extends Machine implements SpeedControl, Inspectable','可以，明确实现']),
'下面哪句在给定的声明下会被编译器拒绝？','SpeedControl m = new Transport();','这里的 Transport 没有声明实现这份接口。','SpeedControl m = new ExpressCart();','ExpressCart 从 Cart 取得了接口关系。','SpeedControl m = new Cart();','Cart 明确实现了 SpeedControl。','从具体类沿父类方向检查是否已经建立接口关系。'),
R('使用者只管相同单位，内部可以换一种保存方式',
'假设所有调用者约定速度按米每秒传入、也按米每秒取回。Cart 内部直接保存传入的 double。另一个设备 Meter 为了配合自己的传感器，将数值换成厘米每秒保存。|Meter 实现 changeSpeed 时乘以 100，在 speed 中除以 100。对外仍然提供原来约定的单位，调用者可以用完全相同的代码设置、查询和停止。|如果只实现 setter 里的换算而忘了 getter，程序仍可编译，但读回的数会大一百倍。下面先比较设置后的查询，再看停止有没有同样生效。',
J(`SpeedControl a = new Cart();
SpeedControl b = new Meter();
a.changeSpeed(2.5);
b.changeSpeed(2.5);
System.out.println(a.speed() + " " + b.speed());
halt(b);
System.out.println(a.speed() + " " + b.speed());`,stop,movable+'\n'+car+`
class Meter implements SpeedControl {
    private double centimeters;
    public void changeSpeed(double v) { centimeters = 100 * v; }
    public double speed() { return centimeters / 100; }
}`),
'2.5 2.5\n2.5 0.0','两种内部表示都按相同单位回答查询。停止命令只收到了 b，a 保持原值。','250 是设备内部的厘米数，公开查询已换回米每秒。','把输入 2.5 沿着乘 100、除 100 完整走一遍。'),
F('用一个记录调用次数的替代对象做验证',
'在真实设备尚未准备好时，我们可以写一个小型实现，记录每次 changeSpeed 的参数和被调用的次数。这个用于观察使用者行为的类叫 Probe。它实现同一接口，就可以交给原来的控制方法。|本题要求控制方法只在速度不为零时发一次停止指令。若原来已经停下，则不重复发送。每组输入最后输出实际速度与收到的设置次数。Probe 的构造直接准备初值，不计入设置次数。|这次只检查最终速度还不够，必须连是否多发过指令一起核对。',
`static void stopIfMoving(SpeedControl m) {
    ⟦m.changeSpeed(0);¦if (m.speed() != 0.0) m.changeSpeed(0.0);⟧
}`,
[['0','0.0 0'],['5','0.0 1'],['10','0.0 1']],
'先用 speed() 查询。这个模型里 0.0 是明确设置的静止标记，已经为零就跳过写入。','替代对象让我们看到最终状态之外的动作次数。控制方法仍只依赖 SpeedControl。',s=>J(`Probe p = new Probe(in.nextInt());
stopIfMoving(p);
System.out.println(p.speed() + " " + p.calls);`,s,movable+`
class Probe implements SpeedControl {
    private double speed;
    int calls;
    Probe(double n) { speed = n; }
    public double speed() { return speed; }
    public void changeSpeed(double v) { calls++; speed = v; }
}`),'补全 stopIfMoving，输出停止后的速度和实际设置次数'),
C('为使用者选择刚好够用的类型',
'一个接收 SpeedControl 的 halt，正常实现只关心速度能否被设成 0。如果它内部先把所有目标强制转成 Cart，接口看起来能接收机器人，实际传入机器人却会在运行时失败。这样使用者就偷偷依赖了某个具体实现。|相反，有的任务确实需要一辆车的车牌照，这就不是所有 SpeedControl 都保证提供的能力。应当把参数设计成能表达这项需求的类型，或者再定义更合适的接口。|复查一份接口设计时，分别从使用方和实现方读一次。能否只靠约定完成动作？能否在不改变调用代码时换入另一个符合约定的类型？',
P('void halt(SpeedControl m) {\n    m.changeSpeed(0.0);\n}','void halt(SpeedControl m) {\n    Cart c = (Cart) m;\n    c.changeSpeed(0.0);\n}',['只依赖公开约定','额外假设它必须是一辆车']),
'哪一种测试最容易暴露右边方法对 Cart 的额外依赖？','传入一份 Rover 实例','它是 SpeedControl，却不是 Cart。','只重复测试汽车','这些对象恰好都符合隐藏的假设。','把汽车初始速度改成 0','仍然没有换到另一个实现分支。','想出一个遵守接口要求、却不属于汽车的实现。')
],
[J(`SpeedControl a = new ExpressCart();
SpeedControl b = new Rover();
a.changeSpeed(30.0);
b.changeSpeed(5.0);
halt(a);
System.out.println(a.speed() + " " + b.speed());
halt(b);
System.out.println(a.speed() + " " + b.speed());`,stop,all),'','0.0 5.0\n0.0 0.0',
[['new ExpressCart','继承到的能力','ExpressCart 没有重复声明 implements，Cart 已经提供这份关系。'],['halt(a)','传具体目标','同一个公共入口先让加急配送车停止。'],['halt(b)','切换另一种实现','机器人通过自己的方法修改自己的速度。']],
['若把第一行换成 SpeedControl a = new Transport()，代码还能编译吗？',['能，所有交通工具都自动可移动','不能，本例 Transport 没有这份实现关系','只有速度为零时可以'],1,'实现关系由 Cart 提供，父类 Transport 不会反过来取得它。'],'在 ExpressCart 里重写 speed，让它调用 super.speed() 并记录一次查询。观察控制方法需要修改哪些代码。'],
['通过同一个 SpeedControl 参数实现速度上限控制。目标速度大于 limit 时才调低到 limit，已经不超过上限则保持。主程序给出租快递车与机器人依次执行同一方法，输出调整后的速度。','输入汽车速度、机器人速度、速度上限，都是 0 到 100 的整数。输出一行两个 double，先汽车后机器人。',
J(`SpeedControl a = new ExpressCart(), b = new Rover();
a.changeSpeed(in.nextInt());
b.changeSpeed(in.nextInt());
double limit = in.nextInt();
cap(a, limit);
cap(b, limit);
System.out.println(a.speed() + " " + b.speed());`,`static void cap(SpeedControl m, double limit) {
    if (⟦m.speed() < limit¦m.speed() > limit⟧) {
        m.changeSpeed(⟦0¦limit⟧);
    }
}`,all),
[['60 5 20','20.0 5.0','只降低超限汽车'],['1 7 3','1.0 3.0','另一类对象超限'],['8 8 8','8.0 8.0','恰好等于限制'],['7 4 0','0.0 0.0','零上限同时停止'],['2 3 10','2.0 3.0','不能把低速对象加到上限']],
['只使用 m 的速度接口，无须知道具体是车还是机器人。','当 m.speed() 严格大于 limit 时才需要调整。','把 limit 传给 changeSpeed，不能一律调成零。'],
['class ExpressCart extends Cart，Cart implements SpeedControl。为什么 ExpressCart 也能传给 halt？',['它沿父类关系取得接口能力','它的名字包含字母 T','Java 根据速度猜类型'],0,'Cart 已提供相应的类型关系和方法，子类可以沿用它们。']],
['若今天实现一套新的可移动设备，怎样在不改停止方法的情况下把它接进来？','让新类直接或经父类实现 SpeedControl，把公开速度方法按相同的单位和停止语义实现。调用者接收接口引用，直接调用目标的 changeSpeed 就能处理新设备。',['能从调用方式写出接口约定','能判断父类与子类是否有实现关系','能用替代对象验证指令次数'],
[['写完接口，两边就永远不必沟通了吗？','仍然要约定参数范围、单位、无效输入和失败时怎样处理。接口能稳定很多合作细节，无法自动决定全部语义。'],['什么时候不该一律用最一般的接口？','若任务确实需要接口中没有的操作，就应重新检查参数类型或拆分职责。不要让方法声明看似通用，内部却只接受某一种实现。']]]
)

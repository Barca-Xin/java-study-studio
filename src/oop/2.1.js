import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const gate=`class AutoGate {
    boolean open = false;
    void openDoor() { open = true; }
    void closeDoor() { open = false; }
    boolean isOpen() { return open; }
}`
const picker=`class Picker {
    int fetched = 0;
    void fetch() { fetched++; }
    int count() { return fetched; }
}`
export default teach('2.1',32,'通过自动门与分拣机器人的协作，区分状态与行为。能指出一次方法调用由谁接收、改变了哪一份数据，并尝试把一个动作交还给对象。',
[
 ['状态 · State','在这个时刻，一个对象记录了哪些信息。状态通常由它的实例变量保存。','boolean open = false;'],
 ['行为 · Behavior','对象能够完成的一项操作，常用方法描述。一次操作可以改变状态，也可以只回答问题。','void openDoor() { open = true; }'],
 ['调用 · Method call','请求某个对象执行一段已定义的操作。点号左边指明接收请求的对象。','gate.openDoor();']
],
[
C('把示例中的三步操作换一个角度看',
'模拟一个仓库的收货过程。自动门接到指令后开启，巡检车确认通道畅通再进入，关门后把车辆位置记在系统中。按步骤分解问题时，我们首先关心要做几件事、顺序如何、哪些步骤需满足条件。第一讲的顺序、分支和循环仍然很有用。|现在多问两个问题。谁知道门有没有开？谁负责记录巡检车的位置？门的状态可以由自动门自己保存，车辆则自己记录是否已驶入仓库。程序可以依次请求它们完成各自的动作。|这就是从操作步骤转向对象协作的一种方法。原来的先后关系还在，只是我们也开始为状态和操作安排明确的归属。',
D('把动作交给谁',['先开门','gate.openDoor();','仓库的门打开了','自动门知道怎样把自己的门改成打开状态。'],['驶入','cart.enter(gate);','巡检车检查门是否打开','巡检车接收请求，并向自动门询问状态。'],['再关门','gate.closeDoor();','门关闭，位置保留','这次改变的是门，已经驶入的巡检车不会自动驶离。']),
'若要查询仓库的门开着没有，最自然的是向谁询问？','保存这扇门状态的自动门对象','信息由它管理，其他对象可以通过方法询问。','任何刚创建的另一个自动门','另一台设备有自己的门。','只看主程序调用了几次方法','调用次数无法说明最后一次是开还是关。','先找这项信息属于谁。'),
R('把第一次调用前后放在一起看',
'先读下方的主方法 main。~new AutoGate()~ 创建一套具体的自动门，变量 box 让主程序能找到它。可以暂时把这句读作“准备好一套叫 box 的自动门”。|再读下面的 AutoGate 类。这里有一条保存状态的声明 open 和两项行为。~isOpen()~ 把此刻的状态交给询问者，~openDoor()~ 把状态改为真。写在类里的方法不会因为排在文件下方就自动顺序执行，只有被调用时方法体才开始工作。|两条输出问的是同一套自动门。中间的调用没有打印文字，但它决定了下一条输出会看到什么。',
J(`AutoGate box = new AutoGate();
System.out.println(box.isOpen());
box.openDoor();
System.out.println(box.isOpen());`,'',gate),
'false\ntrue','门最初关闭。第一次查询只读取，随后开门方法改变了 open，第二次查询读出 true。','中间一次调用改了对象的状态，方法本身没有额外输出。','在 main 中按顺序走，遇到调用再去类里找对应的方法体。'),
F('补上关闭动作，看原有查询能否复用',
'试着添加关门行为。右边的主程序已经创建自动门，先调用开门，再调用关门，最后查询一次。请让最后的查询得到关闭状态。|方法名前的 void 表示这个动作不交回一个供调用者使用的结果。它仍然能修改对象里保存的值。方法体里的语句会在每次调用时执行。不要为了通过而让 isOpen 永远回答 false，主程序也会核对中间的状态。',
`class AutoGate {
    boolean open = false;
    void openDoor() { open = true; }
    void closeDoor() { ⟦open = true;¦open = false;⟧ }
    boolean isOpen() { return open; }
}`,
[['1','true\nfalse'],['0','false\nfalse']],
'关门动作只需要把这套自动门的 open 改成 false。请保留 isOpen 的读取逻辑。','同一个查询方法可以用于操作前、操作后。读到什么由对象此刻保存的状态决定。',s=>J(`AutoGate box = new AutoGate();
if (in.nextInt() == 1) box.openDoor();
System.out.println(box.isOpen());
box.closeDoor();
System.out.println(box.isOpen());`,'',s),'只修改 AutoGate 中的关门动作，输入 1 表示先开门，0 表示保持原状'),
C('从 Picker 中找出属性和动作',
'再看一个分拣机器人的例子。型号、名称、电量和本班次的取物次数都能记录成值。取物、归位、补充电量则各是一项操作。区分时可以分别尝试问“它现在是什么情况”和“它能做什么”。|模型只需要覆盖当前任务关心的部分。若程序的目的只是记录哪台机器人完成了几次取物，名字和次数就有用了。此时可以让 fetch 每调用一次都把计数增加一。没有用到的颜色完全可以以后再加。|有的操作只回答一个问题。例如 getName 把已有名字交给调用者，这也是行为，即使没有改动任何字段。注意字段名和读取它的方法名往往很像。',
T(['关心的内容','怎样表达','含义'],['名字','String name','保存文字'],['已完成次数','int fetched','保存整数'],['完成取物','void fetch()','改变次数'],['查询次数','int count()','交回此刻的数']),
'如果任务是记录某台机器人已经取物几次，哪项属于要长期保存的状态？','已经完成的次数','每次动作完成后都需要保留新值。','执行一次 fetch()','这是一次动作。','问一次 count()','这是读取信息的动作。','想想下一次调用时需要记得什么。'),
R('同一种对象，能有两份不同的记录',
'下面只写了一份 Picker 的定义，却使用两次 new 创建了两台机器人。第一台接到两次取物请求，第二台只接到一次。请留意每个点号左边写的是哪个变量。|在类中，fetched 没有 static。每个具体的 Picker 都有自己的这项记录。当 first 调用 fetch 时，方法体修改的是 first 对应对象的记录。换成 second 调用，同一段方法体就处理另一份记录。|类中只需要写一次更新规则。新建第三个对象时，它仍会从自己的初值开始。',
J(`Picker first = new Picker();
Picker second = new Picker();
first.fetch();
second.fetch();
first.fetch();
System.out.println(first.count() + " " + second.count());`,'',picker),
'2 1','沿着每次调用的接收者分别计数，first 累计 2 次，second 累计 1 次。','不要把两台机器人的次数混成一份，也不要把最后一次调用覆盖到两份记录上。','为 first 和 second 各画一个起点为 0 的格子。'),
F('让对象负责保存剩余容量',
'把分配责任的思路用在计数器上。每次调用 addOne 都代表收到一条登记，最多保留三条。程序会先创建一个 Counter，再根据输入重复调用，最后用 size 读取已经接收的条数。|规则应该放在接收登记的那个方法中，这样无论谁来调用 addOne，都有相同的容量约束。不要为了特定输入在主程序里打印一个写死的数。|在本课我们沿用最简单的类定义，后面会学怎样让外部必须通过指定方法来修改数据。',
`class Counter {
    int count = 0;
    void addOne() {
        ⟦count++;¦if (count < 3) count++;⟧
    }
    int size() { return count; }
}`,
[['5','3'],['0','0'],['2','2'],['3','3']],
'增加前先问 count 是否仍小于 3。达到 3 时不再改变。','调用者只需发出登记请求，容量规则集中在一个地方。相同规则可以供多个独立的计数器使用。',s=>J(`Counter c = new Counter();
int n = in.nextInt();
for (int i = 0; i < n; i++) c.addOne();
System.out.println(c.size());`,'',s),'补全 Counter 的 addOne，输入表示登记次数'),
C('为什么值得把信息和操作放在一起',
'假设登记上限现在从三条变成五条。如果每个调用者都各写一次上限判断，改规则时容易漏掉某个位置。把登记集中在 addOne 中，就有一个明确的地方可以修改和测试。这体现了模块化的价值。|当外部只需要知道怎样请求登记、怎样询问数量，内部用一个数还是以后改成一张列表，就可以尽量少影响调用方。这是信息隐藏要解决的问题。访问限制会在第三讲具体实现。|同一个定义能够创建多份互不混淆的记录，也能在其他程序里继续使用。要做到这一点，方法的职责应当清楚，避免让一个对象承担所有事情。',
P('a.addOne();\nb.addOne();\nSystem.out.println(a.size());','if (a.count < 3) a.count++;\nif (b.count < 3) b.count++;',['规则在对象内','多个地方重复写规则']),
'如果以后允许登记五条，哪种安排最便于统一修改？','把容量检查集中在 addOne 中','调用者不必逐个重写条件。','在每个调用位置都保存一份限制','容易出现有的地方忘记更新。','把每个对象的 count 固定为 5','这会破坏对实际登记次数的记录。','找出到底有多少处保存着相同的规则。')
],
[J(`AutoGate gate = new AutoGate();
Cart cart = new Cart();
cart.enter(gate);
System.out.println(cart.inside);
gate.openDoor();
cart.enter(gate);
gate.closeDoor();
System.out.println(cart.inside + " " + gate.isOpen());`,'',gate+`
class Cart {
    boolean inside = false;
    void enter(AutoGate box) {
        if (box.isOpen()) inside = true;
    }
}`),'','false\ntrue false',
[['cart.enter','第一次请求','门还没有打开，巡检车的位置保持原样。'],['gate.openDoor','改变条件','再次请求时可以通过门的状态检查。'],['gate.closeDoor','分别看两个对象','关门只改门的状态，巡检车仍在里面。']],
['第一次 enter 为什么没有改变 inside？',['因为没有创建巡检车','因为通道当时尚未开启','因为所有方法只能调用一次'],1,'enter 先通过 box.isOpen() 检查，不满足就保持原值。'],'把第二次 enter 移到关门以后。两次请求都发生在门关着的时候，预测最终状态。'],
['分别记录两台机器人完成的取物次数。输入两个次数，主程序已按次数调用 fetch。请在 Picker 中让每次取物都留下记录，最后按第一台、第二台的顺序输出各自的次数。','两个 0 到 50 的整数。输出一行，两个数之间一个空格。',
J(`int a = in.nextInt(), b = in.nextInt();
Picker first = new Picker();
Picker second = new Picker();
for (int i = 0; i < a; i++) first.fetch();
for (int i = 0; i < b; i++) second.fetch();
System.out.println(first.count() + " " + second.count());`,'',`class Picker {
    int fetched = 0;
    void fetch() { ⟦fetched = 1;¦fetched++;⟧ }
    int count() { return ⟦0¦fetched⟧; }
}`),
[['2 1','2 1','同一类的两份记录'],['0 3','0 3','只有第二台执行'],['4 0','4 0','只有第一台执行'],['0 0','0 0','没有收到请求'],['5 5','5 5','相同次数也要分别记录']],
['找出能在多次调用之间保留的字段。','fetch 被调用一次就让 fetched 在原值上增加一。','count 只读取并 return fetched，不要把计数清空。'],
['为什么只写一个 Picker 类就能让两台机器人分别计数？',['每次调用都会重写类','两次 new 得到两个对象，各有自己的实例字段','两个变量名的长度不同'],1,'方法的定义可以复用，每个对象保有自己的状态。']],
['用自动门和巡检车解释“对象之间通过方法调用协作”。','主程序请求自动门开门，再请求巡检车进入。巡检车先询问指定的自动门是否开启，根据结果改变自己的位置。两者各自管理相关状态，主程序安排调用顺序。',['能区分状态和行为','能沿点号找到动作的接收者','能说出集中管理规则有什么用'],
[['以后是不是不用写条件和循环了？','它们仍然用来实现方法内部的动作，也可以在 main 中控制一组调用。面向对象帮助组织这些代码。'],['一个对象必须拥有很多字段吗？','取决于任务需要。先找出必须保留的信息和有清楚用途的操作，再考虑是否需要扩充。']]]
)

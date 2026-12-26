import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const lamp=`class Lamp {
    private String name;
    private int level;
    Lamp(String name, int level) {
        this.name = name;
        this.level = level;
    }
    String getName() { return name; }
    int getLevel() { return level; }
    void setLevel(int level) { this.level = level; }
    String label() { return name + " " + level; }
}`
const methods=`void testLevel(int value) {
    value += 10;
}
void trySpare(Lamp lamp) {
    lamp = new Lamp("排练", 10);
    lamp.setLevel(100);
}
void raise(Lamp lamp) {
    lamp.setLevel(70);
}`
export default teach('2.8',45,'在舞台灯光调试中跟踪三次方法调用。分清复制整数、改写局部引用和通过引用修改对象字段，能够决定怎样安全地保存一次独立的备份。',
[
 ['按值传递 · Pass by value','方法调用先计算实参，把得到的值交给这一次的形参。复制引用值时，不会自动复制它找到的对象。','board.testLevel(target);'],
 ['别名 · Alias','不同变量可以保存指向同一个对象的引用值，沿任一条引用读取这份对象的状态都能看到最近一次修改。','Lamp secondView = front;'],
 ['重新赋值 · Reassignment','把新值写入左边的变量。若左边是局部形参，改写它不会替调用者改写同名或不同名的变量。','lamp = new Lamp("排练", 10);'],
 ['对象状态 · Object state','亮度是灯本身保存的字段。调用 setLevel 沿当前引用修改实际目标，其他指向这盏灯的引用也能看到。','lamp.setLevel(70);']
],
[
C('一次排练，两盏灯和三种调试动作',
'排练前调光师写下一个目标值 35。舞台前灯的亮度为 20，背景灯的亮度为 50。现在他要回答三个问题。把目标值交给一个方法试算，会改变原来的记录吗？在方法里临时换成一盏排练灯，调用者还能找到自己的前灯吗？直接调高背景灯，外面的控制台能看到新亮度吗？|把下方演示从头走一次。左边是每次方法调用临时拥有的变量。右边是灯对象，各自保存名称和亮度。甲和乙只是用来辨认对象的代号，两条箭头指向同一代号，就能找到同一盏灯。|遇到赋值先读左侧，确定它写进了哪一个变量。遇到点号则从接收者出发，沿引用找到真正工作的对象。先掌握这两个动作，再预测每次方法返回后会留下什么。',
T(['入口变量','起始状态','用途'],['target','35','调光师记下的目标'],['front','甲 · 前灯 20','照明人物'],['back','乙 · 背景灯 50','照明背景']),
'若要从外面看见背景灯的亮度发生变化，哪一条动作最直接？','沿着 back 调用它的 setLevel','写入位置在背景灯自己的字段中。','在方法里把形参改为 70','形参保存的整数有单独的存储位置。','另外创建一盏亮度为 70 的灯','新灯有独立的字段，原背景灯仍然保留自己的值。','先找亮度这个字段究竟属于谁。'),
R('先单独追踪目标亮度这个整数',
'主方法保存 target，调用 testLevel 时，程序先计算 target 这个表达式的值，得到 35。新的局部形参 value 也从 35 起步。值相同不表示两个名字对应同一个存储位置。|试算方法把 value 增加 10，打印临时目标。方法返回以后，这份临时变量已经结束使用，控制台再读 target，找到的是 main 原有的那一格。|假如写完试算就认为原目标也变了，可以在入口加一条打印来检查。这个办法不依赖你对变量名的猜测，尤其适合方法里和方法外恰巧起了相同名字的情形。',
J(`Main board = new Main();
int target = 35;
board.testLevel(target);
System.out.println("原目标 " + target);`,`void testLevel(int value) {
    value += 10;
    System.out.println("试算 " + value);
}`),
'试算 45\n原目标 35','35 被复制给 value，增加 10 的动作只改了这次方法内部的值。入口的 target 没有再次被赋值。','两次打印的变量名字不同，请按所在的调用层分别追踪。','用纸画出两个都装着 35 的格子，只擦掉其中标为 value 的那一格再填写。'),
F('确实需要新目标时，怎样拿到它',
'排练主管决定采用修正后的亮度。规则为原目标加上差值，但不能低于 0 或高于 100。方法可以把一次计算的结果交回来，再由调用者决定是否写回自己的目标记录。|主程序已经写好 target = board.adjusted(target, change)。赋值右边先执行这个方法，等到 return 交回一个整数，左边的 target 才得到更新。请在方法中完成上下限检查。|用一个正差值、一个负差值和恰好不需要限制的情形分别验证。不要在方法里额外打印，外层已经安排了输出。',
`int adjusted(int oldLevel, int change) {
    int next = oldLevel + change;
    ⟦return oldLevel;¦if (next < 0) return 0;
    if (next > 100) return 100;
    return next;⟧
}`,
[['35 10','45'],['10 -30','0'],['95 9','100'],['88 0','88']],
'每次 return 都会结束这次方法。先处理两种超出范围的情况，再返回正常的 next。','这里改变入口记录的关键在于调用者接住了方法交出的值。进入方法时，两份整数仍各自按值传递。',s=>J(`Main board = new Main();
int target = in.nextInt(), change = in.nextInt();
target = board.adjusted(target, change);
System.out.println(target);`,s),'只写 adjusted 方法。输入目标亮度和修正量'),
C('临时接上一盏排练灯',
'第二次操作接收一份 Lamp 引用。进入 ~trySpare(front)~ 时，front 和局部参数 lamp 保存的引用值都能找到前灯甲。此时并没有新建第二盏前灯，也没有复制甲里面的名称和亮度。|接着执行 ~lamp = new Lamp("排练", 10)~。先在右边创建新灯丙，再把新引用写入左边的局部 lamp。现在形参找到丙，调用者的 front 仍指向甲。即使在方法内部继续把丙调到最大亮度，甲也不会因此改变。|方法返回后，若没有其他位置继续保留丙的引用，丙就有资格被回收。具体的回收时间由运行环境管理，不要求你在方法结束时手工释放。',
P('Lamp front = new Lamp("前灯", 20);\nboard.trySpare(front);','void trySpare(Lamp lamp) {\n    lamp = new Lamp("排练", 10);\n    lamp.setLevel(100);\n}',['调用者保留的变量','内部换了一个目标']),
'trySpare 返回以后，从 front 读取到的名称和亮度是什么？','前灯 20','front 的目标没有改变，甲的字段也未被改写。','排练 100','局部 lamp 现在能找到这盏排练灯，主方法没有拿到它。','前灯 100','开始设置亮度以前，lamp 已经指向另一盏灯。','先移动一条箭头，再从那条新路线去找 setLevel 的接收者。'),
R('两条引用看到的是同一盏背景灯',
'第三次操作很短，方法里只有一句 ~lamp.setLevel(70)~。这次没有给局部引用重新赋值。刚进入方法时，参数和外面的 back 都能找到乙，调用 setLevel 时也依旧如此。|再看这盏灯自己的方法。~this.level = level~ 的左侧指向当前灯对象内部的字段，右侧是这次接收的整数。赋值发生以后，方法形参不再需要了，灯的字段却仍然保存在原对象里。|主程序还提前给乙保存了一个别名 monitor。请按打印顺序核对监视器读到的值、背景灯的值和两个引用的相等比较。',
J(`Lamp back = new Lamp("背景", 50);
Lamp monitor = back;
System.out.println(monitor.label());
new Main().raise(back);
System.out.println(back.label());
System.out.println(monitor == back);`,'void raise(Lamp lamp) { lamp.setLevel(70); }',lamp),
'背景 50\n背景 70\ntrue','调用前亮度为 50，调整后乙的字段变成 70。monitor 和 back 仍然引用同一盏背景灯。','设置亮度没有产生新的 Lamp。身份比较要看引用指向谁。','只画一个背景灯对象，分别从两个入口变量画向它。'),
F('轮到你保留一次排练前的快照',
'当需要画面恢复时，直接写 Lamp saved = active 只能多出一个访问当前灯的名字。若通过 active 把灯调亮，saved 也会读到新值，这样就丢掉了修改之前的记录。|请实现 snapshot，重新创建一份灯资料，名称和当前亮度来自参数。主程序会取得备份后再更改正在使用的灯，依次显示两份记录，并核对它们是否为同一个对象。|本题的名称是字符串，亮度是整数，分别取值即可。若将来字段里还有可以修改的对象，就要再想它应当与备份共享，还是也要独立复制。',
`Lamp snapshot(Lamp active) {
    return ⟦active¦new Lamp(active.getName(), active.getLevel())⟧;
}`,
[['前灯 20 35','前灯 35\n前灯 20\nfalse'],['Side 70 0','Side 0\nSide 70\nfalse'],['雾灯 28 28','雾灯 28\n雾灯 28\nfalse']],
'使用两个查询先得到名称和亮度，作为参数交给一次新的 Lamp 构造。','即使更改后的亮度和原来的数相同，身份比较仍然能证明两份资料是否真正独立。',s=>J(`Lamp active = new Lamp(in.next(), in.nextInt());
Lamp saved = new Main().snapshot(active);
active.setLevel(in.nextInt());
System.out.println(active.label());
System.out.println(saved.label());
System.out.println(active == saved);`,s,lamp),'输入灯名、原亮度、新亮度。只写建立独立副本的方法'),
C('在一次方法调用里辨认三种结果',
'调试时把每次写入都分类。~value += 10~ 更新的是一份局部整数。~lamp = spare~ 更新的是一份局部引用。~lamp.setLevel(70)~ 让引用找到的对象修改自身字段。先看写在等号左边的位置，再看其他变量能否观察到它。|三次调用都把实参的值交给形参。之所以只有第三种改变了调用者仍能看到的状态，是因为方法和调用者使用两条引用访问了同一个目标。|若希望控制台本身改用丙，必须安排控制台变量收到新的引用，例如让方法返回丙，再在调用端给 front 赋值。这和前面让 target 接收 adjusted 的结果遵守同样的安排。',
T(['目标','可以选择的写法'],['只需临时计算','修改局部整数副本'],['以后从入口使用另一盏灯','返回新的 Lamp 并赋给入口引用'],['让所有监视器看到共同改变','沿现有引用修改灯的字段'],['留下不受后续变化影响的记录','建一份独立快照']),
'以下哪种说法能解释所有实验？','传递的是值，复制的引用仍能找到原对象','形参能改自己的值，也可以操作它当时引用的对象。','遇到 Lamp 就自动复制全部字段','若如此，监视器不会看到同一目标的改动。','形参一定能直接改写外部变量','前两次局部写入已经表明这一说法不成立。','不要只问是否传了对象，要问这一步写入了谁的哪份状态。')
],
[J(`Main board = new Main();
int target = 35;
Lamp front = new Lamp("前灯", 20);
Lamp back = new Lamp("背景", 50);
board.testLevel(target);
board.trySpare(front);
board.raise(back);
System.out.println("目标 " + target);
System.out.println(front.label());
System.out.println(back.label());`,methods,'// file: Lamp.java\npublic '+lamp),'','目标 35\n前灯 20\n背景 70',
[['board.testLevel','整数试算','临时把 35 加到 45，没有写回 target。'],['board.trySpare','接上备用灯','局部变量收到新引用，修改的是备用灯。'],['board.raise','操作真实目标','沿引用把背景灯的字段更新为 70。']],
['交换 trySpare 中的两条语句，让设置亮度发生在改换引用之前，前灯会怎样？',['前灯 100','前灯 10','前灯 20'],0,'先执行 setLevel 时参数仍找到甲，改变已经保存在甲上。'],'把 trySpare 中的设置移到 new Lamp 之前，再运行并对照开头的十个时刻。'],
['为灯光面板创建一份别名和一份独立备份。输入灯名、原亮度、目标亮度。通过别名调整亮度，最后显示设备、监视器、备份各自读到的状态。第四行依次报告监视器是否与设备共用对象、备份是否与设备共用对象。','输入一个无空格的名称和两个 0 到 100 的整数。前三行按名称与亮度输出，最后一行两个布尔值。每行各项之间一个空格。',
J(`Lamp live = new Lamp(in.next(), in.nextInt());
Lamp monitor = live;
Lamp backup = ⟦live¦new Lamp(live.getName(), live.getLevel())⟧;
new Main().adjust(monitor, in.nextInt());
System.out.println(live.label());
System.out.println(monitor.label());
System.out.println(backup.label());
System.out.println((monitor == live) + " " + (backup == live));`,`void adjust(Lamp lamp, int next) {
    ⟦lamp = new Lamp(lamp.getName(), next);¦lamp.setLevel(next);⟧
}`,lamp),
[['A 20 35','A 35\nA 35\nA 20\ntrue false','实际设备与监视器同步'],['侧灯 90 0','侧灯 0\n侧灯 0\n侧灯 90\ntrue false','中文名称与关灯'],['B 7 7','B 7\nB 7\nB 7\ntrue false','数值相同时仍检查身份'],['C 0 100','C 100\nC 100\nC 0\ntrue false','从零调到上限']],
['设备与监视器应共享同一目标，备份额外执行构造。','两个 get 方法返回本次调整前的名字和亮度，先交给备份的构造。','adjust 要更新已有对象的 level，使用 lamp.setLevel(next)。'],
['执行 lamp = new Lamp(...) 后，能否直接改写外部传进来的引用变量？',['能，两个变量会永久同步','不能，形参保有自己的引用值','会把原对象自动删除'],1,'赋值左侧是局部形参。如需更换调用者的引用，请把新引用交还给调用者再赋值。']],
['向调光师解释为什么试算没有改变目标，调整背景灯却影响了监视器。','试算只改形参拿到的整数副本。调光方法拿到的是引用副本，没有更换其指向，能沿它改写实际灯的字段。监视器仍然观察同一盏灯，因此会读到新亮度。',['会沿箭头区分更新对象和更换引用','能保留共享视图与独立副本','能说明方法返回后哪些变化可见'],
[['把局部 lamp 设成 null 会让外部灯消失吗？','不会。调用者还有自己的引用，可以继续通过它找到那盏灯。'],['备份需要在修改之前创建吗？','如果想保留原来的状态，就要在原值被覆盖以前读取。修改以后才建立备份，只能得到当时已经变化的数。']]],{project:true}
)

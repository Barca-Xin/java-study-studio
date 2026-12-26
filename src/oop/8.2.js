import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const student=`class Guest {
    private String name;
    public Guest(String value) { name = value; }
    public String getTag() { return name; }
    public void setTag(String name) { this.name = name; }
}`
const prepare=`Guest[] a = new Guest[3];
for (int i = 0; i < a.length; ++i) {
    String name = in.next();
    if (!name.equals("-")) a[i] = new Guest(name);
}`
export default teach('8.2',40,'看懂 new Guest[3] 创建的到底是哪一个对象。能逐项填充数组、使用初始化列表、处理空位置，并用引用图解释多个格子共享同一个访客的结果。',
[
 ['引用类型数组 · Array of references','数组中的位置用来存放对象引用。元素类型为 Guest 时，各位置默认是 null，不会自动创建三名访客。','Guest[] a = new Guest[3];'],
 ['元素赋值 · Element assignment','对数组的某个位置赋值，改变从这个位置能够找到的目标。可以存进新对象的引用，也可以存入已有引用。','a[0] = new Guest("Guest 0");\na[1] = a[0];'],
 ['数组初始化列表 · Array initializer','在创建数组时直接列出各初值，长度由给出的元素个数决定。','Guest[] b = {new Guest("s1"), new Guest("s2")};']
],
[
C('已经有三个位置，为什么一名访客都没有',
'把上一节的 int[] 改成 Guest[]，执行 ~new Guest[3]~。Java 创建了一份长度为 3 的数组对象，里面准备好三份可以保存 Guest 引用的位置。引用类型的默认值为 null，所以此刻通过它还找不到任何访客。|请先在图中选第一格，放入新访客。再选第二格，点击“引用第一格的访客”。你会看到两个格子都有去处，却只有一名实际访客。试着通过第二格把姓名改成 Lin，再清空第二格，第一格里能找到的那份姓名还在吗？|如果题目明确需要三名彼此独立的访客，就要为每一格准备不同的实例。给三格写入同一个引用，只是增加三条访问同一个人的路线。',
T(['状态','数组长度','通过数组能找到几名访客'],['刚执行 new Guest[3]','3','0'],['只给第一格创建一名','3','1'],['第二格也指向第一名','3','1'],['各格分别创建新实例','3','3']),
'只有 Guest[] a = new Guest[3] 这一行，a[0] 是什么？','null','格子已经存在，里面还没有有效的访客引用。','一名叫 Guest 0 的访客','数组无法猜出构造参数，也不会自动 new 每名访客。','下标越界','长度为 3 时，位置 0 是合法的。','先问格子在不在，再问里面有没有对象。'),
R('按本例分两轮处理名单',
'本例先创建三格数组，打印 a.length。第一轮普通 for 专门填资料。每次执行 ~new Guest("Guest " + i)~ 就建立一份新访客，再让位置 a[i] 保存它的引用。|第二轮才开始查询。~a[i].getTag()~ 可以分两步读，先用下标从数组取一份 Guest 引用，再沿点号到这个访客对象上调用查询。|这样写有一个好处，查姓名之前已经能确定每个位置都被填写过。若把两个循环顺序交换，第一项就可能在 null 上调用方法。把下标拼进名字，就能从输出反推资料来自哪一格。',
J(`Guest[] a = new Guest[3];
System.out.println("位置数 " + a.length);
for (int i = 0; i < a.length; ++i) {
    a[i] = new Guest("Guest " + i);
}
for (int i = 0; i < a.length; ++i) {
    System.out.println("访客名 " + a[i].getTag());
}`,'',student),
'位置数 3\n访客名 Guest 0\n访客名 Guest 1\n访客名 Guest 2','第一轮已经分别建好三人。第二轮按照位置 0 到 2 取出名字。','名字拼接的是下标 i，首项就叫 Guest 0，不是 Guest 1。','先填完三格后再单独走打印循环。'),
F('把姓名真正存入每一个数组位置',
'现在输入给出人数和对应的姓名。主程序已经把情况整理成一份字符串数组，要求 build 把它转换成同样长度的访客数组。方法返回类型也可以是 Guest[]，意思是把整个数组对象的引用交给调用者。|初稿给每个位置都用了第一个姓名。两份记录即使是独立对象，内容也会出错。请让本轮读取姓名时使用和写入访客时相同的下标。|当长度为零，循环自然不执行，仍应返回一份能够报告长度为零的数组。',
`static Guest[] build(String[] names) {
    Guest[] a = new Guest[names.length];
    for (int i = 0; i < a.length; ++i) {
        a[i] = new Guest(names[⟦0¦i⟧]);
    }
    return a;
}`,
[['3 A B C','A\nB\nC\nEND'],['1 Lin','Lin\nEND'],['0','END']],
'让数组两侧共用当前的 i。第一个名字对应第一名访客，后面的名字也要前进。','每轮先取一份实际的姓名，再创建新的 Guest 放入相应位置。空数组也能正常返回。',s=>J(`String[] names = new String[in.nextInt()];
for (int i = 0; i < names.length; i++) names[i] = in.next();
Guest[] a = build(names);
for (int i = 0; i < a.length; ++i) System.out.println(a[i].getTag());
System.out.println("END");`,s,student),'输入人数和对应姓名，返回一份同顺序的访客数组'),
C('名单有空位时，出错有两种可能',
'假设数组长度为 3，只在位置 0 填过一名访客。此时写 ~a[1].getTag()~，下标 1 是存在的，只是从里面取回的引用为 null，调用实例方法会引发 NullPointerException。|若写 ~a[3].getTag()~，情况不同。下标 3 根本没有对应的格子，第一步取数组元素就会触发 ArrayIndexOutOfBoundsException，根本还没有走到查询姓名。|因此外部给出一个下标时，首先检查整个数组是否可用和下标是否在范围内。等位置存在，再单独检查当前位置是否填入了对象。根据具体需求可以跳过空项，或显示“空位”。',
T(['表达式','假定 a 只有第一个位置已填写'],['a[0].getTag()','读取已有访客'],['a[1] == null','true，合法位置尚空'],['a[1].getTag()','空引用无法接收实例方法调用'],['a[3]','下标已经越界']),
'长度为 3，位置 2 仍是 null，先判断 a[2] == null 能通过吗？','可以，判断结果为 true','这个位置确实存在，可以读取其中的空引用。','不能，下标 2 已越界','位置 2 正是最后一项。','不能，任何接触 null 的操作都会报错','比较是否为空本身是允许的。','区分读取引用与通过引用调用方法。'),
R('初始化列表既能放新对象，也能放已有引用',
'本例把几个初始值直接放进花括号里。~int[] a = {1, 2, 3, 4, 5};~ 产生长度为 5 的整数数组。对象数组也可以列出多条 new 表达式。如果已有对象变量，也能把变量的引用值列在其中。|下面 b 的第一项与最后一项都用了 first，只有中间一项另外创建一名访客。通过最后一格修改姓名，相同目标上的变化也会从第一格显现出来。|数组里面有三个位置，实际只有两份访客对象。先写两项长度，再写三个名字。',
J(`int[] a = {1, 2, 3, 4, 5};
Guest first = new Guest("s1");
Guest[] b = {first, new Guest("s2"), first};
b[2].setTag("Lin");
System.out.println(a.length + " " + b.length);
for (int i = 0; i < b.length; i++) {
    System.out.println(b[i].getTag());
}`,'',student),
'5 3\nLin\ns2\nLin','两个数组位置共享 first，因此两次都读到 Lin。中间的 s2 仍然独立。','先数花括号里的位置，再找哪两格指向同一名访客。','b[2].setTag 修改目标对象，没有替换 b[2] 的引用。'),
F('保留空位，不让一次查询中断后面',
'现在的主程序读入三份资料。一个单独的短横线表示该位置暂时没人，其他单词就创建成访客。希望 show 按原来的座位顺序逐行输出姓名，遇到空位时打印 EMPTY。|初稿直接调用每一项的 getTag。只要中间空着，后面的合法访客也没有机会显示。请在每次查询前先检查当前格子，不要遇到空位就结束整段循环。|本题主程序已确保数组本身存在，循环的上下界也已正确，就差判断每格是否有目标。',
`static void show(Guest[] a) {
    for (int i = 0; i < a.length; ++i) {
        ⟦System.out.println(a[i].getTag());¦if (a[i] == null) System.out.println("EMPTY");
        else System.out.println(a[i].getTag());⟧
    }
}`,
[['A - C','A\nEMPTY\nC'],['- Lin -','EMPTY\nLin\nEMPTY'],['- - -','EMPTY\nEMPTY\nEMPTY'],['X Y Z','X\nY\nZ']],
'空引用分支只打印 EMPTY，另一个分支再沿点号查姓名。','空位仍然占用数组长度，显示一个占位的标志就能保留原始位置关系。',s=>J(prepare+'\nshow(a);',s,student),'输入三个座位，短横线表示暂时无人'),
C('用花括号列出初值时还要注意什么',
'声明和创建同时出现时可以写 ~Guest[] a = {new Guest("s1"), new Guest("s2")};~。Java 会从声明知道元素类型，根据列出的两项确定长度。在数组已经声明以后再单独赋值，则需要写完整的创建表达式 ~a = new Guest[] { ... };~。|花括号中已经列出了元素，不必再在 new 后的方括号里另写长度。~new Guest[2]~ 提供的是两个空引用位置，而 ~new Guest[] {s1, s2}~ 使用了已经准备好的两份引用。|下一节会把第二轮“依次读每个姓名”简化成增强 for。第一轮如果要按位置写入每一份新引用，仍然要保留清楚的下标。',
P('Guest[] a;\na = new Guest[2];','Guest[] a;\na = new Guest[] {\n    new Guest("s1"), new Guest("s2")\n};',['只准备位置','位置与实际目标一起准备']),
'已经声明 int[] a;，现在想把 1、2、3 作为一份新数组交给它，应怎样写？','a = new int[] {1, 2, 3};','独立赋值位置写完整的创建表达式。','a = {1, 2, 3};','脱离声明后不能只给一对初始化花括号。','a = new int[3] {1, 2, 3};','有初始化列表时不能再给出这个长度表达式。','区分声明时的简写和后来单独赋值的表达式。')
],
[J(`int[] a = {1, 2, 3, 4, 5};
Guest[] b = {new Guest("s1"), new Guest("s2")};
System.out.println("测量项 " + a.length);
for (int i = 0; i < a.length; ++i) System.out.println(a[i]);
System.out.println("嘉宾数 " + b.length);
for (int seat = 0; seat < b.length; seat++) {
    Guest entry = b[seat];
    System.out.println(entry.getTag());
}`,'',student),'','测量项 5\n1\n2\n3\n4\n5\n嘉宾数 2\ns1\ns2',
[['int[] a','五份整数','元素个数决定数组长度。'],['Guest[] b','两名访客','两个 new 明确地为两格准备了对象。'],['Guest entry','先取引用再查询','这里每格都有真实对象，因而能安全调用。']],
['若把 b 的第二项改成 null，b.length 会怎样？',['变成 1','仍然是 2','自动增到 3'],1,'null 也占用一个已存在的位置，后续查询前需要检查。'],'把第二项改成 null，先观察发生错误的行。随后给读取处补空值判断，让程序改为打印 EMPTY。'],
['完成三座位登记。输入三个姓名或短横线，再给出一个 0 至 2 的下标和新姓名。若该位置有人就更新这名访客的姓名，空位保持空。最后按座位逐行输出，空位为 EMPTY。','三个座位单词，随后是合法下标与新姓名。输出三行。',
J(prepare+`
int k = in.nextInt();
String next = in.next();
⟦// 只给已有访客更名¦if (a[k] != null) a[k].setTag(next);⟧
for (int i = 0; i < a.length; ++i) {
    if (a[i] == null) System.out.println("EMPTY");
    else System.out.println(⟦"Guest"¦a[i].getTag()⟧);
}`,'',student),
[['A - C 0 Lin','Lin\nEMPTY\nC','第一格已有人'],['A - C 1 Lin','A\nEMPTY\nC','空位不建立新记录'],['- - - 2 Wu','EMPTY\nEMPTY\nEMPTY','全部为空'],['Li Li Li 2 Bo','Li\nLi\nBo','同名记录彼此独立']],
['程序已经为每份非空输入单独创建了 Guest。','只有 a[k] != null 时才能调用 setTag(next)。','最后面非空分支要读取每个 a[i].getTag()。'],
['new Guest[3] 中的数字 3 承诺了什么？',['已经创建三名访客','数组里拥有三个保存引用的位置','每个访客的编号为 3'],1,'未逐项赋值时，三份引用都为 null。']],
['用三格数组说明“格子数量”和“能找到多少个不同对象”为什么要分开数。','新建数组时有三个位置，零名访客。若把一份访客引用同时写进前两格，仍然只有一个目标。再给第三格创建一名新访客，就有三个非空位置、两份不同访客对象。',['能创建并逐项填充引用数组','能区分空引用与越界','能推演共享引用和初始化列表'],
[['每一格都必须写 new 吗？','若已有合适的访客对象，也可以把它的引用直接放进数组。是否需要另外创建，取决于希望独立还是共享。'],['清空一格会销毁那名访客吗？','给某格赋 null 只移除这条引用。若其他位置仍指向同一访客，仍能找到它。对象回收的具体时间也不由这次赋值直接决定。']]]
)

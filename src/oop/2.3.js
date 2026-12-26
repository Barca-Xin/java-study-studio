import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const person=`class Profile {
    String name = "ray";
    int age;
    boolean ready;
    String note;
}`
export default teach('2.3',33,'把 Profile profileA = new Profile() 拆成声明、创建和赋值。能按字段类型预测默认值，并区分空引用、已经创建的对象和未赋值的局部变量。',
[
 ['创建对象 · new','为给定的类创建一个新实例并完成相应初始化。成功时，整个表达式的值是指向新对象的引用。','new Profile()'],
 ['引用 · Reference','一种用来找到对象的值。引用变量可以改为指向其他对象，也可以用 null 表明目前没有目标。','Profile profileA = new Profile();'],
 ['默认值 · Default value','实例字段在显式初始化过程之前已具有对应类型的初始值，例如整数为零、布尔值为假、引用为 null。','class Profile { int age; boolean ready; String name; }']
],
[
C('把一条看似重复的语句拆成三步',
'初看 ~Profile profileA = new Profile();~，两边都有 Profile，很容易把它们当成同一句话的重复。先把左半边单独读完。它声明一个名为 profileA 的变量，规定这个变量可以存放与 Profile 类型相容的引用。只做声明还没有创建人。|右边的 ~new Profile()~ 才真正请求创建一个 Profile 实例。创建完成，表达式会交给我们一份能找到它的引用。等号把这份引用保存到 profileA 里。|这里可以把引用画成从变量指向对象的箭头。它用来说明“谁能找到谁”，并不要求你知道对象在机器中的实际地址。接下来一看到点号，就先沿箭头找目标，再看目标的成员。',
D('拆开一条语句',['一 · 声明','Profile profileA;','有了变量名','在方法内部这里只声明，尚不能读取 profileA。'],['二 · 创建','new Profile()','得到新实例的引用','括号表示要用相应的构造方式，稍后会展开讲。'],['三 · 保存','profileA = new Profile();','profileA → 甲','右边新创建的实例现在能通过 profileA 找到。']),
'若方法中只有 Profile profileA; 这一条，创建了几个 Profile 对象？','零个','只有声明，没有创建实例的表达式。','一个','写出类型名并不等于执行 new。','两个','Profile 是类型，profileA 是变量。','找出真正触发创建的关键字。'),
R('刚创建好，字段里已经有什么',
'本例先给 Profile 一个写明初值的名字，再给它一个没有写初值的年龄。Java 创建实例时会让每个实例字段先有相应的默认值。接下来的显式初始化能把它换成程序员写的值。|~String name = "ray"~ 最终有一段实际文字。年龄没有写别的初值，就保留整数的零。boolean 字段保持 false。另一个名为 note 的字符串引用没有指向任何字符串，打印它时能看到 null。|此处 main 和 Profile 在同一个包中，示例字段允许这样访问。若字段声明为 private，普通外部类应改用开放的方法读取。',
J(`Profile p = new Profile();
System.out.println(p.name);
System.out.println(p.age);
System.out.println(p.ready);
System.out.println(p.note);`,'',person),
'ray\n0\nfalse\nnull','name 的显式初值为 ray，整数、布尔和引用字段分别保留 0、false、null。','没有初始化的引用字段不会自动变成空字符串。姓名采用代码里的小写。','逐个读字段声明，只要有显式初值就看它的表达式。'),
F('给新记录一个有意义的起点',
'刚登记一名成员，希望姓名未填写时显示“待填写”，年龄用 −1 表示未知，确认状态仍为 false。用户真正填写年龄 0 时，它应该和未知区分开。|Java 给出的默认值只遵守类型规则，并不一定表达业务要求。请在声明时为 name、age 指定初始含义。主程序会根据输入决定是否再写入一个新年龄。不要在输出时把所有 0 都改成 −1。',
`class Profile {
    String name⟦¦ = "待填写"⟧;
    int age⟦¦ = -1⟧;
    boolean ready = false;
}`,
[['-1','待填写 -1 false'],['0','待填写 0 false'],['25','待填写 25 false']],
'把赋值放在字段声明里，例如 int age = -1。String 的实际文字要用双引号。','新对象总会从指定状态开始，后续给 age 赋值就能覆盖该对象原有的初值。',s=>J(`Profile p = new Profile();
int age = in.nextInt();
if (age >= 0) p.age = age;
System.out.println(p.name + " " + p.age + " " + p.ready);`,'',s),'输入 −1 表示没有填写，非负整数表示填入的年龄'),
C('默认值表里，字符零为什么看不见',
'整数类型 byte、short、int、long 的字段默认都是相应类型的零。浮点类型 float 和 double 默认是正零。字符类型 char 的默认值是编号为 0 的代码单元，通常不会显示成一个可见的字形。|注意将它和字符 ~\'0\'~ 分开。后者是可以看见的数字字符，转为 int 能看到 48。调试字符默认值时，可以先转成 int 看编号，避免把不可见误认为没有这个字段。|引用类型的默认值 null 表达没有目标。空字符串 ~""~ 已经指向一段长度为 0 的字符串，两者能进行的操作并不一样。对 null 直接调用方法会在运行时出错。',
T(['实例字段类型','没有另给初值时','容易混淆的值'],['整数型','0','未知年龄可能要另设标记'],['float、double','0.0','值为零并不说明已填写'],['char','编号 0','字符 0 的编号为 48'],['boolean','false','只有两种布尔值'],['引用型','null','与空字符串不同']),
'若 Profile 有 char grade; 而没有其他赋值，(int) p.grade 打印什么？','0','字符默认值对应的编号为零。','48','这是可见字符 0 的编号。','null','char 是基本类型，不能保存空引用。','看题目要的是字符本身还是它的整数编号。'),
R('两次 new，让两个字段各走各的',
'一个 Profile 类可以创建很多对象。即使它们的 name 字段起初都写着 ray，也仍然分别拥有自己的字段。把其中一个的 name 指向另一段文字，另一个对象不会自动跟着变化。|下面先创建 profileA，再新建 profileB。分别修改第一个人的年龄和第二个人的姓名。请画两个小框，每个框都先写上初值，再沿着点号左面的变量逐条更新。|最后一行比较两个引用是否指向同一个对象。这里的两次 new 产生了两个独立实例，姓名是否相同并不决定对象是否为同一个。',
J(`Profile profileA = new Profile();
Profile profileB = new Profile();
profileA.age = 25;
profileB.name = "Flora";
System.out.println(profileA.name + " " + profileA.age);
System.out.println(profileB.name + " " + profileB.age);
System.out.println(profileA == profileB);`,'',person),
'ray 25\nFlora 0\nfalse','第一份只改年龄，第二份只改姓名，两次独立创建使引用比较得到 false。','两行记录都要保留各自未修改的字段。','在纸上分别给两份实例写 ray、0，再逐条覆盖。'),
B('空引用还不能用点号找字段',
'声明一个 Profile 类型的局部变量并明确给它 null，意味着目前知道这份引用没有目标。它和未经赋值的局部变量不同，可以检查是否为空。若没有对象，应先走专门的分支，不能直接读取它的年龄。|下面用 String 做同样的练习。字符串也是对象。读到 NONE 表示没有姓名，其余单词就作为真实姓名。请修正判断，让无姓名时打印 0，有姓名时打印字符单元数。本题只用普通英文字母。',
`String word = in.next();
String name = null;
if (!word.equals("NONE")) name = word;
if (⟦word == null¦name == null⟧) {
    System.out.println(0);
} else {
    System.out.println(name.length());
}`,
[['NONE','0'],['Ray','3'],['Flora','5']],
'可能为 null 的是 name。先判断它，再在有真实字符串的分支里调用 length。','检查的变量和即将使用的变量应当一致。word 保存输入标记，name 才表示可能缺失的资料。'),
C('局部变量没有自动可读的零值',
'本例的默认值表用于字段。方法里单独声明一个局部整型变量 ~int age;~，随后直接打印，编译器会指出它可能尚未初始化。即使某个同名字段有默认值，也不能把那条规则借给局部变量。|局部引用也一样。只声明 p 以后还不能读取它。赋成 null 之后，编译器知道它有明确的值，但运行时仍然没有对象可供访问。执行 new 并保存引用以后，才真正有了要操作的实例。|排查错误时先分清编译器是否允许读取变量，再看运行时该引用是否指向一个对象。这两道问题出现在不同阶段。',
T(['方法里的代码','接着读取 p 会怎样'],['Profile p;','尚未明确赋值，编译时不能直接读'],['Profile p = null;','可以比较 p == null，不可直接访问它的实例字段'],['Profile p = new Profile();','可以通过 p 访问可见的实例成员']),
'哪种情况下 p 已有确定的值，却不能直接调用 p.getAge()？','Profile p = null;','明确赋了空引用，运行时没有实际接收者。','Profile p;','这里还没有明确赋值。','Profile p = new Profile();','创建成功且方法可见时，有具体接收者。','找出“已经赋值”和“有对象”恰好不同时成立的那一行。')
],
[J(`Profile profileA = new Profile();
Profile profileB = new Profile();
profileA.age = in.nextInt();
profileB.ready = true;
System.out.println(profileA.age + " " + profileA.ready);
System.out.println(profileB.age + " " + profileB.ready);`,'',person),'25','25 false\n0 true',
[['Profile profileA','两次创建','每份记录各有一组初始字段。'],['profileA.age','指定第一份','输入的值只写到 profileA 的 age。'],['profileB.ready','指定第二份','第二份的确认状态变为 true。']],
['把输入改成 0，两个对象的哪些资料仍然不同？',['age','ready','name'],1,'第一份 ready 为 false，第二份被设成 true。'],'给 Profile 的 age 字段写上初值 18。观察哪次输出会变，哪一次已被输入值覆盖。'],
['创建两个独立的登记对象。每份新记录初始年龄为 −1，确认字段默认为 false。将输入年龄写入第一份并标为已确认，第二份保持初始状态。按顺序每行打印一个对象的年龄和确认状态。','输入一个 0 到 120 的年龄，输出两行，每行先整数再布尔值，用空格隔开。',
J(`Profile a = new Profile();
Profile b = ⟦a¦new Profile()⟧;
a.age = in.nextInt();
⟦¦a.ready = true;⟧
System.out.println(a.age + " " + a.ready);
System.out.println(b.age + " " + b.ready);`,'',`class Profile {
    int age⟦¦ = -1⟧;
    boolean ready;
}`),
[['20','20 true\n-1 false','独立记录'],['0','0 true\n-1 false','零岁和未填写不同'],['120','120 true\n-1 false','年龄上限']],
['让 Profile 自己在字段声明处设置 −1。','b 如果直接接收 a，就会找到同一个对象。需要分别创建两次。','只给 a 的 ready 赋 true。b 需要保持原来的 false。'],
['哪一句能把原来尚未指向对象的 p 变成指向一个新对象的引用？',['p = null;','p = new Profile();','p == null;'],1,'执行 new 并将返回的引用保存在 p 中。']],
['声明一个局部引用、赋成 null、创建实例，三者分别解决什么问题？','声明确定类型与名字。赋成 null 使它有明确的空值，可以检查是否缺失。new 创建一个真正的对象，把引用保存在变量中后，就能找到该对象并操作可见成员。',['能逐段解释 new 表达式','能区分字段默认值和局部变量规则','能识别空引用和独立实例'],
[['字段的默认值能不能直接拿来用？','可以，但要确认含义合适。例如计数从零开始自然，未知年龄可能另需一个标记。'],['为什么有些代码写 profileA.name 却编译失败？','先确认引用已有值且类型中有此字段，再检查访问范围。如果它是另一个类的私有字段，就使用该类提供的读取方法。']]]
)

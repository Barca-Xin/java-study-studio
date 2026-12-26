import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const person=`class Profile {
    private String name;
    private int age;
    Profile(String name, int age) {
        this.name = name;
        this.age = age;
    }
    void setAge(int age) { this.age = age; }
    String info() { return name + " " + age; }
}`
export default teach('2.7',35,'画出程序中 ray 与 flora 的引用关系，按顺序跟踪字段的初值和构造赋值。能判断编译器何时提供默认构造，并检查命名是否表达了成员的用途。',
[
 ['调用栈 · Call stack','跟踪方法调用与局部变量的一种模型。每次进入方法有自己的执行记录，结束后回到调用者。','Profile ray = new Profile("ray", 25);'],
 ['堆 · Heap','在本课的运行示意图里放置对象的区域。局部变量可通过引用找到对象，几份引用也可以指向同一个目标。','Profile alias = ray;'],
 ['默认构造 · Default constructor','普通类没有显式声明任何构造方法时，编译器提供的构造方法。本课的普通顶层类得到一个无参入口。','class Profile { int age = 18; }']
],
[
C('给两条创建语句分别画出变量和目标',
'先读两条语句。~Profile ray = new Profile("ray", 25);~ 创建第一人。随后 ~Profile flora = new Profile("flora", 30);~ 再创建第二人。请把两个变量名放在左边，把两份对象的字段放在右边，每个变量画一条箭头通往它的目标。|本例把这两处分别标成 stack 和 heap。这里用调用栈理解 main 正在使用的局部变量，用堆理解对象及其状态。图中的代号用于区分对象身份，不需要把它当成能用 Java 直接读出的地址。|特别注意 ray 和 "ray"。前一个是程序中用来找到对象的变量名，后一个是存进姓名字段的字符串。即使变量改成 p，姓名仍可以是 ray。',
D('跟着两次创建画图',['第一份','Profile ray = new Profile("ray", 25);','ray → 甲','甲保存 name 为 ray、age 为 25。'],['第二份','Profile flora = new Profile("flora", 30);','flora → 乙','乙保存 name 为 flora、age 为 30。'],['再加一个名字','Profile p = ray;','p → 甲，ray → 甲','这一句只有引用赋值，没有再次 new Profile。']),
'在第三幅状态里，三份 Profile 引用一共指向几个不同的 Profile 对象？','两个','甲由两份引用共同指向，乙由另一份指向。','三个','第三句没有创建第三个 Profile。','一个','开始有两次独立的 new。','请分别数变量名和实际执行过的 new Profile。'),
R('给引用换名字，还是给对象改年龄',
'上一节讨论了初始化。这次把一个已经创建好的对象交给另一个变量 ~p~。赋值只复制了引用值，因此 p 与 ray 可以找到同一份记录。通过 p 调用设置动作时，ray 再查也会看到变化。|随后执行 ~p = flora~，改变的是 p 这一份引用。原先的 ray 仍然能够找到甲。接着再用 p 调用一次设置动作，去到的就已经是乙。|不要把四个语句看成一次整体操作。每次遇到等号先移动一条箭头，每次遇到方法调用就沿当时的箭头找到要改的对象。',
J(`Profile ray = new Profile("ray", 25);
Profile flora = new Profile("flora", 30);
Profile p = ray;
p.setAge(26);
p = flora;
p.setAge(31);
System.out.println(ray.info());
System.out.println(flora.info());`,'',person),
'ray 26\nflora 31','第一次通过 p 修改甲，第二次先改变 p 的目标，再修改乙。ray 和 flora 自己的指向从未改过。','p 的两次修改落在不同对象上，先后顺序非常重要。','把 p = flora 这句当作分界线，分别画出两侧的 p 指向谁。'),
F('按顺序覆盖字段初值',
'新建一份 Profile 记录时，先考虑类型默认值，再看本类字段声明给的初值，最后看普通构造体对字段做的修改。这里的类只直接继承 Object，也没有在多个构造之间委托。|希望年龄在没有合格输入时保留 −1，得到非负年龄时才覆盖。初稿不管输入是否合法都把值写进 age。请让每个对象先有统一的备用值，再有条件地用实参替换它。|主程序每次创建一个对象，不需要在调用端重复判断。',
`class Profile {
    private int age = -1;
    Profile(int value) {
        ⟦age = value;¦if (value >= 0) age = value;⟧
    }
    int getAge() { return age; }
}`,
[['-4','-1'],['0','0'],['25','25']],
'字段声明已经准备好不合格时的值。只在 value 非负时执行构造体里的赋值。','构造体没有覆盖字段时，声明处给出的 −1 就保留下来。',s=>J(`Profile p = new Profile(in.nextInt());
System.out.println(p.getAge());`,'',s),'输入一个年龄，负数表示资料不可用'),
C('编译器在什么情况下替你补一个构造',
'观察两个普通顶层类。左边没有写任何构造，编译器会补上一个默认构造，因此外部可以按访问规则尝试 ~new Profile()~。字段声明里的 age = 18 同样会执行。|右边已经亲手写了一个接收整数的构造方法。从这一刻起，编译器不再额外补上无参构造。即使你写的参数和无参入口毫不相似，也不影响这条规则。|有时没有无参入口恰好符合设计，例如必须先提供订单号的记录。只有确实需要两种创建形式时，才把无参和带参的构造都明确写出来。父类构造是否可访问的问题会在第四讲再补上。',
P('class Profile {\n    int age = 18;\n}','class Profile {\n    int age = 18;\n    Profile(int age) {\n        this.age = age;\n    }\n}',['没有写任何构造','已经有了一个构造']),
'在同一包中，哪一段可以直接使用 new Profile()？','只有左侧','右侧已经声明了带参构造，不会再得到隐式无参构造。','两边都可以','字段初值不能替代缺少的创建入口。','只有右侧','左侧没有显式声明，反而会得到默认构造。','先数类中明确写出的构造方法数量。'),
R('无参构造也会先走字段的初始化',
'默认构造这个术语常被口语化地用来指任何无参构造。为了看懂编译错误，我们把来源分清。编译器在满足条件时提供的才叫默认构造。自己写的 ~Profile()~ 即便内容很少，也属于显式无参构造。|下面分别运行两种入口。字段初值为 18。无参入口将它加 1，带参入口直接用给定值覆盖。两个对象分别开始自己的初始化，第二个不会从第一个的结果继续算。|最后再创建第三个人，用来检验前两个实例有没有改变后续构造的起点。',
J(`Profile a = new Profile();
Profile b = new Profile(30);
Profile c = new Profile();
System.out.println(a.age + " " + b.age + " " + c.age);`,'',`class Profile {
    int age = 18;
    Profile() { age++; }
    Profile(int age) { this.age = age; }
}`),
'19 30 19','每一份实例都先执行 age = 18，再走所选构造。第一、第三份各增加一次。','使用带参构造时不会自动先执行本类另外那个无参构造的主体。','为 a、b、c 分别写下起点 18，再只执行所选的一段。'),
F('保留两种入口，在类里写清默认资料',
'已有的 Profile(String name, int age) 要继续支持。现在又希望无参创建时得到 guest 和 18。初稿虽然声明了无参构造，但它没有填写任何内容。请为这个入口写清两项默认资料。|对照主程序，它会先用无参创建，再根据输入用双参创建。如果改动影响到正常填写的姓名和年龄，就说明你让两种入口承担了不合适的共同动作。',
`class Profile {
    private String name;
    private int age;
    Profile() {
        ⟦// 补全无参创建的状态¦name = "guest";
        age = 18;⟧
    }
    Profile(String name, int age) {
        this.name = name;
        this.age = age;
    }
    String info() { return name + " " + age; }
}`,
[['ray 25','guest 18\nray 25'],['flora 30','guest 18\nflora 30']],
'在无参构造中分别写 name 与 age 的初始值。第二种入口仍使用实参。','两种入口都明确声明后，调用者可以按资料完整程度进行选择。',s=>J(`Profile a = new Profile();
Profile b = new Profile(in.next(), in.nextInt());
System.out.println(a.info());
System.out.println(b.info());`,'',s),'补全自定义的无参构造，另一份资料从输入取得'),
C('从名字判断它是哪种角色',
'本例建议把类名写成大写字母开头，例如 Profile、Lamp。实例变量和普通方法一般从小写字母开头，多词名称后续单词首字母大写，例如 lightLevel 或 getAge。操作名尽量用能表达动作的动词。|这些约定让人看到 ~Profile person = new Profile()~ 时就能区分类型和变量。编译器确实区分大小写，但“类名要以大写开头”主要是程序员约定。构造名则必须与类名拼写完全相同，这一项会直接影响编译。|下一节要看舞台灯光对象。先用这些习惯判断 Lamp、lightLevel、setLevel 和 label 分别可能负责什么。',
T(['名字','在本课里的角色'],['Lamp','类名或同名构造名'],['lightLevel','保存亮度的字段'],['setLevel','设置亮度的动作'],['label','查询显示文字的动作']),
'哪个名字最适合作为查询出生年份的普通方法名？','getBirthYear','小写动词开头，后续单词首字母大写。','BirthYear','更像一个类型名。','getbirthyear','可以作为名字，但多个单词不易分辨。','先看它要完成的动作，再看单词边界。')
],
[J(`Profile ray = new Profile("ray", 25);
Profile flora = new Profile("flora", 30);
System.out.println(ray.info());
System.out.println(flora.info());
Profile current = ray;
current.setAge(26);
System.out.println(ray.info());`,'',person),'','ray 25\nflora 30\nray 26',
[['Profile ray','第一条引用','创建甲，姓名和年龄由构造接收。'],['Profile flora','第二条引用','独立创建乙。'],['Profile current','别名','复制 ray 保存的引用，两条路径能找到同一个甲。']],
['将 current = ray 改成 current = flora，最后一行会输出什么？',['ray 25','ray 26','flora 26'],0,'最后一行仍然询问 ray，这次改变的是 flora。'],'把最后一行复制一份，并将复制行改为询问 flora。比较 current 指向谁时两次运行的结果。'],
['输入一份姓名和年龄，创建本人记录以及一份可独立修改的复核记录。把复核记录的年龄增加 1，原记录保持原值。没有提供资料时，还要能无参创建一份 guest 18 记录。','输入姓名单词和 0 至 100 的整数。输出原记录、复核记录、无参记录，各占一行。',
J(`String name = in.next();
int age = in.nextInt();
Profile original = new Profile(name, age);
Profile copy = ⟦original¦new Profile(name, age)⟧;
copy.setAge(age + 1);
System.out.println(original.info());
System.out.println(copy.info());
System.out.println(new Profile().info());`,'',person.replace('    Profile(String','    Profile() { ⟦¦name = "guest"; age = 18;⟧ }\n    Profile(String')),
[['ray 25','ray 25\nray 26\nguest 18','独立的第二人'],['flora 30','flora 30\nflora 31\nguest 18','重复本例中的另一人'],['Li 0','Li 0\nLi 1\nguest 18','零岁仍然保留']],
['让两份记录分别执行一次 new，传入相同的初始数据。','直接 copy = original 只会多得到一条指向同一对象的引用。','在已有的 Profile() 中给 name 和 age 赋值，不要删除带参入口。'],
['普通类里已经写出 Profile(String name) 后，怎样保留 new Profile()？',['把 name 设为 null','明确补写一个相应可访问的无参构造','无需操作'],1,'只要声明了构造，编译器就不再自动提供默认构造。']],
['画图解释 Profile copy = original 与 Profile copy = new Profile(name, age) 有何不同。','第一种只有一份实例，两个变量各有一条箭头指向它。第二种右侧新建另一份实例，即便初始姓名和年龄完全相同，两处基本类型字段仍可独立变化。',['能画出多条引用的目标','能跟踪字段和构造体的赋值顺序','能判断是否存在无参构造'],
[['退出方法以后，里面创建的对象会立即消失吗？','方法的局部变量不再可用，但其他位置可能还保有引用。对象何时被回收不能只看某个方法何时结束。'],['空的显式无参构造和默认构造完全一样吗？','在简单示例里效果可能相同，来源仍不同。显式声明可以自行选择可见性，添加别的构造时也会保留。']]]
)

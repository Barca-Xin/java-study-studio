import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const person=`class Profile {
    private String name = "待填写";
    private int age = -1;
    public Profile() { }
    public Profile(String name) { this.name = name; }
    public Profile(String name, int value) {
        this.name = name;
        age = value;
    }
    public String info() { return name + " " + age; }
}`
export default teach('2.6',37,'识别构造方法的名称、参数和调用时机。能让对象在创建完成时就拥有所需状态，并根据参数分别实现无参、单参、双参三种创建方式。',
[
 ['构造方法 · Constructor','类中专门参与对象初始化的声明。名称和类名完全相同，不写返回类型，连 void 也不写。','public Profile(String name) { this.name = name; }'],
 ['无参构造 · No-argument constructor','括号中没有形参的构造方法。可以自行声明，也可能满足条件时由编译器提供。','public Profile() { }'],
 ['构造重载 · Constructor overloading','在一个类里提供不同参数列表的构造方法，让调用者按已有资料选用合适的入口。','Profile a = new Profile();\nProfile b = new Profile("Ray", 25);']
],
[
C('让填写资料成为创建的一部分',
'从上一节的程序接着想。先执行 ~new Profile()~，隔几行再分别填写姓名和年龄。假如中间有一句代码先去打印资料，它看到的可能是临时的空值和零。对必须从一开始就具备姓名的记录，我们希望调用者在创建时就给出这个信息。|构造方法把初始化安排在创建过程中。写 ~new Profile("Flora", 20)~ 时，字符串和数字会交给相应的构造方法，构造方法将它们保存进对象。成功完成后，调用者才拿到这次表达式的结果。|把创建和后续修改分开，能使使用者更容易理解哪些数据一开始就要有，哪些可以以后再调整。',
D('创建时的数据流',['准备资料','new Profile("Flora", 20)','两个实参','先给出名字与年龄。'],['接收资料','Profile(String name, int age)','name 是 Flora，age 是 20','两个形参分别接收具体值。'],['初始化字段','this.name = name;\nthis.age = age;','对象保存姓名和年龄','构造正常完成，引用才能作为这次 new 表达式的结果交出去。']),
'若创建时必须给出姓名，哪一种构造入口最直接？','Profile(String name)','调用者需要在括号里提供一个字符串类型的值，仍可在内部核对内容。','void setName(String name)','这是创建以后可以调用的普通方法。','int Profile()','它写了结果类型，又没有接收姓名。','先找与类同名且没有返回类型的声明。'),
R('构造里的输出，和 main 的哪一行相邻',
'大括号里写的构造代码会在创建过程中执行。为了显出这个过程，下面让它临时打印一句消息。第一条输出来自 main，随后程序执行到 new 并进入构造方法。直到构造正常完成，main 才能继续拿到 p 并使用它。|参数 name 与字段 name 同名，~this.name~ 仍按上一节的规则表示正在创建的对象的字段。写到 ~System.out.println~ 的地方，可以通过这个字段检查刚才保存的文字。|请按执行顺序预测三行输出。类在文件里的书写顺序不能替代调用顺序。',
J(`System.out.println("before");
Profile p = new Profile("Flora");
System.out.println(p.getName());`,'',`class Profile {
    private String name;
    Profile(String name) {
        this.name = name;
        System.out.println("init " + this.name);
    }
    String getName() { return name; }
}`),
'before\ninit Flora\nFlora','先输出 before，再在 new 过程中进入构造方法，最后调用普通查询方法。','构造方法也包含可执行语句。它夹在 main 的前后两次打印之间。','先走 main 的第一行，遇到 new 时转去找 Profile(String name)。'),
F('去掉一个让初始动作没有发生的词',
'本例特别指出，构造方法不写任何返回类型。初稿中的 ~void Profile()~ 看上去名字完全正确，但写了 void 就变成普通方法。在下面这个普通类里，编译器仍会提供一个隐式无参构造方法，所以 new Profile() 可以运行，预想的初始化却没有发生。|请把这个声明改成真正的无参构造，让每次新建的人都有 18 岁的初始值。主程序会把新创建的记录年龄相加，输入几就创建几份。',
`class Profile {
    private int age;
    public ⟦void ¦⟧Profile() { age = 18; }
    public int getAge() { return age; }
}`,
[['1','18'],['2','36'],['0','0']],
'构造声明应直接写 public Profile()，不要在名字前面加 void。','修改后，new 自动经过这段初始化。原来那个普通方法只有另外显式调用才会执行。',s=>J(`int n = in.nextInt(), total = 0;
for (int i = 0; i < n; i++) {
    Profile p = new Profile();
    total += p.getAge();
}
System.out.println(total);`,'',s),'修正 Profile 的无参构造，输入要创建的对象个数'),
C('三种资料完整程度，对应三个入口',
'本例列出 Profile()、Profile(String name)、Profile(String name, int value) 三种形式。空括号适合暂时没有资料的场合，单参入口只提供姓名，双参入口同时提供姓名与年龄。|它们的名称都必须和类名相同，编译器会根据调用时的实参个数和类型等规则选择一个合适的声明。这个现象叫重载。现在先看参数个数明显不同的例子，下一讲才比较多个候选都能接收实参的情形。|同样地，两个参数只改了名字，类型和顺序完全相同，无法变成两种独立的入口。编译器在调用处看不到你心里给形参起的不同含义。',
T(['调用时的写法','选择的构造声明'],['new Profile()','Profile()'],['new Profile("Flora")','Profile(String name)'],['new Profile("Ray", 25)','Profile(String name, int value)']),
'只有表中的三个构造声明，new Profile(25) 能否通过编译？','不能，单参入口要求 String','这里只有整数，不能直接当成所需的姓名字符串。','能，自动当作姓名 "25"','Java 不会在这里自动把 int 改写成字符串。','能，自动把姓名省略','双参构造需要两个实参。','只看参数个数为一的那个声明，再核对类型。'),
R('字段已有初值时，空构造保留了什么',
'下面给姓名字段一个明确的文字“待填写”，给年龄字段初值 −1。在这类没有显式构造委托的普通类中，这些字段初始化语句先于构造方法体中的赋值完成。因此空构造虽然没有额外语句，两个字段仍保留指定的初值。|单参构造只改姓名，年龄保持 −1。双参构造则会同时改两项。留意 ~age = value~ 的右边叫 value，此处没有叫 age 的形参，所以左边可以直接找到字段。|把每次 new 当作全新的一次初始化，别把前一人的字段带给下一人。',
J(`Profile a = new Profile();
Profile b = new Profile("Ray");
Profile c = new Profile("Flora", 30);
System.out.println(a.info());
System.out.println(b.info());
System.out.println(c.info());`,'',person),
'待填写 -1\nRay -1\nFlora 30','三种入口分别保留两项、替换一项、替换两项。','空构造方法体不意味着字段初值被擦掉。','把每一行开头先写成“待填写 −1”，再看对应构造覆盖哪些字段。'),
F('把名字和岁数都放到正确的对象里',
'调用者已经知道姓名和年龄，要求用双参形式创建 Profile。请在构造方法里分别接住两个传入值。name 和第一个形参同名，需要说明哪边是对象字段。表示年龄的输入此处叫 value，和字段名不同。|主程序会创建两个人，再倒过来打印。使用两组不同的数据能及时发现有人把固定初值写进了方法体，或者误以为所有实例共享同一份资料。',
`class Profile {
    private String name;
    private int age;
    Profile(String name, int value) {
        ⟦name = name;¦this.name = name;⟧
        ⟦age = 0;¦age = value;⟧
    }
    String info() { return name + " " + age; }
}`,
[['Ray 25 Flora 30','Flora 30\nRay 25'],['Li 0 Wu 18','Wu 18\nLi 0']],
'用 this.name 指定对象的字段，再让 age 取得第二个参数 value。','两次构造中的 this 不同。按相反顺序查询，仍能取回与各自对象对应的资料。',s=>J(`Profile a = new Profile(in.next(), in.nextInt());
Profile b = new Profile(in.next(), in.nextInt());
System.out.println(b.info());
System.out.println(a.info());`,'',s),'补全构造方法，两组资料按相反次序输出'),
C('构造完成以后，想改资料该怎么办',
'构造声明和普通实例方法虽然都有参数列表与方法体，使用方式却不同。已经有了 p，不能通过 ~p.Profile("Ray", 25)~ 重新调用构造方法来替它改资料。需要保留同一个人时，可以调用它提供的 setAge 之类的修改方法。|如果执行 ~p = new Profile("Ray", 25)~，这里建立了另一个对象，再把 p 中的引用换掉。其他变量如果仍然引用原对象，不会因此自动换目标。|稍后会学到在构造过程中用 this(...) 和 super(...) 分别调用其他构造的写法。它们服务于同一次初始化，和从外部把构造当普通方法调用有区别。',
P('p.setAge(25);','p = new Profile("Ray", 25);',['更新原对象','创建新对象并改写引用']),
'若要求保留原来这份对象、只修改年龄，应该选择哪一种？','p.setAge(25)','通过已有实例的修改入口更新字段。','p = new Profile("Ray", 25)','这会换成另一个对象。','p.Profile(25)','不能用普通实例方法的调用形式执行构造。','需求里有没有要求保留同一个对象？')
],
[J(`Profile a = new Profile();
Profile b = new Profile("Ray");
Profile c = new Profile("Flora", 20);
System.out.println(a.info());
System.out.println(b.info());
System.out.println(c.info());`,'',person),'','待填写 -1\nRay -1\nFlora 20',
[['Profile a','空参数','进入无参构造，保留两个字段的显式初值。'],['Profile b','只知道姓名','单参构造替换姓名。'],['Profile c','两项齐全','双参构造用给定的值同时填写资料。']],
['若将年龄的字段初值改为 18，哪两个人受影响？',['只有 a','a 和 b','只有 c'],1,'空参数和单参数入口都没有另行给年龄赋值。'],'把第三次创建时的实参改成姓名一个，观察编译器选择了哪段初始化。'],
['为报名记录补全三种构造。无资料时显示“待填写 -1”，只有姓名时保留年龄 −1，资料齐全时使用给出的姓名和年龄。主程序依次调用这三个入口。','输入姓名单词与年龄，年龄范围 0 至 120。输出三行，每行姓名和年龄之间一个空格。',
J(`String name = in.next();
int age = in.nextInt();
System.out.println(new Profile().info());
System.out.println(new Profile(name).info());
System.out.println(new Profile(name, age).info());`,'',person.replace('age = -1;','age = ⟦0¦-1⟧;').replace('Profile(String name) { this.name = name; }','Profile(String name) { ⟦name = name;¦this.name = name;⟧ }').replace('age = value;','⟦¦age = value;⟧')),
[['Ray 25','待填写 -1\nRay -1\nRay 25','三种参数数量'],['Flora 0','待填写 -1\nFlora -1\nFlora 0','零岁与未知'],['Lin 36','待填写 -1\nLin -1\nLin 36','资料由输入决定']],
['先为 age 选好没有填写时的初值。','单参数构造要给 this.name 写入传来的 name。','双参构造还需要把第二个参数 value 保存进 age。'],
['public void Profile() 是什么？',['无参构造','叫作 Profile 的普通方法','类的默认值'],1,'写出 void 就已经指定了方法返回类型，构造声明不写该部分。']],
['怎样从一条 new Profile("Flora", 20) 追到初始化代码？','查看创建的类型 Profile，按实参的数量与类型找到 Profile(String, int) 这个构造。两个值传入对应形参，构造体通过当前对象的字段保存它们。正常完成后 new 表达式交回引用。',['能识别构造声明','能分辨三种参数列表','能解释创建新对象和修改旧对象的区别'],
[['构造方法没有返回类型，为什么 new 有值？','得到引用的是整个对象创建表达式。构造方法负责初始化，并不靠在构造体里写 return this 来交回对象。'],['类中一定要显式写无参构造吗？','不一定。是否保留无参入口取决于对象能否缺少初始资料，以及编译器是否还会提供默认构造。下一节比较具体情况。']]]
)

import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const person=`class Profile {
    private String name = "Flora";
    private int age = 20;
    public int getAge() { return this.age; }
    public String getName() { return this.name; }
    public void setAge(int value) { age = value; }
}`
const file='// file: Profile.java\npublic '+person
export default teach('2.4',36,'从方法头看懂一次调用需要什么、会交回什么。能把 Profile 和入口类分到不同文件，通过公开方法设置并读取姓名与年龄。',
[
 ['方法头 · Method header','说明方法的访问范围、结果类型、名称以及所需参数。方法体则用大括号写出具体执行步骤。','public int ageAfter(int years) { return age + years; }'],
 ['形参 · Parameter','在定义中为每次调用要接收的数据规定类型与临时名称。进入这次方法调用时，它才取得相应的值。','public void setAge(int value) { age = value; }'],
 ['实参 · Argument','调用时给出的一项具体数据或表达式。下面计算出 25，再把结果交给形参。','profileA.setAge(20 + 5);'],
 ['返回值 · Return value','方法交还给调用点的结果。非 void 方法可以在表达式中使用，void 方法不交回这样的值。','int current = profileA.getAge();']
],
[
C('从有名字的一段操作读起',
'某人的年龄经常需要被查阅。如果每次都让外部读取内部字段，内部一旦改变保存方式，很多地方就要跟着调整。我们可以给查询操作一个固定的名字 getAge，让调用者只关心怎样发出请求。|方法头 ~public int getAge()~ 可以从左往右读。public 表示允许从可访问这个类的外部调用，int 说明会交回整数，getAge 是操作名，空括号说明本次不必额外提供数据。|接着看大括号中的方法体。~return age;~ 把当前的年龄作为结果交回调用处，同时结束这次方法执行。到这里仍没有要求程序把它显示在屏幕上，显示需要另外的输出动作。',
D('从定义走到调用',['看标题','public int getAge()','无需参数，交回整数','括号为空也需要写出来。'],['看实现','{ return age; }','读本对象的字段','方法体决定交回哪个值。'],['把结果接住','int n = p.getAge();','n 得到一份年龄值','赋给局部变量本身不产生输出。'],['决定用途','System.out.println(n);','把 n 打到控制台','还可以在输出前先计算。']),
'单独执行 int n = p.getAge();，已知方法体只有 return age，会显示什么？','没有控制台输出','值被局部变量接住，尚未调用打印。','一定显示当前年龄','返回动作不负责自动显示。','一定显示 n','变量名也不会自动打印。','在这里找一找有没有实际执行的 print 或 println。'),
R('返回的整数会一直跟着对象变化吗',
'本例的 Profile 一开始叫 Flora，年龄为 20。我们先使用 getAge 取得这个整数，把它保存在 before。接下来再通过 setAge 更新这个人的年龄，最后同时查看 before 和新查到的值。|~setAge~ 的返回类型是 void。这个词表示调用完成后没有一个可交给表达式的结果，动作本身仍然能写入数据。它的参数列表里有一个 int value，说明调用者需要给出一个整数。|当年龄更新后，之前已经保存到 before 的那份整数不会自行变化。要取得新的年龄，就需要再问一次。',
J(`Profile profileA = new Profile();
int before = profileA.getAge();
profileA.setAge(25);
System.out.println(profileA.getName());
System.out.println(before + " " + profileA.getAge());`,'',person),
'Flora\n20 25','第一行由 getName 提供，before 保留第一次取得的 20，最后一次 getAge 给出 25。','setAge 改变对象的字段，不会反过来改写 before 这份早先得到的整数。','先在 before 旁边写下赋值发生那一刻的数字。'),
F('实现一个只计算、不修改的查询',
'为 Profile 增加 ageAfter 方法。假设现在是 20 岁，询问五年后是多少岁，回答应该是 25。这个问题只是在做预测，不应该真的把记录改成 25。|本次方法接收名为 years 的整数，返回结果也是整数。主程序会打印询问结果，随后再查一次当前年龄。若第二个数字也跟着变了，就要检查是不是在计算时使用了会写回字段的运算符。',
`class Profile {
    private int age = 20;
    public int ageAfter(int years) {
        return ⟦age += years¦age + years⟧;
    }
    public int getAge() { return age; }
}`,
[['5','25 20'],['0','20 20'],['12','32 20']],
'普通加法会得到新结果，复合赋值还会改动左边的变量。只交回计算结果就足够。','这次调用只在表达式中使用 age，没有向字段赋值。因此再次读取年龄仍是 20。',s=>J(`Profile p = new Profile();
int answer = p.ageAfter(in.nextInt());
System.out.println(answer + " " + p.getAge());`,'',s),'输入未来经过的年数，输出预测年龄和当前年龄'),
C('把形参和实参放在一行对照',
'定义端写的 ~int value~ 是形参，给方法体里的数据起了一个好用的名字。调用端写的 ~n + 5~ 是实参表达式。假设 n 现在为 20，Java 会先算出 25，再让这次调用的 value 取得 25。|若有多个参数，就按位置一一对应。譬如 ~change(String text, int years)~ 先要文字，再要整数。调用时只写要传的表达式，无需把 String 和 int 再声明一次。|调用者自己的变量名可以是 n，也可以叫 oldAge，和定义端的 value 没有必须同名的要求。每次调用都会为自己的形参接收这一次的值。',
P('public void change(String text, int years) {\n    name = text;\n    age = years;\n}','int n = 20;\np.change("Ray", n + 5);',['定义中写形参','调用中给实参']),
'调用时 n 为 20。进入 change 的这一刻，years 是什么？','25','先算实参 n + 5，结果交给第二个形参。','20','传入的是整个表达式的结果。','Ray','Ray 是第一个形参 text 得到的文字。','按括号里逗号两边的先后顺序配对。'),
R('一个表达式可以调用另一个方法',
'看见 ~profileA.setAge(profileA.getAge() + 5)~ 时，先读最里面负责取值的调用。内层 getAge 把当前值送回表达式，加法得到新整数，外层 setAge 才能用它作为实参。|第二次执行同一条语句时，取到的起点已经变了。把两次调用都当成从 20 起步，就会丢掉前一次已经发生的更新。|最后两行打印姓名和年龄。留意 getName 的结果类型为 String，可以直接交给 println。圆括号提醒我们这里调用的是方法。',
J(`Profile profileA = new Profile();
profileA.setAge(profileA.getAge() + 5);
profileA.setAge(profileA.getAge() + 5);
System.out.println(profileA.getName());
System.out.println(profileA.getAge());`,'',person),
'Flora\n30','第一次从 20 增加到 25，第二次重新读取 25 再加 5，得到 30。','两个 setAge 都没有输出。每轮 getAge 都以当时的字段值为准。','写成两次“先问年龄，再加五，再设置”的三步过程。'),
F('一次修改需要两个信息',
'现在提供一个公开入口 change，同时填写姓名和年龄。输入依次给出一个单词和一个整数。主程序在两个连续的记录之间复用同一个 Profile，调用一次后输出一次。|请根据方法头里的参数次序，把 text 交给 name，把 years 交给 age。最后由 summary 拼接返回一个字符串。只在 main 中负责输出，可以避免方法内擅自多打印一行。',
`class Profile {
    private String name = "Flora";
    private int age = 20;
    public void change(String text, int years) {
        ⟦name = text;¦name = text;
        age = years;⟧
    }
    public String summary() {
        return ⟦name¦name + " " + age⟧;
    }
}`,
[['Ray 35 Flora 40','Ray 35\nFlora 40'],['Lin 0 Tao 24','Lin 0\nTao 24']],
'在 change 中写两次赋值，summary 中用一个空格把两项连接起来。','change 完成状态更新，summary 回答目前的资料。两种方法各自的参数与结果都清楚。',s=>J(`Profile p = new Profile();
for (int i = 0; i < 2; i++) {
    p.change(in.next(), in.nextInt());
    System.out.println(p.summary());
}`,'',s),'修改 Profile，连续输入两组姓名和年龄'),
C('让入口类找到另一个文件中的 Profile',
'准备两个公开类，一个管理资料，另一个提供程序入口。入口仍使用前面熟悉的 Main。Profile 仍然负责资料，两类放在同一个包中即可相互使用可访问的成员。|在普通 javac 文件项目里，公开顶层类 Profile 放在 Profile.java，公开顶层类 Main 放在 Main.java。学习工具用独占一行的 ~// file: Profile.java~ 标记第二份源文件，运行时会据此拆分。它属于工具约定，移到普通编辑器时请真的建两个文件。|一个源文件也可包含额外的非公开顶层类，前面的小示例就是这种写法。同一工程可以有多处 main，此处只选 Main 的入口启动。',
T(['源文件','主要职责'],['Main.java','从 main 开始，创建 Profile，安排调用和输出'],['Profile.java','定义字段、查询和修改方法']),
'若声明 public class Profile，按这里的文件项目约定应该放在哪里？','Profile.java','公开顶层类与文件名一致，含大小写。','person.txt','扩展名和大小写都不匹配。','把整个 Profile 塞进 main 方法','这里要的是独立的公开顶层类。','先看 public class 后面的名字。')
],
[J(`Profile profileA = new Profile();
System.out.println(profileA.getName());
System.out.println(profileA.getAge());
profileA.setAge(25);
System.out.println(profileA.getAge());`,'',file),'','Flora\n20\n25',
[['Profile profileA','准备调用对象','Main 负责入口，另一个文件定义 Profile。'],['profileA.setAge','给出实参','把具体数字 25 交给设置方法。'],['public void setAge','找到形参','形参 value 接收 25，写回当前对象的 age。']],
['删掉设置语句，最后一次查询得到多少？',['20','25','0'],0,'移除唯一一次修改后，年龄仍是显式初值 20。'],'把 25 换成 profileA.getAge() + 2。预测第二次查询与第一次相差多少。'],
['补全 Profile.java。setAge 接收整数并保存，ageAfter 返回经过指定年数后的年龄，但不修改当前资料。主入口会输出姓名、当前年龄、预测年龄、再次取得的当前年龄。','输入当前年龄与经过年数，均为 0 至 100 的整数。输出一行，首项为 Flora，各项间一个空格。',
J(`Profile p = new Profile();
p.setAge(in.nextInt());
int years = in.nextInt();
System.out.println(p.getName() + " " + p.getAge() + " "
        + p.ageAfter(years) + " " + p.getAge());`,'',file.replace('age = value;','⟦¦age = value;⟧').replace(/\n}$/,`
    public int ageAfter(int years) { return ⟦age¦age + years⟧; }
}`)),
[['25 5','Flora 25 30 25','年龄更新后做预测'],['0 3','Flora 0 3 0','年龄可以为零'],['40 0','Flora 40 40 40','零年后的结果'],['60 20','Flora 60 80 60','预测不会写回']],
['注意源文件标志线下方才是 Profile 的实现。','setAge 把收到的 value 写进 age。','ageAfter 用普通加法返回 age 与 years 之和，不要再做赋值。'],
['哪一个方法可以把调用结果直接赋给 int 变量？',['void setAge(int value)','int getAge()','String getName()'],1,'getAge 交回 int，另外两个一个无返回值，一个返回字符串。']],
['解释 profileA.setAge(profileA.getAge() + 5) 中每次调用的角色。','先由 getAge 交回当前整数，外部加五得到实参值。setAge 的整型形参接收这个值，并在方法内改写年龄。设置动作没有返回值。',['能拆开方法头和方法体','能分清形参、实参和返回值','能在两个文件中定位调用者和实现'],
[['void 方法也能写 return 吗？','可以写不带结果的 return 提前结束这次调用。不能给 void 方法交回一个数据值。'],['为什么一个方法后面是括号，一个字段没有？','括号用于传入实参并表示调用。字段直接保存值，访问时写点号和字段名即可，前提是该成员对当前位置可见。']]]
)

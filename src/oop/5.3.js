import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const family=`class Member { }
class Creator extends Member { }
class Illustrator extends Creator { }
class Planner extends Member { }`
const selection=`int n = in.nextInt();
Member p = null;
if (n == 1) p = new Member();
if (n == 2) p = new Creator();
if (n == 3) p = new Illustrator();
if (n == 4) p = new Planner();`
export default teach('5.3',34,'使用 instanceof 判断一个非空对象能否当作某种类型使用。能解释 null、父子类、兄弟类三种情况，并区分编译不通过和运行后得到 false。',
[
 ['类型检查 · instanceof','检查左侧非空对象能否作为右侧指定的引用类型使用，得到布尔值。这里先使用各主流版本都支持的传统写法。','boolean ok = value instanceof Creator;'],
 ['类型相容 · Compatibility','一个创作者实例既属于 Creator，也属于它的父类 Member 与祖先 Object。能当作父类使用不要求实际类名字完全相同。','new Creator() instanceof Member'],
 ['空引用 · null','没有指向任何对象的引用值。对符合编译规则的 instanceof 表达式，左边是 null 时结果为 false。','Object x = null;\nboolean ok = x instanceof Member;']
],
[
C('知道手里有一名成员，怎样判断他是不是创作者',
'上节把 Creator 实例放进 Object 变量后，实际的创作者身份并没有丢。现在换一个需求，程序拿到一份 Member 资料，想知道它可不可以当作创作者来处理。|Java 提供 ~instanceof~。读作“左边这个值现在指向的对象，是不是右边这个类型的实例”。例如 ~p instanceof Creator~ 的结果是一个布尔值，可以保存起来，也能用作 if 条件。|它询问的范围还包括目标类型的子类。如果 Illustrator 继承 Creator，而 Creator 又继承 Member，一名插画师同时具备这三层身份。一次检查为真，并不意味着其他类型检查都必须为假。',
D('同一份插画师记录',['具体类型','Illustrator g = new Illustrator();','g instanceof Illustrator → true','实际创建的类型为 Illustrator。'],['向上一层','g instanceof Creator','true','插画师也是创作者。'],['继续向上','g instanceof Member','true','创作者属于人员，兼容关系继续成立。']),
'想问“这份记录能否按创作者处理”，且插画师也应通过，应选择什么？','value instanceof Creator','目标类型本身与它的子类都符合。','类的短名必须等于 Creator','会排除实际类名为 Illustrator 的创作者。','value == null','这是在检查有没有实际目标。','把“属于这一类”与“具体类名完全相同”分开。'),
R('依次检查普通成员 p',
'本例先创建一个普通 Member，这里保留 p 的声明类型与实际类型。它当然可以当作 Object，也可以当作 Member。但它并没有经由 new Creator 创建，单凭 Member 的身份无法认定它是创作者。|三条判断都可以通过编译。为什么第三条明知道这次实际放的是普通成员，编译器还愿意让你问？因为 p 的声明类型 Member 确实也可以保存一个创作者的引用。编译器不会把每一条合法的检查都替你折成固定答案。|请按 Object、Member、Creator 的先后给出三行结果。',
J(`Member p = new Member();
System.out.println(p instanceof Object);
System.out.println(p instanceof Member);
System.out.println(p instanceof Creator);`,'',family),
'true\ntrue\nfalse','普通成员属于前两种类型，却没有创作者身份。第三个问题可以问，答案为假。','最后一项不是在问 Member 有没有 Creator 子类，而是眼前这份对象是不是创作者。','只关注这一次真正执行的 new Member。'),
F('让插画师也通过创作者检查',
'主程序会根据输入建立普通成员、创作者、插画师或策划。我们只想知道能否按创作者处理。初稿取实际类再检查它是否恰好为 Creator.class，于是 Illustrator 被漏掉。|请把判断换成 instanceof。注意右侧写目标类型名，不加引号，也不在类型名后面写空括号。这里没有创建新对象，只是对已经拿到的引用做判断。|输入 3 对应插画师，是能区分两种写法的关键用例。',
`static boolean canStudy(Member p) {
    return ⟦p.getClass() == Creator.class¦p instanceof Creator⟧;
}`,
[['3','true'],['2','true'],['1','false'],['4','false']],
'需要接受 Creator 及其后代。把 p 放在 instanceof 左边，右边使用 Creator。','Illustrator 的实际类不是恰好 Creator，但它确实属于创作者类型。',s=>J(selection+'\nSystem.out.println(canStudy(p));',s,family),'输入 1 人员、2 创作者、3 插画师、4 策划，判断是否属于创作者'),
C('为什么 Creator 直接检查 Planner 会编译失败',
'现在把左边的变量声明成 Creator，右边要检查 Planner。两者在本课中都是普通类，各自直接继承 Member，彼此没有继承关系。因为 Java 类只能有一个直接父类，不可能存在同时继承这两个互不相属类的具体类。|编译器光看两边的类型关系就能排除可能性，因此 ~s instanceof Planner~ 会被拒绝。若将同一份创作者引用放入 Member 变量 p，~p instanceof Planner~ 就是一个一般而言有可能成立的问题，程序能运行，这次答案为 false。|这里的结论限定在例子里的两个普通兄弟类。接口允许运行时对象具有多种能力，不能把这个判断机械套到所有接口组合上。',
P('Creator s = new Creator();\n// 编译时就不允许\nboolean a = s instanceof Planner;','Member p = new Creator();\n// 能运行，答案为 false\nboolean b = p instanceof Planner;',['声明为创作者','声明为人员']),
'为什么右边代码可以运行？','声明为 Member 的变量原则上也可能指向策划','实际这次指向创作者，所以运行时给出 false。','赋给 p 后创作者已经变成策划','赋值没有更改实际对象。','Planner 会自动变成 Creator 的父类','两者的类定义没有变化。','先让编译器看声明类型，再让运行时看目标对象。'),
R('空引用参与判断时会发生什么',
'有一份 Member 变量 p，暂时没有登记任何资料，所以我们明确把它设为 null。这时直接调用 p.getClass() 会遇到没有目标的问题，而 ~p instanceof Member~ 可以安全地给出 false。|接下来把一位策划的引用放进 p，再执行两个类型检查。p 的声明仍是 Member，同一份变量在不同时刻可以保存不同的值。|本例同时打印一次与 null 的相等判断。请区分“现在没有对象”与“现在是不是一名人员”这两个不同的问题。',
J(`Member p = null;
System.out.println(p == null);
System.out.println(p instanceof Member);
p = new Planner();
System.out.println(p instanceof Member);
System.out.println(p instanceof Creator);`,'',family),
'true\nfalse\ntrue\nfalse','起初没有对象，空引用检查通过，类型检查为假。改指向策划以后，它是人员，但不属于创作者。','null 不能当成一个实际的 Member 对象，尽管变量的声明类型为 Member。','以 p = new Planner() 为分界，分别判断前后。'),
F('按具体程度安排分类顺序',
'任务改为给一条资料贴上最具体的分类标签。插画师显示 GRAD，其他创作者显示 STUDENT，策划显示 TEACHER，其他人员显示 PERSON，空引用显示 EMPTY。|如果开头直接问“是人员吗”，所有非空的分支都会被提前接收，后面的类别就看不到了。先从最具体的 Illustrator 开始，再问 Creator。空引用单独处理，最后留下普通成员。|每条 return 都会结束本次方法，因此要考虑前面已经截走哪些可能的值。',
`static String label(Member p) {
    if (p == null) return "EMPTY";
    ⟦if (p instanceof Member) return "PERSON";¦if (p instanceof Illustrator) return "GRAD";⟧
    if (p instanceof Creator) return "STUDENT";
    if (p instanceof Planner) return "TEACHER";
    return "PERSON";
}`,
[['3','GRAD'],['2','STUDENT'],['4','TEACHER'],['1','PERSON'],['0','EMPTY']],
'先问范围最窄的插画师。其他创作者由下一句接收，所有剩下的非空人员放在最后。','范围有包含关系时，先问更具体的类型，能避免宽泛条件吞掉后续分类。',s=>J(selection+'\nSystem.out.println(label(p));',s,family),'输入 0 为空，1 人员、2 创作者、3 插画师、4 策划'),
C('类型判断本身不会改变变量',
'写完 ~if (p instanceof Creator)~，基于 JDK 8 的这套传统语法中，原变量 p 的声明仍旧是 Member。判断返回 true，意味着实际目标适合当作 Creator 使用，不意味着编译器从此把这个名字直接改写成 Creator 变量。|如果确实要读取创作者特有的团队，可以在通过检查以后，将引用显式转换到一名 Creator 类型的局部变量，再从它发出 getTeam 请求。第 5.8 节会亲手练这个过程。|许多时候，只要调用父类已经约定好的 badge 就能得到合适的介绍，也就不必为每一种子类都写一长串类型判断。先明确究竟需要问的是类型，还是统一的行为。',
T(['问题','合适的工具'],['有没有对象','p == null'],['属于创作者或其子类吗','p instanceof Creator'],['实际类信息是什么','非空时调用 p.getClass()'],['只想取得人员介绍','按约定调用 p.badge()']),
'单独求出 p instanceof Creator 后，原来的 p 会自动指向新建的创作者吗？','不会，表达式只产生一个布尔值','既没有 new，也没有给 p 赋值。','会，无论结果真假都转换','这是判断表达式。','只有结果为 true 才新建创作者','原来的实例已经具备对应身份。','寻找是否发生了实际的创建或引用赋值。')
],
[J(`Creator s = new Creator();
Member p = s;
// System.out.println(s instanceof Planner);
System.out.println(p instanceof Planner);
System.out.println(p instanceof Member);
System.out.println(p instanceof Creator);
p = new Planner();
System.out.println(p instanceof Planner);`,'',family),'','false\ntrue\ntrue\ntrue',
[['Member p','同一目标，不同声明','s 与 p 一开始都指向那名创作者。'],['s instanceof Planner','保留本例的编译反例','若解除这行注释，编译器会发现两个普通兄弟类不相容。'],['p = new Planner','更换当前目标','这时 p 真的拿到一名策划，最后一次检查才为真。']],
['第一条实际执行的 println 为什么是 false？',['p 声明为 Member，所以永远为假','当时实际对象是创作者','所有引用都是 null'],1,'换到另一名策划对象后，同一个变量上的检查结果会变化。'],'先取消注释并只编译，读出哪个变量与 Planner 不相容。再改用 p 作为左侧，重新运行。'],
['做一个身份检查器。根据输入得到一份资料，按顺序打印三个布尔值，分别回答有没有对象、是否属于创作者（含插画师）、是否属于策划。','输入一个整数，0 为空，1 普通成员，2 创作者，3 插画师，4 策划。输出三个小写布尔值，用空格分隔。',
J(selection+`
boolean present = ⟦p == null¦p != null⟧;
boolean student = ⟦p instanceof Illustrator¦p instanceof Creator⟧;
boolean teacher = ⟦p instanceof Member¦p instanceof Planner⟧;
System.out.println(present + " " + student + " " + teacher);`,'',family),
[['2','true true false','普通创作者'],['3','true true false','插画师也算创作者'],['0','false false false','没有实际目标'],['4','true false true','策划分支'],['1','true false false','普通成员']],
['第一项检查 p 是否不等于 null。','第二项右侧应该选 Creator，从而覆盖它自己的后代。','第三项只接受 Planner 分支。传统 instanceof 对空引用自然返回 false。'],
['左侧声明类型允许检查，且当前值为 null，instanceof 的结果如何？',['true','false','自动创建对象'],1,'没有任何实际目标能满足类型检查。']],
['对比 s instanceof Planner 和 p instanceof Planner。若 s 是 Creator 变量、p 是保存同一对象的 Member 变量，为什么两句结果不同？','这里 Creator 与 Planner 是互不相属的普通类，编译器会拒绝第一句。Member 在声明上可能接收策划，因此第二句能运行，检查实际目标是创作者以后得到 false。',['能按类型层次判断多个结果','能识别兄弟类导致的编译限制','能处理 null 和条件先后'],
[['instanceof 可以左边写 int 变量吗？','本节使用传统引用类型判断，左边应是合适的引用表达式。int 属于基本类型，不适用这套主线写法。'],['getClass 和 instanceof 怎样选择？','getClass 取得对象实际类的信息，适合询问精确类型。instanceof 询问是否属于指定类型，也包括子类，空引用时返回 false。']]]
)

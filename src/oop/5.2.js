import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const family=`class Member { }
class Creator extends Member { }`
export default teach('5.2',36,'从 java.lang.Object 这条共同父类关系解释为什么 println 能接收 Member 与 Creator。能明确区分引用的声明类型、对象的实际类型和对象的文字表示。',
[
 ['根类 · Object','Java 类继承体系的根，位于 java.lang 包。未显式继承其他类的普通类通常直接继承它。','class Member extends Object { }'],
 ['声明类型 · Declared type','声明变量时写下的类型，它限制通过这个变量能直接发出哪些请求。','Object value = new Creator();'],
 ['实际类型 · Runtime class','某个对象运行时所属的具体类。把它的引用保存到更一般的变量里，不会重新创建或替换原对象。','value.getClass().getSimpleName()'],
 ['文字表示 · String representation','对象可以通过 toString 提供一段说明自己的文字，打印对象时常会用到它。','System.out.println(value);']
],
[
C('顺着上一讲的继承树再往上走一步',
'画过 Illustrator、Creator、Member 后，Member 上面还有谁？如果我们只写 ~class Member { ... }~，它仍然会直接继承 Java 提供的 Object。Object 自己位于继承树顶端，不再有一个更高的普通父类。|Object 的完整名字是 ~java.lang.Object~。普通 Java 源文件能够直接使用这个包里的可访问类型，因此不需要另外导入它。也可以明确写 extends Object，通常省略即可。|这条共同关系带来两件很实用的事。不同类的实例都能交给声明接收 Object 的方法，还能使用 Object 提供的一组通用操作。接下来分别考察这两件事。',
D('沿类关系走到顶端',['创作者','class Creator extends Member { }','Creator → Member','父类由 extends 明确指定。'],['人员','class Member { }','Member → Object','普通成员类没有写出直接父类。'],['共同根类','java.lang.Object','Object','提供 toString、equals、getClass 等操作。']),
'Creator 继承 Member，Member 没有显式写 extends。Creator 的直接父类和更上层祖先分别是谁？','Member 与 Object','先看明确指定的父类，再看 Member 默认的父类。','Object 与 Member','Creator 的直接父类已有明确声明。','Creator 与 Object','一个类不会直接继承自己。','把每个类的 extends 关系单独写出来。'),
R('同一个对象可以通过两种名字找到',
'先按要求创建创作者对象，再把引用值交给类型为 Object 的变量 o。赋值没有再次 new，两个变量仍然能找到同一条创作者记录。|为了观察实际类型，这里先借用 ~getClass()~ 取得描述对象实际类的信息，再调用 ~getSimpleName()~ 取容易阅读的类短名。对于这个普通命名类，得到的文字就是 Creator。|最后一条判断比较 s 与 o 是否指向同一个对象。不要只看等号两边变量声明时写的类型名。我们在第二讲学过，复制一份引用可以继续找到同一对象。',
J(`Creator s = new Creator();
Object o = s;
System.out.println(s.getClass().getSimpleName());
System.out.println(o.getClass().getSimpleName());
System.out.println(s == o);`,'',family),
'Creator\nCreator\ntrue','两次查询从不同的声明类型出发，仍然找到了同一名 Creator 实例。','把引用放进 Object 变量不会重新构造一个 Object 实例。','数一数真正执行了几次 new。'),
F('写一个能接收多种对象的识别方法',
'方法 displayType(Object value) 只需要询问实际类型。只要传入非空对象，就可以通过 Object 已有的 getClass 完成工作，无须给 Member、Creator、String 分别写三份重载。|主程序根据输入选择创建普通成员、创作者或一段字符串。先约定本次一定传入非空引用。请让方法交回实际类型的短名，避免一律返回声明里写的 Object。|真实项目中并不需要频繁查询对象类别。这个练习专门用来观察同一个方法如何接受不同来源的值。',
`static String displayType(Object value) {
    return ⟦"Object"¦value.getClass().getSimpleName()⟧;
}`,
[['1','Member'],['2','Creator'],['3','String']],
'先调用 value.getClass()，再向返回的类信息调用 getSimpleName()。','Object 形参既能接收人员与创作者，也能接收字符串。实际对象由每次实参决定。',s=>J(`int choice = in.nextInt();
Object value;
if (choice == 1) value = new Member();
else if (choice == 2) value = new Creator();
else value = "Java";
System.out.println(displayType(value));`,s,family),'输入 1 选 Member，2 选 Creator，3 选 String'),
C('println 的参数为什么可以是一名成员',
'第一讲我们用 println 打印整数、布尔值、字符串。这里又把 Member 交给它。Java 的输出流提供多种 println 重载，其中一项可以接收 Object。一个普通 Member 实例或 Creator 实例都与这个参数相容。|对于 ~println(Object x)~，可以先理解为把对象按规则变成文字，再把这段文字和换行写出去。非空对象通常会通过它的 toString 方法给出文字。如果这里传入的 Object 引用为 null，则会打印文字 null。|使用者不用先把对象的所有字段列成一个参数列表。能看见哪段文字，取决于对象这条转换路线提供了什么内容，不一定自动包含你关心的姓名与年龄。',
P('Member p = new Member();\nSystem.out.println(p);','Object value = p;\nString text = String.valueOf(value);\nSystem.out.println(text);',['直接打印普通对象','分解为取文字和打印']),
'当普通 Member 没有重写 toString，为什么 System.out.println(p) 仍能编译？','它可以使用接收 Object 的重载，并沿用继承的通用方法','Member 本来就是 Object 的后代。','编译器会临时生成一个 println(Member)','不需要为每个自定义类型生成新重载。','只有 String 才能打印','println 还提供其他参数类型的入口。','先观察输出流是否已有一个足够一般的参数类型。'),
R('默认文字的后半段不适合拿来背',
'如果一个类没有自定义 toString，Object 的常见默认实现把运行时类名、一个 @ 符号和散列码的十六进制表示连在一起。本例的 Member 在未命名包里，所以开头可以看到 Member@。|后面的数字并不承诺是对象的内存地址，也不保证不同对象永远不同。它不适合用来判断两个对象是否相同，更不应该写成练习中的固定答案。|为了得到稳定的观察结果，下方只检查是否以相应的文字开始。再把一个明确的 Object 空引用交给 println，看看这个重载怎样处理缺少目标的情况。',
J(`Object p = new Member();
Object s = new Creator();
System.out.println(p.toString().startsWith("Member@"));
System.out.println(s.toString().startsWith("Creator@"));
Object empty = null;
System.out.println(empty);`,'',family),
'true\ntrue\nnull','两个类都沿用默认实现，实际类名决定前缀。Object 变量为空时打印 null 文字。','判断的是前缀是否匹配，无须猜测散列码。末行传入的是一个 Object 类型变量。','Creator 会沿用方法体，却仍然具有自己的实际类名。'),
F('让通用方法在没有对象时也能回答',
'下一步把 null 纳入需求。我们约定，空引用显示“没有对象”，其他值显示实际类名。若一开始就写 value.getClass()，value 为 null 时没有可以接收这次请求的对象，程序会在运行时中断。|先检查有没有目标，再去查询类型。空值分支直接 return，后续语句就只会在非空时执行。用这个顺序可以把特殊情况处理清楚，而不必让整个方法套进许多层 if。',
`static String describe(Object value) {
    ⟦// 先处理没有目标的情况¦if (value == null) return "没有对象";⟧
    return value.getClass().getSimpleName();
}`,
[['0','没有对象'],['1','Member'],['2','Creator']],
'先写 if (value == null) return "没有对象";，其余仍走下面的正常查询。','空引用是一种值，但它没有指向实际对象。处理完这种情况再沿点号调用方法。',s=>J(`int n = in.nextInt();
Object value = null;
if (n == 1) value = new Member();
if (n == 2) value = new Creator();
System.out.println(describe(value));`,s,family),'输入 0 表示没有目标，1 表示人员，2 表示创作者'),
C('既然都能放进 Object，为什么还要写 Member',
'使用一个很一般的参数可以接受多种对象，但它也会限制你能够直接发出的请求。若变量声明为 Object，编译器只知道它至少具备 Object 的可见操作。即使眼前这次实际传进来的是创作者，也不能直接通过这个变量写 getTeam()。|如果一种任务需要每名成员都能回答年龄，使用 Member 作为参数更能表达需求。若只需要通用的文字表示或其他 Object 操作，Object 才足够。|接下来要解决的正是这种区别。第一步用 instanceof 判断当前目标与某类的关系，第二步让每个对象按自己的方式提供文字和相等性判断。',
T(['声明的参数','肯定可以从这种类型发起的适当操作'],['Object value','toString、equals、getClass'],['Member p','以上操作及 Member 公开的姓名、年龄查询'],['Creator s','还可以要求创作者公开的团队查询']),
'要求每次都能调用 getAge，Member 与 Creator 都支持，Object 没有。最合适的共同参数类型是什么？','Member','能接受两种资料，也明确提供年龄查询。','Object','从 Object 类型无法直接请求年龄。','Creator','会排除普通成员。','既要允许这两种输入，又要让所需操作在编译时就存在。')
],
[J(`Member p = new Member();
Creator s = new Creator();
Object o = s;
show(p);
show(s);
show(o);`,`static void show(Object value) {
    System.out.println(value.getClass().getSimpleName());
}`,family),'','Member\nCreator\nCreator',
[['Object o','换声明类型','o 接收创作者引用，实际目标没有变。'],['show(p)','同一入口','适用于普通成员，也能接收创作者。'],['getClass()','观察实际类型','输出类的短名，避开每次可能不同的散列码。']],
['若把 o = s 改成 o = p，最后打印什么？',['Creator','Member','Object'],1,'此时最后一份引用指向原来的普通成员。'],'在 show 内再加一句 System.out.println(value)，比较默认文字的类名前缀。再次运行时无需假定后缀一定变化或不变。'],
['完成一个资料类型核对器。依次读取三个标志，0 表示没有对象，1 为 Member，2 为 Creator，3 为字符串。统一交给 describe。非空打印实际类短名，空引用打印 EMPTY。','输入三个 0 至 3 的整数。对应输出三行。',
J(`for (int i = 0; i < 3; i++) {
    int n = in.nextInt();
    Object x = null;
    if (n == 1) x = new Member();
    if (n == 2) x = new Creator();
    if (n == 3) x = "Java";
    System.out.println(describe(x));
}`,`static String describe(Object x) {
    ⟦return "Object";¦if (x == null) return "EMPTY";
    return x.getClass().getSimpleName();⟧
}`,family),
[['1 2 0','Member\nCreator\nEMPTY','普通成员、创作者与空值'],['3 0 2','String\nEMPTY\nCreator','接收另一个类的实例'],['0 0 0','EMPTY\nEMPTY\nEMPTY','每次都缺少目标'],['2 1 2','Creator\nMember\nCreator','相同入口不同对象']],
['统一入口只要求参数是 Object。','先检查 x == null，直接返回约定的文字。','其余情况用 x.getClass().getSimpleName()，不要仅输出参数声明。'],
['Object o = new Creator() 后，o.getClass().getSimpleName() 得到什么？',['Object','Creator','Member'],1,'实际创建的对象仍是 Creator。']],
['一份 Creator 为什么能交给 println(Object)，而 Object 变量又不能直接调用 getTeam？','Creator 沿父类关系也是 Object，可以传给接收 Object 的入口。声明为 Object 的变量却只承诺共同能力，编译器在 Object 中找不到 getTeam，因此不能直接发起这项请求。',['能沿父类链找到 Object','能解释默认文字与实际类名','能选择满足需求的共同参数类型'],
[['int 也是 Object 的子类吗？','int 是基本类型。需要把整数交给 Object 形参时，编译器可以按规则装箱成 Integer。第八讲会实际操作。'],['打印 null 为什么有时编译器会报有歧义？','直接写 println(null) 可能在多个互不包含的引用重载间无法选择。这里先把 null 存进明确为 Object 的变量，调用入口就清楚了。']]]
)

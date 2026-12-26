import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const ancestors=`class Member {
    public String badge() { return "人员 Nina"; }
    @Override
    public String toString() { return "Nina"; }
}
class Creator extends Member {
    @Override
    public String badge() { return "创作者 Nina Tide"; }
    public String getTeam() { return "Tide"; }
}`
const family=ancestors+'\nclass Illustrator extends Creator { }'
const show=`static String show(Member p) { return "P " + p.badge(); }
static String show(Creator s) { return "S " + s.badge(); }`
export default teach('5.6',44,'沿编译和运行两个时间点追踪一次方法调用。能预测重载与重写同时出现的结果，区分实例方法动态分派、静态方法和字段选择。',
[
 ['绑定 · Binding','把调用处的一次请求同可以执行的方法联系起来。先由编译器确认能调用的声明，普通可重写实例方法还要在运行时选择实现。','Member p = new Creator();\np.badge();'],
 ['动态绑定 · Dynamic binding','通过父类等较一般的类型发出可重写实例方法请求时，运行时会按实际接收者找到合适的重写实现。','Member p = new Creator();\nSystem.out.println(p.badge());'],
 ['重载解析 · Overload resolution','在本课普通调用里，编译器根据可见的方法声明和实参表达式的编译时类型等规则选择目标签名。','Member p = new Creator();\nprint(p);']
],
[
C('先确定能不能问，再看由谁回答',
'把一名创作者保存在 ~Member p~ 里，询问它的介绍。先看左边的声明，编译器需要在 Member 能提供的操作中找到 badge()。这一步通过，才有机会运行。随后目标实际是一名 Creator，Creator 又给这个方法提供了重写，所以运行时执行创作者版。|请在下方保持实际对象为 Creator，先把请求切成 getTeam。当前的 Member 没有这个方法，程序在检查声明时就停下。再只把变量声明改为 Creator，看看哪一步恢复正常。|最后换成 Illustrator。若它自己没有重写，运行时会沿父类方向找到最近的适用实现。这个图用固定的三层类做推演，后面的程序会用实际 Java 编译和运行核对。',
T(['先后','检查的关注点'],['第一步','变量声明能否接住对象，方法是否可见，参数是否适用'],['第二步','对已经选中的可重写实例方法，实际接收者使用哪份实现']),
'Member p = new Creator() 后，Member 有 badge 且 Creator 已重写。p.badge 会执行哪一个版本？','Creator 版本','编译时通过了 Member 提供的入口，运行时实际对象是创作者。','一定执行 Member 版本','这是将编译时声明直接当成了最后选择的实现。','不能通过编译','Member 本身已经声明可以响应这个请求。','分别看等号左侧的声明和右侧的 new。'),
R('最具体的类没有实现时，沿哪条路找',
'先从创作者这一层开始查找实现。这里再延长一层，增加未重写任何方法的 Illustrator。让三条变量声明都写 Member，分别装入普通成员、创作者和插画师。|现在三次请求使用同一签名 badge()。第一份对象在 Member 里得到人员版，第二份对象在 Creator 里就找到了重写，第三份从 Illustrator 开始，那里没有新实现，向上到 Creator 就找到了。|这里用沿树上行的方式帮助你预测结果。程序真实执行时 JVM 可以优化具体的调用过程，关键是最后选择的实现要符合这些语言规则。',
J(`Member a = new Member();
Member b = new Creator();
Member c = new Illustrator();
System.out.println(a.badge());
System.out.println(b.badge());
System.out.println(c.badge());`,'',family),
'人员 Nina\n创作者 Nina Tide\n创作者 Nina Tide','Illustrator 继承最近的创作者实现。三个变量声明相同，实际接收者不同。','第三条不必退回最上面的 Member，先检查直接父类 Creator。','为每份实际对象从自己的类型开始，找到第一个合适的 badge 实现。'),
F('在最具体的一层加入自己的回答',
'插画师现在有独立的介绍需求。指定输入的创作方向，例如海报，直接用一份 Member 变量持有这名插画师，打印后要得到“插画师 Vision”。|初稿只给 Illustrator 写了一个带字符串参数的 badge。它不会改变 main 的无参请求，所以输出仍停留在父类。请改成无参重写，加上 @Override 并使用已经保存在对象里的创作方向。不要改动 Member 类型的主程序变量。',
`class Illustrator extends Creator {
    private String field;
    Illustrator(String f) { field = f; }
    ⟦public String badge(String text) { return text; }¦@Override
    public String badge() { return "插画师 " + field; }⟧
}`,
[['Vision','插画师 Vision'],['Java','插画师 Java']],
'主程序调用 badge()，括号中没有实参。子类的声明也应写 public String badge()。','新实现匹配了原签名。即使入口变量仍声明为 Member，运行时也能选到 Illustrator 的新回答。',s=>J(`Member p = new Illustrator(in.next());
System.out.println(p.badge());`,'',ancestors+'\n'+s),'输入创作方向，补上 Illustrator 的无参重写'),
C('参数的实际对象会不会让编译器重新选重载',
'前面讨论的是谁来接收一个实例方法请求。现在换到参数的位置。有两个同名静态方法 show，一个接收 Member，一个接收 Creator。调用处写 ~Member p = new Creator(); show(p);~。|重载选择在编译时进行。表达式 p 的声明类型是 Member，编译器不能假设每次 p 都是 Creator，因此这里选 show(Member)。如果随后在 show(Member) 内部调用 p.badge()，这个实例请求仍按实际的创作者选择重写实现。|写在同一条执行路线上的两种机制可以给出不同层次的答案。分清当前是在给外层调用选参数版本，还是在给内层请求找对象自己的实现。',
P('static void show(Member x) {\n    System.out.println(x.badge());\n}\nstatic void show(Creator x) { ... }','Member p = new Creator();\nshow(p);',['两份可选的参数列表','先确定实参表达式的类型']),
'外层 show(p) 选中哪一个签名？','show(Member)','p 的编译时类型为 Member。','show(Creator)','new Creator 决定实际对象，但这里重载按 p 的声明类型选择。','两个都会自动执行','一次调用选定一个适用的方法。','把外层 show 与内部 badge 分开分析。'),
R('一份对象，两条声明，四个标记',
'下面让重载的两个 show 在开头分别打印 P 和 S，表示接收参数的版本。随后都调用同一个无参 badge，接上实际对象提供的介绍。|s 与 p 指向同一个创作者。第一次把声明为 Creator 的 s 作为实参，第二次则将声明为 Member 的 p 交进去。因为两个变量的编译时类型不同，所以选中的外层方法可能不同。|现在看每行第二部分。两份局部变量指向的对象是否变化？把“外层重载字母”和“内层介绍”分别判断后再连成完整一行。',
J(`Creator s = new Creator();
Member p = s;
System.out.println(show(s));
System.out.println(show(p));`,show,ancestors),
'S 创作者 Nina Tide\nP 创作者 Nina Tide','实参类型让两次 show 分别选中 Creator 和 Member 重载。两次 badge 的接收者都是实际创作者。','开头的字母由外层重载决定，后面的介绍由实例方法的重写决定。','先遮住两个 show 方法体，选完签名再打开它们检查 badge。'),
F('让父类统一输出外框，子类只填内容',
'父类已经写好 message 方法，它将方括号放在展示内容的两边。方括号中要放什么，由可重写的 badge 决定。Creator 可以只改内容，不必重写整套 message。|请在创作者中补充介绍，返回团队名和输入编号。main 只知道 Member，调用 p.message。进入 Member 中的 message 后，它又对当前对象发出一次普通的 badge 请求。当前对象仍是创作者，所以这次能走到 Creator 版本。|这也解释了上一讲的一个细节，进入父类方法体并不会把当前对象换成另一名普通成员。',
`class Creator extends Member {
    private String code;
    Creator(String code) { this.code = code; }
    @Override
    public String badge() { return ⟦super.badge()¦"Tide " + code⟧; }
}`,
[['A17','[Tide A17]'],['B3','[Tide B3]']],
'message 已经提供两侧的方括号。只在 badge 中交回 "Tide " 加上 code。','父类方法中普通的实例调用仍然根据当前实际对象选择实现，因此一份外框能够呈现不同内容。',s=>J(`Member p = new Creator(in.next());
System.out.println(p.message());`,'',`class Member {
    public String badge() { return "人员"; }
    public String message() { return "[" + badge() + "]"; }
}
`+s),'输入创作者编号，完成方括号内部的内容'),
C('不要把所有同名成员都按重写来判断',
'动态分派适用于这里这些可重写的实例方法。若父类和子类各自声明同名字段，直接读字段时，根据引用表达式的编译时类型选择。静态方法的同名同签名声明属于隐藏，建议通过类名清楚地调用。|private 方法不由独立的子类继承重写。final 实例方法又明确禁止子类再重写。遇到这类声明时，不要套用寻找子类新版本的练习。|还要区分“是否允许重写”和 JVM 实际做了哪些性能优化。学习时只需说明语言保证会选到哪份行为，就能准确预测输出。',
T(['碰到的形式','先使用哪条规则'],['show(p) 有多个参数版本','检查实参编译时类型，完成重载解析'],['p.badge() 为可重写实例方法','检查可用签名后，按实际接收者选实现'],['p.label 是普通字段','按表达式的编译时类型找字段'],['Member.kind() 是静态方法','看指定的类型']),
'父类和子类分别声明同名字段 label，Member p = new Creator()，直接读 p.label，按这里的普通可访问字段规则看哪一份？','Member 声明的字段','字段访问不依照实例方法的动态分派规则。','Creator 声明的字段','这会把字段隐藏误认为方法重写。','自动拼成两个字段的和','一次字段读取有明确的目标。','先确认名字后面有没有表示方法调用的括号。')
],
[J(`Member p = new Creator();
System.out.println(p.badge());
System.out.println(p.toString());
Member q = new Illustrator();
System.out.println(q.badge());
System.out.println(show(p));`,show,family),'','创作者 Nina Tide\nNina\n创作者 Nina Tide\nP 创作者 Nina Tide',
[['p.badge()','找到创作者的重写','Member 允许请求，Creator 提供自己的实现。'],['p.toString()','沿父类继续寻找','Creator 没有另写 toString，使用 Member 的版本。'],['show(p)','先选外层再选内层','入口按 Member 选择，再由真实创作者回答 badge。']],
['给 Illustrator 再添加一个 badge 的重写，只会直接改变上面哪一行输出？',['第一行','第二行','第三行'],2,'只有 q 指向 Illustrator 对象。'],'把 p 的声明类型从 Member 改成 Creator，保留 new Creator()。再比较第一行与最后一行各发生了什么。'],
['补全一次双层分派演示。两个 show 重载分别以 P、S 开头，随后输出对象的 role。Creator 的 role 应显示“创作者 编号”。同一个创作者先用 Creator 变量传入，再用 Member 变量传入。','输入一段编号单词。输出两行，先 S 后 P，其余部分都来自同一位创作者。',
J(`Creator s = new Creator(in.next());
Member p = s;
System.out.println(show(s));
System.out.println(show(p));`,`static String show(Member p) { return "P " + ⟦"人员"¦p.role()⟧; }
static String show(Creator s) { return "S " + s.role(); }`,`class Member {
    public String role() { return "人员"; }
}
class Creator extends Member {
    private String code;
    Creator(String n) { code = n; }
    @Override
    public String role() { return ⟦code¦"创作者 " + code⟧; }
}`),
[['A1','S 创作者 A1\nP 创作者 A1','不同重载，同一实际类型'],['Tide22','S 创作者 Tide22\nP 创作者 Tide22','编号不可写死'],['7','S 创作者 7\nP 创作者 7','数字也按编号文字读取']],
['先保证 Creator.role() 给出完整的“创作者 编号”。','show(Member p) 不应固定返回“人员”，要调用 p.role()。','不要修改变量类型或调用顺序，保留两次外层重载的不同标记。'],
['为什么两行开头不同而介绍相同？',['重载与重写各自在不同阶段生效','两条变量各自创建了一名成员','子类自动隐藏了姓名'],0,'外层 show 由实参声明决定，两次 role 由同一创作者对象决定。']],
['请按两个时间点解释 Member p = new Creator(); show(p) 中 show 与 badge 的选择。','编译器按 p 的声明类型选择接收 Member 的重载，确认能发出 badge 请求。运行时这份引用指向创作者，因而执行创作者重写过的 badge。',['能先检查声明能否发起请求','能沿实际类型找最近重写','能把重载、字段和静态方法分开判断'],
[['编译器明明知道 new Creator，为什么 p.getTeam 不行？','传统声明为 Member 的变量只通过它的声明类型提供直接可用的成员。需要创作者特有的操作时，可以先检查再转换。'],['子类没有重写 toString 就一定用 Object 的版本吗？','先沿父类找。只要 Member 已重写，Creator 就可以直接沿用这一版本。']]]
)

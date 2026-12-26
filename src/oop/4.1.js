import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const base=`class Member {
    public String role() { return "人员"; }
}
class Creator extends Member {
    public String getTeam() { return "Tide"; }
}`
const identity=`class Member {
    private String name;
    public void setName(String name) { this.name = name; }
    public String getName() { return name; }
}`
const family=identity+`
class Creator extends Member {
    public String getTeam() { return "Tide"; }
}
class Planner extends Member {
    public String getEvent() { return "Java"; }
}`
export default teach('4.1',34,'从两类记录的重复部分推导出父类和子类。能用 extends 复用一段行为，判断什么时候适合继承，什么时候应当把对象放入字段。',
[
 ['父类 · Superclass','用来表达一般类型以及共同操作的类，也常被称为基类。子类可以在满足访问规则时复用它的成员。','class Member { String role() { return "人"; } }'],
 ['子类 · Subclass','以一个已有类为基础定义的更具体类型，也叫派生类。可以在共同部分之外增加自己的成员。','class Creator extends Member { }'],
 ['继承 · Inheritance','建立从具体类型到一般类型的关系。子类能复用符合规则的父类成员，无需在源码中再次抄写。','Creator s = new Creator();\nSystem.out.println(s.role());']
],
[
C('把重复的部分圈出来',
'现在需要两种记录，一种表示普通成员 Member，一种表示创作者 Creator。两种记录都要有姓名、年龄，也都要提供读取姓名和年龄的方法。创作者还有一项特别的信息，即团队。|如果完整复制 Member，再在副本里加一项团队，下次调整姓名格式时很可能需要改两处。可以在这里引入继承。先把具有普遍意义的字段与操作整理在 Member，再让 Creator 表达它与 Member 的关系，并补上创作者特有的信息。|从具体类型向一般类型读这句话最容易判断方向。每一名创作者也是一名成员，所以 Creator 是 Member 的一种。反过来，一个普通成员未必有一个所在的团队。',
T(['信息或操作','Member','Creator'],['姓名与年龄','需要','需要'],['查询姓名和年龄','需要','需要'],['所属团队','不一定有','本例需要'],['查询所属团队','不要求','需要']),
'若抽取两个类型共同支持的操作，哪个更适合放在 Member？','查询姓名','两种类型都需要询问姓名。','查询所属团队','这项能力是当前创作者模型的专有部分。','给所有人默认安排一个团队','会给普通成员强加并不适用的状态。','先看表格里哪些行在两列都需要。'),
R('子类中没写这个方法，调用时去哪里找',
'下面给出本讲最小的完整继承例子。~class Creator extends Member~ 读作“定义一名 Creator 类，它继承 Member”。先看 class 之后的名字，这是正在定义的新类型。extends 之后才是它的直接父类。|创作者类内部只写了一个和团队有关的方法。主程序却可以让这个创作者做两件事，一件是读取继承得到的共同称呼，一件是询问所在团队。|当你在 Creator 的大括号内找不到第一个方法时，顺着 extends 到 Member 中去找。本例的 role 是可以继承的公开实例方法，调用时仍然由眼前这个创作者对象接收。',
J(`Creator s = new Creator();
System.out.println(s.role());
System.out.println(s.getTeam());`,'',base),
'人员\nTide','role 在 Member 中定义，由 Creator 继承。getTeam 是 Creator 添加的操作。','一条调用来自父类定义，另一条来自创作者自己。','先找 Creator 后面继承的是哪个类型，再去那里找 role。'),
F('让另一种人员也能使用共同的操作',
'除了创作者，还要给策划 Planner 做一份简短介绍。Member 中已经有 kind 方法，回答共同分类“人员”。Planner 自己持有负责的活动名称，介绍时先取得 kind 的结果，再接上活动。|初稿把共同分类直接写成了“策划”。这样虽然看似合理，却不再遵循本题要求的统一分类。请调用已有的父类方法。这里不需要为 kind 另外新建一个 Member，因为当前 Planner 本来就是 Member 的子类实例。',
`class Planner extends Member {
    String event;
    String describe() {
        return ⟦"策划"¦kind()⟧ + " " + event;
    }
}`,
[['Java','人员 Java'],['Math','人员 Math'],['Music','人员 Music']],
'把引号里的固定文字换成对继承来方法的调用 kind()。','describe 由 Planner 提供，里面可以像使用自己的其他可见实例方法一样调用 kind。',s=>J(`Planner t = new Planner();
t.event = in.next();
System.out.println(t.describe());`,'',`class Member {
    public String kind() { return "人员"; }
}
`+s),'输入活动单词，使用 Member 提供的共同分类'),
C('继承与上一讲的组合怎样选择',
'上一讲的圆保存一个点作为圆心。圆可以向点询问坐标，并不意味着圆本身就是一个点。若写 ~Circle extends Point~，就会向使用者暗示任何希望接收一个点的地方都适合接收圆，这和我们的建模目的并不相符。|创作者与人的关系不同。一条创作者记录也能承担这套模型为普通成员约定的姓名和年龄查询，所以让 Creator 继承 Member 符合这里的语义。|先试着用完整一句中文描述关系。创作者“是一种”人员，圆“有一个”圆心。需要某个对象的服务时，可以用字段保存它。只有真正需要表达一般与特殊关系时，再考虑继承。',
P('class Creator extends Member {\n    String team;\n}','class Circle {\n    Point center;\n    double radius;\n}',['创作者是一种人','圆拥有一个点作为圆心']),
'活动 Event 有一名活动策划 Planner，更自然的关系是什么？','Event 内保存 Planner 字段','活动需要一位策划，但活动本身并非策划。','Event extends Planner','不能因为活动需要策划姓名，就把活动当作一种策划。','Planner extends Event','策划同样不能被当成一场活动。','把“是一种”和“有一位”分别放入原句试读。'),
R('从同一个一般类型长出不同分支',
'下一节会画出继承关系。这里先试一次，一个 Member 可以成为 Creator 和 Planner 两个不同类的父类。它们都复用 getName，却可以分别给自己补上不同动作。|两次 new 分别创建创作者和策划。虽然查询姓名的代码只有一份，读取的实例数据却按当前接收者分别保存。本例为了突出继承，用一个公开 setName 在创建后填写姓名。|注意策划没有因为和创作者共有父类就取得创作者的 getTeam，创作者也不会顺便得到策划的 getEvent。共同的操作沿父类关系向下复用，两个分支之间不会互相抄写。',
J(`Creator s = new Creator();
Planner t = new Planner();
s.setName("Nina");
t.setName("Chen");
System.out.println(s.getName() + " " + s.getTeam());
System.out.println(t.getName() + " " + t.getEvent());`,'',family),
'Nina Tide\nChen Java','两份独立对象各自保存姓名，两个子类还分别添加团队和活动。','共享的是读取姓名的方法定义，实际读到的值来自本次调用的接收者。','为 s 与 t 分别写下 setName 的参数，再匹配各自新增的方法。'),
F('让子类增补自己的那一项',
'继续使用人员和创作者模型。父类提供公开的 setName 与 getName，创作者需要增加团队字段，还要提供一条 summary 把姓名和团队按指定顺序组合起来。|初稿在 Creator 里面又保存了一份 name。main 调用父类的 setName 时，父类写的是自己那份私有字段，创作者新声明的字段仍然保持原值。这样的重复会使两个名字逐渐脱节。请删掉多余字段，直接用已有入口取得姓名。',
`class Creator extends Member {
    ⟦private String name = "未知";¦⟧
    String team;
    String summary() {
        return ⟦name¦getName()⟧ + " " + team;
    }
}`,
[['Nina Tide','Nina Tide'],['Kai City','Kai City']],
'姓名交给 Member 保存，summary 用继承来的 getName() 读它。Creator 自己保存 team。','一个来源保存共同资料，多个子类可以通过同一个公开操作读取，避免重复字段之间发生不一致。',s=>J(`Creator s = new Creator();
s.setName(in.next());
s.team = in.next();
System.out.println(s.summary());`,'',identity+'\n'+s),'只修改 Creator，输入姓名与团队两个单词'),
C('继承解决的重复也有边界',
'父类适合表达所有这些子类都能遵守的共同约定。如果只为了少写两行代码就建立继承，可能让子类带上根本不合适的操作。相同算法可以提取成静态方法，共同使用某个服务也可以把服务存成字段。|另外，继承并不等于获得修改父类全部内部细节的权限。父类希望保护的姓名仍可以声明为 private，子类通过允许的操作使用它。构造方法也有单独的调用规则，并不会作为普通方法直接继承下来。|接下来再回到 Member 的私有 name、age 和 Creator 的 team，看看一份具体的创作者实例怎样同时容纳这些状态。',
T(['问题','优先考虑'],['创作者也应具备普通成员的共同能力','继承'],['矩形要记录一个角点','组合'],['两个无关类型都要计算平方','共享计算方法']),
'仅仅因为两个不相关的类都要用一个平方公式，就让一个继承另一个，主要问题是什么？','难以说明它们为何属于一般与特殊的关系','可复用的计算并不足以证明两种类型之间的可替代关系。','Java 中不能写任何类继承','extends 可以建立合适的继承。','静态方法只能计算字符串','静态工具也能进行数值计算。','问问把子类对象当作父类使用时，含义是否仍然合理。')
],
[J(`Creator student = new Creator();
Planner teacher = new Planner();
student.setName("Nina");
teacher.setName("Bo");
System.out.println(student.getName());
System.out.println(teacher.getName());
System.out.println(student.getTeam());
System.out.println(teacher.getEvent());`,'',family),'','Nina\nBo\nTide\nJava',
[['student.setName','子类使用父类操作','student 的姓名由 Member 定义的方法保存。'],['teacher.setName','复用另一份实例','相同操作写进策划自己的字段。'],['student.getTeam','沿各自分支读取','创作者提供团队信息，策划则提供活动。']],
['普通 Member 对象能否因为有 Creator 子类就调用 getTeam？',['能，所有方向都能共享','不能，这个方法只在创作者分支中定义','只要姓名是 Nina 就能'],1,'子类添加的操作没有反方向成为父类的成员。'],'修改父类的 getName，让它在返回姓名前加一段共同前缀，观察哪两行同时改变。'],
['补全工作室成员的简介。父类已保存姓名，Creator 保存团队，Planner 保存活动。两个子类都要使用继承来的 getName 取得真实姓名，分别把自己的信息接在后面。','输入创作者姓名、团队、策划姓名、活动四个单词。输出两行，分别是创作者姓名与团队、策划姓名与活动。',
J(`Creator a = new Creator();
a.setName(in.next());
a.team = in.next();
Planner b = new Planner();
b.setName(in.next());
b.event = in.next();
System.out.println(a.describe());
System.out.println(b.describe());`,'',identity+`
class Creator extends Member {
    String team;
    String describe() { return ⟦team¦getName() + " " + team⟧; }
}
class Planner extends Member {
    String event;
    String describe() { return ⟦event¦getName() + " " + event⟧; }
}`),
[['Nina Tide Bo Java','Nina Tide\nBo Java','两个分支各自读取姓名'],['Li Art Li Math','Li Art\nLi Math','同名、不同职责'],['An East Wu Music','An East\nWu Music','类别信息正确组合']],
['两个子类都已经声明 extends Member，不需要重新存 name。','在 describe 里使用 getName()，然后接一个普通空格。','Creator 最后接 team，Planner 最后接 event。'],
['class Creator extends Member 可以怎样读？',['每个 Member 都是创作者','Creator 是 Member 的子类','Creator 保存的所有数据都变成静态'],1,'extends 前是本次定义的新类型，后面是它的直接父类。']],
['为什么 Creator 可以继承 Member，而 Rectangle 通常使用一个 Point 字段？','创作者是人员的一种，可以遵循人员的共同约定。矩形只是借助点记录位置，并不成为一种点，所以在字段中组合点更符合本例的含义。',['能说清继承方向','能通过父类操作复用共同功能','能区分类型关系与对象协作'],
[['父类一定得比子类写得更长吗？','没有这种要求。父类只需要提供合适的共同状态与行为，子类可以增补专门的用途。'],['所有重复代码都值得通过继承消除吗？','先判断类型之间是否有清楚的特殊与一般关系。单纯共用计算时，一个普通的工具方法往往更自然。']]]
)

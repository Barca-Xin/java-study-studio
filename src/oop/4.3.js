import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const parents=`class Member {
    private String name = "Nina";
    public void setName(String n) { name = n; }
    public String getName() { return name; }
}
class Creator extends Member {
    public String getTeam() { return "Tide"; }
}`
const family=parents+`
class Illustrator extends Creator {
    String topic() { return "Java"; }
}`
const remoteBase=`// file: Member.java
package people;
public class Member {
    private String name = "Nina";
    public void setName(String n) { name = n; }
    protected String getName() { return name; }
}
// file: Creator.java
package district;
import people.Member;`
const remote=J(`Creator s = new Creator();
System.out.println(s.label());`,'',remoteBase+`
public class Creator extends Member {
    public String label() { return getName() + " Tide"; }
}`,'district.Creator')
export default teach('4.3',35,'能从一棵继承树沿父类方向查找成员，理解一个直接父类与多个子类并存。结合真实的跨包例子区分 private、包访问、protected 与 public 的继承边界。',
[
 ['直接父类 · Direct superclass','extends 后面紧接的那个类。除继承树顶端 Object 外，普通 Java 类有一个直接父类。','class Illustrator extends Creator { }'],
 ['祖先类 · Ancestor','沿父类方向连续向上可以找到的更一般类型。直接父类的父类也是祖先。','Illustrator → Creator → Member → Object'],
 ['后代类 · Descendant','沿子类方向可以从某个类型逐级到达的更具体类型。后代之间也可能处在不同分支。','Creator 和 Planner 都可以是 Member 的子类。']
],
[
C('一个父类能有两名子类，一个子类呢',
'让 Member 代表人员，Creator 表示创作者，Planner 表示策划。创作者中又有 Illustrator，表示插画师。把它们画出来，Member 下方有两条不同的线，其中创作者这条分支还能继续向下延伸。|Java 的普通类一次只能直接继承一个类。写 ~class Illustrator extends Creator~ 后，Illustrator 的直接父类就是 Creator，不能再在后面用逗号接上 Planner 作为第二个直接父类。|这和“一个父类有许多子类”并不冲突。站在 Member 处向下看，可以看到不同分支。站在某个具体子类处向上找，每次只有一个直接父类。能同时表达多种能力的接口会在第六讲出现。',
`          Member
          △    △
          │    └──── Planner
       Creator
          △
          │
       Illustrator`,
'Illustrator 的直接父类和再上一层祖先依次是谁？','Creator、Member','先找到紧接的 Creator，再沿 Creator 的父类关系到 Member。','Member、Planner','Planner 与 Creator 是同一层的另一个分支。','Creator 和 Planner 同时是直接父类','普通类不能直接继承两个类。','沿着插画师上方的连线逐层移动。'),
R('从第三层实例调用三层中的方法',
'先看最下方的 Illustrator。里面只写了一个读取创作方向的方法，但它作为创作者还可以查团队，作为人员又可以查姓名。只要成员满足继承条件，就不需要每下一层都把方法体再抄一遍。|在纸上把三个方法名分别写到声明它们的方框里。沿 main 的调用顺序，先从 Illustrator 开始找对应方法，再沿直接父类向上查。这个例子暂时没有同名方法重写，谁提供了实现看得很清楚。|注意输出可以按任意用途排列。下方故意先问创作方向，再问姓名和团队。',
J(`Illustrator g = new Illustrator();
System.out.println(g.topic());
System.out.println(g.getName());
System.out.println(g.getTeam());`,'',family),
'Java\nNina\nTide','topic 来自 Illustrator，getName 来自 Member，getTeam 来自 Creator。','从 main 的调用顺序读，并非从最上方的类开始依次输出。','把每个方法旁边标上它在哪一层定义。'),
F('在已有分支之下再加一层',
'Illustrator 可以复用 Creator 的团队查询和 Member 的姓名查询。主程序先通过 setName 给这份创作者资料填写姓名，再写入创作方向。希望标签把三层信息合在一起。|初稿只输出了创作方向。请在 label 的返回表达式中按顺序取出姓名、团队、领域。不要重新声明团队或姓名，也不必创建临时的 Creator。',
`class Illustrator extends Creator {
    String field;
    String label() {
        return ⟦field¦getName() + " " + getTeam() + " " + field⟧;
    }
}`,
[['Lin Java','Lin Tide Java'],['Yan Vision','Yan Tide Vision']],
'第一个查询来自 Member，第二个查询来自 Creator，最后一个字段在 Illustrator 里。','一份具体对象复用了两层祖先提供的行为，自己只关心新增的领域和怎样组合信息。',s=>J(`Illustrator g = new Illustrator();
g.setName(in.next());
g.field = in.next();
System.out.println(g.label());`,'',parents+'\n'+s),'输入姓名与创作方向，按姓名、团队、领域输出'),
C('为什么不能把“非私有”直接当作“全能继承”',
'仅分清 public 与 private 并不足以判断所有访问。真正写跨包程序时，还需要把第三讲的访问规则带回来。一个没有写修饰符的普通实例方法，只提供包访问。如果直接子类位于别的包，它不会把这个包访问方法当成可继承的公开能力。|public 方法在类型可用等前提下可以沿这条关系复用。protected 实例方法在子类中能按规则使用，同包的普通类也有访问机会。private 方法则由原类的实现自行使用。|下面只比较独立的普通顶层类，成员都假定没有被覆盖。先检查子类在哪个包，再判断能否直接在子类方法中按短名调用。',
T(['父类方法修饰','同包直接子类','跨包直接子类'],['private','不能直接调用','不能直接调用'],['无修饰符','可以','不能'],['protected','可以','可通过自身等合规接收者调用'],['public','可以','可以']),
'父类在 people 包中，直接子类在 district 包中。父类的 String code() 没写访问修饰符，能在子类里按短名直接调用吗？','不能，它只有包访问','子类和父类不在同一个包中。','能，因为没有 private','还要检查包访问限制。','能，因为返回 String','返回类型不决定可见范围。','没有写修饰符就是包内可见。'),
R('用实际文件验证 protected 的访问路径',
'下面 Member 在 people 包，Creator 在 district 包。Member 的 getName 使用 protected。Creator 的公开 label 在自己的实例方法中调用 getName，合法取得继承能力。另一个包的普通 Main 则只负责调用 s.label()。|如果把 getName 改成 private，Creator 中的调用就无法通过编译。如果仅去掉 protected 这个词，方法会变成包访问，对这里的跨包子类也不够。|请观察入口和方法之间的两次转手。Main 自己无法直接访问这一项受保护操作，仍可以使用 Creator 有意提供的公开结果。',
remote,
'Nina Tide','跨包子类通过自身调用 protected 的 getName。外部入口访问的是 public 的 label。','getName 的调用点写在 Creator 的方法体里，和 Main 的位置不同。','从 Main 先追到 district.Creator，再到 people.Member。'),
F('沿着子类自身访问父类的受保护行为',
'再看另一个跨包例子。people.Member 保存私有姓名，受保护方法 getName 允许子类在合适的位置使用。district.Creator 提供公开 badge，把姓名和输入的片区文字组合起来。|请保持父类现有访问范围，通过继承来的方法读出姓名。若试图直接写 name，私有字段仍会挡住访问。外面 main 只需要看见两个公开入口，即修改姓名与读取名牌。',
`public class Creator extends Member {
    public String badge(String district) {
        return ⟦district¦getName() + " @ " + district⟧;
    }
}`,
[['Bo East','Bo @ East'],['Nina Tide','Nina @ Tide']],
'Creator 属于 Member 的子类，在本次实例方法中使用 getName() 即可。','getName 受保护，name 仍私有。子类得到了需要的行为，外部调用者只看到公开的 badge。',s=>J(`Creator s = new Creator();
s.setName(in.next());
System.out.println(s.badge(in.next()));`,'',remoteBase+'\n'+s,'district.Creator'),'补全 district.Creator 的名牌方法，输入姓名和片区'),
C('兄弟分支不会彼此继承',
'假设插画师还承担活动筹备工作，需要使用策划分支中的某些功能。能否因为两边都有 Member 这个共同祖先，就让 Illustrator 直接调用 Planner 独有的操作？沿继承树从 Illustrator 向上依次只有 Creator、Member 与 Object，途中不会经过 Planner。|如果任务是记录一名负责协调的策划，Illustrator 中可以保存一个 Planner 引用。如果问题是插画师和策划都能进行某项协调操作，可以在学习接口之后给两者约定同一种能力。|类的父类链是一条单线，整个类型关系可以有很多分支。普通类没有明确写 extends 时，通常直接继承 Object。下讲会用它共有的方法解释所有对象能够接受的几种调用。',
T(['从 Illustrator 出发','关系'],['Creator','直接父类'],['Member','再上一层祖先'],['Planner','另一条分支'],['Object','共同的顶层祖先']),
'Illustrator 需要保存负责协调的 Planner，如何安排更符合这个需求？','在 Illustrator 中保存一个 Planner 类型的字段','这里要表达协作关系，可以通过组合保存。','写 extends Creator, Planner','普通类不能声明两个直接父类。','从 Creator 自动取得所有策划的方法','共同祖先不会让兄弟分支互相继承。','想想“创作者有一位活动策划”和“创作者是一种活动策划”是否在表达同一件事。')
],
[J(`Illustrator g = new Illustrator();
g.setName("Kai");
System.out.println(g.getName() + " " + g.getTeam());
System.out.println(g.topic());`,'',family),'','Kai Tide\nJava',
[['Illustrator g','树的具体一层','实际创建的是一个 Illustrator。'],['g.setName','沿两级找到操作','调用 Member 负责的姓名更新方法。'],['g.topic()','当前分支自己的行为','Illustrator 在团队信息外新增创作方向。']],
['若改为只创建 Creator，原样调用 topic 会怎样？',['编译失败','自动返回空文字','仍然得到 Java'],0,'该操作只在更具体的 Illustrator 上定义，Creator 不会反向获得。'],'将 Creator 的 getTeam 改为返回新的团队名。观察 Illustrator 的输出是否同步改变。'],
['为三层人员资料完成名牌。Member 维护姓名并提供公开查询，Creator 负责团队，Illustrator 增加作品主题。主入口已设置三项，请让最后一层的 badge 使用沿父类关系取得的真实数据。','输入姓名、团队、作品主题三个单词。输出一行，按上述顺序用一个空格分隔。',
J(`Illustrator g = new Illustrator();
g.setName(in.next());
g.setTeam(in.next());
g.topic = in.next();
System.out.println(g.badge());`,'',`class Member {
    private String name;
    public void setName(String n) { name = n; }
    public String getName() { return name; }
}
class Creator extends Member {
    private String team;
    public void setTeam(String s) { ⟦team = "Tide";¦team = s;⟧ }
    protected String getTeam() { return team; }
}
class Illustrator extends Creator {
    String topic;
    String badge() { return ⟦topic¦getName() + " " + getTeam() + " " + topic⟧; }
}`),
[['Bo Tide Java','Bo Tide Java','三层信息合并'],['Nina North Vision','Nina North Vision','团队不能写死'],['Chen City DB','Chen City DB','姓名与主题随输入变化']],
['先检查 Creator 是否保存了实际传入的团队。','Illustrator 的 badge 可以使用继承来的 getName 和 getTeam。','最后把本层的 topic 接到两项查询结果之后。'],
['Illustrator extends Creator、Creator extends Member，哪个说法准确？',['Illustrator 有两个直接父类','Creator 是直接父类，Member 是更上层的祖先','Member 自动继承 topic'],1,'沿父类关系每次上行一级，可以找到多层祖先。']],
['解释为什么“继承所有非私有方法”需要补充访问条件。','在同一包的简单例子里，包访问方法也可被直接子类继承。换到不同包，单凭没有 private 不够，包访问成员不会沿这条跨包关系直接提供。还要看 public、protected 的声明和访问位置。',['能沿父类链查找操作','能区分直接父类和更远祖先','能识别跨包继承的限制'],
[['一个类只能有一个子类吗？','一个父类可以有许多直接子类。受到单继承限制的是每一个类能有多少个直接父类。'],['protected 只允许子类使用吗？','同包普通代码也可以使用。跨包子类对实例成员的访问还要检查接收者类型。']]]
)

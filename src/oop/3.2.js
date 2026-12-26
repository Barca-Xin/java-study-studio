import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const access=`class AccessCard {
    private int privateValue = 1;
    int shared = 2;
    protected int inherited = 3;
    public int open = 4;
    private int secret() { return privateValue; }
    public void advanceLocal() { privateValue = 5; }
    public int report() { return secret(); }
}`
const remote=J(`Profile p = new Profile();
System.out.println(p.read());
p.advance();
System.out.println(p.read());`,'',`// file: Profile.java
package records;
public class Profile {
    int code = 7;
    public Profile() { }
    public int read() { return code; }
    public void advance() { code++; }
}`,'records.Profile')
export default teach('3.2',38,'根据声明位置、包与继承关系判断一项访问能否通过。能用 AccessCard 解释 private、包访问、protected、public，并通过公开方法间接使用私有数据。',
[
 ['访问修饰符 · Access modifier','声明中的关键字，用来规定哪些位置可以直接使用这个类型或成员。需要同时检查类型本身与相应成员。','public class Example { private int count; }'],
 ['包访问 · Package access','这里指没有写 public、protected 或 private 时的普通成员访问范围。同一个包内的其他类也可以使用。','int shared = 2;'],
 ['受保护 · protected','同包代码和符合条件的跨包子类可以使用的成员。跨包子类访问实例成员时，对接收者也有限制。','protected int inherited = 3;']
],
[
C('“我能不能用它”要看从哪里用',
'同一个 ~age~，在 Person 内部可以顺利读取，换到外面的 Main 却可能编译失败。Java 在编译时会检查发起访问的位置和成员的声明。它让写类的人决定哪些名字要提供给其他人，哪些只服务于内部实现。|先用普通、彼此独立的顶层类讨论。private 把访问限制在所属类及相应的嵌套范围。成员不写修饰符时，同包的其他类也能使用。protected 再开放给满足条件的跨包子类。public 允许能访问所属类型的调用者使用。|下面的表先看一般情形。子类是从另一个类继承而来的类型，第四讲会专门学习。这里先把“同一个包”和“是否属于子类”当成两项不同的判断。',
T(['成员声明','本类','同包其他类','跨包子类中','跨包普通类'],['private','可','不可','不可','不可'],['不写','可','可','不可','不可'],['protected','可','可','有条件','不可'],['public','可','可','可','可']),
'两个普通类在同一包中，没有继承关系。哪一种成员仅靠同包仍不能直接使用？','private','同包本身不会把另一个类的私有字段开放出来。','不写修饰符','这正是包访问。','protected','同包代码即使没有继承关系也可以访问。','从表中只读“同包其他类”那一列。'),
R('按要求逐个检查四个访问位置',
'本例的 AccessCard 给四个整数分别用四种访问方式。这里 Main 和它同包，两个类互不嵌套。Main 能直接写 ~at.shared~、~at.inherited~、~at.open~。尝试写 ~at.privateValue~ 就会访问私有成员，注释中的反例暂时不要去掉。|然而公开方法 advanceLocal 的方法体就在 AccessCard 内部，它有权改自己的私有字段 privateValue。为了亲眼看到改变，例子增加了一个公开方法 report，让它先调用私有的 secret，再把数值交给 main。|每次检查都看正在使用成员的代码实际写在哪个类中。调用一条公开方法，和直接进入对象内部按名字访问私有字段，是两条不同的路线。',
J(`AccessCard at = new AccessCard();
System.out.println(at.shared + " " + at.inherited + " " + at.open);
// System.out.println(at.privateValue);
at.advanceLocal();
System.out.println(at.report());`,'',access),
'2 3 4\n5','同包的三个非私有字段可直接查询。advanceLocal 在类内修改 privateValue，report 在类内通过 secret 读到 5。','privateValue 的初值是 1，输出它以前已经调用 advanceLocal。注释不参与执行。','从 main 追到 advanceLocal 和 report 各自的大括号里。'),
F('让内部方法保留私有身份',
'如果类里有一个供内部计算使用的 secret，我们不一定要把它也公开。可以提供一个有清楚用途的 report，调用者只需要知道这份报告会包含哪两项数据。|在下面的类中，第一项从私有方法 secret 得到，第二项取自 shared。主程序会按输入决定是否先修改 privateValue。请让报告准确反映此刻的两个值。保留 privateValue 和 secret 的 private 声明。',
`class AccessCard {
    private int privateValue = 1;
    int shared = 2;
    private int secret() { return privateValue; }
    public void advanceLocal() { privateValue = 5; }
    public String report() {
        return ⟦"1 " + shared¦secret() + " " + shared⟧;
    }
}`,
[['1','5 2'],['0','1 2']],
'方法体就在 AccessCard 内，可以直接调用 secret() 取得当前的 privateValue。','report 是公开的使用入口，真正读取私有数据的步骤仍写在本类中。',s=>J(`AccessCard at = new AccessCard();
if (in.nextInt() == 1) at.advanceLocal();
System.out.println(at.report());`,'',s),'输入 1 表示先调用 advanceLocal，0 表示直接读报告'),
C('顶层类与类中成员要分开看',
'前面的四种访问情况说的是普通字段和方法。写在源文件最外层的普通类能选择 public 或不写访问修饰符。不能直接写成 ~private class Person~ 或 ~protected class Person~ 放在这个顶层位置。类内部再定义的成员类属于另一种情况。|另一个容易漏掉的限制是所属类型。若 AccessCard 本身没有 public，普通跨包代码不能直接写这个类型名，即使其中有个方法声明为 public。|可以依次问两次。第一步，我的代码能否使用这个类型名？第二步，在类型可用的前提下，我能否按当前方式访问里面这个成员？本课采用普通类路径项目，不涉及模块额外的导出规则。',
P('class AccessCard {\n    public void advanceLocal() { }\n}','public class AccessCard {\n    public void advanceLocal() { }\n}',['类型只在包内可见','公开顶层类型']),
'另一个包里的普通 Main 想直接声明 AccessCard 变量，先要核对什么？','AccessCard 这个顶层类型是否对它可见','只看 advanceLocal 的 public 还不足以判断类型名能否直接使用。','m 有没有返回值','返回值与顶层类型是否公开无关。','文件里空行的多少','空行不影响访问范围。','先看写在 class 前面的内容。'),
R('用两个真实的包检查访问路线',
'我们先借用本讲后面会详细讲的包。第二个文件顶部的 ~package records;~ 表示它属于 records 包，入口 Main 留在未命名包中。~import records.Profile;~ 让 Main 可以用 Profile 这个短名。|Profile 类型和构造方法都是公开的，外部能创建它。成员 code 没写任何访问修饰符，只有同包代码可以直接按名字使用。这里公开的 read 方法恰好位于 Profile 里面，能够读取它。|先观察程序的实际结果。完成后到例程里试着把访问改成直接读字段。编译错误指向使用位置，真正决定范围的声明则在另一个文件。',
remote,
'7\n8','read 交回当前的包访问字段值。公开的 advance 在本类内合法地更新它。','两个文件的包不同。外部调用的都是 public 方法。','找到 code 的起点，再找到对它加一的操作。'),
F('保持包内字段，让跨包调用得到可靠结果',
'这一次让 records 包中的 Profile 接收一个编号。主程序在另一个包里，通过公开的 label 获取文字，不需要直接摸到编号。编号字段仍然保持包访问，只有同包代码可以直接按名字使用它。|不要在公开方法里总写出示例编号 7。让 label 通过本类里的 code 取得输入中的真实值。源文件标记与包声明已经由工具准备好，展开完整程序可以看到它们的相对位置。',
`public class Profile {
    int code;
    public Profile(int value) { code = value; }
    public String label() {
        return ⟦"ID-7"¦"ID-" + code⟧;
    }
}`,
[['42','ID-42'],['7','ID-7'],['0','ID-0']],
'在 Profile 内直接读 code，接到字符串 "ID-" 的右边。','外部只能依赖可访问的类型和公开操作。字段本身不需要为这个输出而扩大访问范围。',s=>J(`Profile p = new Profile(in.nextInt());
System.out.println(p.label());`,'','// file: Profile.java\npackage records;\n'+s,'records.Profile'),'修改 records 包中的 Profile，输入一个非负编号'),
C('protected 的跨包条件不能只背一个“可以”',
'假定 base 包有公开父类 Parent，其中有 protected 的实例字段 k。另一个包里的 Child 继承 Parent。Child 自己的实例方法可以通过 ~this.k~ 使用继承来的字段，也可以通过声明为 Child 的接收者读取这项字段。|若在 Child 的方法里拿到一个只声明为 Parent 的普通参数 p，跨包直接写 ~p.k~ 却不符合这里的访问条件。子类身份并没有让它获得任意父类对象的内部访问权。同包访问则可以直接按同包规则判断。|这里先记住这个具体边界。第四讲掌握继承与引用类型后，再回看这个例子会更加清楚。',
P('class Child extends Parent {\n    int read(Child other) {\n        return other.k;\n    }\n}','class Child extends Parent {\n    int read(Parent other) {\n        return other.k; // 跨包时不允许\n    }\n}',['接收者类型为 Child','接收者类型仅为 Parent']),
'Parent 与 Child 在不同的包，哪种访问符合这里的规则？','Child 的实例方法读取 this.k','当前对象属于正在访问的子类。','跨包普通外部类任意读取 p.k','普通跨包代码没有此访问权。','子类代码可读取任意声明为 Parent 的 p.k','跨包子类还需检查接收者的类型。','同时检查写代码的位置，以及点号左边表达式的声明类型。')
],
[J(`AccessCard at = new AccessCard();
// System.out.println(at.privateValue);
// System.out.println(at.secret());
System.out.println(at.report());
at.advanceLocal();
System.out.println(at.report());
System.out.println(at.shared + " " + at.inherited + " " + at.open);`,'',access),'','1\n5\n2 3 4',
[['at.privateValue','保留本例中的反例','这句处于注释中。去除注释会直接访问另一个类的 private 字段。'],['at.advanceLocal();','合法修改','公开方法在本类中有权写私有字段。'],['at.shared +','同包读取','后三个字段可以从同包的 Main 中按名字访问。']],
['只把第一条注释中的 at.privateValue 改成 at.report() 并取消注释，会怎样？',['可以执行，多打印一个 1','仍然访问了私有字段所以失败','会变成 5'],0,'调用点使用公开方法，此时 advanceLocal 尚未执行。'],'一次只解除一条私有访问的注释，先编译观察提示。把它恢复后再试另一条。'],
['完成跨包编号记录。Profile 的 code 保持包访问，外部通过公开的 read 和 advance 使用它。advance 每次将 code 增加一。输出修改前和修改后的实际编号。','输入初始编号和要增加的次数，都是 0 至 100 的整数。输出两个整数，中间一个空格。',
J(`Profile p = new Profile(in.nextInt());
int n = in.nextInt();
int before = p.read();
for (int i = 0; i < n; i++) p.advance();
System.out.println(before + " " + p.read());`,'',`// file: Profile.java
package records;
public class Profile {
    int code;
    public Profile(int value) { code = value; }
    public int read() { return ⟦0¦code⟧; }
    public void advance() { ⟦code = 1;¦code++;⟧ }
}`,'records.Profile'),
[['7 2','7 9','按次数改变'],['0 3','0 3','从零出发'],['42 0','42 42','没有调用时不变'],['11 1','11 12','只走一次']],
['不用改变包声明或字段的访问范围。','read 的返回值应该来自当前字段。','advance 每次在 code 的原值上加一。保留 public，让 Main 可以调用它。'],
['包访问的普通字段该怎样声明？',['default int code;','int code;','private int code;'],1,'字段前不写访问修饰符就是包访问，不直接加 default 关键字。']],
['解释为什么 at.privateValue 在 Main 里不可用，at.advanceLocal() 却能让 privateValue 改变。','privateValue 是 AccessCard 的私有字段。外部允许调用公开的 advanceLocal，实际写入 privateValue 的语句位于 AccessCard 的方法体内部，所以访问合法。',['能分开判断类型和成员','能区分同包与跨包范围','能让私有帮助方法服务于公开操作'],
[['同一个文件就能访问另一个顶层类的 private 吗？','不能仅凭同文件获得权限。本课的独立顶层类仍然要遵守各自的成员访问限制。'],['protected 的限制比 private 更严吗？','它一般开放得更多，同包代码和满足条件的跨包子类也可以使用。应按协作需要选范围。']]]
)

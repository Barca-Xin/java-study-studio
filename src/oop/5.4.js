import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const original=`class Member {
    private String name;
    private int age;
    Member(String name, int age) { this.name = name; this.age = age; }
    @Override
    public String toString() {
        return name + " / " + age + " 岁";
    }
}`
const simple=`class Member {
    private String name;
    Member(String name) { this.name = name; }
    void rename(String name) { this.name = name; }
    @Override
    public String toString() { return name; }
}`
export default teach('5.4',34,'能按要求为 Member 重写 toString，解释打印对象、直接调用和字符串拼接之间的关系。能让文字随字段更新，避免在转换方法里重复打印或再次转换自身。',
[
 ['字符串表示 · String representation','根据对象当前状态组织出来的一段文字。不同对象可以选择不同的描述方式。','String text = p.toString();'],
 ['重写 toString · Override toString','公开、无参数、返回 String 的实例方法。Object 已提供基本版本，子类可给出更有意义的文字。','@Override\npublic String toString() { return "姓名 " + name; }'],
 ['字符串转换 · String conversion','普通对象参与字符串拼接或走 println(Object) 入口时，会按规则取得适合显示的文字。','String line = "登记 " + p;']
],
[
C('把 Member@… 换成读者能看懂的介绍',
'上一节知道一个普通 Member 对象即使没有写专门的打印代码也能交给 println。缺省结果里常见类名、@ 和一串字符。读者需要核对姓名与年龄，这样的结果显然帮不上忙。|本例给出 Member 的新做法。重写 Object 已经提供的 ~toString()~，在方法内部根据 name 与 age 生成一段自我介绍。返回类型要写 String，括号内保持为空，访问范围为 public。|写下 @Override 能让编译器帮助识别是否真的匹配了原来的方法。~toString(String prefix)~ 虽然也能产生文字，却属于不同的参数列表，自动打印对象时不会改用那个带参数的入口。',
P('class Member {\n    String name = "Nina";\n}','class Member {\n    String name = "Nina";\n    @Override\n    public String toString() {\n        return "我是" + name;\n    }\n}',['沿用通用文字','按当前对象生成文字']),
'System.out.println(new Member()) 想自动显示“我是Nina”，哪种声明能接上原来的转换入口？','public String toString()','名称、参数列表、返回类型和可见性都正确。','public void toString()','不能把要返回 String 的方法改为 void。','public String toString(String name)','多一个形参会得到不同的入口。','先核对 Object 中原方法要求的签名。'),
R('逐行核对示例的两种打印方式',
'本例让我们比较直接打印 p 和打印 p.toString()。这里的 p 指向一个真实的 Member 对象，并且没有额外的输出副作用。第一句把 p 交给接收 Object 的打印入口，在转换时使用它的 toString。第二句由我们自己先取得字符串，再交给 println。|最终的文字相同。短标签 Nina / 22 岁 用斜杠分开称呼与年龄。先比较两次打印是否都遵守这份格式，再把自我介绍改为中文。|请注意每次 return 只是交回一段文字。你看到的换行来自外部的 println。',
J(`Member p = new Member("Nina", 22);
System.out.println(p);
System.out.println(p.toString());`,'',original),
'Nina / 22 岁\nNina / 22 岁','两种写法最终都使用这名人员自己的文字表示，所以形成相同的两行。','第一次直接传对象也会进行转换。不要在结果中自行添加引号或其他前缀。','把第一行先想成取得 Member 的说明，再把它打印出来。'),
F('用当前对象的实际姓名和年龄做中文名牌',
'希望每名人员打印成“姓名（年龄岁）”，括号使用中文全角形式。通过构造得到姓名、年龄后，不管何时将对象交给 println，都应读出当前这份记录对应的文字。|初稿把本例中的 Nina 和 22 固定了下来。只核对最初的那一组数据会通过，换到 Kai 就会显示错。请改用两个私有字段拼接结果。方法在 Member 内部，可以直接读取这些字段。',
`class Member {
    private String name;
    private int age;
    Member(String n, int a) { name = n; age = a; }
    @Override
    public String toString() {
        return ⟦"Nina（22岁）"¦name + "（" + age + "岁）"⟧;
    }
}`,
[['Kai 21','Kai（21岁）'],['Nina 22','Nina（22岁）'],['林 18','林（18岁）']],
'先写 name，然后接字符串 "（"、数字 age 和字符串 "岁）"。要区分输出用的中文括号与程序语法用的英文括号。','当名字来自字段，每一份实例都会产生自己的结果。返回一段文字即可，由主程序决定是否打印。',s=>J('System.out.println(new Member(in.next(), in.nextInt()));','',s),'输入姓名与年龄，只修改 Member 的文字表示'),
C('为什么在 toString 里打印自己会停不下来',
'有时想在方法里观察当前对象，就在 toString 中加 ~System.out.println(this)~。当 this 是一个 Member，println 又要找它的文字表示，于是再次进入正在执行的 toString，过程重复，可能耗尽调用栈。|另一种不明显的例子是 ~return "人员 " + this;~。字符串拼接同样需要把 this 转成文字。为了得出这次转换结果，又从头执行同一转换。下面的左侧反例只用于判断，不必运行。|生成表示时，选出要说明的几个字段或已经能独立完成的查询结果，再将它们组合起来。需要调试时也可以只打印某一项不会回到自身的数据。',
P('public String toString() {\n    return "人员 " + this;\n}','public String toString() {\n    return "人员 " + name;\n}',['反例，再次请求自身文字','用已经保存的姓名']),
'在 name 为普通字符串时，哪项更适合作为返回表达式？','"人员 " + name','只使用独立的文字字段，不需要再转换当前 Member。','"人员 " + this','拼接自己会再次请求本方法。','this.toString()','仍然进入同一个实现，缺少结束路径。','检查生成结果时是否再次要求完整的自己。'),
R('保存一段文字以后，对象又发生变化',
'现在不急着显示，先把拼接后的完整文字存在 before 里。字符串在那一刻已经根据对象当时的字段生成。后来改的是 Member 的 name，不会穿过引用去改写先前生成的那段字符串。|打印 before 会得到旧文字，再一次拼接 p 则会重新请求当前的 toString。下面还比较了 ~String.valueOf~ 对 Object 空引用的处理。直接对空引用调用实例方法会出错，valueOf 在这一入口能给出文字 null。|读程序时要标明哪一行真正触发了转换。保存引用与保存转换好的文字，留下的内容并不相同。',
J(`Member p = new Member("Nina");
String before = "记录 " + p;
p.rename("Kai");
System.out.println(before);
System.out.println("记录 " + p);
Object empty = null;
System.out.println(String.valueOf(empty));`,'',simple),
'记录 Nina\n记录 Kai\nnull','第一段文字在改名前已经生成，第二次拼接读取新状态。最后一项使用的是明确的 Object 空引用。','before 存的是字符串，输出时不必重新询问 p。','在字符串拼接真正发生的语句旁标上当时的姓名。'),
F('把父类的表示当成创作者名牌的开头',
'人员类已经定义了 toString，结果是姓名。创作者还想显示“姓名 @ 团队”。这里和上一讲的 badge 一样，可以在子类重写时使用 super.toString 复用通用部分，再补上自己负责的资料。|主程序创建创作者后把它交给 Object 变量，再直接打印。虽然手中的声明很一般，只要实际对象有相应的重写，转换时仍然会找到它。不要再新建一个无关的 Member 读取姓名。',
`class Creator extends Member {
    private String team;
    Creator(String n, String s) { super(n); team = s; }
    @Override
    public String toString() {
        return ⟦team¦super.toString() + " @ " + team⟧;
    }
}`,
[['Kai Tide','Kai @ Tide'],['Mei City','Mei @ City']],
'用 super.toString() 先取得父类已经准备好的姓名。再接 " @ " 与当前团队。','从 Object 入口打印，实际执行 Creator 的表示方法。它又显式选择 Member 提供的部分。',s=>J(`Object entry = new Creator(in.next(), in.next());
System.out.println(entry);`,'',simple+'\n'+s),'输入姓名、团队，为 Creator 提供文字表示'),
C('一段用于阅读的描述，能不能拿来当数据格式',
'合适的 toString 通常简短、能识别对象当前有用的状态，而且不在转换过程中修改它。为了看清问题而打印一次对象，不应偷偷把计数器加一或清空姓名。展示时还应只选择合适公开的内容。|如果以后需要把资料保存到文件并准确恢复，单靠一段随时可能调整措辞的说明文字不一定够。需要先约定字段顺序、分隔符以及如何处理分隔符本身。第九讲会用 Circle 练习把文字重新读回对象。|接下来学习 equals。两份不同资料可能有相同的显示文字，不能只根据 toString 相同就认定两个对象应该相等。',
T(['目标','应考虑的入口'],['给人看一段简短描述','toString()'],['询问两份资料是否满足相等规则','equals(Object)'],['供程序长期保存并恢复','明确约定的可解析格式']),
'只把姓名写进 toString，两名同名不同龄的人输出相同，能推出他们是同一个对象吗？','不能，描述可能只展示部分信息','对象身份、相等规则和显示内容分别是不同的问题。','能，只要字符串相同','两个不同对象完全可能给出相同的显示文字。','必须把所有字段公开才能判断','可以通过其他专门的操作判断。','回想两个独立创建的人也可能同名。')
],
[J(`Member p = new Member("Nina", 22);
String text = p.toString();
System.out.println(p);
System.out.println(text);
System.out.println("成员 " + p);`,'',original),'','Nina / 22 岁\nNina / 22 岁\n成员 Nina / 22 岁',
[['String text','先取得表示','这次转换不负责输出，结果保存在 text。'],['println(p)','打印对象','普通 Member 通过已有重写提供文字。'],['"成员 " + p','再做字符串拼接','这次由拼接过程取得对象的文字，前面再加一个前缀。']],
['如果去掉所有 println，只留下前两行，会打印几行？',['一行','零行','两行'],1,'本例的 toString 只 return 文字，没有调用输出操作。'],'把 toString 的结果改成“姓名（年龄岁）”，观察哪几处显示随这一个实现一起变化。'],
['让一个可以改名的课程记录显示成“[编号] 名称”。先把它当作 Object 打印一次，再修改课程名称，再次打印同一个对象。编号保持不变。','输入编号、原名、新名三个不带空格的单词。输出两行，每行使用半角方括号，右括号后有一个空格。',
J(`Event c = new Event(in.next(), in.next());
Object obj = c;
System.out.println(obj);
c.rename(in.next());
System.out.println(obj);`,'',`class Event {
    private final String code;
    private String title;
    Event(String code, String title) { this.code = code; this.title = title; }
    void rename(String title) { ⟦title = title;¦this.title = title;⟧ }
    @Override
    public String toString() {
        return ⟦code¦"[" + code + "] " + title⟧;
    }
}`),
[['CS1 Java OOP','[CS1] Java\n[CS1] OOP','同一个对象更新名称'],['A2 入门 基础','[A2] 入门\n[A2] 基础','中文课程名'],['X Test Test','[X] Test\n[X] Test','名称不变时结果一致']],
['obj 与 c 仍然指向同一份课程。','rename 要写入 this.title，不能给形参自己赋值。','toString 只 return 由半角方括号、code、一个空格和 title 组成的字符串。'],
['哪种实现最容易引起没有终点的自我调用？',['return name;','return "记录 " + this;','return super.toString();'],1,'字符串拼接需要把 this 转成文字，于是再次执行本方法。']],
['对非空 Member，为什么 println(p) 和 println(p.toString()) 在本例中显示一样？','第一种通过 Object 打印入口把非空对象转为文字，第二种先显式调用同一转换再打印字符串。两者取得的都是这个 Member 重写的结果。',['能正确重写 toString','能区分返回文字与打印文字','能识别拼接自身的循环'],
[['为什么写了 badge 以后 println 仍显示 Member@…？','打印入口按约定使用 toString，没有自动寻找自定义 badge。若确实希望两者一样，可以在 toString 中调用不会再转回自身的 badge。'],['null.toString 与打印 Object 空引用一样吗？','对一个值为 null 的引用直接调用实例方法会失败。println(Object) 有专门的空值处理，会显示文字 null。']]]
)

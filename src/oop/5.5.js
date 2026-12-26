import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const raw=`class Member {
    private String name;
    private int age;
    Member(String name, int age) { this.name = name; this.age = age; }
}`
const person=`final class Member {
    private final String name;
    private final int age;
    Member(String name, int age) { this.name = name; this.age = age; }
    @Override
    public boolean equals(Object obj) {
        if (this == obj) return true;
        if (!(obj instanceof Member)) return false;
        Member p = (Member) obj;
        return age == p.age && Objects.equals(name, p.name);
    }
    @Override
    public int hashCode() { return Objects.hash(name, age); }
}`
export default teach('5.5',47,'把本例中的两份字符串和三份人员记录画成对象图。能区分引用身份与内容相等，正确重写 equals(Object)，并为相等对象提供一致的 hashCode。',
[
 ['对象身份 · Identity','对引用使用 ==，这里询问两份引用是否指向同一对象，两个空引用比较时也为真。','Member alias = p;\nboolean same = alias == p;'],
 ['内容相等 · Equality','类型可以通过重写 equals 定义哪些值应视为相等。Object 的默认实现以对象身份为准。','boolean equal = first.equals(second);'],
 ['对称性 · Symmetry','按正确的相等约定，对于非空引用 a 和 b，交换接收者与实参以后，判断应当一致。','a.equals(b) == b.equals(a)'],
 ['散列码 · Hash code','用于散列表等结构的整数。两个对象按 equals 相等时，散列码必须相同。散列码相同本身不能证明相等。','public int hashCode() { return Objects.hash(name, age); }']
],
[
C('先把两份 note7 画成两个框',
'本例故意用了两次 ~new String("note7")~。每一次对象创建都得到一份新的字符串对象，内容恰好相同。请画两个独立的对象框，各自写上相同的五个字符。s1 与 s2 分别指向其中一个。|~s1 == s2~ 问两条箭头的目标是不是同一个，答案为假。~s1.equals(s2)~ 则调用 String 已经提供的内容比较，文字序列相同，答案为真。|再让 s3 接收 s1 的引用。此时 s1 和 s3 既有同一份内容，也指向同一个实例。先分清这两个问题，就知道为什么有时两个结果相同、有时不同。',
D('数对象，读内容',['第一份','String s1 = new String("note7");','s1 → 甲 · note7','第一次创建。'],['第二份','String s2 = new String("note7");','s2 → 乙 · note7','文字一样，目标是另一份实例。'],['增加别名','String s3 = s1;','s1、s3 → 甲','复制引用没有新建第三个字符串对象。']),
'哪一个表达式专门询问两份字符串的文字内容是否相同？','s1.equals(s2)','String 已按字符序列定义相等。','s1 == s2','引用的 == 询问目标身份。','s1.length() == s2.length()','同长度的文字也可以完全不同。','想一想 cat 和 dog 的长度是否足够判断文字相同。'),
R('没有重写时，人员沿用哪条比较规则',
'先不要急着写自定义比较。我们把本例的两份 Nina 建出来，姓名与年龄完全相同。另一个变量 alias 则直接接收第一份的引用。|Member 没有覆盖 Object 的 equals，默认实现仍然按身份判断。和 String 的行为做个对照，不能因为两种类型都有 equals 方法，就假定两者都会比较内容。|请依次写出四个布尔值。先看字符串，再数 Member 的 new，再看最后一项的两个名字属于同一对象还是两个对象。',
J(`String s1 = new String("note7"), s2 = new String("note7");
System.out.println(s1.equals(s2));
Member p1 = new Member("Nina", 22);
Member p2 = new Member("Nina", 22);
Member alias = p1;
System.out.println(p1 == p2);
System.out.println(p1.equals(p2));
System.out.println(p1.equals(alias));`,'',raw),
'true\nfalse\nfalse\ntrue','String 已重写内容比较，普通 Member 暂时沿用身份比较。alias 与 p1 共享一个目标。','两份 Nina 资料一样，但当前 Member 还没告诉 equals 应该比较哪几项。','先找 Member 内部有没有 @Override public boolean equals(Object obj)。'),
F('先把内容比较写成一个独立判断',
'本课为练习约定，姓名文字相同且年龄相同的两份 Member 资料视为相等。这个规则只服务于示例，真实系统中重名同龄并不代表同一自然人，可能需要独有编号。|先不管对象类型检查，专心写两个字段的比较。年龄是 int，可以用 ==。姓名是 String，要用内容比较。下面两份姓名通过两次独立创建得到，单靠 == 会让相同文字也无法通过。|测试时换一次名字，再换一次年龄，验证两个条件都确实参与。',
`static boolean sameData(String a, int x, String b, int y) {
    return ⟦a == b || x == y¦a.equals(b) && x == y⟧;
}`,
[['Nina 22 Nina 21','false'],['Nina 22 Kai 22','false'],['Nina 22 Nina 22','true'],['bob 20 Kai 20','false']],
'两个字段都要求一致，用 &&。姓名保证非空，使用 a.equals(b) 比文字。','姓名比较由字符串的 equals 完成，年龄直接做整数比较，最后把两项结合。',s=>J(`String a = new String(in.next());
int x = in.nextInt();
String b = new String(in.next());
int y = in.nextInt();
System.out.println(sameData(a, x, b, y));`,s),'输入两组非空姓名与年龄，输出是否符合约定'),
C('为什么重写的参数必须是 Object',
'本例强调方法头应当是 ~public boolean equals(Object obj)~。Object 已经提供了这个入口，要重写就需要正确匹配。若把参数改成 Member，虽然处理自己人时看似方便，却只是增加了一个重载。调用者把数据保存成 Object 后可能绕过你的新方法。|进入正确的 equals 后，可以先用 ~this == obj~ 快速确认同一对象，再排除不适合比较的类型。传统 ~obj instanceof Member~ 对 null 也会得到 false。通过检查后，才把 obj 显式当作 Member 使用。|本节把作为值比较的示例类型设为 final，让姓名和年龄就是它完整的相等依据。以后若允许子类增加新的相等条件，需要重新设计父子类能否跨类型相等的规则。',
P('public boolean equals(Member p) {\n    // 额外的重载\n    return true;\n}','@Override\npublic boolean equals(Object obj) {\n    if (this == obj) return true;\n    if (!(obj instanceof Member)) return false;\n    Member p = (Member) obj;\n    return age == p.age && name.equals(p.name);\n}',['没有匹配通用入口','以非空姓名为例的比较步骤']),
'如果只有 equals(Member p)，将 Object o = p2 交给 p1.equals(o)，可能走到哪里？','继承的 equals(Object)','实参声明类型为 Object，新增的人类参数版本没有重写原入口。','一定走 equals(Member)','不能只凭运行时目标猜测重载。','先自动调用 toString','没有这种默认的转换比较。','先看 Object 原来给出的参数类型。'),
R('按要求把不合适的比较也运行一遍',
'本例给三份对象。p1 和 p2 都是 Nina、22，p3 是 Kai、20。下面让 Member 真正重写 equals。先认出同一对象，再通过类型判断排除无关对象，最后比较两个字段。~Objects.equals(a, b)~ 是类库中能妥善处理空引用的相等比较工具。|方法里出现的 ~(Member) obj~ 表示显式转换手里的引用类型。我们已经通过 instanceof 确认目标确实是 Member。这样才可以读取它作为 Member 的字段。|下一步会解释旁边一同出现的 hashCode。这里先沿着每次判断的返回路线，写下五个答案。',
J(`Member p1 = new Member("Nina", 22);
Member p2 = new Member("Nina", 22);
Member p3 = new Member("Kai", 20);
System.out.println(p1 == p2);
System.out.println(p1.equals(p2));
System.out.println(p1.equals("note7"));
System.out.println(p1.equals(p3));
System.out.println(p1.equals(null));`,'',person),
'false\ntrue\nfalse\nfalse\nfalse','两个独立实例通过了内容比较。字符串与 null 未通过类型检查，另一份人员资料则在字段比较时被排除。','只有第二项为真。第一项询问对象身份，最后一项的 null 会被 instanceof 排除。','按身份、类型、字段的顺序，为每个实参找到第一处能返回的判断。'),
F('同时维护相等规则与散列码',
'若重写 equals，通常也应重写 hashCode。后面的集合工具会利用散列码帮助定位候选。两个按约定相等的对象必须给出相同的散列码，否则即使内容匹配也可能无法按期望找回资料。反过来，不同内容有可能得到同一散列码，不能用它替代最终比较。|本例使用 ~Objects.hash(name, age)~ 根据相同字段计算整数。我们故意再给每份记录一个不同的导入序号 batch。它不参加相等判断，就不能让不同 batch 破坏相等对象的散列一致性。|输出第一项为是否相等，第二项为“若相等，散列是否也相同”。对于不相等的资料，第二项直接算满足这条约束。',
`final class Member {
    private final String name;
    private final int age, batch;
    Member(String n, int a, int b) { name = n; age = a; batch = b; }
    @Override
    public boolean equals(Object obj) {
        if (!(obj instanceof Member)) return false;
        Member p = (Member) obj;
        return name.equals(p.name) ⟦||¦&&⟧ age == p.age;
    }
    @Override
    public int hashCode() {
        return Objects.hash(name, age⟦, batch¦⟧);
    }
}`,
[['Nina 22 Nina 22','true true'],['Nina 22 Kai 22','false true'],['Lin 20 Lin 21','false true']],
'两个字段必须同时相同。散列码只使用同一份相等规则中的 name 和 age，去掉 batch。','不同导入序号不改变相等结论。对相等的资料，使用同一组字段计算出的散列码也相同。',s=>J(`Member a = new Member(in.next(), in.nextInt(), 1);
Member b = new Member(in.next(), in.nextInt(), 2);
boolean eq = a.equals(b);
System.out.println(eq + " " + (!eq || a.hashCode() == b.hashCode()));`,'',s),'输入两组姓名与年龄，修正 equals 与 hashCode'),
C('交换比较方向，检查规则能否自洽',
'本例提醒我们，~a.equals(b)~ 由 a 的实现负责，而 ~b.equals(a)~ 换成 b 的实现。若两个类各自写了互不一致的规则，确实可能得到不同结果。这是需要修复的设计问题。正确的 equals 应满足对称性。|还应具备自反性，非空对象与自己相等。若 a 与 b 相等且 b 与 c 相等，a 与 c 也应相等，这叫传递性。在参与比较的资料不变时，重复判断应保持一致。非空对象与 null 比较应当为假。|若父类只看姓名，子类还要求团队一致，就容易出现一边接受、一边拒绝。可以限制为同一实际类型才比较，也可以像本练习一样使用不可再继承的值类型。关键是所有相关类型共同遵守一套约定。',
T(['要核对的事','可写的检查'],['自反','a.equals(a)'],['对称','a.equals(b) == b.equals(a)'],['传递','a 等于 b，b 等于 c，就检查 a 与 c'],['空值','!a.equals(null)'],['散列一致','相等对象必须有相同的 hashCode']),
'若 a.equals(b) 为 true，b.equals(a) 却为 false，应当怎样理解？','这份相等规则违反了对称性','要检查双方对类型和字段的判定是否一致。','完全正确，两个对象可以各说各话','方法实现可以不同，但应该共同遵守相等约定。','只要散列码相同就没有问题','散列码不能修复不对称的相等规则。','交换顺序后，是否仍然在表达同一个相等关系？')
],
[J(`String s1 = new String("note7");
String s2 = new String("note7");
System.out.println(s1 == s2);
System.out.println(s1.equals(s2));
Member p1 = new Member("Nina", 22);
Member p2 = new Member("Nina", 22);
Member p3 = new Member("Kai", 20);
System.out.println(p1 == p2);
System.out.println(p1.equals(p2));
System.out.println(p1.equals(s1));
System.out.println(p1.equals(p3));
System.out.println(p1.hashCode() == p2.hashCode());`,'',person),'','false\ntrue\nfalse\ntrue\nfalse\nfalse\ntrue',
[['s1 == s2','两份字符串','身份不同，String 提供的内容比较却能通过。'],['p1 == p2','两份人员资料','身份仍然不同，自定义 equals 根据姓名和年龄判等。'],['p1.hashCode','检查配套约定','相等对象必须拥有一致的散列码。']],
['如果 p2 改为引用 p1 本身，p1 == p2 会怎样？',['true','false','无法比较'],0,'此时两个名字找到同一份实例。'],'只把第二个人的年龄改成 23。观察身份、内容判断以及散列比较，注意不要从一次散列不同推断所有不等对象都必须不同。'],
['按课程约定完善 Member 的值比较。只有姓名文字和年龄都相同才相等，其他类型与空引用都不相等。保留配套的 hashCode。主程序打印正向比较、反向比较、与空值比较，以及两份引用是否指向同一对象。','两组姓名单词与整数年龄。两份资料分别创建，输出四个布尔值，空格分隔。',
J(`Member a = new Member(in.next(), in.nextInt());
Member b = new Member(in.next(), in.nextInt());
Object ref = b;
System.out.println(a.equals(ref) + " " + b.equals(a) + " "
        + a.equals(null) + " " + (a == b));`,'',person.replace('if (!(obj instanceof Member)) return false;','if (!(obj instanceof Member)) return ⟦true¦false⟧;').replace('age == p.age && Objects.equals(name, p.name)','⟦age == p.age¦age == p.age && Objects.equals(name, p.name)⟧')),
[['Nina 22 Nina 22','true true false false','两份内容相等而身份不同'],['Nina 22 Kai 22','false false false false','年龄相同姓名不同'],['Kai 20 Kai 21','false false false false','姓名相同年龄不同'],['Li 0 li 0','false false false false','姓名区分大小写']],
['方法头保留 equals(Object obj)。把不相容类型以及 null 排除，返回 false。','类型通过以后，使用 Objects.equals 比较姓名，用 == 比较年龄。','两项用 && 连接。保留依据姓名和年龄计算的 hashCode。'],
['已知两个对象的 hashCode 相同，必然能推出什么？',['它们一定 equals 相等','它们一定是同一实例','只知道散列码一致，还要按相等规则判断'],2,'不同对象也可能有相同的散列码，相等对象必须同码是单方向要求。']],
['请结合两份 Nina 资料解释 ==、equals 与 hashCode 三者的关系。','不同 new 产生的实例用 == 比较为假。按本课姓名和年龄的相等规则，两个 Nina 可以 equals 相等，此时散列码必须相同。但仅从散列码相同不能反推内容或身份相等。',['能画出独立实例和共享别名','能重写通用 equals 入口','能检查对称、空值与散列一致性'],
[['为什么用字符串字面量试 == 有时也为真？','Java 的字符串字面量可以共享同一份驻留对象。比较文字仍应使用 equals，不能依赖两个引用恰好相同。'],['同一个类能读另一个对象的私有字段吗？','可以。Member 的 equals 方法体写在 Member 内部，能够读取另一份 Member 实例的私有字段。访问限制依照代码所在范围判断。']]]
)

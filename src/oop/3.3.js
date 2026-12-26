import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const person=`class Profile {
    private String name = "Flora";
    private int age = 20;
    public void setName(String text) {
        if (text != null && !text.trim().isEmpty()) {
            name = text.trim();
        }
    }
    public String getName() { return name; }
    public void setAge(int age) {
        if (age >= 0 && age <= 120) this.age = age;
    }
    public int getAge() { return age; }
    public boolean isAdult() { return age >= 18; }
}`
export default teach('3.3',36,'根据示例的信息隐藏图，区分外部需要知道的操作和类内部的实现。能给 Profile 设计有检查的修改方法，并说明何时应省略某个读取或修改入口。',
[
 ['信息隐藏 · Information hiding','让使用者凭稳定的操作约定完成任务，把可能变化的保存方式和算法留在类内部。','public int getAge() { return age; }'],
 ['封装 · Encapsulation','把相关状态和操作组织到同一类型中，并通过适合的访问范围管理外部怎样接触这些数据。','private String name;\npublic String getName() { return name; }'],
 ['读取方法 · Accessor','用于取得当前信息的方法，常以 get 开头，布尔性质也常用 is。具体怎样计算结果由类内部决定。','public boolean isAdult() { return age >= 18; }'],
 ['修改方法 · Mutator','用于更新状态的操作，常见名称为 set 加字段名。可以校验输入或拒绝不合理的变更。','public void setAge(int n) { if (n >= 0) age = n; }']
],
[
C('能直接写字段，为什么还要绕到方法里',
'假设报名表只允许填写 0 到 120 岁。若把 age 公开，主程序虽然认真检查过一次，另一段导入记录的代码仍可能直接写入 −5。为了使这条约定一直成立，所有写入者都得知道并遵守它。|本例把一个类分成内外两侧。外部需要知道公开操作的名字、参数、结果，以及不合格输入会发生什么。内部需要保存数据、完成检查，还可以用私有帮助方法分担工作。|把字段设为 private，再提供带检查的修改方法，可以把关键信息放在同一个位置。以后规则变动，就从这一处查起。这里“接口”是指可以使用的一组操作，暂时不需要写 Java 的 interface 类型。',
T(['使用者关心','实现者需要处理'],['怎样取得姓名','姓名以哪个字段保存'],['怎样提出修改请求','何时去掉首尾空格'],['年龄不合理时怎么办','检查的条件和具体赋值'],['允许查询哪几项','哪些帮助方法保持私有']),
'让外部仍能任意给公开的 age 字段赋值，同时另加一个带检查的 setAge，能保证年龄始终合格吗？','不能，直接写字段仍能绕过检查','要让修改都走约定的入口，需要限制直接写入。','能，因为只要有 setAge 就自动调用','字段赋值不会自行调用同名方法。','能，公开字段只读','普通 public 字段也可能被外部赋值。','想想 p.age = -5 会不会自动经过 setAge。'),
R('拒绝一次修改，以前保存的姓名还在吗',
'本例用 Profile 的姓名介绍 getName 与 setName。我们增加一条明确约定，输入为 null 或去掉首尾普通空格后长度为零时，保留原姓名。合法输入则保存整理后的文字。|~trim()~ 交回去掉首尾特定空白后的字符串。~isEmpty()~ 判断这个结果里有没有字符。先用 ~text != null~ 检查，利用 && 的短路规则，只有确实存在字符串时才会去调用这些方法。|第一次设置的文字两侧有空格，第二次只有空格。先在纸上写下两次调用之后的字段值，再对照两行输出。',
J(`Profile p = new Profile();
p.setName("  Ray  ");
System.out.println(p.getName());
p.setName("   ");
System.out.println(p.getName());`,'',person),
'Ray\nRay','第一次通过检查，保存 Ray。第二次整理后为空，没有执行写入，原来的 Ray 留下。','失败时约定保留原值，并没有恢复初始姓名。','看 if 不成立时，方法里还有没有对 name 的其他赋值。'),
F('把年龄的两个边界都守住',
'主程序已有年龄 20，分别尝试输入两次新年龄。每次只在 0 到 120 之间接受它，允许刚好等于两个端点。若不合格，就保留最近一次合法状态。|当前初稿只检查了下限，所以 121 也会被保存。请在 Profile 内部补全检查。先让第一项有效、第二项无效，观察是否能保留第一项，再让两个输入都无效，核对是否还保留最初的 20。',
`class Profile {
    private int age = 20;
    public int getAge() { return age; }
    public void setAge(int age) {
        if (⟦age >= 0¦age >= 0 && age <= 120⟧) {
            this.age = age;
        }
    }
}`,
[['25 121','25 25'],['-1 150','20 20'],['0 120','0 120'],['34 -1','34 34']],
'两个比较都要成立，且都包含等号。失败分支无需另写赋值。','每次写入都在方法内通过同样的条件，失败时没有覆盖上一份有效资料。',s=>J(`Profile p = new Profile();
p.setAge(in.nextInt());
int first = p.getAge();
p.setAge(in.nextInt());
System.out.println(first + " " + p.getAge());`,'',s),'输入两次拟修改的年龄，分别输出修改后的实际年龄'),
C('只想让别人知道结论，可以不公开原值',
'一个活动只关心报名人是否年满 18 岁。如果负责签到的程序只需要这个判断，Profile 可以直接提供 isAdult。它用私有字段计算出 true 或 false，使用者无须知道完整年龄，也无须重复书写判断。|类似地，登记编号由系统分配后不允许外部再改，可以提供查询而不提供 setId。某些内部记录既不需要外部改写，也不需要读，就不必专门生成成对的 get 和 set。|需要注意，私有修饰控制的是程序中哪些代码可以按名字访问某个成员。把字段标成 private 以后又公开打印所有数据，外部仍然能看到输出里的内容。',
P('public int getAge() {\n    return age;\n}','public boolean isAdult() {\n    return age >= 18;\n}',['给出原始值','只回答题目所需的判断']),
'签到端只需要知道是否成年，哪种入口提供的信息刚好够用？','boolean isAdult()','只把规则计算出的结论交给签到端。','int getAge() 再加 void setAge(int n)','后者还提供了修改能力，超过这项需要。','把 age 改成 public','允许直接接触实例数据，范围过大。','把签到端真正需要的结果写成一个类型。'),
R('内部换了保存方式，外部调用能保持不变吗',
'设想有一个时长记录，外部需要用分钟设置和查询。第一版内部直接存分钟，另一个版本为了配合计时功能改存秒。只要公开方法的含义仍然是分钟，调用方就不需要知道这次改变。|请从主程序沿 setMinutes 走到方法体，确认传入的 3 被转换成了多少秒。然后沿 getMinutes 回到公开约定的单位。这里使用的时间都是整分钟，且数值很小。|封装的好处在这个例子中可以直接检验。外部不必在每个使用位置都记住乘 60 或除 60，内部单独负责保存与对外表达之间的换算。',
J(`TimeRecord d = new TimeRecord();
d.setMinutes(3);
System.out.println(d.getMinutes());
d.setMinutes(d.getMinutes() + 2);
System.out.println(d.getMinutes());`,'',`class TimeRecord {
    private int seconds;
    void setMinutes(int n) { seconds = n * 60; }
    int getMinutes() { return seconds / 60; }
}`),
'3\n5','内部先保存 180 秒，查询得到 3 分钟。加 2 后重新保存 300 秒，再查询为 5 分钟。','main 用的一直是分钟，秒只在类内部出现。','每次经过 set 和 get 都在两个单位之间转换一次。'),
F('把规则变成私有帮助方法',
'一个 Profile 的姓名允许 1 到 8 个普通英文字母。输入保证只含普通英文字母，本题只需检查长度。公开的 setName 先调用私有 valid，如果通过才保存。初始姓名为 Flora。|把条件写在 valid 中，使用者只调用 setName 和 getName。若以后构造时也要执行同样的检查，就能从类内部复用这个帮助方法。题目连续尝试两次设置，每次都要观察结果。',
`class Profile {
    private String name = "Flora";
    private boolean valid(String text) {
        return ⟦text != null¦text != null && text.length() >= 1 && text.length() <= 8⟧;
    }
    public void setName(String text) {
        ⟦name = text;¦if (valid(text)) name = text;⟧
    }
    public String getName() { return name; }
}`,
[['Ray Alexander','Ray Ray'],['Alexander Lin','Flora Lin'],['Abcdefgh T','Abcdefgh T']],
'先在 valid 里确认非空引用和两个长度边界，再让 setName 在 valid 为真时才赋值。','一个帮助方法掌握判断规则，公开方法决定是否写入。调用者只需要知道约定。',s=>J(`Profile p = new Profile();
p.setName(in.next());
String first = p.getName();
p.setName(in.next());
System.out.println(first + " " + p.getName());`,'',s),'输入两个只含英文字母的姓名，观察两次设置结果'),
C('改成 protected 或包访问，就等于隐藏好了吗',
'本例又提到两种中间范围。包访问适合同一包内部协作的实现，protected 还给某些跨包的子类开放了使用机会。若把有取值范围要求的字段直接放宽，更多位置就可以跳过我们设计的检查。|选择范围之前，先列出哪些代码确实需要读、哪些需要改。若子类只需要执行一个经过检查的动作，可以考虑开放那个方法，让字段继续私有。|最后回看自己的类，从 main 的角度尝试只看公开操作来完成需求。使用者越少依赖内部字段和具体算法，将来类内部的变更越容易控制。',
T(['实际需要','一种合适的设计'],['类内部多个操作复用判断','private boolean valid(...)'],['公开查询但禁止随意改号','private id 与公开 getId()'],['需要校验年龄','私有 age 与受控的 setAge(...)']),
'哪个修改最可能破坏已有的年龄检查？','把 age 开放给同包代码直接赋值','它们可以绕过 setAge 写入不符合要求的数字。','把判断提取成 private 方法','只要每个写入口仍使用它，规则仍会执行。','增加只返回布尔值的查询','查询本身没有提供新的写入路径。','从外部尝试找一条不经过检查的写入路径。')
],
[J(`Profile p = new Profile();
p.setName("  Ray ");
p.setAge(25);
p.setAge(-1);
System.out.println(p.getName());
System.out.println(p.getAge());
System.out.println(p.isAdult());`,'',person),'','Ray\n25\ntrue',
[['p.setName','先整理输入','去掉开头与结尾的普通空格再保存。'],['p.setAge(-1)','拒绝不合格修改','年龄仍是上一次接受的 25。'],['p.isAdult','用方法提供结论','外部不必再写一次判断年龄的条件。']],
['在最后的输出前再执行 p.setAge(17)，第三行会变成什么？',['true','false','17'],1,'17 符合允许的年龄范围，却没有达到成年判断的门槛。'],'把第二次姓名修改设为 null，再设为只有空格的字符串，核对原姓名是否都能保留。'],
['完善有上限的选课记录。已选人数初始为 0，setCount 只接受 0 到 30，isFull 只在刚好选满时为真。依次尝试两次修改，各打印当前人数和是否满员。','两个整数，代表两次拟设置的人数。输出两行，每行一个整数和一个布尔值，空格分隔。',
J(`Course c = new Course();
for (int i = 0; i < 2; i++) {
    c.setCount(in.nextInt());
    System.out.println(c.getCount() + " " + c.isFull());
}`,'',`class Course {
    private int count = 0;
    public void setCount(int value) {
        ⟦count = value;¦if (value >= 0 && value <= 30) count = value;⟧
    }
    public int getCount() { return count; }
    public boolean isFull() { return ⟦count > 30¦count == 30⟧; }
}`),
[['30 31','30 true\n30 true','满员后拒绝超限'],['-2 0','0 false\n0 false','下限与初值'],['12 -1','12 false\n12 false','拒绝负数'],['29 30','29 false\n30 true','刚好满员'],['30 8','30 true\n8 false','允许减少人数']],
['setCount 将两个范围条件连起来，只在同时成立时写入。','没有通过时不要归零，保留旧值即可。','isFull 询问当前 count 是否等于 30，不改变任何字段。'],
['如果外部只需要读取编号而不能更改，合适的公开方法有哪些？',['只给 getId','必须同时给 setId','只给 setId'],0,'按使用者需要开放查询，让修改操作继续留在内部。']],
['请用年龄例子解释信息隐藏和封装怎样互相配合。','把年龄与读取、校验、修改操作放在 Profile 中。私有字段保留保存细节，外部按公开约定申请设置或查询。内部可以调整检查方式，只要继续遵守对外承诺。',['能识别直接写入带来的问题','能为修改方法安排边界检查','能选择哪些信息需要公开'],
[['getter 一定不会让外部改动对象吗？','若交回的是可变对象的引用，外部可能沿引用修改目标。需要时只给出必要结果或另做防御性复制。'],['给每个字段自动生成 get 和 set 就算结束了吗？','还要看具体需求。没有修改需求就不必开放写入口，有约束的修改则需要检查。']]]
)

import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const base=`class Member {
    private String name;
    public void setName(String label) { this.name = label; }
    public String getName() { return name; }
    public String badge() { return "人员 " + name; }
}`
const family=`class Member {
    private String name;
    private int age;
    public Member() { name = "Nina"; age = 22; }
    public int getAge() { return this.age; }
    public String getName() { return this.name; }
    public String badge() { return "成员 " + name + " / " + age; }
}
class Creator extends Member {
    private String team;
    public Creator() { team = "Tide"; }
    public String getTeam() { return team; }
    @Override
    public String badge() {
        return "创作者 " + getName() + " / " + getAge() + " @ " + team;
    }
}`
export default teach('4.4',38,'从 Member.badge 与 Creator.badge 的不同需求推导出重写，用 @Override 发现拼写和参数错误。能检查方法签名、返回类型与访问范围是否符合父类约定。',
[
 ['重写 · Overriding','子类为可重写的父类实例方法提供匹配的新实现，使同一项请求能够产生符合该子类特点的结果。','@Override\npublic String badge() { return "创作者 " + getName(); }'],
 ['重写检查 · @Override','放在方法声明前，请编译器核对当前方法是否确实在重写或实现相应方法。','@Override\npublic String badge() { ... }'],
 ['兼容的返回类型 · Compatible return type','本例父类要返回 String，子类也交回 String。更一般地，引用结果可以在规则允许下更具体，基本类型结果要一致。','public String badge()']
],
[
C('同一个问题，创作者有自己的答法',
'本例中的普通成员介绍需要姓名和年龄。现在要求创作者在同一项介绍中再说明所属团队，开头也要明确写出创作者身份。只沿用父类现有的 badge，输出就会少一项。|直接去改父类也不合适，普通成员没有必须提供的团队。可以保留父类的原实现，在 Creator 里给同名、同参数列表的实例方法写一份新的实现。这个动作叫重写。|调用者仍然发出 ~badge()~ 这个请求。若对象是普通成员，由人员的版本回答。若对象是创作者，并且创作者提供了有效重写，就会执行创作者版本。下讲会进一步检查声明类型不同的情形。',
P('public String badge() {\n    return "成员 " + name + " / " + age;\n}','@Override\npublic String badge() {\n    return "创作者 " + getName() + " / "\n            + getAge() + " @ " + team;\n}',['人员的通用介绍','创作者的专门介绍']),
'若希望每个创作者也能用原来的 badge() 请求得到带团队的介绍，最合适的做法是什么？','在 Creator 中重写 badge()','请求保持一致，专门实现留给创作者。','修改 Member，让所有人都带 Tide','普通成员也会被误认为创作者。','只加一个 badge(String team)','带一个参数形成的是另一个调用入口。','看调用者是否仍然只写一对空括号。'),
R('让两个对象分别回答同一个请求',
'把父类、子类和调用端分别找出来。下面将它们接在同一份程序中方便对照。主程序里的 p 和 s 都能接收 badge 请求。请先找 new 后面分别创建了哪个类型，再看该类型有没有自己的实现。|Creator 无法直接读取 Member 的私有 name 与 age，于是通过继承来的 getName 和 getAge 取值。团队字段由它自己声明，可以直接写 team。|先根据两种输出格式预测介绍的内容，再实际验证。斜杠后的数字来自年龄字段。只有创作者的介绍才会追加 @ 符号和它所在的团队。',
J(`Member p = new Member();
Creator s = new Creator();
System.out.println(p.badge());
System.out.println(s.badge());`,'',family),
'成员 Nina / 22\n创作者 Nina / 22 @ Tide','两次请求名称相同，普通成员使用一般介绍，创作者使用重写后的介绍。','第一行和第二行的开头不同，只有创作者的版本会出现团队。','逐行找到点号左侧的对象，再沿类型找到 badge。'),
F('把只会说“创作者”的实现补完整',
'主入口已经准备了一个创作者对象，也通过父类方法填好姓名，再给创作者填写团队。现在要求 badge 生成中文介绍，格式为“创作者 姓名 团队”。|保留 @Override 和 public String badge() 的声明形状。把返回表达式改为基于本次接收者拼接姓名和团队。父类的 name 是私有的，直接写 name 会破坏访问约定。',
`class Creator extends Member {
    String team;
    @Override
    public String badge() {
        return ⟦"创作者"¦"创作者 " + getName() + " " + team⟧;
    }
}`,
[['Nina Tide','创作者 Nina Tide'],['Kai City','创作者 Kai City']],
'从继承来的 getName() 取回姓名，再接上这个创作者的 team。注意两处空格。','重写并不取消原有的其他继承方法，Creator 仍能正常使用 getName。',s=>J(`Creator s = new Creator();
s.setName(in.next());
s.team = in.next();
System.out.println(s.badge());`,'',base+'\n'+s),'修改 Creator 的重写方法，输入姓名和团队'),
C('一个参数就会改变关系',
'对照 ~badge()~ 与 ~badge(String prefix)~。后者要求调用者额外提供一段前缀，参数列表已经改变。即使名字完全相同，也没有替换父类的无参入口。这叫重载。|如果原本想重写，却不小心打成 getinfo，字母大小写不同，编译器同样会把它当成另一个名字。若没有标注 @Override，这个新方法可能正常存在，调用原名字时却仍然得到父类版本。|把 @Override 放在准备重写的方法前可以让编译器帮忙检查。真正决定关系的仍是方法本身是否满足重写条件。标注能暴露错误，不能把不匹配的签名变成匹配的签名。',
T(['父类为 badge()','实际情况'],['badge() 同样返回 String 且访问相容','可以重写'],['badge(String prefix)','形成另一个重载'],['getinfo()','名称不同'],['仅加 @Override 但参数不同','编译器指出不匹配']),
'父类只有无参 badge，子类在 badge(int n) 前写 @Override，会怎样？','编译器指出没有相应方法可重写','不同的参数列表无法覆盖无参入口。','运行时自动忽略 n','该程序先要通过编译。','父类方法也会自动多一个参数','子类的声明不会反向修改父类。','把大小写和参数类型逐项对照。'),
R('没有标注时，一段新代码可能没有被执行',
'这里刻意保留一个只有带参版本的 Creator。请在 main 中把两次调用的括号分别画出来。第一次括号为空，查找时仍能取得父类提供的无参 badge。第二次附带一个字符串，才使用子类增加的方法。|这个程序可以通过编译，也能正常运行。如果你的目的原本是让每次无参调用都得到创作者介绍，那么第一行就是会暴露问题的测试。|练习调试时，先判断究竟问的是哪个方法，再判断它的实现来自哪个类。不要只凭文件中出现相同的方法名就认为已重写。',
J(`Creator s = new Creator();
System.out.println(s.badge());
System.out.println(s.badge("A"));`,'',`class Member {
    public String badge() { return "Member"; }
}
class Creator extends Member {
    public String badge(String prefix) {
        return prefix + " Creator";
    }
}`),
'Member\nA Creator','第一次调用继承的无参入口，第二次匹配 Creator 的带参重载。','两个方法有不同参数列表，原来的无参版本仍可使用。','数一数两次调用分别提供了几个实参。'),
F('让两个入口各司其职',
'团队希望无参 badge 固定返回“创作者 姓名”，带参数的 badge 则在完整介绍前再放一个编号。两个调用都要保留。请增加真正的无参重写，让带参重载复用它。|这次先看初稿，只有带参入口，里面又调用了没有参数的 badge。这种调用已经会工作，只是它暂时读到的是父类的普通成员介绍。加入无参重写以后，同一行调用就会获得创作者版本。',
`class Creator extends Member {
    ⟦// 为无参请求提供创作者版本¦@Override
    public String badge() {
        return "创作者 " + getName();
    }⟧
    public String badge(String code) {
        return code + " " + badge();
    }
}`,
[['Nina S1','创作者 Nina\nS1 创作者 Nina'],['Kai T6','创作者 Kai\nT6 创作者 Kai']],
'新增一个空括号的 public String badge()，上方放 @Override，体内组合“创作者 ”和 getName()。','Creator 现在既对无参入口做了重写，又额外提供带参数的重载。两者可以在同一个类里同时出现。',s=>J(`Creator s = new Creator();
s.setName(in.next());
System.out.println(s.badge());
System.out.println(s.badge(in.next()));`,'',base+'\n'+s),'补全子类，输入姓名与编号，输出普通介绍和带编号介绍'),
C('重写还要兑现原先的使用约定',
'假如父类公开承诺 ~public String badge()~，调用者期待可以公开访问，还能拿到一段文字。子类若把它改成 private 或只让同包使用，就收窄了访问范围。若改为交回 int，原先需要 String 的调用也无法接住结果。编译器会拒绝这些不相容的重写。|访问范围可以保持不变，也可以按规则放宽。例如 protected 可以在子类中改为 public。返回类型为引用时允许某些更具体的结果，后面会看到 Object 与 String 的关系。|本节一直讨论可重写的实例方法。静态方法同名属于隐藏规则，私有方法也不按这里的方式被子类重写。遇到 final 和受检异常时还会有其他约束。',
T(['父类方法','子类同签名的声明','这里是否允许'],['public String badge()','private String badge()','不允许，收窄访问'],['public String badge()','public int badge()','不允许，结果不相容'],['protected String badge()','public String badge()','允许，扩大访问']),
'想重写 public String badge()，哪种声明符合这里的要求？','public String badge()','签名和结果一致，也没有收窄可见性。','protected String badge()','从 public 改为 protected 使调用范围缩小。','public void badge()','原本需要返回 String。','先对照方法名与参数，再核对结果和访问范围。')
],
[J(`Member p = new Member();
Creator s = new Creator();
System.out.println(p.getName() + " " + p.getAge());
System.out.println(p.badge());
System.out.println(s.getTeam());
System.out.println(s.badge());`,'',family),'','Nina 22\n成员 Nina / 22\nTide\n创作者 Nina / 22 @ Tide',
[['p.badge','普通介绍','在 Member 中使用自己的字段拼接。'],['s.badge','创作者介绍','在 Creator 中取得继承的姓名、年龄查询，补充团队。'],['@Override','请求编译器帮忙','把方法名写错或改变参数，编译器会在这份声明附近提示。']],
['只删除 @Override 这一行，其他声明完全相同，输出会变吗？',['不会','改为普通成员','程序无法启动'],0,'重写由方法声明关系确定，注解帮助检查意图。'],'保留 @Override，把子类方法写成 getinfo 并编译。读完提示恢复大小写，再对比去掉注解时的实际输出。'],
['人员类已有 badge。请让创作者重写它，输出“创作者 姓名 团队”。同时保留带编号的重载，输出“编号 创作者 姓名 团队”。普通成员的 badge 仍然输出“人员 姓名”。','输入姓名、团队、编号三个单词。依次输出普通成员介绍、创作者介绍、创作者带编号介绍。',
J(`String name = in.next();
Member p = new Member();
p.setName(name);
Creator s = new Creator();
s.setName(name);
s.team = in.next();
System.out.println(p.badge());
System.out.println(s.badge());
System.out.println(s.badge(in.next()));`,'',base+`
class Creator extends Member {
    String team;
    @Override
    public String badge() {
        return ⟦getName()¦"创作者 " + getName() + " " + team⟧;
    }
    public String badge(String id) {
        return ⟦id¦id + " " + badge()⟧;
    }
}`),
[['Nina Tide S01','人员 Nina\n创作者 Nina Tide\nS01 创作者 Nina Tide','保留普通成员版本'],['Kai West G7','人员 Kai\n创作者 Kai West\nG7 创作者 Kai West','使用真实团队'],['Lin Art A9','人员 Lin\n创作者 Lin Art\nA9 创作者 Lin Art','编号仅在第三行出现']],
['父类方法已正确，不要为了创作者去改普通介绍。','创作者的无参方法使用 getName 和 team。','带编号的方法直接复用无参 badge()，注意不要再调用自己这个带参版本。'],
['对于这组方法，哪一个关键区别能分开重载和重写？',['是否写了单词 Creator','改变形参列表是重载，子类匹配原实例方法并重新实现是重写','方法体有几行'],1,'判断重写还需要检查继承关系、结果和访问等规则。']],
['如果希望重写 badge，却始终打印父类的介绍，应先检查哪些地方？','先核对实际创建的对象和调用时参数，再给子类预期的重写加 @Override。逐项比较大小写、参数列表、结果和访问范围，确认没有仅添加一个重载。',['能写匹配的实例方法','能用注解暴露拼写或参数错误','能区分重写与重载'],
[['子类重写后是不是父类原来的代码没了？','父类的实现仍然存在，普通 Member 仍会使用它。下一节还会在子类中通过 super 复用它。'],['private 方法可以在子类中写同名方法吗？','在这里可以另写符合规则的新方法，但父类的私有方法不会成为可供子类重写的继承方法。']]]
)

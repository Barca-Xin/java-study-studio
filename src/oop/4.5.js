import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const parent=`class Member {
    private String name = "Nina";
    public String getName() { return name; }
    public void setName(String label) { this.name = label; }
    public String badge() { return "人员 " + name; }
}`
const student=`class Creator extends Member {
    private String team = "Tide";
    @Override
    public String badge() { return super.badge() + " / " + team; }
    public String baseLabel() { return super.badge(); }
}`
const example=`class Member {
    private String name = "Nina";
    private int age = 22;
    public int getAge() { return this.age; }
    public String getName() { return this.name; }
    public String badge() { return "成员 " + name + " / " + age; }
}
class Creator extends Member {
    private String team = "Tide";
    @Override
    public String badge() {
        return "创作者 " + getName() + " / " + getAge() + " @ " + team;
    }
    public String baseLabel() { return super.badge(); }
}`
export default teach('4.5',36,'能在 Creator 中使用 super.badge() 调用父类实现，区分它和 this.badge() 的查找路线。能在保留通用介绍的基础上补充团队，识别意外的自我调用。',
[
 ['父类方法调用 · super.method()','在子类实例方法里，显式选择从父类一侧找到的可访问实现。本次接收者仍然是当前对象。','return super.badge();'],
 ['当前对象调用 · this.method()','让当前对象按普通实例方法调用规则处理请求。在当前实现内部对自身作同样调用时，要防止无限重复。','return this.badge();'],
 ['调用链 · Call chain','沿方法调用逐层进入具体实现，再按返回顺序把结果交回上一个调用位置。','main → baseLabel → Member.badge']
],
[
C('父类已经做好的部分，还能拿来用吗',
'创作者可以重写 badge，输出姓名、年龄和团队。现在来了一项新的要求，创作者还要能单独给出一份普通成员格式的介绍。若再把姓名、年龄和整个文字格式抄一遍，父类下次改格式，子类很容易忘记同步。|本例给出 ~baseLabel()~。它的名字是我们自己起的，内部只有一个关键动作 ~return super.badge();~。super 告诉编译器，从当前类的父类那一侧选择这项方法的实现。|这个调用仍然处理眼前这份创作者资料。它不需要创建另一个 Member，也不会把创作者变成普通成员。改变的是这次选用的方法体。',
D('两条调用路线',['普通询问','s.badge();','Creator.badge','选择创作者重写的自我介绍。'],['询问通用版本','s.baseLabel();','Creator.baseLabel','先进入子类新加的转接方法。'],['进入父类实现','return super.badge();','Member.badge','使用同一个创作者保存的姓名和年龄，按父类的格式组织结果。']),
'为了使用父类已经写好的介绍格式，应该在 Creator 的实例方法中怎样写？','super.badge()','从父类一侧使用已有实现。','new Member().badge()','这会创建一份与眼前创作者无关的新对象。','只写 team','团队信息没有覆盖姓名与年龄的通用格式。','先确定要保留的对象，再决定要选用哪个类的方法体。'),
R('并排输出两种介绍',
'下面没有额外创建普通成员，只创建一个创作者 s。第一句打印 ~s.badge()~，执行的是子类覆盖后的版本。第二句打印 ~s.baseLabel()~，先进入子类自己提供的这个方法，再转向父类的 badge。|两次读到的姓名都是 Nina，年龄都是 22。只有创作者版提供了 Tide。请按照方法体中的文字精确写出两行，不要因为方法名里有 Parent 就另外添一个叫 Parent 的人。|跟踪时可以在每条 return 旁标出结果要交回哪一行。第二条输出里面有两次返回，最后只有一次打印。',
J(`Creator s = new Creator();
System.out.println(s.badge());
System.out.println(s.baseLabel());`,'',example),
'创作者 Nina / 22 @ Tide\n成员 Nina / 22','第一行执行 Creator 的 badge。第二行经由 baseLabel 使用 Member 的 badge。','同一个创作者能得到两种文字。只有第一行含有团队。','第二次请求先找 baseLabel，再看它里面 super 后面的名字。'),
F('让通用版本读到刚刚提交的新姓名',
'一个容易忽略的错误是为了得到“父类介绍”，直接 new 了一个 Member。若测试创作者恰好也叫 Nina，错误就藏起来了。我们让主程序从输入修改创作者姓名，再请求普通成员介绍。|请让 baseLabel 使用当前对象上已有的父类实现。不能将姓名固定在方法中，也不该为了这次查询再新建另一份资料。|先试 Kai，再试 Nina，对比两种输入能否同样通过。',
`class Creator extends Member {
    @Override
    public String badge() { return "创作者 " + getName(); }
    public String baseLabel() {
        return ⟦new Member().badge()¦super.badge()⟧;
    }
}`,
[['Kai','人员 Kai'],['Nina','人员 Nina'],['Lin','人员 Lin']],
'需要的是 Member 里已经定义的那段实现，而它要读取当前创作者的数据。使用 super.badge()。','super 选择父类的方法体，同时保留当前接收者。新建 Member 只会得到它自己的默认资料。',s=>J(`Creator s = new Creator();
s.setName(in.next());
System.out.println(s.baseLabel());`,'',parent+'\n'+s),'只修改 Creator，输入创作者的新姓名'),
C('在重写的方法里面再次调用同名方法',
'现在希望把父类介绍当成一句完整的开头，在后面加上团队。准备写在 Creator.badge 里面时，一个很自然的念头是先调用 badge 取得原有文字，再拼接 team。问题在于普通调用仍然可能回到 Creator.badge 自己。|左边这个反例中，当前方法还要等待下一次相同调用的结果，下一次又要等再下一次。没有结束条件时，程序会不断叠加调用，最后可能出现 StackOverflowError。这个例子只做阅读。|右边用 super 选择父类已经实现好的那段计算。它交回完整的普通介绍，子类才能继续拼接自己的资料。',
P('public String badge() {\n    return this.badge() + " " + team;\n}','public String badge() {\n    return super.badge() + " " + team;\n}',['反例，重复进入自己','调用通用实现后再扩充']),
'在右侧重写方法里，哪一部分先给出可以继续拼接的文字？','Member 的 badge 实现','super.badge() 先正常返回通用介绍。','另一个新 Creator','这里没有任何创建对象的语句。','this.badge() 的下一次重复','这是左侧无法结束的路线。','看点号前使用 this 还是 super。'),
R('父类的方法体还能看到谁的状态',
'本例把 this、super 和两份 badge 实现画在一起。可以在纸上只放一个创作者对象，右边列出 Member 与 Creator 两段代码。super 的作用是选择通用实现，当前对象没有换。|下面先给创作者设置姓名 Lin，再取得完整介绍。接下来把姓名改为 Qiu，再取一次通用部分。如果父类那段方法真的在一份无关的新对象上工作，怎么会看到第二次改动呢？|请沿着两个不同的调用位置，分别读出它们实际使用的姓名。团队只在子类扩充时被追加。',
J(`Creator s = new Creator();
s.setName("Lin");
System.out.println(s.badge());
s.setName("Qiu");
System.out.println(s.baseLabel());`,'',parent+'\n'+student),
'人员 Lin / Tide\n人员 Qiu','第一次由父类产生“人员 Lin”，子类补团队。第二次读取同一个对象现在的姓名 Qiu。','第二条调用没有追加团队。里面读到的是修改后的字段。','在每次调用前把当前 name 写在创作者对象旁边。'),
F('把重复的文字格式交还给父类',
'现在父类的介绍形式改为“档案[姓名]”。创作者要求在后面追加一个普通空格和团队名称。我们刻意在子类里保留了旧的文字格式。请让创作者重写时复用通用部分，避免以后每次改文案都要回来改这个类。|检查 label 的首尾括号和空格。直接使用父类的完整结果可以减少这些细小差异。注意调用 super 后，仍然可以访问 Creator 自己保存的 team。',
`class Creator extends Member {
    String team;
    @Override
    public String badge() {
        return ⟦"人员 " + getName()¦super.badge()⟧ + " " + team;
    }
}`,
[['Kai Tide','档案[Kai] Tide'],['Lin City','档案[Lin] City']],
'将原先手动拼的前半段改为 super.badge()。后面的空格和 team 保留。','通用格式由 Member 负责，Creator 只负责加入团队。因为是同一个对象，父类读取的仍是正确姓名。',s=>J(`Creator s = new Creator();
s.setName(in.next());
s.team = in.next();
System.out.println(s.badge());`,'',parent.replace('"人员 " + name','"档案[" + name + "]"')+'\n'+s),'输入姓名与团队，保留父类已有的档案格式'),
C('super 能用到哪里，不能用到哪里',
'当前子类可以通过 super 使用父类一侧可访问的实例方法。它不会让私有字段突然开放，若 Member.name 是 private，子类里写 ~super.name~ 仍然不符合规则。父类公开查询就是为合法取得这类数据准备的。|main 中只有一个 s 时，也不能写成 ~s.super.badge()~ 从外部随意选择一份父类实现。本例提供 baseLabel，就是在子类内部安排一条明确的公开路线。|还有一点，super.badge() 只指定这一次直接调用的实现。若该父类方法体内部又发出普通实例调用，后续调用仍按自己的规则处理。下讲会把这两步拆开演示。',
T(['表达式','本例中的意思'],['s.badge()','请求创作者当前的介绍'],['s.baseLabel()','使用子类提供的显式入口'],['super.badge()','从子类内部调用父类版本'],['super.name','父类 name 私有时仍不可访问']),
'在外部 Main 中，希望取得创作者的父类格式介绍，本例提供的是哪种入口？','s.baseLabel()','由子类公开方法在内部调用 super.badge。','s.super.badge()','这种写法不能让外部调用者绕到父类实现。','super.name','外部 main 没有相应的当前实例，私有字段也不能直接访问。','从公开的方法名开始找。')
],
[J(`Member p = new Member();
Creator s = new Creator();
System.out.println(p.badge());
System.out.println(s.badge());
System.out.println(s.baseLabel());`,'',example),'','成员 Nina / 22\n创作者 Nina / 22 @ Tide\n成员 Nina / 22',
[['p.badge()','父类对象的回答','独立的 p 使用普通成员介绍。'],['s.badge()','创作者的回答','这里选择创作者重写的版本。'],['s.baseLabel()','同一个创作者换一种介绍','子类内部再通过 super 使用普通版本。']],
['首尾两行相同，能否说明 p 和 s 是同一个对象？',['能，文字一样就一定相同','不能，它们由两次不同的 new 创建','只能由姓名决定'],1,'相同状态可以产生相同文字，两条创建语句仍得到两个对象。'],'将 Creator 中的返回表达式改为 super.badge() + " / " + team，观察第二行怎样改变。'],
['父类 badge 统一生成“姓名 (年龄)”。创作者的普通介绍应在其后加上“ @ 团队”，另一个方法 baseLabel 只给出父类原文。两个结果都必须使用这名创作者当前的数据。','输入姓名、年龄、团队，用空格隔开。输出两行，先是完整介绍，再是父类格式。',
J(`Creator s = new Creator();
s.fill(in.next(), in.nextInt());
s.team = in.next();
System.out.println(s.badge());
System.out.println(s.baseLabel());`,'',`class Member {
    private String name;
    private int age;
    void fill(String n, int a) { name = n; age = a; }
    public String badge() { return name + " (" + age + ")"; }
}
class Creator extends Member {
    String team;
    @Override
    public String badge() {
        return ⟦team¦super.badge() + " @ " + team⟧;
    }
    public String baseLabel() {
        return ⟦new Member().badge()¦super.badge()⟧;
    }
}`),
[['Nina 22 Tide','Nina (22) @ Tide\nNina (22)','示例的资料'],['Kai 21 East','Kai (21) @ East\nKai (21)','不能读另一份新资料'],['Mei 19 City','Mei (19) @ City\nMei (19)','两条结果共享同一份状态']],
['两处都需要由父类负责生成通用介绍。','不要额外 new Member。用 super.badge() 取得当前对象的父类格式。','第一处还要追加 " @ " 与 team，第二处直接返回父类结果。'],
['若在 Creator.badge 内直接写 return badge(); 而没有结束条件，会发生什么？',['自动进入父类方法','重复调用自己，可能使调用栈耗尽','编译器自动补上 super'],1,'普通同名调用还会进入自己的实现，需要用 super 明确选择父类版本。']],
['为什么 super.badge() 和 new Member().badge() 可能都能运行，却得到不同内容？','super 选择当前对象上的父类实现，读取这名创作者已有的姓名与年龄。new Member 创建另一份记录，读出它自己的初始资料，和创作者可能完全无关。',['能从子类复用父类方法','能判断当前对象是否改变','能发现无意的重复自调用'],
[['可以把 super 保存在变量里吗？','不能直接把 super 当成一份独立对象引用进行普通赋值。这里用它限定父类成员的调用。'],['既然有 super，为什么还要写 baseLabel？','外部通常只能通过对象提供的可访问方法请求操作。若确实要开放父类格式，可以由子类提供明确的方法。']]]
)

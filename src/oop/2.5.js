import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const person=`class Profile {
    private int age;
    void setAge(int age) {
        this.age = age;
    }
    int getAge() { return age; }
}`
export default teach('2.5',34,'在同一段代码里准确区分实例字段、形参和局部变量。能解释 this 由哪次调用决定，修复 age = age 这种能运行却没有效果的赋值。',
[
 ['当前对象 · this','在实例方法中指代正在接收这次调用的对象。通过它可以明确访问这个对象的字段或其他实例方法。','this.age = age;'],
 ['遮蔽 · Shadowing','局部变量或形参与字段同名时，直接写短名会找到较近的局部声明。可用 this.字段名 指定实例字段。','int age = this.age;'],
 ['作用域 · Scope','一段代码中能用某个名称找到相应声明的区域。不同方法里同名的局部变量各自独立。','if (ok) { int count = 1; }']
],
[
C('这次说的“自己”指向哪一个人',
'本例中 ~profileA.setAge(25)~ 的方法定义写在 Profile 内部。假如同时还有 profileB，方法体怎样知道究竟修改哪一个人的年龄？答案在调用点的点号左侧。谁接收了这次实例方法调用，这次方法里的 ~this~ 就指向谁。|先把 profileA 和 profileB 各画成一条指向对象的箭头。在接收 profileA 请求时，再从方法里画一条 this 指向同一个对象。调用结束后，下一次用 profileB 调用，新的 this 就和 profileB 找到同一个目标。|因此写一份方法体就可以服务很多对象。如果两个变量本来就指向同一个对象，无论从哪一个调用，this 都会指向那个对象。',
D('沿着调用找 this',['第一次调用','profileA.setAge(25);','this → 甲','给甲的字段写入 25。'],['第二次调用','profileB.setAge(30);','this → 乙','同一份方法体，这次修改乙。'],['再次查询','profileA.getAge();','this → 甲','查询回到甲，得到的是 25。']),
'在 profileB.setAge(30) 的方法体中，this 指代什么？','profileB 当前指向的对象','由调用点的接收者决定。','整数 30','它是本次传入的实参值。','所有 Profile 的集合','这次只选择具体一个接收者。','先在点号的左侧圈出变量。'),
R('看起来赋了值，为什么仍是原来的年龄',
'下面 setAge 里出现了两个同名的 age 声明，一个是实例字段，另一个是接收实参的形参。在方法体范围内，直接写 age 会优先表示形参。于是 ~age = age;~ 左右两边都在使用这次调用里的同一个临时变量。|这条语句符合类型要求，所以通常能编译。它把形参原有的值又赋给形参，实例字段从头到尾没有被写入。为了看清两份值，方法里和方法外各安排了一条打印。|请先根据实参判断方法内那行，再回到调用者，看看字段保留了什么。',
J(`Profile p = new Profile();
p.setAge(25);
System.out.println(p.getAge());`,'',`class Profile {
    private int age = 20;
    void setAge(int age) {
        age = age;
        System.out.println(age);
    }
    int getAge() { return age; }
}`),
'25\n20','第一行读本次形参 25。getAge 内没有同名形参，读到的是仍为 20 的字段。','同一个拼写放在不同的方法里，可以对应不同的声明。','把 setAge 中所有裸写的 age 暂时改名为 input，再看看哪里曾经修改字段。'),
F('让赋值左右两边各有明确角色',
'修复刚才的方法时，可以保留形参名 age。左边写 ~this.age~ 指定当前对象中长期保存的字段，右边写 age 读取调用者给本次方法的值。先求右侧的值，再写入左侧的位置。|下面主程序会同时创建 a 和 b，分别设置、随后输出。两次设置即使参数名字相同，接收者仍然不同。修复后两份记录应各自保留传入的年龄。',
`class Profile {
    private int age = 20;
    void setAge(int age) {
        ⟦age¦this.age⟧ = age;
    }
    int getAge() { return age; }
}`,
[['25 30','25 30'],['0 41','0 41'],['70 70','70 70']],
'左侧需要能在方法结束以后继续保留的那个位置。写成 this.age = age。','点号前的 this 把字段和形参明确分开。a、b 调用时分别成为当前对象。',s=>J(`Profile a = new Profile(), b = new Profile();
a.setAge(in.nextInt());
b.setAge(in.nextInt());
System.out.println(a.getAge() + " " + b.getAge());`,'',s),'只修改 setAge，输入两人的年龄'),
C('形参换个名字，能省掉 this 吗',
'如果方法头改成 ~void setAge(int newValue)~，这一次的局部名称是 newValue，和字段 age 不相同。方法里直接写 ~age = newValue~，就能找到实例字段。为了把归属写清楚，继续用 ~this.age = newValue~ 也可以。|反过来，当你确实要操作的是一个同名参数时，不要机械地给每个 age 都加上 this。把两边都写成 this.age，又变成让字段等于它自己，收到的新值根本没用上。|判断是否需要限定，先找当前作用域里是否有同名的局部声明，再确认你真正想读写哪一个。',
P('void setAge(int newValue) {\n    age = newValue;\n}','void setAge(int age) {\n    this.age = age;\n}',['局部名字不同','局部名字与字段相同']),
'如果形参仍叫 age，改成 this.age = this.age 会怎样？','字段保留原值','两边都找到了同一份实例字段，忽略了形参。','一定得到传入的值','右边没有读取形参。','编译器不允许写两次 this','访问两次合法，只是逻辑上没有更新效果。','单独标出等号右边的值来自哪里。'),
R('从字段取一份副本，只修改局部值',
'本例还有一种容易看花的写法 ~int someVariable = this.someVariable;~。左边在方法内部引入一个新的局部变量，右边读取当前对象的同名字段。它们从同一个整数值起步，随后可以分别改变。|本例 preview 用局部 age 计算十年以后的年龄。另一个 current 里也有一个叫 age 的局部变量。两个方法的作用域不同，某个方法里的 age 不会偷偷延伸到另一个方法中。|每次重新调用 preview 时，局部计算都会从字段再取一次起点。看看两次预测是否会累积。',
J(`Profile p = new Profile();
System.out.println(p.preview());
System.out.println(p.preview());
System.out.println(p.current());`,'',`class Profile {
    private int age = 20;
    int preview() {
        int age = this.age;
        age += 10;
        return age;
    }
    int current() {
        int age = this.age;
        return age;
    }
}`),
'30\n30\n20','每次先复制 20，局部值变成 30，方法结束后字段仍是 20。另一个方法又从字段取值。','观察加十时写的是 age 还是 this.age。','给每一次 preview 单独画一个小框，框外只有一份字段。'),
F('需要保存的结果，要写在离开作用域之前',
'输入初始年龄和增加的年数。只允许非负的增加量。我们先在 if 内部计算新的年龄，若通过条件就需要把它写入字段，这样稍后其他方法才能看到。|声明在 if 大括号内的局部变量，在该代码块结束后就不能再直接使用。初稿只改动了这个块里的同名临时变量，主程序仍会读到旧年龄。请在块内补上正确的写回，负数则保持原样。',
`class Profile {
    private int age;
    void setAge(int age) { this.age = age; }
    void grow(int years) {
        if (years >= 0) {
            int age = this.age + years;
            ⟦age = age;¦this.age = age;⟧
        }
    }
    int getAge() { return age; }
}`,
[['21 3','24'],['40 -2','40'],['0 1','1'],['30 0','30']],
'新年龄保存在局部 age，要让 this.age 接住它。','局部量适合保留本次计算的中间结果。想让后续调用读到结果，就需要在离开代码块前把它写到字段中。',s=>J(`Profile p = new Profile();
p.setAge(in.nextInt());
p.grow(in.nextInt());
System.out.println(p.getAge());`,'',s),'在 grow 方法中保留通过检查的结果'),
C('为什么不能在普通 main 里直接使用 this',
'我们一直采用 ~public static void main~ 启动程序。static 说明这个方法属于类本身。调用它并没有自动选中某个 Profile，也就没有一个当前实例可供 this 使用。若想在 main 里修改年龄，应先明确创建或拿到一个 Profile 引用，再通过它调用实例方法。|还需留意，Java 没有能直接散落在类定义之外、让所有代码随意使用的全局变量。一个公开静态字段可以被许多位置访问，但它仍有所属的类型和访问规则。|在这个阶段，先把每个名字归位。它属于哪一个对象、哪一次方法调用，或哪一小段代码块？后面再学习类级别的静态成员。',
T(['名称出现的位置','先怎样理解'],['类里面、方法外面，没有 static','各对象分别保存的字段'],['方法头中的参数','本次调用接收的值'],['if 大括号里的局部声明','在该块允许的范围内使用'],['实例方法中的 this','本次调用的接收者']),
'普通 static main 要让 p 所指的人更新年龄，该怎样写？','p.setAge(25);','通过 p 明确选出实例。','this.setAge(25);','这个静态方法没有当前实例。','在另一个方法里写一个同名局部 age','它不会自动变成 p 的字段。','看看当前方法头上有没有 static。')
],
[J(`Profile profileA = new Profile();
Profile profileB = new Profile();
profileA.setAge(25);
profileB.setAge(30);
System.out.println(profileA.getAge());
System.out.println(profileB.getAge());`,'',person),'','25\n30',
[['profileA.setAge','选择第一人','当前对象是 profileA 指向的实例。'],['profileB.setAge','再选择第二人','方法定义不变，本次接收者不同。'],['this.age = age','左右分工','左边是当前对象的字段，右边是本次收到的参数。']],
['只去掉赋值左边的 this.，两行会怎样？',['仍是 25、30','都是 0','都是 30'],1,'字段没有显式初值，原本是 0。形参给自己赋值并没有改动它。'],'先把 setAge 的形参名和右侧改为 newValue，再去掉左侧的 this.，观察这一回为什么能工作。'],
['为 Profile 修复两个动作。setAge 用同名参数初始化年龄。advance 接收一个也叫 age 的增加量，让当前字段增加这个数。主程序须能在第一次和第二次调用后读到正确状态。','输入初始年龄和非负增加量，均为小整数。输出初始值和增长后的值，空格分隔。',
J(`Profile p = new Profile();
p.setAge(in.nextInt());
int before = p.getAge();
p.advance(in.nextInt());
System.out.println(before + " " + p.getAge());`,'',`class Profile {
    private int age;
    void setAge(int age) { ⟦age¦this.age⟧ = age; }
    void advance(int age) {
        ⟦age = this.age + age;¦this.age = this.age + age;⟧
    }
    int getAge() { return age; }
}`),
[['20 5','20 25','设置与增加是两种动作'],['0 7','0 7','字段从零开始'],['32 0','32 32','增加零不改变状态'],['41 2','41 43','先读旧值再写入']],
['两个方法都要修改字段，赋值左侧应是 this.age。','setAge 的右侧只需要收到的形参。','advance 的右侧把原字段 this.age 和增加量 age 相加。实际项目可把参数改名为 years 以提高清晰度。'],
['当形参名与字段名相同时，裸写 age 优先表示谁？',['当前形参','某个任意对象的字段','所有同名变量'],0,'在该方法的作用域内，形参遮蔽了同名字段。']],
['为什么 age = age 和 this.age = this.age 都没有完成设置任务？','有同名形参时，前者把形参赋给自己，后者把对象字段赋给自己。要将收到的值保存到对象里，需要写 this.age = age。',['能根据接收者解释 this','能判断同名短名来自哪里','能区分块内临时计算和对象长期状态'],
[['两个方法都有一个局部变量 temp 会冲突吗？','它们分别属于不同方法，名字相同不会使它们共享存储。'],['为什么初稿可以编译？','语法和类型都合法，编译器无法替你决定逻辑意图。用设置前后不同的数做测试，就能暴露没有写回的问题。']]]
)

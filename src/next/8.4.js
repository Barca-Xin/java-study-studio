import {unit,C,W,L,P,T,D,J} from './shared.js'
const base=`class Delivery {
    private int base;
    Delivery(int base) {
        this.base = base;
    }
    public int fee(int km) {
        return base + 2 * km;
    }
}`
const both=base+`

class Express extends Delivery {
    Express(int base) {
        super(base);
    }
    @Override
    public int fee(int km) {
        return super.fee(km) + 4;
    }
}`
export default unit(
['8.4','同一条调用，为什么有不同结果','继承与方法重写',43,'使用 extends、super 和 @Override，区分编译时能调用的成员与运行时真正执行的实例方法。'],
[
C('先辨认一种关系，再决定要不要继承',
'咖啡店支持普通配送和加急配送。两种方式都能根据距离给出一笔运费，加急配送还要在普通运费上加一笔服务费。假如我们已经有一个描述配送的类 Delivery，能不能让加急版本沿用其中的计算？|~class Express extends Delivery~ 表示 Express 是 Delivery 的一个子类。Delivery 是父类。在需要一份 Delivery 的位置，可以交给程序一个符合这套约定的 Express。继承给出了这种替换关系。|对比购物车和商品。购物车里装着商品，却不能直接当作一件商品报价。这样的关系仍应优先考虑上一章的组合。',
P('class Express extends Delivery {\n    // 加急配送也是一种配送\n}','class Order {\n    private Delivery delivery;\n    // 订单使用一种配送方式\n}',['一种更具体的类型','持有另一个对象']),
'下面哪一种说法更能支持使用继承？','在要求配送方式的位置，加急配送也能按约定计算运费','判断时不只看能不能重复使用几行代码，还要能保持父类型的承诺。','订单中需要读取商品价格，所以订单继承商品','订单持有商品，并不等于一份订单就是一件商品。回想组合怎样让两个对象协作。','两个类都出现了一个名为 name 的字段','字段名字相同不能证明业务含义相同。顾客和商品也都有名字，它们能彼此替换吗？','把“是一种”和“使用一份”分别放进句子里。如果替换以后原来的工作仍能完成，才进一步考虑继承。'),
W('从父类取得已有的行为',
'父类的某些方法可以被子类继承。下方 Express 没有自己写 fee，却能调用它。字段 base 是 private，子类不能把它当作自己可直接访问的变量，但可以调用父类提供的公开方法完成计算。|构造方法不被继承。~super(base)~ 把初始化父类部分所需的数据交给父类构造方法。若不写，编译器在常规情况下会尝试调用父类无参构造。父类只有带参数版本时，必须明确传入参数。|本课为了兼容不同 JDK，把 super(...) 放在子类构造方法的第一条语句。下面创建一个对象时，父类负责初始化这一件对象里的基础费用。',
'class Delivery {\n    private int base;\n    Delivery(int base) { this.base = base; }\n    public int fee(int km) { return base + 2 * km; }\n}\nclass Express extends Delivery {\n    Express(int base) { super(base); }\n}\n// main 中\nExpress e = new Express(5);\nSystem.out.println(e.fee(3));',
'起步费 5，距离 3，当前程序输出几？','11','Express 没有换掉 fee，沿用父类的算法 5 + 2 × 3。此时还没有任何加急收费规则。','先找实际出现的 fee 方法体。名字叫 Express 不会让 Java 自动添加服务费。','把 super(5) 看成给这件配送对象登记起步费。接着照父类写出的公式逐项代入。'),
C('在旧算法上增加新规则',
'现在要求加急配送多收 4 元。子类可以声明同名、同参数列表、返回类型兼容的实例方法，用自己的实现替换继承来的版本。这里用相同的 int 返回类型，称为方法~重写~。|在新方法里，~super.fee(km)~ 明确选择父类的实现。用它保留起步费和距离费用，再在外面加 4。若在自己的 fee 里直接写 fee(km)，就又回到了这个方法，可能没完没了地调用自己。|~@Override~ 放在声明上面，要求编译器确认你确实重写了一个方法。拼错名字或把 int 写成另一种类型时，它会提醒你。',
D('距离 3，起步 5',['普通配送','public int fee(int km) {\n    return base + 2 * km;\n}','11','父类算法给出基础费用。'],['加急配送','@Override\npublic int fee(int km) {\n    return super.fee(km) + 4;\n}','15','先使用已有算法，再加入加急服务费。'],['错误的调用','public int fee(int km) {\n    return fee(km) + 4;\n}','不断重复调用','没有任何终止条件，当前方法会再次调用自身。']),
'如果误写成 public int fee(double km) 并保留 @Override，而父类只有 fee(int)，会怎样？','编译器指出没有重写匹配的方法','参数类型从 int 变成 double。即使名字相同，方法签名也不再匹配。','系统自动把 double 改成 int','方法声明的参数类型是你承诺接受的数据类型。编译器不会擅自替你改写声明。','它会覆盖 fee(int)，只是精度更高','改动参数列表通常形成重载。重写要接手原有的那一个签名。','分别写下 fee(int) 和 fee(double)。如果调用者明确要求前者，你写的后者能否被视为同一份声明？'),
L('让子类只补上差价',
'主程序把输入的起步价和距离传给同一件加急配送对象。父类已有 fee(int km) 方法，规则是起步价加每千米 2 元。你的类需要固定多收 4 元。|请保留 super(base) 和 @Override，补全计算。不要复制起步费公式。以后父类调整单价时，子类理应跟着使用新规则。',
`class Express extends Delivery {
    Express(int base) { super(base); }
    @Override
    public int fee(int km) {
        return ⟦4¦super.fee(km) + 4⟧;
    }
}`,[['5 3','15'],['0 0','4'],['8 10','32']],
'先把普通配送的计算结果写成 super.fee(km)，再问新业务比旧业务多了哪一项。','子类交给父类已有的职责越清楚，就越不容易随着父类的修改出现两套彼此矛盾的公式。',J('Delivery d = new Express(in.nextInt());\nSystem.out.println(d.fee(in.nextInt()));','',base+'\n\n__EDIT__'),'编写 Express 子类'),
W('左边是 Delivery，右边却是 Express',
'~Delivery d = new Express(5);~ 让一个声明为父类型的引用指向子类对象。编译时，Java 根据变量声明的类型检查你能调用哪些方法。运行时，已经被重写的实例方法会根据实际对象决定执行哪一份实现。这个现象称为动态分派，是多态的一种体现。|如果某个功能只有 Express 才有，通过 Delivery 类型的 d 不能直接调用它，即使你在纸上知道对象是 Express。这里先把注意力放在两个类都具备的 fee 方法上。|假定普通收费是起步加两倍距离，加急在此基础上多 4。下面两次使用同一个变量名，但中间换了引用。',
'Delivery d = new Delivery(5);\nSystem.out.println(d.fee(3));\nd = new Express(5);\nSystem.out.println(d.fee(3));',
'两次费率分别是多少？','11\n15','第二次没有修改调用表达式。改变的是 d 实际指向哪种配送对象，所以执行的实现也随之改变。','先单独写下两次 new 的类名，然后去找该类是否重写了 fee。','想象柜台只接收一份“配送服务”。接下来由当前被选中的服务计算报价，柜台发出的请求一样，实际执行者可以不同。'),
C('重载和重写不在同一时刻做选择',
'上章写过同名不同参数的重载。编译器先根据方法名和实参的编译时类型确定要调用的签名。再到运行阶段，若是可重写的实例方法，实际对象决定这个签名采用哪一份实现。|看下方两个方法。Express 的 fee(int) 会重写父类原方法。fee(int, int) 是另一个签名。若变量声明成 Delivery，编译器只能先从 Delivery 能提供的成员里找可用签名。|静态方法没有当前实例，不要把这里的动态选择规则用到静态方法调用或字段访问上。',
P('Delivery d = new Express(5);\nint v = d.fee(3);','Delivery d = new Express(5);\nint v = d.fee(3, 2);',['父类声明过 fee(int)','只有子类新增了两个参数的版本']),
'假设 Delivery 只声明了 fee(int)，右侧的调用会怎样？','找不到适用的双参数签名，不能编译','编译时必须先确认 Delivery 允许这条调用。运行时选择实现发生在这之后。','优先调用子类的两个参数版本','要到运行时才会看到具体对象。能不能先通过编译，取决于声明类型能否提供这条调用。','忽略多余的第二个数','方法重载按参数列表匹配，Java 不会随意丢弃实参。','先盖住 new Express(5)。只看变量 d 的类型，查找它对外提供的调用方式。'),
L('让同一个循环计算不同的费用',
'数组里的第一项是普通配送，第二项是加急配送。两者都能回答 fee(km)。用户输入一个距离，要求输出两种报价的合计。|请只在循环里调用当前变量 d 提供的计算，不写“第一个元素加多少，第二个元素再额外加多少”。这样换掉数组里对象的顺序，主循环仍能工作。',`int km = in.nextInt();
Delivery[] routes = {new Delivery(3), new Express(3)};
int total = 0;
for (Delivery d : routes) {
    ⟦// 把当前路线的报价加入总额¦total += d.fee(km);⟧
}
System.out.println(total);`,[['2','18'],['0','10'],['6','34']],
'用 total += d.fee(km);。不要在循环里重复补加 4，加急对象已经承担了它的差异。','你第一次用统一的调用方式处理了不同类型的对象。下一节会进一步把“能做什么”单独写成接口。',J('Scanner in = new Scanner(System.in);\n__EDIT__','',both))
],
['为什么 d 的类型写 Delivery，却可以计算加急费？如果只有子类多了个方法又会怎样？','编译时先检查 Delivery 是否承诺了这次调用。fee 已有声明，运行时由 Express 的实现报价。只在子类新增的方法不能通过这个父类型引用直接调用。',['能分清继承与组合','能用 super 复用父类逻辑','能按编译和运行两个时刻解释多态'],
[['子类能否直接访问父类 private 字段？','独立顶层子类不能直接访问父类的私有字段。可以通过父类提供的方法查询或请求操作。这样父类还能保护自己的规则。'],['一个类可以 extends 两个普通类吗？','一个类只能有一个直接父类。若它需要承担多种能力，可以实现多个接口，或持有其他对象并把相应工作交给它们。']]],
[J(`int km = in.nextInt();
Delivery normal = new Delivery(5);
Delivery rush = new Express(5);
System.out.println(normal.fee(km));
System.out.println(rush.fee(km));`,'',both),'3','11\n15',
[['new Express','父类型变量接收子类实例','rush 的声明是 Delivery，创建的实际对象是 Express。'],['rush.fee','用同一个对外方法名','程序会进入 Express.fee。留意回放里的类名和方法名。'],['super.fee','在子类里调用父类','父类计算完基础费用，再回到子类加 4。']],
['若 km 是 0，第二行输出多少？',['4','5','9'],2,'基础费用为 5，加急服务额外 4。'],'把普通配送每千米费用从 2 调到 3。只改父类，检查两种报价是否都发生变化。'],
['普通配送规则是起步价加每千米 2 元。实现 MemberDelivery 子类，从父类报价中再减 6 元，最低为 0。两种方式都由 Delivery 类型的变量调用。','输入起步价 base 和距离 km（0 至 1000 的整数）。先打印普通配送费，再打印会员配送费。',
J(`int base = in.nextInt();
int km = in.nextInt();
Delivery a = new Delivery(base);
Delivery b = new MemberDelivery(base);
System.out.println(a.fee(km));
System.out.println(b.fee(km));`,'',base+`

class MemberDelivery extends Delivery {
    MemberDelivery(int base) { super(base); }
    @Override
    public int fee(int km) {
        ⟦return super.fee(km);¦int value = super.fee(km) - 6;
        if (value < 0) return 0;
        return value;⟧
    }
}`),
[['5 3','11\n5','正常立减'],['0 1','2\n0','不能减成负数'],['2 2','6\n0','刚好减完'],['12 0','12\n6','只有起步价'],['3 10','23\n17','较长距离']],
['在子类已有的重写方法里完成。','先通过 super.fee(km) 得到普通报价。','先减 6，再判断结果小于 0 时返回 0。'],
['下列哪种变化通常属于重载？',['子类改写相同签名的方法体','同一类中增加一个同名但参数个数不同的方法','仅修改形参名字'],1,'重载依赖方法名相同而参数列表不同。继承中接手同一个实例方法通常叫重写。'] ]
)

import {unit,C,W,L,P,T,D,J} from './shared.js'
const contract='interface Pricing {\n    int pay(int gross);\n}'
const regular=contract+`

class Regular implements Pricing {
    public int pay(int gross) { return gross; }
}

class MinusFive implements Pricing {
    public int pay(int gross) { return Math.max(0, gross - 5); }
}`
export default unit(
['8.5','把会变化的规则放到接口后面','接口与策略',42,'写出一个有明确业务约定的接口，提供不同实现，使用组合让同一个结算程序更换优惠规则。'],
[
C('第三种优惠出现时，该改哪一处',
'最初店里只有一种满减。现在周一原价、周二每单减 5、周三满 100 减 10。如果每个收银入口里都复制一段同样的多分支，后面每次改活动都要追着许多入口改。|看看它们的共同部分。每一种规则都接收一个非负订单原价，交回一个非负实付。到底减多少可以不同，但外面的收银程序只需要知道怎样请求报价。|这种只规定对外需要完成什么工作的类型可以用 ~interface~ 表达。下方接口只声明一个抽象方法。末尾写分号，具体怎么算留给实现类。',
'interface Pricing {\n    int pay(int gross);\n}',
'若新活动需要“订单满 50 减 3 元”，现有接口给出的信息够吗？','够，知道 gross 就能算','计算只依赖原价，能够用现有输入得到整数结果。额外条件若依赖会员级别，还需要让规则获得相应的信息。','不够，必须把活动名称传给 pay','活动名称用来选择哪个实现。选好以后，具体实现已经知道自己要按什么规则计算。','不够，接口必须负责打印小票','打印需要决定显示格式。只要 pay 交回金额，调用者就能在别处统一处理显示。','先把收银员的问题念出来，“原价 60，今天实际收多少？”如果你已经知道今天的活动规则，还缺别的数据吗？'),
C('implements 是一份实现承诺',
'~class Regular implements Pricing~ 表示 Regular 接受 Pricing 的约定。作为可以直接创建的具体类，它需要提供该抽象方法的实现。接口里这里省略了 public 和 abstract，它声明的 pay 对外是公开的。实现类中要明确写 ~public~，不能把它藏起来。|~@Override~ 也能用在实现接口方法时。编译器会检查参数和返回类型是否匹配。~new Pricing()~ 本身不能创建具体算法，需要选择一个实际类。|下面一个实现保持原价，另一个优惠 5 元且价格不低于零。两边都要交回实付金额，不能其中一边突然交回优惠额。',
P('class Regular implements Pricing {\n    @Override\n    public int pay(int gross) {\n        return gross;\n    }\n}','class MinusFive implements Pricing {\n    @Override\n    public int pay(int gross) {\n        return Math.max(0, gross - 5);\n    }\n}',['原价规则','立减规则']),
'原价 3 元时，Math.max(0, gross - 5) 为什么返回 0？','在 0 和 −2 中选择较大的数','Math.max 用来取两个值中较大的那个。它让优惠后的结果不会低于零。','因为优惠金额一定是 0','优惠发生了，但 pay 返回的是实际要收多少钱。请区分优惠额和最终实付。','因为 int 不允许负数','int 可以保存负数，正因为可以，业务上才需要明确最低值。','把算出来的 −2 和店里允许的最低价 0 放在一起。想避免出现负数，应该取更大还是更小的数？'),
W('使用接口变量怎样切换算法',
'上一节用父类引用接收子类。接口引用也可以指向任何实现该接口的对象。声明成 ~Pricing rule~ 的好处是，后面的调用只依赖一个稳定的问题：给定原价，该收多少？|下面的三个时刻按顺序发生。第一次 rule 指向 Regular，第二次它换成 MinusFive。即使普通顾客和活动顾客使用同一段计算代码，得到的报价也可以不同。|不要把换规则理解成给 Regular 类改写方法体。旧对象仍是原来的对象，改变的是当前选择的合作对象。',
D('本次实付',['原价场次','Pricing rule = new Regular();\nint a = rule.pay(20);','20','没有减价。'],['切换活动','rule = new MinusFive();\nint b = rule.pay(20);','15','同样的输入，实际调用另一份实现。'],['继续使用','int c = rule.pay(3);','0','本次变量仍然持有 MinusFive。']),
'假如改用原价 8，先按 Regular 算，再按 MinusFive 算。分两行写实付。','8\n3','两个对象拥有相同的对外方法，分别返回原价和扣减后的结果。','两笔都从原价 8 独立计算，不要把第一次算出的结果当成第二次的折扣。','让两名同事分别拿到一份 8 元的相同订单。一位按原价，另一位立减 5，最后分别报给你。'),
L('实现一个满减规则',
'现在请写第三种实现。满 100 元减 10 元，否则保持原价。接口已经定义，主程序会通过 Pricing 变量调用。|请先检查 pay 的声明是否有 public，返回的是实际金额还是节省金额。接着专门用 99、100、101 三个边界附近的值验证。完整程序中，主程序不需要知道优惠门槛。',
`class Threshold implements Pricing {
    @Override
    public int pay(int gross) {
        ⟦return gross;¦if (gross >= 100) return gross - 10;
        return gross;⟧
    }
}`,[['99','99'],['100','90'],['101','91'],['0','0']],
'先处理达到门槛时的提前返回。其他情况保留 return gross;。','你的实现已经能交给任何接受 Pricing 的代码使用。下一步把它带进另一个类。',J('Pricing rule = new Threshold();\nSystem.out.println(rule.pay(in.nextInt()));','',contract+'\n\n__EDIT__'),'只写接口实现类'),
C('把规则交给收银台保管',
'让 Checkout 的构造方法接收一个 Pricing 对象，保存在自己的字段里。这样 Checkout 不必在内部固定 new 出一种优惠。负责组装程序的 main 选择今天采用哪种规则，然后交给收银台。|这种设计使用了组合。Checkout 是收银过程的负责人，Pricing 是一个可以替换的计算方式。在真实项目里，经常把这种可以互换的一组算法称为策略。|仔细看下面的 settle 方法。它只问 rule 要结果，没有比较活动名称。以后增加新的优惠，只需要增加一个实现，并在选择规则的地方接入它。',
'class Checkout {\n    private final Pricing rule;\n    Checkout(Pricing rule) {\n        this.rule = rule;\n    }\n    int settle(int gross) {\n        return rule.pay(gross);\n    }\n}',
'若下周改用新规则，哪一段可以保持不动？','Checkout.settle 的委托逻辑','只要新规则仍遵守 Pricing 的约定，收银台可以用同一条调用。','所有创建规则的代码都不需要更改','需要有地方明确选择新对象，否则原来创建的规则怎么会变化？','必须把 Checkout 改成继承每一种优惠','收银台使用一种规则，本身并不等同于某个折扣。用一个字段就能持有多种不同实现。','收银台有一个接收报价单的入口。报价由谁算，可以在交接前决定。收银台只检查交来的对象是否会回答约定的问题。'),
W('分清先打折还是先加配送费',
'接口把计算方式分出来，却不会自动决定业务顺序。现在规定只对商品原价应用活动，配送费固定 3 元，不参加满减。|原价 98 元时，先算商品优惠，达不到门槛，之后加 3 得到 101。若错误地先把配送费算进去，就会把 101 交给满减规则，结果变成 91。|下面两段同样能通过编译。把 100 作为门槛，优惠 10。用一个靠近门槛的输入，比随便拿 200 试更容易发现顺序差别。',
P('int due = rule.pay(goods) + 3;','int due = rule.pay(goods + 3);',['先处理商品','把配送一起传入']),
'若 goods 为 97 且使用上述满减，按左、右的顺序各输出多少？分两行写。','100\n90','左边 97 没有打折，再加 3。右边先凑成 100，误触发 10 元优惠。','先标出每次进入 pay 的具体金额。包在圆括号里面的加法必须先完成。','把两笔纸面原价分别写成 97 和 100，问问哪一笔会触发门槛。最后只给第一笔补上配送。'),
L('让活动对象自己做计算',
'外层已定义 Regular 和 MinusFive，同时读入模式和金额。模式 N 表示原价，F 表示立减 5。两种情况都要在商品实付后另加 3 元配送费。|请补出一个根据参数工作的静态方法。主程序已经选好了规则对象，因此这个方法无需检查 N 或 F，也不用知道优惠额。|请检查原价很低的情况。如果先加配送再减 5，可能会错误地把配送费一起减掉。',
`static int deliver(Pricing rule, int goods) {
    return ⟦goods + 3¦rule.pay(goods) + 3⟧;
}`,[['F 3','3'],['F 20','18'],['N 20','23'],['F 0','3']],
'先拿到 rule.pay(goods) 交回的商品实付，再在调用外面加上 3。','你写的这条方法可以继续接受满减、原价或新活动规则。它的职责只包括确定调用顺序和配送费。',J('String mode = in.next();\nPricing p = new Regular();\nif (mode.equals("F")) p = new MinusFive();\nSystem.out.println(deliver(p, in.nextInt()));','__EDIT__',regular),'只编辑接收接口参数的方法')
],
['如果两家店的优惠不同，要不要复制 Checkout 类？怎样让它们各用各的规则？','定义一套返回实付的 Pricing 约定。创建两个 Checkout，分别传入不同的实现。结算流程共用，规则对象各自持有。',['能区分接口与具体实现','会透过接口发起调用','能把变化的规则和固定流程拆开'],
[['接口和抽象类怎么选？','接口适合描述不同类型都能提供的能力。抽象类可以同时保存共享实例字段、构造逻辑和一部分实现，适合确实存在的共同父类型。Java 的类只能直接继承一个类，却能实现多个接口。'],['编译通过就说明实现遵守约定吗？','编译器能检查方法名、参数、返回类型和可见性等。若规则应当返回实付，却错误地返回优惠额，二者仍可能都是 int。业务行为还要用测试核对。']]],
[J(`int amount = in.nextInt();
Checkout a = new Checkout(new Regular());
Checkout b = new Checkout(new MinusFive());
System.out.println(a.settle(amount));
System.out.println(b.settle(amount));`,'',regular+`

class Checkout {
    private final Pricing rule;
    Checkout(Pricing rule) { this.rule = rule; }
    int settle(int gross) {
        return rule.pay(gross);
    }
}`),'18','18\n13',
[['Checkout a','组装原价收银台','把负责报价的对象交进构造方法。'],['Checkout b','装入另一种实现','可以观察两个 Checkout 中 rule 指向了不同的对象。'],['return rule.pay','观察运行时的去向','第一次调用进入 Regular，第二次进入 MinusFive。']],
['若输入 2，第二个收银台报多少？',['−3','0','2'],1,'MinusFive 用 Math.max 设置了最低实付为 0。'],'将第二个 Checkout 也换成 Regular，看看收银逻辑是否需要改动。'],
['实现满减活动 Threshold，并把它和原价活动接入结算。模式 T 表示满 100 减 10，模式 N 保持原价。两者都在优惠后加配送费，配送费不能计入优惠门槛。','输入模式 N 或 T、商品金额和配送费。两项金额均是 0 到 10000 的整数，输出最后应付总额。',
J(`String mode = in.next();
int goods = in.nextInt();
int delivery = in.nextInt();
Pricing rule = new Regular();
if (mode.equals("T")) rule = new Threshold();
System.out.println(⟦rule.pay(goods + delivery)¦rule.pay(goods) + delivery⟧);`,'',contract+`
class Regular implements Pricing {
    public int pay(int gross) { return gross; }
}
class Threshold implements Pricing {
    @Override
    public int pay(int gross) {
        ⟦return gross;¦if (gross >= 100) return gross - 10;
        return gross;⟧
    }
}`),
[['T 100 5','95','刚好达标'],['T 97 3','100','运费不能触发满减'],['N 100 5','105','普通规则'],['T 0 100','100','只有配送费'],['T 350 0','340','优惠一次']],
['先独立写出商品报价规则。','分别查看 T 100 5 和 T 97 3，商品送入 pay 时不应包含配送。','主程序只做 rule.pay(goods) + delivery。'],
['实现 Pricing 的类把 pay 方法声明为 private 会怎样？',['自动变成 public','不能编译，降低了可见性','只能由 main 调用'],1,'接口的这个抽象方法是公开承诺，具体实现不能把它的可见性缩小。'] ]
)

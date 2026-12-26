import {unit,C,W,L,P,T,D,J} from './shared.js'
const lineClass=`class Line {
    final int price;
    int qty;
    Line(int price, int qty) {
        this.price = price;
        this.qty = qty;
    }
    void add(int n) { qty += n; }
    long subtotal() { return (long) price * qty; }
}`
const policy=`interface Pricing {
    long pay(long gross);
}
class Regular implements Pricing {
    public long pay(long gross) { return gross; }
}
class Coupon implements Pricing {
    public long pay(long gross) {
        if (gross >= 100) return gross - 10;
        return gross;
    }
}`
const basket=`class Basket {
    private final Map<String, Line> rows = new LinkedHashMap<>();
    boolean add(String code, int price, int n) {
        if (price < 0 || n <= 0) return false;
        Line old = rows.get(code);
        if (old == null) {
            rows.put(code, new Line(price, n));
        } else {
            if (old.price != price) return false;
            old.add(n);
        }
        return true;
    }
    long gross() {
        long sum = 0L;
        for (Line row : rows.values()) {
            sum += row.subtotal();
        }
        return sum;
    }
    long checkout(Pricing rule) {
        return rule.pay(gross());
    }
    void print() {
        for (Map.Entry<String, Line> e : rows.entrySet()) {
            System.out.println(e.getKey() + "=" + e.getValue().qty);
        }
    }
}`
export default unit(
['8.6','把多件商品结成一张单','购物车综合实战',48,'把稳定的商品信息、不断变化的数量和可替换的定价规则组合起来，并验证合并、顺序与结算边界。'],
[
C('重看单品购物车的限制',
'原来的 Cart 只能保存一种商品和一份数量。现在顾客先要两杯茶，又买一块蛋糕，最后再加一杯茶。小票要求相同商品合并在一起，且按照第一次加入的顺序打印。|先用自然语言问问需要保留什么。每种商品都有代号、当时的单价和累计件数。一次订单有若干种商品。通过代号要能找到那一行，还要保留加入顺序。~LinkedHashMap<String, Line>~ 同时对应了这几条要求。|下面切换三笔动作。注意输入了三次，最后只有两种商品。总件数、明细行数和金额是三个不同的结果。',D('当前购物车',['先加两杯茶','cart.add("TEA", 12, 2);','TEA × 2','一行，两件，小计 24 元。'],['再加一份蛋糕','cart.add("CAKE", 8, 1);','TEA × 2，CAKE × 1','两行，三件，金额 32 元。'],['最后加一杯茶','cart.add("TEA", 12, 1);','TEA × 3，CAKE × 1','仍然只有两行，共四件，总额 44 元。']),
'三笔请求完成后，cart 中保存明细的 Map.size() 应当是多少？','2','TEA 和 CAKE 各占一行。再次加入 TEA 只是更新已有记录。','3','3 是请求次数。第三个请求有没有引入新代号？','4','4 是累计购买的件数。一个键可以对应数量大于 1 的一行。','先把代号去重写成一列，再在旁边写数量。Map.size 数的是这列有多少行。'),
W('让一行明细自己算小计',
'我们可以把某一行的单价固定为 price，把数量保存为 qty。行小计随数量变化，因此不保存另一份独立总额，直接通过方法 ~subtotal()~ 计算。|商品价格用整数分或整数元时，先转成 long 再做乘法。把这个细节留在 Line 的内部，其他地方只问小计，不必每次都重写计算表达式。|下面的方法 add 暂时只接收外层保证合法的正数，先专心看数据怎样流动。第一行已经买了两份，追加一次时要把旧数量保留下来。','class Line {\n    final int price;\n    int qty;\n    Line(int price, int qty) {\n        this.price = price;\n        this.qty = qty;\n    }\n    void add(int n) { qty += n; }\n    long subtotal() { return (long) price * qty; }\n}\n// main 中\nLine line = new Line(18, 2);\nline.add(3);',
'请依次写出新的 qty 和 line.subtotal()，各占一行。','5\n90','单价保留 18，数量从 2 增至 5。读取行小计时再用这两个数相乘。','注意 add 的传入值是新增加的数量，不应该覆盖已经存在的 2。','有两份 18 元的餐点，再追加三份同样的餐点。先数餐点，再把每一份的单价乘进去。'),
C('同一代号出现不同单价，先定规则',
'系统收到了两条记录，第一条 T 单价 12，第二条 T 单价 15。若不检查就合并，两个价格中有一个必然会被忽略。没有一句 Java 语法能替店长决定应该打折、分行还是拒绝。|本课明确采用一种规则，同一笔订单里，相同代号必须保持同价。再次提交出现价差时，这一笔返回 false，之前的明细保持不变。新行第一次写入时也要检查价格非负、数量为正。|判断顺序很重要。请看下方哪段代码可以在发现问题之前完全避免修改原有数量。',P('if (line.price != price) return false;\nline.add(n);\nreturn true;','line.add(n);\nif (line.price != price) return false;\nreturn true;',['先确认价格','先修改数量']),
'哪种写法符合这里的失败约定？','左边','先拒绝再修改，失败时所有旧值保持不变。','右边','虽然能够返回 false，原先的 line 在返回之前已经被哪句代码修改了？','都可以，失败后 Java 会自动还原字段','普通方法返回 false 只是交回一个值。此前已经完成的赋值不会自动撤销。','先把“请求是否被接受”和“订单内容有没有被改动”分开核对。两项都正确才算处理完成。'),
L('只写加入一笔商品的操作',
'在本步中类里已经有一个 rows 映射，值都保证是真实 Line，不放 null。输入会给出同一个代号的两笔单价与数量。第一次一定有效。第二次若同价就合并，否则拒绝。|你只需补全已有记录的分支。可以通过 rows.get(code) 拿到对那件对象的引用，调用它的 add 会改变映射里看到的记录。不必重新创建另一件商品。|请检查外部打印的第二笔结果和最终小计，两个都对才符合要求。',
`boolean add(String code, int price, int n) {
    if (price < 0 || n <= 0) return false;
    Line old = rows.get(code);
    if (old == null) {
        rows.put(code, new Line(price, n));
    } else {
        ⟦old.add(n);¦if (old.price != price) return false;
        old.add(n);⟧
    }
    return true;
}`,[['12 2 15 1','false\n24'],['12 2 12 1','true\n36'],['6 1 6 0','false\n6'],['3 4 3 2','true\n18']],
'在 old.add(n) 前比较旧价格和这次提供的价格。若不等就提前返回 false。','你刚处理了三个分支。新商品建立记录，已有且同价的商品追加数量，价格冲突则原样保留。',J('Basket b = new Basket();\nb.add("T", in.nextInt(), in.nextInt());\nSystem.out.println(b.add("T", in.nextInt(), in.nextInt()));\nSystem.out.println(b.rows.get("T").subtotal());','',lineClass+'\nclass Basket {\n    Map<String, Line> rows = new LinkedHashMap<>();\n    __EDIT__\n}'),'补全 Basket 中的 add 方法'),
W('按明细算原价，按整单算优惠',
'有两行商品，各自小计为 60 和 50。店内规则是整单满 100 元减 10 元一次。如果先对每行分别判断，两行都达不到门槛，最后实际收了 110 元。|按照需求，应当先累加所有行的小计得到 gross，然后只调用一次 rule.pay(gross)。若要更换算法，替换 Pricing 对象即可。这里金额类型换成 long，接口声明和所有实现都要相应换成 long。|先看数量和单价构成的表格。用纸笔算出两层结果，再看程序适合在哪一层调用定价规则。',T(['代号','单价','数量','小计'],['A','15','4','60'],['B','25','2','50'],['C','20','6','120']),
'规则是整单满 100 只减 10 一次。依次写出原价和实付，分两行。','230\n220','全部明细相加是 230。整张订单只应用一次规则，不能因为达到两次 100 就减 20。','先加齐 60、50、120，再把优惠规则只调用一次。本题不是每满 100 都减。','想象优惠券只有一张，只有算完购物车总额以后才能交出去。无论买了几种商品都只能交一次。'),
L('在购物车中委托一次定价',
'完整程序已经准备好 Line 和 Pricing。Basket 保存按代号组织的 rows。~rows.values()~ 可以直接遍历每个值对象，不必先取代号。|请先补出 gross 方法，逐行累加小计。再补出 checkout，让外面传来的规则对象根据完整原价计算实付。主程序会先打印 gross，再打印 checkout 的结果。|观察小额、刚好满减、多个明细共同满减三种情形，判断是否把规则误放到循环里了。',
`long gross() {
    long sum = 0L;
    for (Line row : rows.values()) {
        ⟦// 每一行贡献自己的小计¦sum += row.subtotal();⟧
    }
    return sum;
}
long checkout(Pricing rule) {
    return ⟦gross()¦rule.pay(gross())⟧;
}`,[['60 50','110\n100'],['40 10','50\n50'],['100 100','200\n190'],['70 30','100\n90']],
'row.subtotal() 是一行的结果。gross() 汇总后才把它作为一个完整参数交给 rule.pay。','现在计算金额与选择活动没有互相纠缠。若明天改成折扣券，只要它仍接受总额、交回总额，这两个方法就可以继续使用。',J('Basket b = new Basket();\nb.rows.put("A", new Line(in.nextInt(), 1));\nb.rows.put("B", new Line(in.nextInt(), 1));\nSystem.out.println(b.gross());\nSystem.out.println(b.checkout(new Coupon()));','',lineClass+'\n'+policy+'\nclass Basket {\n    Map<String, Line> rows = new LinkedHashMap<>();\n    __EDIT__\n}'),'编辑原价与结算方法'),
C('为这套组合写几个能揭露错误的例子',
'验收时最容易漏掉的是各个小部件都正确，组合顺序却不对。先给一笔全是不同代号的订单，再给一笔同一代号分两次购买的订单。对固定价、同一优惠的规则，如果总件数相同，它们的总额应一致。|接着加入一笔同代号但价格不一致的记录，检查它是否被忽略。最后更换优惠策略，确认商品明细没有被活动修改，这样重复查询金额才会给出相同结果。|如果只看最终实付，两个相互抵消的错误可能会掩盖彼此。下面的报告分别保存了不同代号数量、原价和实付，便于找出偏离的第一处。',T(['输入动作','预期行数','原价'],['加入 T 20 元 2 件','1','40'],['再加 T 20 元 3 件','1','100'],['再加 T 80 元 1 件','1','100'],['加入 C 10 元 1 件','2','110']),
'只想检查第三笔请求有没有错误地改变购物车，比较哪两项最有效？','第三笔前后的数量与原价','两次状态都应相同。若价格冲突的请求仍改动了数量，就能立即看出来。','只看程序有没有编译错误','先做修改再返回 false 也能通过编译，必须实际观察状态。','只看最终行数是否为 2','错误地在老记录上增加件数不会产生新行。即使行数对，也可能收多了钱。','在有疑问的那一步前后各留一份清单。若这一步应当无效，两份清单哪些字段应完全相同？')
],
['同一个业务里，为什么既需要装商品的 Map，又需要计算优惠的接口？','Map 解决的是按代号定位、合并和遍历明细。Pricing 解决的是怎样对同一笔原价应用不同规则。前者管理数据，后者管理变化的计算方法。',['会处理新商品、已有商品和冲突','能分清行小计与整单优惠','能用动作前后状态验证失败是否安全'],
[['rows.get 找不到时为什么可以直接判断 null？','本例明确规定 rows 不存 null 值。所以得到 null 就表示没有登记。若允许 null 作为合法值，应当再用 containsKey 区分。'],['顾客需要看历史小票怎么办？','结算完成时把当时的代号、成交单价、数量、优惠和实付复制到独立的订单记录中。不能让以后继续使用的购物车成为过去订单的唯一数据来源。']]],
[J(`Basket basket = new Basket();
int n = in.nextInt();
for (int i = 0; i < n; i++) {
    basket.add(in.next(), in.nextInt(), in.nextInt());
}
basket.print();
System.out.println(basket.checkout(new Coupon()));`,'',lineClass+'\n'+policy+'\n'+basket),'3 T 12 2 C 8 1 T 12 1','T=3\nC=1\n44',
[['basket.add','主程序只把数据交给购物车','观察第二次遇到 T 时 rows 里记录的数目有没有增加。'],['Line old','按代号定位明细','old 为 null 时新增，否则校验价格再追加。'],['return rule.pay','整单只优惠一次','gross 读取所有行的小计，活动规则只收到一个总额。']],
['改成 2 T 60 1 U 50 1，最终实付是多少？',['110','100','90'],1,'原价 110 触发一次 10 元优惠。'],'加入一个和已有商品代号相同但价格不同的请求，观察最终数量和实付。'],
['补全多商品购物车。相同代号同价时累加数量，若代号已存在但价格不同，整笔忽略。按代号首次出现的顺序逐行打印“代号=数量”，再打印原价和实付。模式 C 整单满 100 减 10 一次，N 原价。','输入模式和 n（0 到 30），随后 n 组“代号 单价 数量”。代号无空白，单价 0 到 10000，数量 1 到 100。空车只打印两行 0。',
J(`String mode = in.next();
Basket b = new Basket();
int n = in.nextInt();
for (int i = 0; i < n; i++) b.add(in.next(), in.nextInt(), in.nextInt());
b.print();
System.out.println(b.gross());
Pricing rule = new Regular();
if (mode.equals("C")) rule = new Coupon();
System.out.println(b.checkout(rule));`,'',lineClass+'\n'+policy+'\n'+basket.replace('if (old.price != price) return false;','⟦// 拒绝价格冲突¦if (old.price != price) return false;⟧').replace('old.add(n);','⟦// 累加已有数量¦old.add(n);⟧').replace('sum += row.subtotal();','⟦sum += 0;¦sum += row.subtotal();⟧').replace('return rule.pay(gross());','⟦return gross();¦return rule.pay(gross());⟧')),
[['C 3 T 20 2 A 15 1 T 20 3','T=5\nA=1\n115\n105','合并后统一优惠'],['N 2 A 40 3 A 90 1','A=3\n120\n120','拒绝不同价格'],['C 0','0\n0','空购物车'],['C 2 B 25 2 A 50 1','B=2\nA=1\n100\n90','首次顺序和刚好满减'],['N 3 T 0 3 T 0 4 B 9 1','T=7\nB=1\n9\n9','免费商品仍累计件数']],
['先修复 add 中 old 不为空的分支，检查价差后再追加。','gross 只累加每行 subtotal，先让原价正确。','最后通过 rule.pay(gross()) 交给选中的优惠对象。'],
['若先对每一行应用优惠，再将结果相加，哪组小计最能揭露这个问题？',['20 和 30','60 和 50','0 和 0'],1,'两行各自不到 100，合计却达到门槛，能把两种处理顺序区分开。'] ]
)

import {unit,C,W,L,P,T,D,J} from './shared.js'
const product=`class Product {
    private final String code;
    private final int price;
    Product(String code, int price) {
        this.code = code;
        this.price = price;
    }
    String code() { return code; }
    int price() { return price; }
}`
const cart=methods=>`class Cart {
    private final Product item;
    private int quantity;
    Cart(Product item) {
        this.item = item;
    }
    ${methods}
    int count() { return quantity; }
    long total() {
        return (long) item.price() * quantity;
    }
}`
const actions=`boolean add(int n) {
        if (n <= 0 || n > 10 - quantity) return false;
        quantity += n;
        return true;
    }
    boolean remove(int n) {
        if (n <= 0 || n > quantity) return false;
        quantity -= n;
        return true;
    }`
export default unit(
['7.6','把商品和购物车组合起来','对象协作',44,'为商品和购物车分配职责，维护合法价格与购买数量，用连续操作检验一笔交易。'],
[
C('让每个对象回答自己的问题',
'现在回到第一阶段的收银台。以前我们只需要几个局部变量。一旦加入“先选商品，再多次加购，还能取消数量”，就得让某些状态在多次调用之间保留下来。|先限定范围。今天的购物车只装一种商品，下一章再扩展到任意多种。商品知道自己的代号和单价，购物车保存选中的是哪件商品、现在有多少件。主程序负责读请求和展示结果。|把这三者分开，进货价格调整与购物车件数上限就不需要写在同一个方法里。先观察每个对象需要回答的问题。',
D('谁负责这件事',['商品','Product tea = new Product("TEA", 12);\nint p = tea.price();','单价 12','Product 保存商品本身的信息。'],['购物车','Cart cart = new Cart(tea);\ncart.add(3);','共 3 件','Cart 保存的是本次购物的数量。'],['主程序','System.out.println(cart.total());','36','主程序读取计算好的结果，再决定怎样显示。']),
'同一件商品被两位顾客分别购买。购买数量应该存在哪里？','各自的 Cart 对象里','两位顾客可以共享一份只读商品信息，但每笔购买的数量必须各自保存。','全店共用的 Product 字段里','如果顾客甲加一件，乙的购物车数量是否应该跟着变？','放在 Cart 的 static 字段里','即使创建两个 Cart，static 也只有一份。想想上一课两张票各自的金额。','商品目录可以放在柜台上共用，两位顾客各自拿的购物篮里装了几件，却要分别计数。'),
W('一个对象怎样持有另一个对象',
'购物车里声明 ~private final Product item;~，表示这个位置可以保存一个商品引用。构造方法 ~Cart(Product item)~ 让调用者把选中的商品交进来，通过 this.item 保存。这样的组织方式叫~组合~，购物车拥有一个商品成员。|随后执行 ~item.price()~ 时，购物车把查询单价这件事交给商品。它自己只把单价乘以数量。即使日后 Product 内部改变了价格的保存形式，只要 price() 的约定不变，购物车就不需要一起改。|假定商品 price() 返回 7。观察两个购物车调用自己的 add 后，各自看到的件数。',
'Product p = new Product("T", 7);\nCart a = new Cart(p);\nCart b = new Cart(p);\na.add(2);\nb.add(5);\na.add(1);',
'两辆车的金额 a.total() 和 b.total() 分别是多少？每行一个数。','21\n35','a 共 3 件，b 共 5 件。共享商品 p 并不影响各自的件数。','在纸上给 a 和 b 各记一栏。只把 a.add 的两次请求放到同一栏。最后乘共同的单价。','把相同的价签带到两个收银窗口。窗口甲先收两件后收一件，窗口乙独立收五件。'),
L('先让单价可靠地保存在商品中',
'本题要创建一个只有代号和单价的简单商品。约定代号已由输入层检查好，单价合法范围是 0 到 10000。对于需要导入的旧数据，业务明确要求负数修正为 0，超过上限的价格记为 10000。|把两个字段设为 private final，在构造时处理范围。商品创建后只提供代号和价格的读取方法。主程序会同时创建两件商品，检查它们是否独立。',`class Product {
    private final String code;
    private final int price;
    Product(String code, int price) {
        this.code = code;
        ⟦this.price = price;¦if (price < 0) price = 0;
        if (price > 10000) price = 10000;
        this.price = price;⟧
    }
    String code() { return code; }
    int price() { return price; }
}`,[['-1 90','A=0\nB=90'],['20 12000','A=20\nB=10000'],['0 10000','A=0\nB=10000']],
'先调整局部形参 price，再把最终值一次写入 final 字段。不要给同一个 final 字段反复赋值。','面对异常数据也可以选择拒绝。本题是旧数据导入，题目明确给出了修正规则。真正销售时通常应该明确报告无效定价。',J('Product a = new Product("A", in.nextInt());\nProduct b = new Product("B", in.nextInt());\nSystem.out.println(a.code() + "=" + a.price());\nSystem.out.println(b.code() + "=" + b.price());','','__EDIT__'),'编辑商品类'),
C('不要保存两份可以互相推算的数据',
'有了商品单价和购物车数量，要不要再保存一个 total 字段？保存它看似少做一次乘法，但 add、remove、clear 这些改变数量的动作都得记得同时更新总价。漏掉任何一个，显示结果就会内部矛盾。|在当前需求下，每次查询时直接计算 price × quantity 十分简单。让少数真正独立的数据决定其余结果，可以减少出错的机会。|下面两种写法都可能正确，左边特意只在加购时更新 total。请沿着“先加三件、再退一件”的路线检查它。',
P('void removeOne() {\n    quantity--;\n}\nlong total() { return savedTotal; }','void removeOne() {\n    quantity--;\n}\nlong total() {\n    return (long) item.price() * quantity;\n}',['取之前缓存的金额','按当前数量计算']),
'已知单价 8，原来三件时 savedTotal 为 24。移走一件之后，左、右两侧分别会给出多少？','24 和 16','左侧没改 savedTotal，仍然读出旧值。右侧用更新后的 2 件重新计算。','16 和 16','左侧 removeOne 只改变了 quantity。savedTotal 是另一个独立字段，它收到过新值吗？','24 和 24','右侧没有读取 savedTotal。代入刚更新的 quantity = 2 计算一次。','改完购物车数量后，看一下购物清单上哪一格会自动由公式计算，哪一格只是上一次抄上去的数字。'),
W('先约定失败时该留下什么',
'设购物车最多装 10 件。一次请求要么全部接受，要么保持原样。add(n) 先检查 n 大于 0 并且不超过 10 − quantity。remove(n) 先检查 n 大于 0 并且不超过已有件数。|下面是一段按发生顺序记录的操作。你要在每一步结束后写下当前数量。不要在心里把所有加法和减法一次算完，因为失败的请求不会改变状态。|在这种连续变化的问题里，有效的测试往往需要先做一件事，再做第二件事来验证第一步留下的状态。',
T(['次序','动作','动作前','请求结果'],['1','加购 6 件','0','成功'],['2','加购 5 件','6','超出容量'],['3','移除 2 件','待计算','成功'],['4','移除 7 件','待计算','不足']),
'按顺序用空格隔开，写出四步结束时的件数。','6 6 4 4','第二步和第四步被拒绝，沿用上一步的数量。两次成功操作分别增加 6、减少 2。','不要把超过容量的 5 件只收下 4 件。我们的约定是整笔拒绝，然后再处理下一步。','先把每次成功操作圈出来。失败的那一行，直接从上一行抄回数量。'),
L('让购物车真正处理加购和退回',
'现在外部已经提供商品单价，并且放好了 total 方法。请完成购物车的 add 和 remove。在每次修改之前先检查数量。上限 10 件，拒绝时保持原值。|主程序依次提出一次加购、一次移除。它会读出最终件数和总额。故意输入一次比原有件数更多的移除请求，确认失败不会给你留下负数库存。',
`boolean add(int n) {
    ⟦quantity += n;¦if (n <= 0 || n > 10 - quantity) return false;
    quantity += n;⟧
    return true;
}
boolean remove(int n) {
    ⟦quantity -= n;¦if (n <= 0 || n > quantity) return false;
    quantity -= n;⟧
    return true;
}`,[['7 5 2','3\n21'],['6 4 7','4\n24'],['9 11 1','0\n0'],['5 2 -1','2\n10']],
'加购要看剩余空间，移除要看已有数量。两个方法都应该先拒绝零和负数。','查询总价只要读当前件数和商品单价。把修改限制在方法内部以后，外面的主程序无须反复维护这些规则。',J('Cart c = new Cart(new Product("A", in.nextInt()));\nc.add(in.nextInt());\nc.remove(in.nextInt());\nSystem.out.println(c.count());\nSystem.out.println(c.total());','',product+'\n\n'+cart('__EDIT__')),'补全 Cart 中的两个动作'),
C('从一个对象扩展到一组对象前，先做一次检查',
'我们现在的购物车只有一种商品。若硬加 item2、item3 和 quantity2、quantity3，需求每增加一种商品，代码就得多写一组字段。这样的模型会把每个位置的同一套规则复制很多遍。|更自然的思路是保留“一件商品与本次购买数量”这对关系，把它当成购物车的一行。每行可以单独算小计，整个购物车只需要保存若干行，逐行求和。|下表中的两件茶共 24 元，一份饼干 8 元。如果之后又买了一件茶，先决定是增加现有行的件数，还是按订单约定另开一行。两种设计都能保持总额可核对。',
T(['行','商品','单价','件数','小计'],['1','TEA','12','2','24'],['2','CAKE','8','1','8']),
'如果题目要求相同商品合并成一行，下一笔又买了 1 件 TEA，哪份结果正确？','两行，总额 44','第一行变成 3 件，第二行不动。36 + 8 得到 44。','三行，总额 44','总额正确，但题目还有一条关于合并的要求。行数是否也满足？','两行，总额 32','合并意味着不能再多一行，但已有的第一行仍然要更新数量。','在原来那张购物清单上，只允许改动一个数量栏。改完以后重新计算行小计。')
],
['购物车同时需要商品和数量，为什么不把购买数量也写在 Product 上？','商品可以被多个购物车共享，每一笔购买的数量归当前购物车或购物项所有。分开后，一辆车加购不会影响另一辆车。',['能按业务将状态分到不同对象','会用组合让对象协作','能设计连续成功与失败的测试'],
[['为什么不让 Cart 继承 Product？','购物车拥有商品，但购物车本身不是一种商品。通过成员引用可以表达这种持有关系。下一章会把组合与继承放在同一个例子里比较。'],['成交后商品价格变了怎么办？','商品浏览页面往往需要看到实时价格，而成交小票需要保留成交时的单价。在生成订单行时保存一份当时的价格，是一种明确的快照策略。']]],
[J(`Product tea = new Product("TEA", 8);
Cart a = new Cart(tea);
Cart b = new Cart(tea);
a.add(in.nextInt());
b.add(in.nextInt());
a.remove(in.nextInt());
System.out.println(a.total());
System.out.println(b.total());`,'',product+'\n\n'+cart(actions)),'5 3 1','32\n24',
[['new Cart(tea)','共享和独立同时存在','两辆车使用同一个商品对象，数量字段却属于各自的车。'],['a.remove','只改变一方','进入 remove 时跟踪当前 quantity。另一辆车没有接到操作。'],['return (long)','按需计算','调用 total 时现场读取单价和件数，用 long 乘法得到结果。']],
['输入 5 3 8，第一辆车最后的金额是多少？',['0','40','−24'],1,'尝试移除 8 件超过现有 5 件，请求失败，原来的 40 元保持不变。'],'试着将 Cart 中的 quantity 改为 static，再用样例观察第二辆车的金额。随后恢复原样。'],
['完成一辆单品购物车。容量为 10 件，初始为空。依次处理正数表示的加购请求、负数表示的移除请求以及无效的 0。每次整笔接受或整笔拒绝。输出成功操作次数、最后件数和总价。','输入单价（0 至 10000）、请求数 n（0 至 30）和 n 个 −100 至 100 的整数。移除数量取负数的相反数。输出三个整数，各一行。',
J(`Cart c = new Cart(new Product("P", in.nextInt()));
int n = in.nextInt();
int ok = 0;
for (int i = 0; i < n; i++) {
    int k = in.nextInt();
    if (k > 0 && c.add(k)) ok++;
    if (k < 0 && c.remove(-k)) ok++;
}
System.out.println(ok);
System.out.println(c.count());
System.out.println(c.total());`,'',product+'\n\n'+cart('⟦boolean add(int n) { return false; }\n    boolean remove(int n) { return false; }¦'+actions+'⟧').replace('return (long) item.price() * quantity;', '⟦return 0;¦return (long) item.price() * quantity;⟧')),
[['8 4 6 5 -2 -7','2\n4\n32','连续请求含两次失败'],['7 2 10 -10','2\n0\n0','装满后清空'],['12 4 -2 0 4 6','2\n10\n120','空车移除与零请求'],['0 2 2 -1','2\n1\n0','免费商品仍有数量'],['15 0','0\n0\n0','空请求']],
['看清 Cart 的两个占位方法。失败不能改变 quantity，成功才修改并返回 true。','主程序会把负数变成正的移除量，remove 接到的是正数。','用 item.price() 获取价格，total 返回 (long) item.price() * quantity。'],
['两辆车共享一件只读商品，哪条规则能保证它们的件数互不影响？',['件数是 Cart 的独立实例字段','件数是 Product 的公共字段','件数是 Cart 的静态字段'],0,'共享商品不等于共享购物状态。独立的 Cart 实例字段分别保存每位顾客的数量。'] ]
)

import {unit,C,W,L,P,T,D,J} from './shared.js'
import {models,itemFile,stockFile} from './store-code.js'
export default unit(
['10.3','把一件商品扩展成完整库存','项目三 · 查找与汇总',49,'使用稳定代号组织多件商品，控制重复和容量，在命令层组合查询、补货、售出与汇总。'],
[
C('先决定用什么查找商品',
'Item 已经能管理单件商品。到了整个仓库，常见问题变成了“代号 T 的那一件在哪里”。如果用 List，每次都可能要从头逐个比较。现在代号是稳定且唯一的字符串，我们就可以把它作为 Map 的键。|值直接保存 Item 引用。需要改库存时，先用代号取得对象，再调用它已经经过检查的 restock 或 sell。库存表不必重新实现那一套计算。|本课规定输出存档时尊重首次登记的次序，所以内部采用默认 LinkedHashMap。Stock 只允许通过自己的方法操作这张表。',D('表里现在有什么',['建仓','Map<String, Item> rows = new LinkedHashMap<>();','0 种','启动时没有任何记录。'],['登记 T','rows.put("T", new Item("T", 8, 3, 0));','T → 库存 3','键负责定位，值负责保存状态。'],['按 T 补货','Item p = rows.get("T");\np.restock(2);','T → 库存 5','p 和表里的值都指向同一件商品。']),
'补货成功后，为什么不需要再次 rows.put("T", p)？','p 指向映射中已经保存的对象','通过引用调用 restock 改变了同一个对象的字段。映射的键和引用都没换。','所有对象字段默认是静态的','stock 是每件商品自己的实例字段。造成共同可见的是同一件对象被多个引用持有。','Map 会不断扫描所有同名变量','Map 不认识 main 中的局部名称。它保存的是引用，当它再次被读出时，找到的还是同一对象。','你拿着仓位地址进仓补了一箱货。系统里登记的地址没变，下一位按同一个地址去看时，能不能看到新数量？'),
W('第二次登记同一代号会丢掉什么',
'如果直接执行 ~rows.put(code, item)~，原来那条记录就会被替换。假如昨天已经卖出 3 件，今天误登记同一个代号，旧的已售、单价和库存都可能丢掉。|本项目明确拒绝重复登记。先用 containsKey 查重，再检查是否已经达到 100 种的容量。两项都通过，才允许 put。即使两个对象的单价和库存刚好一样，也必须拒绝第二次登记。|下面两次请求的 code 相同。第一次商品在第二次请求前已经完成了一笔交易。',
T(['动作','价格','库存','已售'],['NEW T 8 5','8','5','0'],['SELL T 2','8','3','2'],['NEW T 9 7','拒绝','保持原样','保持原样']),
'重复登记被拒绝后，SHOW T 应当输出什么？使用“代号 单价 库存 已售”的格式。','T 8 3 2','原对象没有被覆盖。已售 2 件也仍然计入累计收入。','先把最后一次 NEW 看成完全没发生，再读取上一行的状态。第一项还要写代号。','假设旧档案放在桌上，新的登记表只在入口被看了一眼就被退回。哪一份才继续留在档案夹中？'),
L('为 Stock 提供一个安全的登记入口',
'下面外层已经有 rows 和 find。主程序按输入新建两张商品卡，都交给 Stock.add，最后查询第一张卡的价格。你要让相同代号的第二次登记返回 false，并保住旧对象。|把容量检查一起放进去。现在测试规模很小，却值得提前把 100 种的边界写进实现。若先 put 再判断重复，就无法可靠地区别原来已有还是刚刚加入。',
`public boolean add(Item item) {
    ⟦// 若已经存在或已满，先拒绝¦if (rows.containsKey(item.code()) || rows.size() >= 100) return false;⟧
    rows.put(item.code(), item);
    return true;
}`,[['X X','true\nfalse\n10'],['X Y','true\ntrue\n10'],['007 007','true\nfalse\n10']],
'问 rows 是否已经包含 item.code()。再用 || 和数量检查连接，放在写入之前。','这层代码现在可以保证同一个代号只出现一份。命令层只需把失败进一步翻译为有意义的原因。',J('Stock s = new Stock();\nString key = in.next();\nSystem.out.println(s.add(new Item(key, 10, 1, 0)));\nSystem.out.println(s.add(new Item(in.next(), 99, 5, 0)));\nSystem.out.println(s.find(key).price());','',itemFile+'\n\n'+stockFile.replace(/    public boolean add[\s\S]*?\n    }/,'    __EDIT__')),'只补充 Stock.add'),
C('别让找不到商品变成空指针异常',
'一条语法正确的 ~SELL X 2~ 仍可能失败，因为 X 根本没有登记。Stock.find 返回 null 表示没有对应商品。只有确认 item 存在，才可以查看 stock 或调用 sell。|前一节的 Item.sell 返回一个布尔值，表示本次到底有没有成功。命令层需要更具体的错误码，所以先区分数据格式、数量范围和商品存在，再判断库存是否足够。已通过这些检查却仍失败的情况，可能是累计上限。即使外层查过一次，商品自身依然保留完整保护。|这样做有一点重复，但保证以后另一个入口直接调用 Item 时也不会破坏状态。更大的项目还可以把返回结果升级为一组明确的状态，后面会用枚举来做。',
'Item item = stock.find(code);\nif (item == null) return "ERR MISSING";\nif (n > item.stock()) return "ERR STOCK";\nif (!item.sell(n)) return "ERR LIMIT";',
'假设格式和数量都已经合法，商品未登记，程序应该在哪一步结束？','find 返回 null 后直接报告 ERR MISSING','空引用只能用于判断是否存在，不能调用它的 stock 或 sell。','调用 item.stock() 再决定缺货','现在没有真实对象能回答库存问题。未登记与登记数量为零是两种错误。','新建一件零库存商品后报告 ERR STOCK','销售命令不应偷偷登记新商品。否则一次失败也会增加种类数。','仓管员在目录中找不到商品卡，不能凭空为它写上“库存为零”。先要求完成登记。'),
W('把每件商品提供的数字组合成报表',
'商品种类数由 rows.size() 给出。剩余件数从所有 item.stock() 相加得到。收入则把所有 item.revenue() 加起来。注意每种商品单价不同，不能先把已售件数合并，再乘任何一个价格。|单位也要清楚。报价 1200 分 × 2 件是 2400 分，另一个 800 分 × 3 件是 2400 分，合起来才是整店收入。不要把“现存货品的价值”当成“已经成交的金额”。|下面的第三种商品还没有卖出任何一件，看看它会影响哪几列。',T(['代号','单价（分）','库存','已售'],['T','1200','3','2'],['C','800','1','3'],['W','500','6','0']),
'按 REPORT 的格式，用空格隔开种类数、剩余总件数、累计收入。','3 10 4800','W 虽然收入为零，仍然是一种商品，6 件库存也要计入。总收入为 2400 + 2400 + 0。','先求库存这一列的和。再对每一行分别用单价乘已售，最后把结果相加。','分别给三种商品做三张简短小票，只汇总已经成交的金额。另一张库存单只数还在货架上的数量。'),
L('让报表只读取，不修改',
'现在请写出 Stock.report。已有的 rows 和每个 Item 的方法都可以直接使用。主程序一定会加入两种商品，分别传入单价、库存和已售，再连续两次请求同一份报表。|为什么叫两次？如果误把合计保留在字段里，还在每次查询时追加，那么第二次就可能无缘无故翻倍。请将累计变量放在本次方法内部。|最后用普通空格连接三个数。注意第一处相加就要进入文字拼接，不要先把种类数和库存做数值相加。',`public String report() {
    long units = 0;
    long money = 0;
    for (Item item : rows.values()) {
        ⟦// 分别累计现存量和已售金额¦units += item.stock();
        money += item.revenue();⟧
    }
    return rows.size() + " " + units + " " + money;
}`,[['12 3 2 8 1 3','2 4 48\n2 4 48'],['1 0 0 3 1 0','2 1 0\n2 1 0'],['1000000 0 1000000 1 2 3','2 2 1000000000003\n2 2 1000000000003']],
'每个 item 给出两个已经准备好的方法。先读 stock，再读 revenue，不要在查询里调用 sell。','两次一模一样的查询，在中间没有更新的情况下应得到相同结果。这也是检查查询有没有副作用的方法。',J('Stock s = new Stock();\ns.add(new Item("A", in.nextInt(), in.nextInt(), in.nextInt()));\ns.add(new Item("B", in.nextInt(), in.nextInt(), in.nextInt()));\nSystem.out.println(s.report());\nSystem.out.println(s.report());','',itemFile+'\n\n'+stockFile.replace(/    public String report[\s\S]*?\n    }/,'    __EDIT__')),'只填写 Stock 中的 report 方法'),
C('把一条命令走成一条可追踪的路线',
'现在可以把已有的三部分串起来。输入层已经拿到 code 和 n，先查 stock.find(code)。若存在，就调用 item.sell(n)。成功以后，回复要使用本次 n 乘价格。整个仓库的历史合计要留给 REPORT。|不要为了取得刚成交的金额，再调用一次 sell。一个方法可能既返回结果，又改变对象。先保存返回的布尔值，可以让后面的输出和统计都基于同一次执行。|看下面两段代码。在第二种写法中，第二次调用成功与否并没有被用到，但它仍然会执行。',
P('boolean ok = item.sell(n);\nif (ok) {\n    return "SOLD " + ((long) item.price() * n);\n}','if (item.sell(n)) {\n    item.sell(n);\n    return "SOLD " + ((long) item.price() * n);\n}',['一次交易','同一请求执行两次']),
'库存 10 时卖出 2 件，右侧为什么可能显示正确收入却让库存变成 6？','成功分支里又执行了一次扣减','打印使用的 n 仍然只是 2。看库存和累计已售才能发现交易执行了两次。','因为 int 减法本来就会减两次','减法没有自动重复。请逐行数右边有几处调用了 sell。','因为 if 判断只做预测，不会实际执行','条件表达式必须实际求值，才能确定是否进入分支。带有状态修改的方法也会在此时执行。','收银员先刷了一次商品确认是否成功，看到成功后又刷了一次。屏幕只显示最后一条消息，后台却收到几次扣减？'),
W('用两种商品做最后一次整体核对',
'同一个商品通过两次交易累计收入，不同的商品又通过 MAP 汇总。测试时一定要安排一笔失败，并在失败之后继续查询。|下面先登记单价 5 分的 A 共 6 件，单价 7 分的 B 共 3 件。依次卖出 A 两件、B 一件，接着尝试再卖出 B 四件。最后一次销售超过库存，因此不能改变账本。|现在请你自己核验两件商品的库存，再把各自的已售金额合并，写出最后的报表。',
'NEW A 5 6\nNEW B 7 3\nSELL A 2\nSELL B 1\nSELL B 4\nREPORT',
'只写最后一条 REPORT 的输出。','2 6 17','A 剩 4 件，B 剩 2 件，收入为 5 × 2 + 7 × 1 = 17。失败请求没有影响任何一项。','最后一笔只会显示错误，不参与金额和件数计算。第一项是两个代号，第二项是剩余数量的总和。','把最后一次失败操作先划掉，再分别沿 A、B 的列从上往下做减法。')
],
['为什么查询和修改最好分得清清楚楚？请用连续调用两次的方法来说明。','查询 report 不应因为多看了一次就改变数据。sell 则是会扣减库存的命令，同一请求需要只执行一次，并把结果保存给后续判断。',['能维护稳定的代号映射','能从单件状态计算全店报表','能用连续查询发现意外修改'],
[['为什么没有对所有操作都加一份旧表备份？','这里每次操作只改一件商品，并先完成所有可能失败的前置检查。将来若一张单同时扣减多种商品，就要先验证整张单或使用事务，防止只更新部分行。'],['Stock.find 返回对象是否会破坏封装？','调用者可以调用对象公开的业务方法，但无法直接修改 private 字段。若连业务操作也不应开放给查询者，可以只返回只读的查询结果或独立快照。']]],
[J(`Stock store = new Stock();
int n = in.nextInt();
for (int i = 0; i < n; i++) {
    String key = in.next();
    int price = in.nextInt();
    int count = in.nextInt();
    System.out.println(store.add(new Item(key, price, count, 0)));
}
Item chosen = store.find(in.next());
int quantity = in.nextInt();
if (chosen != null) chosen.sell(quantity);
System.out.println(store.report());`,'',models),'3 A 12 5 B 8 3 A 99 6 A 2','true\ntrue\nfalse\n2 6 24',
[['store.add','重复代号会怎样','第三次登记 A 会失败，已有单价仍为 12。'],['Item chosen','从表里拿到同一对象','销售修改 Item 的状态，Stock 通过值的引用看到最新库存。'],['money +=','按商品自己的价格计算','两个对象分别交回自己的累计收入。']],
['输入 1 A 8 4 X 2，最后一行是什么？',['1 4 0','1 2 16','2 4 0'],0,'没有对应的 X，跳过销售动作。仓库仍然只有 A。'],'保留前两件商品，只把最后要操作的代号从 A 改成 B，看剩余库存和收入是否都相同。'],
['仓库起初登记 A 和 B 两种商品。补全 sale 与 Stock.report。每次接收一个代号和购买量。不足时拒绝，成功时打印本笔金额。所有请求完成后打印一次仓库报告。','先输入 A 的单价、库存和 B 的单价、库存，再输入请求数 n 和 n 对“代号 数量”。价格和初始库存均合法，n 在 0 到 20。检查顺序为数量范围（1 至 1000000）、商品存在、库存足够、累计已售不越界。错误分别输出 ERR RANGE、ERR MISSING、ERR STOCK、ERR LIMIT。成功输出 SOLD 加空格和本次金额。最后一行用空格连接种类数、总库存、累计收入。',
J(`Stock s = new Stock();
s.add(new Item("A", in.nextInt(), in.nextInt(), 0));
s.add(new Item("B", in.nextInt(), in.nextInt(), 0));
int n = in.nextInt();
for (int i = 0; i < n; i++) {
    System.out.println(sale(s, in.next(), in.nextInt()));
}
System.out.println(s.report());`,`static String sale(Stock s, String code, int n) {
    ⟦return "ERR MISSING";¦if (n < 1 || n > Item.LIMIT) return "ERR RANGE";
    Item x = s.find(code);
    if (x == null) return "ERR MISSING";
    if (n > x.stock()) return "ERR STOCK";
    if (!x.sell(n)) return "ERR LIMIT";
    return "SOLD " + ((long) x.price() * n);⟧
}`,models.replace('units += item.stock();','⟦// 累加库存¦units += item.stock();⟧').replace('money += item.revenue();','⟦// 累加收入¦money += item.revenue();⟧')),
[['5 6 7 3 3 A 2 B 1 B 4','SOLD 10\nSOLD 7\nERR STOCK\n2 6 17','两次成功与一次拒绝'],['3 2 9 4 0','2 6 0','没有请求'],['10 3 8 2 3 X 1 A 0 B -1','ERR MISSING\nERR RANGE\nERR RANGE\n2 5 0','全部失败'],['1000000 1000000 1 0 1 A 1000000','SOLD 1000000000000\n2 0 1000000000000','金额使用 long'],['11 6 1 2 2 A 1 A 2','SOLD 11\nSOLD 22\n2 5 33','本次和累计不同']],
['只处理 Main.sale 和 Stock.report，Item 已提供。','每笔交易只能调用一次 sell，成功回复用本次 n 计算。','报告遍历 rows.values()，分别加 item.stock() 和 item.revenue()。'],
['已有记录时，为什么不能直接执行 rows.put(code, newItem) 再判断重复？',['可能覆盖原有商品和历史销售','put 不允许重复键','String 不能作为代号'],0,'put 可以替换已有键的值，拒绝重复的规则要在写入之前执行。'] ],{files:true}
)

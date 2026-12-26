import {unit,C,W,L,P,T,D,J} from './shared.js'
const bin=`class Bin {
    private int stock;
    Bin(int initial) {
        stock = initial;
    }
    public boolean sell(int qty) {
        if (qty <= 0 || qty > stock) return false;
        stock -= qty;
        return true;
    }
    public int getStock() {
        return stock;
    }
}`
export default unit(
['7.3','把库存规则写在一个地方','封装与状态变化',38,'用 private 隐藏可变字段，用公开方法表达入库和售出的规则，验证失败时状态保持不变。'],
[
C('刚创建时是合法的，下一行却变成负数',
'你已经能在构造方法中检查初始库存。现在有人在 main 里直接写 ~bin.stock = -8;~。如果字段允许外面直接写入，再仔细的构造检查也只能保护对象刚创建的那一刻。|我们希望“库存始终处于 0 到容量之间”在每一次操作结束时都成立。这样一条始终需要维护的约束，通常叫作~不变式~。维护它的第一步，是找出所有能修改库存的地方。|比较两种写法。左边让使用者自己算库存，右边让货架收到一个业务请求，再由它判断是否合法。',P('int want = 8;\nbin.stock -= want;','int want = 8;\nboolean ok = bin.sell(want);',['外部直接扣减','请求对象执行销售']),
'柜台和网店都能发起扣减。规则放在哪里最容易保持一致？','放进货架自身的 sell 方法','不同入口请求同一个动作。改变规则时，只在一个地方改就能覆盖所有正常调用。','只在柜台界面判断','还有网店这个入口。它有没有被这次检查覆盖？','每次卖完以后再把负数改为 0','库存 3 时请求 8，若先扣成 −5 再改 0，原先的 3 件还在吗？你如何判断这笔交易是否真的成功？','同一辆车有两把钥匙。把限速写在其中一把钥匙上，另一把钥匙能不能绕开它？'),
C('private 关住了哪一扇门',
'把字段声明为 ~private int stock;~，在本课两个独立顶层类的例子中，Main 就不能直接通过 bin.stock 读写它了。Bin 内部的构造方法和实例方法仍能使用这个字段。|外部需要看到数量怎么办？可以公开一个只读方法 ~public int getStock()~，让它交回当前整数。public 表示允许外部调用。代码后面的 () 表示调用方法，而不是直接读取字段。|注意 getStock 只是我们选的名字，它不会自动生成，也不保证方法只读。真正保证不修改状态的是方法体只有一条读取并返回的语句。',
'class Bin {\n    private int stock;\n    Bin(int stock) { this.stock = stock; }\n    public int getStock() { return stock; }\n}',
'在 Main 里拿到 Bin b 后，哪条语句能读取库存？','int n = b.getStock();','这个方法可以对外调用，并且交回一个 int。','int n = b.stock;','stock 的访问范围已收紧。即使 Main 和 Bin 写在同一个文件，两个独立顶层类仍是不同的类。','int n = b.getStock;','getStock 是方法。这里没有参数，调用时仍然要写空括号。','区分外面的门和里面的柜子。外部可以请求柜台给出一个数量，不必直接获得改写柜子里记录的权限。'),
W('先看失败路径，再动库存',
'一次售出需要同时满足两件事。数量必须大于 0，并且不能超过库存。我们反过来先列出需要拒绝的情况，~qty <= 0 || qty > stock~。只要其中一件成立，就立即返回 false。|如果没有被拒绝，才真正用减法更新字段并返回 true。这里的 true 表示“这一笔已经完成”，false 表示“这一笔没有改变库存”。|初始库存为 5。按时间顺序执行下方的三笔请求，注意同一个对象在前一次调用结束后仍会保留新的字段值。',
T(['请求','操作前库存','能否售出','操作后库存'],['sell(2)','5','true','3'],['sell(4)','3','false','？'],['sell(3)','？','？','？']),
'第二笔之后的库存、第三笔是否成功、最后库存各是什么？分三行输入。','3\ntrue\n0','第二笔不足，库存仍为 3，刚好够第三笔。允许卖出全部库存，剩余可以为 0。','请不要把失败的 4 件也扣掉。最后一次判断里，数量等于库存是允许的。','拿 5 枚筹码，先交出 2 枚。下一位想拿 4 枚，你婉拒且不动剩余筹码。第三位此时能拿到几枚？'),
L('修复先扣再检查的顺序',
'现在请替换 Bin 中的 sell 方法。外层会先读入初始库存，然后依次请求售出两次，最后打印剩余库存。|先运行下面的草稿。它也会对部分请求返回 false，但你要仔细看 false 之后的库存。一次失败不能给下一位顾客留下已经被修改过的数据。|把所有检查提前到写操作之前。展开完整程序，可以确认主程序只通过公开方法查询结果。',
`public boolean sell(int qty) {
    ⟦stock -= qty;
    if (stock < 0) return false;¦if (qty <= 0 || qty > stock) return false;
    stock -= qty;⟧
    return true;
}`,[['5 8 5','false\ntrue\n0'],['5 -1 2','false\ntrue\n3'],['3 1 1','true\ntrue\n1'],['0 0 2','false\nfalse\n0']],
'遇到 qty 不为正或大于当前 stock，直接 return false。只有通过检查的请求才能执行 stock -= qty。','判断一次修改是否正确，要同时看返回值和后续状态。两笔连续请求比一笔孤立请求更容易暴露这种问题。',J('Bin b = new Bin(in.nextInt());\nSystem.out.println(b.sell(in.nextInt()));\nSystem.out.println(b.sell(in.nextInt()));\nSystem.out.println(b.getStock());','','class Bin {\n    private int stock;\n    Bin(int initial) { stock = initial; }\n    public int getStock() { return stock; }\n    __EDIT__\n}'),'补全 Bin 中的公开方法'),
C('为什么不直接给每个字段加 set 方法',
'若公开 ~setStock(int x)~，调用者可以跳过销售过程，直接把 5 改成 1。即使 setter 拒绝负数，也无法从这次调用看出发生的是售出、盘点还是报损。|让公开方法对应业务动作，可以为不同操作写不同规则。补货要求数量为正，并且剩余空间足够。售出要求库存足够。查询只返回数字。将数据和保护它的操作放在一起，并限制不必要的外部访问，这就是~封装~的核心。|下方切换请求，每次都从库存 6、容量 10 开始，比较改变后的状态。',
D('返回值与库存',['补货 4','boolean ok = bin.add(4);','true · 10','剩余容量为 4，刚好装下。'],['补货 5','boolean ok = bin.add(5);','false · 6','没有装下整笔货，约定一件也不放。'],['售出 1','boolean ok = bin.sell(1);','true · 5','售出使用现有库存作为上界。']),
'对于只允许售出和补货的货架，哪组公开方法更能表达使用者意图？','sell、add、getStock','每个操作都有可描述的结果和拒绝条件。外部不需要替对象维护内部公式。','只有 setStock','传入新数字能表达库存最终值，却没有表达这次动作是什么。','让所有字段公开，靠注释提醒','注释能帮助读者理解意图，但程序是否能阻止另一个入口直接写入负数？','把操作写成一份交接单。写“柜台售出 4”与写“把库存改到 2”，哪一个能帮助接班人检查这次交易？'),
W('容量判断也要留意整数范围',
'补货时，常见写法是先算 stock + qty，再与 limit 比较。若两项都是很大的正 int，相加自身就可能越界。这里假设已维护 ~0 <= stock <= limit~，那么 ~limit - stock~ 一定是一个非负且可表示的整数。|先算剩余空间，再比较本次数量是否大于这个空间。通过后再做加法，可以保证总数不超出 limit。这个改动正好用到了第 5 章学过的中间结果范围。|设 limit 为 100，起始库存 80。先请求补货 25，再请求补货 20。只要一笔放不下，就整笔拒绝。',
'public boolean add(int qty) {\n    if (qty <= 0 || qty > limit - stock) return false;\n    stock += qty;\n    return true;\n}',
'分两行写出每次请求完成后的库存。','80\n100','第一笔超过 20 个剩余位置，状态保持 80。第二笔刚好占满，库存达到 100。','第一笔没有“能放多少就放多少”的约定。遇到 return false 时是否已经执行了加法？','停车场还有 20 个车位。若 25 辆车的车队必须一起进入，拒绝后原先的空位数不变。'),
L('把补货和只读查询连起来',
'储物架容量固定为 10，初始库存保证在 0 至 10 之间。外层给出一次补货请求。请写两个实例方法，一个回答补货是否成功，另一个返回当前还可以放下的数量。|注意打印的第二个数是剩余空间。把状态更新和从状态推导信息分开实现，不必再增加一个字段保存剩余数，否则每次修改库存都要同时更新两份记录。',
`public boolean add(int qty) {
    ⟦return false;¦if (qty <= 0 || qty > 10 - stock) return false;
    stock += qty;
    return true;⟧
}
public int free() {
    return ⟦stock¦10 - stock⟧;
}`,[['7 3','true\n0'],['7 4','false\n3'],['2 0','false\n8'],['1 2','true\n7']],
'free 可以直接返回 10 - stock。add 也可以调用 free() 获得剩余空间，先检查后修改。','剩余容量能从已有字段算出，避免多保存一份很容易过时的数字。',J('Shelf s = new Shelf(in.nextInt());\nSystem.out.println(s.add(in.nextInt()));\nSystem.out.println(s.free());','','class Shelf {\n    private int stock;\n    Shelf(int stock) { this.stock = stock; }\n    __EDIT__\n}'),'只编辑类中的两个实例方法')
],
['若 sell 已经返回 false，为什么测试还要检查库存？','返回值回答调用者是否成功，库存说明对象最后处于什么状态。先扣再拒绝可能同时给出正确的 false 和错误的库存。',['能通过方法保护私有状态','能在写入前完成检查','会同时测试返回值与操作后状态'],
[['private 一定要配 getter 和 setter 吗？','不一定。只公开外部真正需要的动作。若调用者只需要判断能否售出，可以提供 canSell。若需要展示库存，再提供只读查询。'],['构造时遇到负的初始库存怎么办？','本课假设调用者按约定传入合法初值。以后可以在入口明确拒绝、让工厂方法报告失败，或在构造方法里抛出 IllegalArgumentException。不要在没约定的情况下默默篡改数据。']]],
[J(`Bin b = new Bin(in.nextInt());
int want = in.nextInt();
System.out.println(b.sell(want));
System.out.println(b.getStock());`,'',bin),'6 7','false\n6',
[['new Bin','初始状态','main 准备好一次请求，库存属于 b 所指向的对象。'],['qty <= 0','先检查再扣减','在 sell 的回放里观察 this.stock 与 qty。条件为真就不执行下一行。'],['return stock','查询最终状态','失败后检查库存仍然是 6。']],
['输入 6 6，结果是什么？',['false 和 6','true 和 0','true 和 6'],1,'正数且没有超过库存，允许刚好售完。'],'把 stock -= qty; 移到判断之前，分别试 6 4 和 6 7，比较返回值与剩余数。'],
['实现一个容量固定为 100 的仓位。第一步补货，第二步售出。两种操作都要求数量为正，补货不能超容量，售出不能超过现有库存。失败的操作不得改变状态。','依次输入初始库存（0 至 100）、补货量、售出量，后两项为 int。输出两次操作的布尔结果和最终库存，各一行。',
J(`Store s = new Store(in.nextInt());
System.out.println(s.add(in.nextInt()));
System.out.println(s.sell(in.nextInt()));
System.out.println(s.stock());`,'',`class Store {
    private int value;
    Store(int initial) { value = initial; }
    public boolean add(int n) {
        ⟦return false;¦if (n <= 0 || n > 100 - value) return false;
        value += n;
        return true;⟧
    }
    public boolean sell(int n) {
        ⟦return false;¦if (n <= 0 || n > value) return false;
        value -= n;
        return true;⟧
    }
    public int stock() { return value; }
}`),
[['90 10 100','true\ntrue\n0','补满再售完'],['90 11 91','false\nfalse\n90','两次均拒绝'],['20 -1 3','false\ntrue\n17','负数补货'],['0 5 0','true\nfalse\n5','零件售出'],['12 2147483647 2','false\ntrue\n10','超大请求，不能先相加']],
['每次都先判断 n 是否为正。','补货量与 100 - value 比较，防止 int 加法溢出。','return false 应该发生在改字段之前，成功时更新 value 再返回 true。'],
['给私有库存提供一个无条件写入任意整数的 setter，有什么问题？',['它永远无法编译','调用者依然可能破坏库存范围','这样会自动复制对象'],1,'限制字段访问是起点，公开方法本身也必须维护数据约束。'] ]
)

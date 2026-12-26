import {unit,C,W,L,P,T,D,J} from './shared.js'
const moneyFrame=J('Scanner in = new Scanner(System.in);\n__EDIT__','','','java.math.BigDecimal java.math.RoundingMode')
export default unit(
['11.6','一分钱的差异从哪里来','BigDecimal 与舍入',50,'使用十进制文本建立金额，理解精度、小数位数和比较差异，在明确的业务阶段执行舍入。'],
[
C('整数分已经够用，为什么还需要小数',
'前面的库存项目用整数分记录价格，这很好，因为价格和数量都能用整数表达。现在新需求是按重量计费，每千克 12.80 元，购买 0.375 千克，再按某个折扣比例结算。即使最终只收整分，中间乘法也可能产生不足一分的部分。|我们需要明确地保留十进制数，并由业务决定在哪一步以什么规则舍入。~BigDecimal~ 用整数和十进制缩放信息表示数，可以直接从十进制文本创建。这里保留用户输入的原始文字，直到创建金额对象。|如果先用 double 近似了 0.1，再用 new BigDecimal(double) 读取这个二进制值，就可能得到一长串十进制数字。输入本来就是文本时，直接使用字符串构造最容易解释。',
D('构造时保留的值',['从文字创建','new BigDecimal("0.10")','0.10','保留了十进制的值和两位小数的表示。'],['从二进制值创建','new BigDecimal(0.1)','0.1000000000…','构造器把这个 double 的实际值转成十进制，不等于原来输入的 0.1。'],['从整数分创建','BigDecimal.valueOf(125, 2)','1.25','把 125 按十进制小数位数 2 解释，适合把整数分换成元。']),
'顾客输入的单价字符串是 12.80。若想保留原来的十进制表示，第一步最合适怎么做？','new BigDecimal(text)','直接使用原始十进制文本，不必先让 double 改变表示方式。','先 parseDouble 再 new BigDecimal','一旦转成二进制浮点数，哪怕最后又写回 BigDecimal，可能也已经失去了原始表示。','先把小数点后的内容去掉','那样会直接丢掉 8 角。需要由题目给出的规则决定是否可以舍去。','如果订单纸上已经清楚写了 12.80，先照抄精确的文字比先估一个相近金额再抄回来更合适。'),
W('金额对象怎样相加和相乘',
'两个 BigDecimal 不能直接写 a + b 进行数值加法。用 ~a.add(b)~ 得到和，用 ~a.subtract(b)~ 得到差，用 ~a.multiply(b)~ 得到积。和 LocalDate 一样，每次运算返回一个新对象，原来的数值不会被原地改掉。|~BigDecimal.ZERO~ 表示零。循环累计时记得接住结果，例如 ~sum = sum.add(item)~。若少写赋值，程序能编译，却会一直保留以前的 sum。|~toPlainString()~ 将结果按普通十进制形式显示。先算下面的两项，看看第一处没有被接住的计算会不会算进结果。','BigDecimal sum = BigDecimal.ZERO;\nBigDecimal a = new BigDecimal("1.20");\nsum.add(a);\nsum = sum.add(new BigDecimal("2.30"));\nSystem.out.println(sum.toPlainString());\nSystem.out.println(a.toPlainString());',
'按程序的顺序写出两行十进制结果。','2.30\n1.20','第一次相加返回的结果被丢弃。第二次从 0 加到 2.30。a 从未发生修改。','找到第一处真正给 sum 赋予新结果的语句。a 自己又有没有被重新赋值？','假设每次计算都会给你一张新的结果单。第一张没有拿走，桌上原来的总额就不会变。'),
C('数值相同，表示方式可能不同',
'~new BigDecimal("2.0")~ 和 ~new BigDecimal("2.00")~ 在数值上相等，但保留的小数位数不同。~scale()~ 描述十进制缩放信息。对这里的普通小数字符串，它对应小数点后的位数。~precision()~ 则是未缩放整数的十进制有效位数。|BigDecimal.equals 比较数值和缩放信息，compareTo 主要比较数值大小。当业务问题是“这两个价格数值是否相同”时，通常检查 compareTo 的结果是否为 0。|如果把这些对象直接作为 HashSet 元素，集合的相等判断会遵循 equals。若想把相同价格归为一类，需要在录入时明确统一精度规则。',
T(['表达式','结果','原因'],['2.0 与 2.00 用 equals','false','小数表示不同'],['2.0 与 2.00 用 compareTo','0','大小相同'],['12.80 的 scale','2','小数点后两位'],['12.80 的 precision','4','未缩放整数为 1280']),
'要判断商品金额是否至少 100.00 元，哪项表达正确？','price.compareTo(limit) >= 0','大于时为正，相等时为 0，两个情况都应该通过。','price.equals(limit)','这会漏掉高于门槛的金额，还会被小数位数差异影响。','price >= limit','这里两边是对象，Java 不会替 BigDecimal 把比较运算符转换为方法调用。','先把比较方法当作一个方向指示器。负数代表小于，零代表相同，正数代表大于。门槛要保留哪两边？'),
L('把购物清单的每个金额累加进去',
'输入 n 条金额，允许有一位或两位小数。目标是求和后展示两位小数。~setScale(2, RoundingMode.HALF_UP)~ 返回按两位小数表示的新值。HALF_UP 表示就近舍入，恰好处于中点时向远离零的方向。这里均为非负金额。|核对 ~0.10 + 0.20~ 是否显示为 0.30，再试全为零和整元。检查代码时分开看构造、运算和显示三处位置。',`int n = in.nextInt();
BigDecimal sum = BigDecimal.ZERO;
for (int i = 0; i < n; i++) {
    BigDecimal price = new BigDecimal(in.next());
    ⟦sum.add(price);¦sum = sum.add(price);⟧
}
System.out.println(sum.setScale(2, RoundingMode.HALF_UP).toPlainString());`,[['2 0.10 0.20','0.30'],['3 1 2.5 0.03','3.53'],['0','0.00'],['2 8.80 1.20','10.00']],
'add 和 setScale 都交回新结果。循环里用 sum = sum.add(price);，不要只调用后就丢掉返回值。','这个版本能够精确解释每笔十进制输入，也把“统一显示两位”的规则放到了最后。',moneyFrame),
W('什么时候舍入，比保留几位更容易被忽略',
'考虑两条称重记录，每一条的精确金额都是 0.005 元。若每一条先按 HALF_UP 舍入到分，就各自变成 0.01 元，合计 0.02 元。若先按精确结果合并成 0.010 元，再一次舍入，则只有 0.01 元。|两种算法都在“保留两位”，但结论不同。程序员需要先问清楚约定的结算层次，并让测试包含能够区分这两条路线的数据。|下方用两条 1.005 元的金额做对照，money 表示原始 BigDecimal，mode 为 HALF_UP。注意每次 setScale 作用在哪个中间结果上。',
P('BigDecimal one = money.setScale(2, mode);\nBigDecimal total = one.add(one);','BigDecimal total = money.add(money)\n    .setScale(2, mode);',['每笔先舍入','总额最后舍入']),
'按左、右顺序分别写出两个金额，保留两位小数。','2.02\n2.01','每笔 1.005 舍入为 1.01，两笔就是 2.02。直接相加是 2.010，最终显示成 2.01。','左边先算一笔舍入后的金额，再加同样的一笔。右边先保留三位相加。','想象两张小票已经各自开到整分，和两笔暂时只记精确重量、一起开一张总票，结算发生的时机不同。'),
C('除不尽时，谁来决定保留多少位',
'即使用十进制对象，1 除以 3 仍然没有有限的十进制精确结果。直接调用 ~one.divide(three)~ 要求准确可表示，遇到这种情况就会抛出 ArithmeticException。|可以使用三参数版本 ~amount.divide(count, 2, RoundingMode.HALF_UP)~。它同时指定除数、结果小数位数和舍入方式。分母为 0 的情况仍然需要另外检查。|请注意，平均值四舍五入后再乘人数，可能与总额相差一分。这是分摊规则的问题。若要求每一分钱都分配出去，可以在整数分上用商和余数安排多出的几分。',T(['需求','10 元分给 3 人的含义'],['展示人均','每人显示 3.33 元'],['总额完全分完','一人 3.34，另外两人各 3.33'],['余数来源','1000 分除以 3，余 1 分']),
'如果要求三人合计恰好 10 元，给每人都发 3.33 元有什么问题？','合计少 0.01，需要另定余数的归属','这道题已经从“显示平均值”变成了“逐分分配”，必须额外保证总额守恒。','BigDecimal 不能进行除法','它支持除法，但要明确不能精确表示的情况怎样取舍。','每人改成 3.34 就一定正确','把 3.34 乘 3 会得到 10.02。补差不一定要让所有人都增加一分。','把钱换成 1000 个一分硬币，先给每人 333 个，再看看桌上剩下几个。'),
L('写一个允许除不尽的平均金额方法',
'为门店展示平均客单价。输入已是非负的 BigDecimal 总额和顾客数。人数为 0 时返回字符串 NA，其他情况将平均金额按 HALF_UP 显示两位。|注意 divide 要接收一个 BigDecimal 除数。可以用 ~BigDecimal.valueOf(people)~ 把整数转成十进制对象。先尝试 10 元除以 3，再试 1 元除以 8 的恰好中点。|这里只展示统计结果，没有向顾客实际分配钱，所以不需要另做余数分摊。',
`static String average(BigDecimal total, int people) {
    if (people == 0) return "NA";
    BigDecimal count = BigDecimal.valueOf(people);
    return ⟦total.divide(count).toPlainString()¦total.divide(count, 2, RoundingMode.HALF_UP).toPlainString()⟧;
}`,[['10.00 3','3.33'],['1 8','0.13'],['0.00 0','NA'],['14 2','7.00']],
'除法发生时就告诉程序要保留几位、使用什么规则。不能先调用会因为除不尽而抛错的 divide，再指望下一次 setScale 修复。','除法和格式化需要同时考虑。分母为零与结果除不尽是两个不同的问题。',J('BigDecimal amount = new BigDecimal(in.next());\nSystem.out.println(average(amount, in.nextInt()));','__EDIT__','','java.math.RoundingMode'),'实现平均客单价方法'),
C('把金额规则写进交付说明',
'一个好的金额需求至少要交代输入单位、允许的小数位、乘除法发生的位置、何时舍入、采用哪种舍入规则，以及如何显示。只说“精确到分”，实际实现仍然可能给出不同结果。|测试时分别挑刚好在中点、略低于中点、金额为零、两笔先后合并的情况。只测 2.00 × 3 这种整齐输入，很难发现问题。|本课程下一道练习选择整单汇总之后统一舍入。若以后接到逐行舍入的任务，应该把 setScale 移到求和之前，并更新相应的用例。判断依据来自明确的业务约定。',
T(['输入','整单按 HALF_UP 保留两位'],['1.004','1.00'],['1.005','1.01'],['1.006','1.01'],['1.005 和 1.005','2.01']),
'为了区别“每行先舍入”和“整单后舍入”，下面哪一组更有用？','两笔 1.005','每行处理得到 2.02，整单处理得到 2.01。输入能迫使两种算法给出不同的结果。','两笔 2.00','两边都恰好是 4.00，虽然是正常情况，却不检验舍入位置。','一笔 0.00','只有一笔时两种操作时机很可能重合，且 0 没有需要舍入的部分。','先手算两种候选写法，选择一个能使实际输出分开的例子。')
],
['顾客的总价比预期多了一分钱，你会先检查哪三件事？','先查是否从原始十进制文字建立金额，再查舍入是逐项还是整单，最后核对舍入模式和显示位数。用两笔处于中点的例子重现。',['会从十进制文本读金额','能用 compareTo 比较数值','能按需求选择舍入时机'],
[['HALF_EVEN 和 HALF_UP 在哪儿不同？','当恰好在相邻两个可表示数的中间时，HALF_EVEN 让保留的最后一位为偶数。例如 1.005 保留两位时，它得到 1.00，而 HALF_UP 得到 1.01。选择哪种要遵循约定。'],['整数分是不是就不用管舍入了？','单价是整数分、数量是整数时，直接相乘通常不需要舍入。但按比例折扣、按重量计费、平均分摊仍可能产生不足一分的部分，仍然需要业务规则。']]],
[J(`BigDecimal price = new BigDecimal(in.next());
BigDecimal weight = new BigDecimal(in.next());
BigDecimal exact = price.multiply(weight);
BigDecimal finalPrice = exact.setScale(2, RoundingMode.HALF_UP);
System.out.println(exact.toPlainString());
System.out.println(finalPrice.toPlainString());`),'12.80 0.375','4.80000\n4.80',
[['new BigDecimal','从字符串读取','没有先经过 double，也没有在入口就丢掉小数位。'],['price.multiply','观察精确乘积','这两个普通小数相乘时保留的 scale 是两个输入 scale 的和。'],['setScale','按业务要求结算','原始 exact 没有改变，最终价格是另一个结果。']],
['输入 1.005 1 后，第二行打印什么？',['1.00','1.01','1.005'],1,'HALF_UP 在这次正数中点向上舍入，保留两位得到 1.01。'],'把 HALF_UP 换成 HALF_EVEN，分别输入 1.005 1 和 1.015 1，比对哪种情况下最终值不同。'],
['按重量计算一份多行订单。每行用精确十进制单价乘重量，先合计全部未舍入金额，最后只在整单上用 HALF_UP 保留两位小数。','先输入 n（0 至 25），再输入 n 对非负十进制单价和重量，均不超过 10000，最多三位小数。输出一行金额，始终保留两位小数，不使用科学计数法。',
J(`int n = in.nextInt();
BigDecimal sum = BigDecimal.ZERO;
for (int i = 0; i < n; i++) {
    BigDecimal price = new BigDecimal(in.next());
    BigDecimal weight = new BigDecimal(in.next());
    ⟦// 用精确乘积累计¦sum = sum.add(price.multiply(weight));⟧
}
System.out.println(⟦sum.toPlainString()¦sum.setScale(2, RoundingMode.HALF_UP).toPlainString()⟧);`),
[['2 1.005 1 1.005 1','2.01','不能逐项先舍入'],['1 12.80 0.375','4.80','保留末尾零'],['1 1 0.005','0.01','正数中点'],['0','0.00','空订单'],['3 0.1 1 0.2 1 2 0','0.30','十进制与零重量'],['1 10000 10000','100000000.00','较大乘积']],
['从文字直接建立 BigDecimal，乘法使用 multiply。','每一轮将 sum.add(...) 的结果交回 sum，不要调用 setScale。','循环结束后统一 setScale(2, RoundingMode.HALF_UP)，再 toPlainString。'],
['比较 2.0 元和 2.00 元的数值大小，哪条判断表达“相同金额”？',['a == b','a.equals(b)','a.compareTo(b) == 0'],2,'compareTo 对比数值，equals 还会比较 scale。'] ]
)

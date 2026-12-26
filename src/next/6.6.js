import {unit,C,W,L,P,T,D,J} from './shared.js'
const qtyFn=`static int readQty(String s) {
    if (s.isEmpty() || s.length() > 3) return -1;
    for (int i = 0; i < s.length(); i++) {
        char c = s.charAt(i);
        if (c < '0' || c > '9') return -1;
    }
    int n = Integer.parseInt(s);
    if (n == 0) return -1;
    return n;
}`
export default unit(
['6.6','让一张单据经过三道检查','拆分与复用',40,'把解析、业务计算和显示分开，逐个验证方法，再让它们协同完成一张单据。'],
[
C('先写三句能单独回答的问题',
'今天要处理这样的单据，~TEA:12~ 表示商品 TEA 共 12 件，单价 9 元，满 100 减 10。输入有可能写错，程序最终只打印一行。面对一整段要求，先把能各自核对的部分分开。|第一问，拿到这段文字，能读出有效数量吗？第二问，假如数量已经知道，实付是多少？第三问，拿到商品名和实付金额，怎样拼成规定的格式？|把这三个问题写成方法后，可以分别给它们准备输入。就算还没写完读数的循环，也能拿一个已知数量验证满减。下方是三道工序各自应该看到的信息。',
D('这一步交回什么',['读数量','int qty = readQty("12");','12','文字如何变成数，交给 readQty。'],['算金额','int due = charge(12, 9);','98','原价 108 元，整单优惠一次。'],['排版','String s = receipt("TEA", 98);','TEA=98','排版只接收最终结果，不再次计算。']),
'满减门槛发生变化，最应该先检查哪个方法？','charge','满减属于金额规则。只改变文字格式的 receipt 不必知道门槛。','readQty','读数量关心的是输入能否被解释成件数，而门槛是用什么量来判断的？','receipt','如果排版里也有满减，一旦其他地方需要同样的规则，就不得不再写一次。','把三个人的分工写成“核对单据、计算费用、打印小票”。店长刚改的是哪一个人的规则？'),
W('先为每个方法写一份小约定',
'对外约定除了方法名、参数和返回类型，还要说明哪些输入会被接受，遇到不合格的数据怎么办。本次约定，数量由 1 至 3 位数字组成，数值在 1 到 999 之间。无法接受时 readQty 返回 −1。|为什么可以用 −1？因为这里的合法数量永远是正数，它和合法结果不会混淆。调用者看到 −1 就打印 INVALID 并停止处理这笔单据。不能让 −1 继续乘单价。|下表是准备写代码之前就能完成的测试清单。先把它当作双方签好的约定，再用代码满足这份约定。',
T(['原始文字','格式','预期返回'],['"7"','一位合法数字','7'],['"007"','允许前导零','7'],['"12元"','含单位','−1'],['"1000"','超过三位','−1']),
'依次传入 "000"、"090"、""，分三行写出 readQty 应返回的数字。','-1\n90\n-1','000 虽然全是数字，却没有任何商品。090 表示 90。空串没有数字，不能转换。','先看长度和字符，再看转成整数后是否仍大于零。非法时使用负号和数字 1。','把“写法合格”和“数量合格”分成两张检查表，只有两张都过才交回数量。'),
L('只实现第一道工序',
'这一次专心实现 readQty。主程序会把读到的整行传给你，你只需要返回数字。长度和字符检查已经写在前面，每遇到不合格的输入就提前返回。|请补足数值范围的最后一道检查。先运行原版，看看三位零为什么被当成了有效数量。再用带前导零的正数确认不能一看到开头是 0 就拒绝。',
`static int readQty(String s) {
    if (s.isEmpty() || s.length() > 3) return -1;
    for (int i = 0; i < s.length(); i++) {
        char c = s.charAt(i);
        if (c < '0' || c > '9') return -1;
    }
    int n = Integer.parseInt(s);
    ⟦// 检查真正的数量¦if (n == 0) return -1;⟧
    return n;
}`,[['000','-1'],['090','90'],['X3','-1'],['12','12'],['1234','-1']],
'通过格式检查之后，n 一定在 0 到 999 之间，只有一个不允许的数值。','把错误条件一项项提前返回，正常情况就可以沿着主线走到最后。这种写法也便于排查是哪一条规则拒绝了输入。',J('System.out.println(readQty(in.nextLine()));','__EDIT__'),'补全数量解析方法'),
C('保持金额方法只负责计算',
'假如你想在售前预览、收银屏和日报中使用同一项优惠，金额方法最好接收已经检查过的数量、单价，交回实付金额。要是它自己读输入或把结果直接打印出来，就很难在别的地方继续使用。|本例约定每笔交易的单价不超过 1000，数量不超过 999。原价不超过 999000，因此这次 int 足够。要处理更大订单时，别忘记先估算乘积。|比较下面两种写法。你打算在计算完实付后继续加一笔 3 元配送费。哪一种可以直接作为表达式的一部分？',
P('static void charge(int n, int price) {\n    int x = n * price;\n    if (x >= 100) x -= 10;\n    System.out.println(x);\n}','static int charge(int n, int price) {\n    int x = n * price;\n    if (x >= 100) x -= 10;\n    return x;\n}',['打印计算结果','返回计算结果']),
'想写 int all = charge(12, 9) + 3; 应该用哪种？','右边，得到 101','charge 返回 98，调用者决定再加 3。方法本身不需要为每一种后续动作重新设计。','左边，因为它能显示 98','控制台上看得到一个数，不代表调用者拿到了返回值。左侧最前面的 void 表示什么？','两边都能直接参加加法','看看表达式里的加号需要两个可以参与运算的值。两段代码都给出了这样的值吗？','有一台机器只把答案投在墙上，另一台会交给你一个能继续按键的结果。你想接着加 3，需要哪一种？'),
W('从出错的位置倒推责任',
'程序处理 ~TEA:12~ 后，最终输出 ~TEA=108~，和手算 98 不同。直接重写所有代码很难知道自己修复了哪一个问题。先找可以观察的中间结果。|如果 readQty 已经返回 12，金额方法接收了 12 和 9，却交回 108，显示又完整保留了 108，最有把握的判断是优惠步骤出了问题。调试时用回放观察方法参数，或者暂时在下一步前打印中间值。|调试输出用完后要移除，否则题目会把额外的数字也当成最终结果。现在假设另一笔单据如表所示。',
T(['观察点','期望','实际'],['原始输入','B:15','B:15'],['readQty 返回','15','15'],['charge 返回','125','125'],['receipt 返回','B=125','B=125元']),
'写出第一个实际结果偏离期望的方法名，不带括号。','receipt','金额和数量到达显示层时都正确，差异发生在多出的“元”。去掉不符合约定的后缀即可。','从第一行起逐行比较，找到第一对不同的结果，再看左边对应的方法名。','假设每位同事交接时都拍了一张照片。前两张和要求完全一样，第一次多出一个字的是哪张？'),
L('把两个已知动作组合成一行',
'假设数量已经核对完成，主程序会把商品代号、数量和单价交给 makeLine。已有 charge 和 receipt，请不要再抄一遍满减计算。|将 charge 的返回值接到局部变量 due，再把代号和 due 交给 receipt，最后把得到的字符串返回给调用者。这个方法自己也不应该打印。',`static String makeLine(String code, int n, int price) {
    ⟦return code;¦int due = charge(n, price);
    return receipt(code, due);⟧
}`,[['TEA 12 9','TEA=98'],['A 2 4','A=8'],['W 4 25','W=90']],
'先写 int due = charge(n, price);。下一行把 receipt(code, due) 作为返回值。展开完整程序可以看到这两个方法的声明。','现在每个方法都只做自己的工作。还可以写 return receipt(code, charge(n, price));，若要逐行观察中间值，先用两行更直观。',J('System.out.println(makeLine(in.next(), in.nextInt(), in.nextInt()));',`static int charge(int n, int price) {
    int x = n * price;
    if (x >= 100) x -= 10;
    return x;
}

static String receipt(String code, int due) {
    return code + "=" + due;
}

__EDIT__`),'实现组合两个方法的 makeLine'),
C('一笔坏单据不应该拖垮后面所有订单',
'只有一笔输入时，发现格式错误后从 main 直接 return 很方便。若要处理一批单据，第一笔坏掉却不应该让后面的有效订单消失。可以把处理一笔的逻辑放进单独的方法。|这个方法遇到错误就返回字符串 INVALID。外层循环只拿到这个结果并打印，随后就会读下一笔。请注意这里有两层不同的停止范围，结束一次方法调用和结束整个程序是两件事。|把下方示意中的 bill 看成一笔订单的处理器。每次只传一行，拿回一行。',`int n = in.nextInt();
in.nextLine();
for (int i = 0; i < n; i++) {
    String row = in.nextLine();
    String result = bill(row);
    System.out.println(result);
}`,
'共两笔订单，第一笔无效，第二笔有效。bill 在第一笔上执行 return "INVALID"; 后会怎样？','外层打印 INVALID，再继续第二笔','return 结束的是此时调用的 bill，main 仍然在循环中。','整个程序立刻终止','执行 return 的位置在 bill 里面。它要回到谁那里？','自动重新读第一笔','读取动作在外层循环里。没有重试或回退指令，输入位置不会自动后移。','把 bill 想象成给每张表盖一个结果章的工位。第一张盖上“不合格”，外层仍然可以把下一张送过去。')
],
['如果单据的数量和金额都正确，最后一行却多出了空格，你会怎么找？','先核对每个方法的输入和返回值。若金额方法交回的数字正确，从组成字符串的 receipt 和最后一次打印找起，并移除多余的调试输出。',['能为方法约定输入和输出','能分层验证错误路径','能解释一次 return 结束的范围'],
[['把程序分成很多方法就一定更好吗？','分界要有意义。单独发生变化、能独立验证或会重复用到的工作，适合单独成方法。只有一行且没有独立用途的操作不必强行拆开。'],['为什么有时返回 −1，有时返回 INVALID？','看这一步对外承诺的返回类型。readQty 返回 int，选择范围外的 −1 代表失败。bill 返回 String，可以直接交回约定的错误文字。']]],
[J('String row = in.nextLine();\nSystem.out.println(bill(row));',`static int charge(int qty) {
    int total = qty * 9;
    if (total >= 100) total -= 10;
    return total;
}

static String bill(String row) {
    int p = row.indexOf(':');
    if (p < 1 || p != row.lastIndexOf(':')) return "INVALID";
    int qty = readQty(row.substring(p + 1));
    if (qty == -1) return "INVALID";
    return row.substring(0, p) + "=" + charge(qty);
}

${qtyFn}`),'TEA:12','TEA=98',
[['int p =','在切片前检查结构','冒号必须存在且不能有两个。数量不能为空的检查留给 readQty。'],['int qty =','把一段文字交给专门的方法','查看调用栈中的 bill 与 readQty。qty 只有在内层返回后才会得到结果。'],['return row.substring','把结果送到外层','charge 先返回整数，和编号、等号组成最终字符串。']],
['输入 TEA:000，哪个方法先发现数量无效？',['charge','readQty','println'],1,'格式可以通过，但转换后数量是 0，由 readQty 先拒绝。'],'把单价从 9 改成 10。逐个试 9、10 和 11 件的订单，核对满减门槛前后。'],
['处理一批“商品代号:件数”的订单。代号为非空且不含冒号或空格的文字，件数是 1 至 3 位英文数字，值为 1 至 999。单价 8 元，满 80 减 6 元一次。每笔输出“代号=实付”，格式不符输出 INVALID，继续处理下一笔。','第一行是 n（1 到 15）。后面恰有 n 行，每行不含空格，可能缺少或多出冒号。保留代号里的前导零。',
J(`int n = in.nextInt();
in.nextLine();
for (int i = 0; i < n; i++) {
    System.out.println(bill(in.nextLine()));
}`,`${qtyFn}

static int charge(int qty) {
    ⟦return 0;¦int gross = qty * 8;
    if (gross >= 80) return gross - 6;
    return gross;⟧
}

static String bill(String row) {
    ⟦return "INVALID";¦int p = row.indexOf(':');
    if (p <= 0 || p != row.lastIndexOf(':')) return "INVALID";
    int n = readQty(row.substring(p + 1));
    if (n < 1) return "INVALID";
    return row.substring(0, p) + "=" + charge(n);⟧
}`),
[['3\nTEA:10\nCAKE:2\nX:0','TEA=74\nCAKE=16\nINVALID','两档价格与非法数量'],['2\nBAD\nB:01','INVALID\nB=8','失败后继续'],['3\n:7\nA:1:2\nA:','INVALID\nINVALID\nINVALID','缺失与重复字段'],['2\n007:009\nAB:999','007=72\nAB=7986','保留编号与上界'],['2\nB:-1\nC:1000','INVALID\nINVALID','非法数字']],
['先只实现 charge，确认 9 件和 10 件分别应付 72 和 74。','bill 先判断 p 和 lastIndexOf，接着把右段传给已给出的 readQty。','非法时立即 return "INVALID";，其余情况返回代号 + "=" + charge(n)。'],
['哪一个动作最适合放在 charge 里面？',['根据单价和件数计算优惠后的金额','从键盘读取整行','决定小票要不要带等号'],0,'保留单一的计算职责后，金额规则可以在不同输入和输出场景中复用。'] ]
)

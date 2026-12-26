import {unit,C,W,L,P,T,D,J} from './shared.js'

export default unit(
['6.4','把一个动作写成可调用的方法','参数与返回值',37,'读懂方法声明和调用，把计算与打印分开，并用不同输入验证同一个方法。'],
[
C('为什么要把六行代码搬出去',
'收银、退款预览、日终报表都要计算满减。如果每处都复制同一段 if，门槛从 100 调到 120 时，你得在三处找到它们。如果只改了两处，收银小票和财务报表就会对不上。|可以把“根据总价计算实付”这件事取个名字，放在一段独立代码里。调用者只要交出总价，希望拿回一个整数。这样一段有名字、可以调用的代码叫~方法~。你已经用过 println、length 和 nextInt，今天轮到你写一个。|先把方法当成一份约定，看看三次调用如何共用同一条规则。下面约定满 100 减 10 一次。',
D('拿回的实付金额',['未达标','int x = payable(80);','80','这次交进去的原价为 80，不满足优惠条件。'],['刚好达标','int x = payable(100);','90','相同的方法收到 100，返回 90。'],['嵌入计算','int x = payable(120) + 5;','115','先拿回 110，再加 5 元配送费。']),
'另一个页面只需要知道实付金额，不想在屏幕上打印。最方便的方法应该做什么？','把算好的整数交回给调用者','调用者拿到数值以后，既能打印，也能继续运算或保存。','始终在方法内部打印实付','打印给人看以后，调用者手里有没有一个可以接着加配送费的整数？','把顾客姓名和店铺地址都作为必需输入','满减只依赖总价。多要求两个没用的参数，会让其他页面更难复用这条规则。','把方法写成一个问题，“给我总价，我告诉你实付”。完成这个承诺最少要从外面拿到什么，又要交还什么？'),
C('拆开方法的第一行',
'读 ~static int payable(int total)~，先找到动作名字 payable。括号里的 ~int total~ 表示调用时需要提供一个整数，进入方法后，这个整数在里面叫 total。这种写在声明中的名字叫形参。名字前面的 int 说明方法结束时会交回一个整数，叫返回类型。|本章先用 static 方法。它和 main 都属于 Main 类，不必先创建对象，就能在 main 里直接按名字调用。以后学习对象时，会知道什么时候不该用 static。|方法的花括号包住它自己的工作。把这个方法放在 Main 的花括号内、main 方法的花括号外。Java 不能把普通方法的定义直接塞进另一个方法体里。','public class Main {\n    static int payable(int total) {\n        return total;\n    }\n\n    public static void main(String[] args) {\n        int cost = payable(80);\n    }\n}',
'在这份代码里，哪一处决定 payable 必须交回一个整数？','payable 左边的 int','方法名前的类型说明约定的返回值类型。括号中的类型说明进入方法的参数。','total 左边的 int','它约束传进来的数据。一个方法也可以接收 int，却交回 boolean，例如判断是否达标。','变量 cost 的名字','cost 是调用者自己选择的接收变量名。即使换成 price，方法原来的返回类型也不会改变。','把声明读成“交回什么，叫什么，需要什么”。按这个顺序圈出返回类型、方法名和参数列表。'),
W('沿着一次调用跳进去，再回来',
'程序还是从 main 开始执行。遇到 ~payable(price)~ 时，先算出实参 price 的当前值，再把这个值交给方法里的 total。此时调用者的那条赋值先停下来，等方法工作完。|~return~ 的意思是把结果交回去，当前这一次方法调用就到这里结束。遇到第一个 return 以后，不会继续向下执行另一个 return。|现在让 price 等于 120。想象把整段 payable(price) 替换为它返回的数字，再继续外面的 + 5。','static int payable(int total) {\n    if (total >= 100) {\n        return total - 10;\n    }\n    return total;\n}\n\n// main 里\nint price = 120;\nint bill = payable(price) + 5;',
'按顺序写三行，进入方法时的 total、方法返回值、最终 bill。','120\n110\n115','total 起初得到 120。第一个 return 交回 110，外面等待的加法再加 5，得到 115。','把调用拆成三次记录。外面的 5 不属于传入的参数，也不在方法内部参与计算。','先把纸上的 payable(120) 圈起来。圈内算完写 110。擦掉原来的圈，换成 110 + 5，这时才算最后一步。'),
L('先写一个有返回值的方法',
'下面的随堂编辑区这一次放的是完整的方法声明。程序外层和调用代码已经写好。它会读一个整数，再调用 ~delivery(amount)~，打印你交回的运费。|金额达到 30 元返回 0，其他情况返回 5。请注意这里要交回数字，不要在方法内部打印。展开“完整程序”可以看到调用位置和接收结果的人。',
`static int delivery(int amount) {
    ⟦return 5;¦if (amount >= 30) return 0;
    return 5;⟧
}`,[['30','0'],['29','5'],['85','0']],'先写一个成立时直接返回 0 的 if，然后在外面保留 return 5;。走到方法末尾之前，每条正常路线都要交回 int。','如果忘记小于 30 时的返回语句，编译器会提示缺少返回值。检查方法时，沿每个分支走到终点看一看。',J('int price = in.nextInt();\nSystem.out.println(delivery(price));','__EDIT__'),'写在 Main 类中的方法'),
C('参数不止一个时，按位置对应',
'有时我们想写一个方法，根据单价、数量和固定优惠算出金额。参数之间用逗号分开，每个参数都有自己的类型和名字。|调用 ~cost(8, 3, 2)~ 时，第一个 8 交给 price，第二个 3 交给 quantity，第三个 2 交给 discount。Java 不会根据你心里“哪个像单价”重新排列。三个都是 int，写反了也可能毫无编译错误。|阅读长调用时，先把形参写成表头，再把实参按顺序填到下一行。这样你能直接检查哪一列和原始需求对不上。',
'static int cost(int price, int quantity, int discount) {\n    return price * quantity - discount;\n}',
'订单是每件 9 元，买 4 件，整单减 3 元。按上面的接口，哪次调用准确表达这笔订单？','cost(9, 4, 3)','三个数的位置依次对应单价、件数、优惠，得到 33。','cost(9, 3, 4)','这相当于买 3 件再减 4 元。虽然也能编译，但业务含义已经不同。','cost(36, 3)','方法要求三个参数。你在外面算完原价后只交了两个数，这和声明对不上。','在三个空格上方写“单价、件数、优惠”。把题目里带单位的数字放在相应位置，再去掉单位。'),
W('void 表示不交回一个值',
'还有一类工作主要是做一件事，例如打印小票标题。完成后调用者只需要接着做下一步，不需要拿到一个数字。这种方法的返回类型写成 ~void~。调用它时仍然需要一对圆括号，即使不需要参数。|void 方法可以自然执行到末尾，也可以用不带值的 ~return;~ 提前结束。不能写 int x = printTitle();，因为它没有整数结果可供接收。|下面两个方法一个负责打印，一个负责计算。请分别找出每次真正发生输出的位置。',
'static void title() {\n    System.out.println("账单");\n}\nstatic int twice(int n) {\n    return n * 2;\n}\n// main 里\ntitle();\nint x = twice(6);\nSystem.out.println(x + 1);',
'屏幕最终出现哪两行？','账单\n13','title 打印一行。twice 交回 12 却没有输出，真正的第二次打印发生在外面加 1 之后。','有 return 的地方不一定有打印。只在碰到 println 的地方记录一行。','把方法返回的数字写在草稿纸上，把 println 打印的内容写在另一张纸上。题目只看第二张纸。'),
L('把计算交给一个方法，显示交给另一个',
'这次写两个方法。~enough~ 接收库存和需求量，返回是否足够。~report~ 接收一个布尔值，根据结果打印 OK 或 LOW。主程序会把前者的结果直接交给后者。|先完成布尔判断，再专心写输出。外面的代码会把两个整数读好。展开完整程序，找出内层调用是怎样变成外层参数的。',
`static boolean enough(int stock, int need) {
    return ⟦false¦stock >= need⟧;
}

static void report(boolean ok) {
    ⟦// 根据 ok 选择一行输出¦if (ok) System.out.println("OK");
    else System.out.println("LOW");⟧
}`,[['4 4','OK'],['1 3','LOW'],['9 1','OK']],'直接 return 一次比较的结果。report 只管根据 ok 打印，不需要返回任何数据。','report(enough(...)) 的内层先算出 true 或 false，再把它作为唯一参数调用 report。你已经将业务判断与展示分开了。',J('int a = in.nextInt();\nint b = in.nextInt();\nreport(enough(a, b));','__EDIT__'),'写两个并列的方法')
],
['什么时候应当 return 一个值，什么时候用 void？请用运费或库存举例。','若后面还要计算总价，就让运费方法返回整数。专门打印小票的方法只负责做输出动作，可以返回 void。',['能读出方法名、参数和返回类型','能看懂一次调用如何返回','会把计算与显示分开'],
[['方法一定要写在 main 前面吗？','不用。只要它和 main 一样写在类体里，就可以写在 main 前面或后面。源文件里的先后顺序不代表方法的调用先后。'],['return 和 break 有什么区别？','break 通常只结束所在的循环。return 直接结束当前方法调用，哪怕它写在循环里面。若方法要返回值，return 后面还得附上相应的值。']]],
[J(`int price = in.nextInt();
int count = in.nextInt();
int amount = subtotal(price, count);
int finalCost = payable(amount);
display(finalCost);`,`static int subtotal(int price, int count) {
    return price * count;
}

static int payable(int amount) {
    if (amount >= 100) return amount - 10;
    return amount;
}

static void display(int cost) {
    System.out.println("实付=" + cost);
}`),'25 4','实付=90',
[['int amount = subtotal','在调用处暂停','main 的这一行需要等 subtotal 返回后才完成。观察回放中的方法名。'],['if (amount','根据参数选择返回值','达到门槛就直接返回，未达到才走到第二个 return。'],['display(finalCost)','最后才显示','display 接收算好的实付价，自身不再处理优惠。']],
['将 count 换成 3，payable 返回多少？',['65','75','85'],1,'25 × 3 只有 75，没有达到优惠门槛。'],'在 payable 的两处 return 前分别打印一条不同的调试文字。看看一次运行会执行几条。'],
['写两个方法。fee 根据订单价计算运费，达到 50 元免运费，否则 6 元。bill 接收两笔订单，分别加上各自的运费，再返回合计。主程序会打印两笔运费和最终合计。','输入两笔订单原价，均为 0 到 10000 的整数。第一行第一笔运费，第二行第二笔运费，第三行两笔合计。',
J(`int a = in.nextInt();
int b = in.nextInt();
System.out.println(fee(a));
System.out.println(fee(b));
System.out.println(bill(a, b));`,`static int fee(int amount) {
    ⟦return 0;¦if (amount >= 50) return 0;
    return 6;⟧
}

static int bill(int a, int b) {
    return ⟦a + b¦a + fee(a) + b + fee(b)⟧;
}`),
[['30 60','6\n0\n96','一笔需要运费'],['50 50','0\n0\n100','都在免运门槛'],['49 49','6\n6\n110','不能把两笔先合并'],['0 0','6\n6\n12','零元订单也按规则收运费'],['100 1','0\n6\n107','第二笔不足门槛']],
['fee 不打印，只交回一个整数。','两笔订单各调用一次 fee，不能用原价之和判断。','bill 里先写 a + fee(a)，再加 b + fee(b)。'],
['static boolean valid(int n) 中，方法交回的值应该是什么类型？',['int','String','boolean'],2,'方法名前的 boolean 指明了返回类型，参数本身是 int。'] ]
)

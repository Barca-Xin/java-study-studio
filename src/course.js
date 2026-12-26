import {minutesFor} from './depth/index.js'
import {extension} from './next/index.js'
const chapterNames=['第一段 Java 程序','输入与计算','做出判断','重复执行与收银台','数据类型与数组','字符串与方法','对象和类','集合与抽象','异常、文件与测试','库存与销售系统','实用 Java 工具','程序设计与交付','数据结构与算法实践','可维护的 Java 程序','关系数据库与 JDBC','HTTP 与 JSON 接口']
export const chapters=chapterNames.slice(0,Math.max(4,...extension.map(x=>x.ch)))
function wrap(body,scan){
  return (scan?'import java.util.Scanner;\n\n':'')+
    'public class Main {\n    public static void main(String[] args) {\n'+
    (scan?'        Scanner in = new Scanner(System.in);\n':'')+
    body.split('\n').map(x=>x?'        '+x:'').join('\n')+'\n    }\n}'
}
const unit=(data)=>{
  const scan=data.ch>1
  const [snippet,input='',output='']=data.example
  data.example={src:wrap(snippet,scan),input,output}
  data.starter=wrap(data.start,scan)
  data.answer=wrap(data.solve,scan)
  data.cases=data.tests.map(([input,out,what])=>({input,out,what}))
  data.points=data.points.map(([needle,title,desc])=>({line:data.example.src.split('\n').findIndex(x=>x.includes(needle))+1,title,desc}))
  return data
}
export const course=[
unit({
  ch:1,id:'1.1',title:'让程序说第一句话',short:'第一行输出',time:20,
  goal:'找到程序的起点，修改一条输出语句。',
  story:'假如你要给咖啡店的显示屏写一句欢迎语，应该把文字放在哪里？先改一对双引号里的内容，看看屏幕怎么变。',
  example:['System.out.println("早上好");','','早上好'],
  points:[
    ['public class','Main 是谁','Main.java 是源文件。class Main 定义一个名叫 Main 的类。成对的花括号 { } 标出它包含的代码。现在保留这个外框就好。'],
    ['static void','从 main 开始','这个例子从 main 方法的第一条语句开始执行。上面一行是在声明类，不会直接打印内容。'],
    ['System.out','println 做了什么','System.out 是标准输出。println 先显示括号里的内容，再换行。英文双引号标出文字的范围，末尾用英文分号结束这条语句。']
  ],
  predict:['输出区会出现什么？',['早上好','"早上好"','println'],0,'双引号告诉 Java 里面是一段文字。它们本身不会出现在输出中。'],
  experiment:'把“早上好”换成你的名字，再点运行。试着删掉分号，观察第 3 行，再把它补回来。',
  task:'写一句欢迎语',brief:'修改双引号里的文字，让程序只输出“欢迎光临”四个字。中文引号不用输入。',format:'无需输入。输出一行文字，保留示例中的四个字。',
  start:'System.out.println("早上好");',solve:'System.out.println("欢迎光临");',
  tests:[['','欢迎光临','逐字核对欢迎语']],
  hints:['只改 main 中那一行。保留类名、方法名和大括号。','用英文双引号包住中文文字，双引号不要出现在输出里。','把 "早上好" 替换为 "欢迎光临"。'],
  review:['执行 System.out.println("3 + 4"); 会显示什么？',['7','3 + 4','"7"'],1,'双引号中的内容按原样输出。去掉双引号写成 println(3 + 4) 就会先计算。']
}),
unit({
  ch:1,id:'1.2',title:'同一行，还是下一行',short:'换行与顺序',time:14,
  goal:'用 print 和 println 控制多行输出。',
  story:'取餐屏要把名称和编号放在同一行，再把状态放到下一行。Java 按从上到下的顺序执行这里的三条语句。',
  example:['System.out.print("订单");\nSystem.out.println(12);\nSystem.out.println("制作中");','','订单12\n制作中'],
  points:[
    ['print("订单','print 会停在行尾','先显示“订单”，光标仍在这两个字后面。Java 不会自动补空格。'],
    ['println(12','println 在内容之后换行','12 是整数，可以直接输出。它会接在“订单”后面，输出完成才换行。'],
    ['制作中','观察新的起点','上一句已经换了行，这一行才会单独显示“制作中”。点回放里的上一步，可以检查换行发生在哪条语句。']
  ],
  predict:['第一行会是什么？',['订单','订单 12','订单12'],2,'第一句没有换行，也没有空格，因此第二句紧接着写出数字。'],
  experiment:'把第一句也改成 println，再运行。现在总共有几行？',
  task:'为取餐单排版',brief:'调整三次输出。第一行是“取餐号8”，第二行是“请稍候”。两行之间不要插入空行。',format:'无需输入。输出两行，数字 8 紧跟在“号”后面。',
  start:'System.out.println("取餐号");\nSystem.out.print(8);\nSystem.out.println("请稍候");',
  solve:'System.out.print("取餐号");\nSystem.out.println(8);\nSystem.out.println("请稍候");',
  tests:[['','取餐号8\n请稍候','检查换行的位置']],
  hints:['先想清楚第一行应该在哪个字符之后结束。','编号和文字在同一行，所以第一条语句不要换行。','第一句使用 print，第二句使用 println。'],
  review:['依次执行 print("A")、println("B")、print("C")，第二行是什么？',['B','C','BC'],1,'第一行输出 AB，B 后面换行，因此第二行只有 C。']
}),
unit({
  ch:1,id:'1.3',title:'用变量记录变化',short:'变量与赋值',time:18,
  goal:'看懂整数变量的新值是怎样算出来的。',
  story:'店里原有 8 个杯子，刚刚用了 3 个。每次都重写剩余数量容易出错。我们给这个数取一个名字，叫 stock。',
  example:['int stock = 8;\nstock = stock - 3;\nSystem.out.println(stock);','','5'],
  points:[
    ['int stock','声明并给一个初始值','int 是整数类型，stock 是变量名。第一条语句为 stock 存入整数 8。'],
    ['stock -','赋值时先算右边','等号表示赋值。先取出原值 8，算出 8 − 3，再用结果覆盖原值。所以同一行可以在两边都写 stock。'],
    ['println','读出当前值','这里不加双引号，因为想读变量里的数。如果写成 "stock"，打印的会是五个字母。']
  ],
  predict:['执行第二条语句后，stock 是多少？',['8','5','11'],1,'右边先算出 5，随后 5 被写回 stock。'],
  experiment:'在输出前加一行 stock = stock + 2;，用回放观察变量从 8 到 5 再到 7。',
  task:'更新库存',brief:'原有 12 个杯子。先补货 5 个，再用掉 4 个。补全两次更新，输出最终库存。',format:'无需输入。输出一个整数。请用 stock 记录每一次变化。',
  start:'int stock = 12;\n// 先补货 5 个\n// 再用掉 4 个\nSystem.out.println(stock);',
  solve:'int stock = 12;\nstock = stock + 5;\nstock = stock - 4;\nSystem.out.println(stock);',
  tests:[['','13','补货后再扣减']],
  hints:['以 // 开头的内容是注释，不会执行。把两句操作分别写在对应注释下面。','每次更新都用原来的 stock 参与运算，不要重复声明 int。','依次写入 stock = stock + 5; 和 stock = stock - 4;。'],
  review:['int x = 2; 执行 x = x + x; 后再执行 x = x + 1;，最终 x 是多少？',['3','4','5'],2,'第一次写回 4，第二次读取更新后的 4，再加 1 得到 5。']
}),
unit({
  ch:2,id:'2.1',title:'从输入中读取数字',short:'读取输入',time:18,
  goal:'用 Scanner 按顺序读入两个整数。',
  story:'不同顾客交的钱不同。用输入保存每一笔交易的数据，就可以让同一段代码处理不同的订单。',
  example:['int drinks = in.nextInt();\nint snacks = in.nextInt();\nSystem.out.println(drinks + snacks);','3 5','8'],
  points:[
    ['import','引入 Scanner','import 告诉 Java 要使用 java.util 中的 Scanner。它能把输入文本读成整数等不同类型。'],
    ['Scanner in','把输入交给读取器','System.in 表示标准输入。new Scanner(System.in) 创建一个读取器，程序里用名字 in 调用它。运行前可以在“输入”区填好数据。'],
    ['int drinks','每读一次向后走一步','第一次 nextInt() 取到 3，第二次取到 5。默认可以用空格或换行分隔整数。输入不足时，读取就会失败。']
  ],
  predict:['如果输入改成 2 7，snacks 保存什么？',['2','7','9'],1,'第二次读取取得第二个整数 7，两个数的和才是 9。'],
  experiment:'把运行输入改成两行数字。再试试只填一个数，看是哪一行还需要第二个数。',
  task:'计算找零',brief:'先读顾客支付的金额 paid，再读订单价格 price。输出应该找回的金额。',format:'两个整数，满足 0 ≤ price ≤ paid ≤ 10000，单位为元。只输出找零数值。',
  start:'int paid = in.nextInt();\nint price = in.nextInt();\n// 把两个金额相减\nSystem.out.println(paid);',
  solve:'int paid = in.nextInt();\nint price = in.nextInt();\nSystem.out.println(paid - price);',
  tests:[['50 32','18','一般找零'],['20 20','0','刚好付清'],['100 1','99','价格很低'],['9 0','9','价格为零']],
  hints:['顺序是“支付、价格”，不需要打印任何输入提示语。','找零是顾客多交的部分，用支付金额减去订单价格。','把输出括号中的 paid 改为 paid - price。'],
  review:['输入是 5 8，先读 a，再读 b。输出 b - a 会得到什么？',['3','-3','13'],0,'先读到的 5 属于 a，8 属于 b。减法使用表达式里写出的顺序。']
}),
unit({
  ch:2,id:'2.2',title:'把价格写成表达式',short:'运算顺序',time:14,
  goal:'区分一次性费用与每件都要计算的费用。',
  story:'两杯饮品每杯 9 元，整单还要加 3 元配送费。代码里用 * 表示乘法。先乘再加，就能让配送费只算一次。',
  example:['int cups = in.nextInt();\nint total = cups * 9 + 3;\nSystem.out.println(total);','2','21'],
  points:[
    ['int cups','明确会变化的数据','杯数由输入决定。价格 9 和整单配送费 3 在这个例子里保持不变。'],
    ['int total','先乘除，后加减','cups * 9 先得出饮品价格，再加 3。如果写成 cups * (9 + 3)，就会给每一杯都算配送费。']
  ],
  predict:['3 杯，每杯 9 元，整单配送费 3 元，共多少钱？',['30','36','27'],0,'3 × 9 + 3 = 30。这里配送费只加一次。'],
  experiment:'把算式改成 cups * (9 + 3)，比较输入 1 和 2 时两种写法的结果。',
  task:'每份都要加料',brief:'单份饮品 8 元，每份都要加 2 元配料费。输入份数，输出全部饮品的总价。',format:'一个 1 到 100 的整数。输出总价，单位为元，不带单位文字。',
  start:'int count = in.nextInt();\nint total = count * 8 + 2;\nSystem.out.println(total);',
  solve:'int count = in.nextInt();\nint total = count * (8 + 2);\nSystem.out.println(total);',
  tests:[['3','30','三份都加料'],['1','10','仅有一份'],['2','20','第二份配料费'],['100','1000','大量订单']],
  hints:['先算一份的完整价格，再乘份数。','不加括号时，只有 8 参与乘法。','试试 count * (8 + 2)。'],
  review:['若每件 5 元，整单优惠 2 元，买 n 件的应付金额怎么写？',['n * (5 - 2)','n * 5 - 2','n + 5 - 2'],1,'优惠只发生一次，先乘出原价再减 2。']
}),
unit({
  ch:2,id:'2.3',title:'整除和余数',short:'除法与取余',time:16,
  goal:'用 / 求完整组数，用 % 求没有分完的数量。',
  story:'把 17 个面包每 5 个装成一袋。可以装满 3 袋，还剩 2 个。整数除法和取余刚好能回答这两个问题。',
  example:['int bread = in.nextInt();\nint bags = bread / 5;\nint left = bread % 5;\nSystem.out.println(bags);\nSystem.out.println(left);','17','3\n2'],
  points:[
    ['int bags','两个整数相除','当 / 两边都是 int 时，结果向 0 截断。17 / 5 得到 3，不能表示成 3.4 个完整袋子。'],
    ['int left','求余数','17 % 5 得到 2。可以用 3 × 5 + 2 = 17 核对。这里除数必须非零。']
  ],
  predict:['bread 是 4 时，bags 和 left 分别是多少？',['1 和 0','0 和 4','4 和 0'],1,'4 个装不满一袋，全部留下。'],
  experiment:'试试 10 和 11，看看什么时候余数回到 0。',
  task:'把饼干装盒',brief:'每 6 块饼干装满一盒。第一行输出能装满几盒，第二行输出还剩几块。',format:'输入一个 0 到 10000 的整数。按顺序输出两个整数，各占一行。',
  start:'int cookies = in.nextInt();\nint boxes = 0;\nint left = 0;\nSystem.out.println(boxes);\nSystem.out.println(left);',
  solve:'int cookies = in.nextInt();\nint boxes = cookies / 6;\nint left = cookies % 6;\nSystem.out.println(boxes);\nSystem.out.println(left);',
  tests:[['20','3\n2','有剩余'],['6','1\n0','刚好一盒'],['5','0\n5','不足一盒'],['0','0\n0','没有饼干']],
  hints:['先分清题目要求的是装满的盒数，还是要用到的总盒数。','完整盒数用 /，剩余数用 %。','分别写成 cookies / 6 和 cookies % 6。'],
  review:['有 14 件物品，每包 4 件。哪个表达式得到剩下的 2 件？',['14 / 4','14 % 4','14 - 4'],1,'14 = 3 × 4 + 2，余数是 2。']
}),
unit({
  ch:3,id:'3.1',title:'让程序做一次选择',short:'条件分支',time:17,
  goal:'用 if 和 else 分开处理两种情况。',
  story:'库存够就出售，不够就提醒补货。Java 会先判断一个条件，再决定这次执行哪一段代码。',
  example:['int stock = in.nextInt();\nif (stock >= 3) {\n    System.out.println("可以下单");\n} else {\n    System.out.println("库存不足");\n}','3','可以下单'],
  points:[
    ['if (','比较会得到布尔值','>= 读作“大于或等于”。比较结果只有 true 和 false 两种，分别表示真和假。判断相等要写 ==，一个 = 是赋值。'],
    ['可以下单','条件为真','正好剩 3 件，也够卖 3 件。条件成立时执行第一组花括号中的代码。'],
    ['else','条件为假','当 stock 小于 3 时，程序会跳过第一个分支，执行 else 后面的内容。一次只走其中一条路。']
  ],
  predict:['输入 3，会打印什么？',['库存不足','可以下单','两句都会打印'],1,'3 >= 3 成立，第一条分支执行后跳过 else。'],
  experiment:'把 >= 改为 >，再输入 3。只换一个符号就会改变临界值的归属。',
  task:'满额免运费',brief:'订单满 30 元免运费，否则运费为 5 元。根据订单金额输出运费。',format:'输入 0 到 1000 的整数金额。只输出运费金额，不要输出订单总价。',
  start:'int price = in.nextInt();\nif (price > 30) {\n    System.out.println(0);\n} else {\n    System.out.println(5);\n}',
  solve:'int price = in.nextInt();\nif (price >= 30) {\n    System.out.println(0);\n} else {\n    System.out.println(5);\n}',
  tests:[['30','0','刚好满 30 元'],['29','5','少 1 元'],['31','0','多 1 元'],['0','5','金额为零']],
  hints:['“满 30 元”包括 30 元本身。','观察 price 恰好是 30 时，程序走进了哪个分支。','把 price > 30 改为 price >= 30。'],
  review:['“超过 18 岁”应该写成哪个判断？',['age > 18','age >= 18','age == 18'],0,'超过不包括相等。18 岁本身不满足这个条件。']
}),
unit({
  ch:3,id:'3.2',title:'同时满足两个条件',short:'逻辑运算',time:18,
  goal:'用 &&、|| 和 ! 组合判断。',
  story:'一张优惠券可能同时要求会员身份和订单金额达标。先把每个要求写成一个判断，再决定它们之间是“并且”还是“或者”。',
  example:['int member = in.nextInt();\nint amount = in.nextInt();\nboolean ok = member == 1 && amount >= 20;\nSystem.out.println(ok);','1 18','false'],
  points:[
    ['int member','把数据和判断分开','这里用 1 表示会员，0 表示非会员。member == 1 判断是否是会员，得到 boolean 类型的值。'],
    ['boolean ok','两个条件都为真','&& 要求左右都为 true。左边为 false 时，右边无需再算。|| 只要求至少一个条件为真。'],
    ['println','反过来问','输出 ok 可以直接看到 true 或 false。!ok 会把真变假、假变真，表示“不满足条件”。']
  ],
  predict:['输入 1 18，ok 是什么？',['true','false','18'],1,'会员条件满足，但金额不足 20。两个条件必须同时成立。'],
  experiment:'保持输入不变，将 && 改成 ||。再把输出的 ok 改为 !ok，看结果如何反转。',
  task:'判断能否领券',brief:'只有会员且订单金额至少为 50 元，才可以领取优惠券。符合时输出 true，否则输出 false。',format:'先输入会员标记 0 或 1，再输入 0 到 1000 的整数金额。',
  start:'int member = in.nextInt();\nint amount = in.nextInt();\nboolean eligible = member == 1 || amount >= 50;\nSystem.out.println(eligible);',
  solve:'int member = in.nextInt();\nint amount = in.nextInt();\nboolean eligible = member == 1 && amount >= 50;\nSystem.out.println(eligible);',
  tests:[['0 90','false','金额足够但不是会员'],['1 49','false','会员但不足 50'],['1 50','true','会员刚好达标'],['0 0','false','两个条件均不满足']],
  hints:['把“只有会员且金额足够”分成两次比较。','分别看非会员大额订单、会员小额订单，两者都应失败。','连接两个条件的应当是 &&。'],
  review:['a 为 true，b 为 false，表达式 a || b 的结果是什么？',['false','true','不能确定'],1,'|| 的左边已经为真，所以整个表达式为真。']
}),
unit({
  ch:3,id:'3.3',title:'按顺序筛选多个分支',short:'多路判断',time:18,
  goal:'划分互不遗漏的区间，理解第一个命中分支。',
  story:'配送距离分近、中、远三档。按从近到远的顺序检查上限，前面已经处理过的距离无须在下一档重复判断。',
  example:['int km = in.nextInt();\nif (km <= 3) {\n    System.out.println("近");\n} else if (km <= 8) {\n    System.out.println("中");\n} else {\n    System.out.println("远");\n}','5','中'],
  points:[
    ['if (km <= 3','先排除第一档','小于或等于 3 的距离在第一个分支处理，随后整条判断链结束。'],
    ['else if','只检查剩余情况','能走到这里，说明 km 已经大于 3。再判断 km <= 8，就得到大于 3 且不超过 8 的区间。'],
    ['} else {','接住最后一档','剩余的距离都大于 8。else 不需要条件，也不再出现额外的比较。']
  ],
  predict:['输入 3 时，虽然 3 也小于 8，会输出什么？',['近','中','先近再中'],0,'if 和 else if 组成一条链，第一处条件成立后就跳过其余部分。'],
  experiment:'把第一个条件换成 km <= 8，再输入 5。第二档还有机会被选中吗？',
  task:'给积分分级',brief:'积分达到 100 输出 A，达到 60 但不足 100 输出 B，其余输出 C。整理判断顺序。',format:'输入 0 到 1000 的整数。输出一个大写英文字母。',
  start:'int score = in.nextInt();\nif (score >= 60) {\n    System.out.println("B");\n} else if (score >= 100) {\n    System.out.println("A");\n} else {\n    System.out.println("C");\n}',
  solve:'int score = in.nextInt();\nif (score >= 100) {\n    System.out.println("A");\n} else if (score >= 60) {\n    System.out.println("B");\n} else {\n    System.out.println("C");\n}',
  tests:[['105','A','最高等级'],['100','A','刚好 100'],['99','B','低于 100'],['60','B','刚好 60'],['59','C','低于 60']],
  hints:['用 105 在脑中走一遍原程序。第一个满足的条件是什么？','先判断最高的门槛，避免较宽的范围提前接住高分。','第一段判断 >= 100 并输出 A，第二段判断 >= 60 并输出 B。'],
  review:['从小到大判断 x < 10、x < 20，其余走 else。x = 10 会进入哪里？',['第一段','第二段','else'],1,'10 < 10 不成立，10 < 20 成立。']
}),
unit({
  ch:4,id:'4.1',title:'循环什么时候停',short:'while 循环',time:20,
  goal:'辨认循环的起点、条件和更新。',
  story:'订单排队屏需要依次叫出 1、2、3 号。只写一次输出语句，让程序在条件成立时重复执行它。',
  example:['int n = in.nextInt();\nint i = 1;\nwhile (i <= n) {\n    System.out.println(i);\n    i++;\n}','3','1\n2\n3'],
  points:[
    ['int i','从哪里开始','i 是当前号码，初值为 1。循环之前的初始化只做一次。'],
    ['while','每一轮之前先检查','i <= n 为真就执行花括号内的代码，为假则离开循环。第一次就为假时，循环一次也不执行。'],
    ['i++;','改变下一次的条件','这里 i++ 让 i 加 1。执行完回到 while 再判断。如果遗漏更新，就可能一直重复同一轮。']
  ],
  predict:['第 3 号叫完后，退出循环时 i 是几？',['2','3','4'],2,'输出 3 后仍然会执行 i++，下一次检查 4 <= 3 为假才退出。'],
  experiment:'把输入改成 0。此时 i 从 1 开始，第一次判断就失败，输出为空。',
  task:'写一个倒计时',brief:'从 n 开始逐行输出到 1，最后单独输出“出发”。n 为 0 时直接输出“出发”。',format:'输入一个 0 到 20 的整数。每个值单独占一行。',
  start:'int n = in.nextInt();\nwhile (n > 1) {\n    System.out.println(n);\n    n--;\n}\nSystem.out.println("出发");',
  solve:'int n = in.nextInt();\nwhile (n > 0) {\n    System.out.println(n);\n    n--;\n}\nSystem.out.println("出发");',
  tests:[['3','3\n2\n1\n出发','完整倒计时'],['1','1\n出发','只需一轮'],['0','出发','零次循环'],['5','5\n4\n3\n2\n1\n出发','多次更新']],
  hints:['n-- 每一轮让 n 减 1。观察 n 变成 1 时还应不应该输出。','1 是需要打印的最后一个数，0 才应该停止。','可以使用 n > 0 或 n >= 1。'],
  review:['while 的条件第一次检查就是 false，循环体会执行几次？',['一次','零次','一直执行'],1,'while 先检查条件，再决定是否进入循环体。']
}),
unit({
  ch:4,id:'4.2',title:'从 1 加到 n',short:'循环累加',time:20,
  goal:'用一个变量保存累计值，找出少算一次的原因。',
  story:'小店前三天分别收到 2、4、6 笔订单。想知道总数，只要记住到目前为止的和，再把下一天的数字加进去。',
  example:['int n = in.nextInt();\nint sum = 0;\nint i = 1;\nwhile (i <= n) {\n    sum += 2 * i;\n    i++;\n}\nSystem.out.println(sum);','3','12'],
  points:[
    ['int sum','在循环外准备总数','sum 记录已经加过的数。从 0 开始，不改变第一项的值。如果每一轮都重新设为 0，就会忘掉前几轮。'],
    ['sum +=','把这一项加入总数','sum += 2 * i 在这里相当于 sum = sum + 2 * i。i 为 1、2、3 时，依次加入 2、4、6。'],
    ['while','确定最后一项','i <= n 包含 i 和 n 相等的那一轮。到 i 变成 n + 1 才退出。点回放观察最后一次判断。']
  ],
  predict:['n = 3，刚刚完成第 2 次累加，sum 是多少？',['4','6','12'],1,'第一轮加入 2，第二轮加入 4，此时合计 6。12 是第三轮结束后的结果。'],
  experiment:'把 2 * i 改成 i，输入仍为 3。每轮依次加入 1、2、3，最后会得到 6。',
  task:'修复漏掉的最后一项',brief:'输入非负整数 n，求 1 到 n 的整数和，包含 n 本身。n 为 0 时输出 0。请修复右侧代码。',format:'输入一个 0 到 1000 的整数。输出一个整数。',note:'1 + 2 + 3 + 4 = 10',
  start:'int n = in.nextInt();\nint sum = 0;\nint i = 1;\n\nwhile (i < n) {\n    sum += i;\n    i++;\n}\nSystem.out.println(sum);',
  solve:'int n = in.nextInt();\nint sum = 0;\nint i = 1;\n\nwhile (i <= n) {\n    sum += i;\n    i++;\n}\nSystem.out.println(sum);',
  tests:[['4','10','检查最后一项'],['0','0','空区间'],['1','1','只有一个数'],['10','55','多轮累加']],
  hints:['先试 n = 1。只需要加一次，为什么程序直接输出了 0？','回放到 i 与 n 相等的那一步。观察程序接下来是执行累加，还是跳出循环。','把循环条件从 i < n 改为 i <= n，让最后一项也能进入循环体。'],
  review:['i 从 0 开始，每轮执行 i++。条件为 i < 4 时会进入循环体几次？',['3 次','4 次','5 次'],1,'起点换成了 0。i 依次取 0、1、2、3，共 4 次，不能机械地把所有 < 都改成 <=。']
}),
unit({
  ch:4,id:'4.3',title:'用 for 处理一批数据',short:'for 与计数',time:22,
  goal:'重复读取 n 个数，只在条件满足时增加计数。',
  story:'想知道几笔订单使用了优惠，需要逐个查看金额。已知订单数量时，for 能把起点、条件和更新集中写在一行。',
  example:['int n = in.nextInt();\nint count = 0;\nfor (int i = 0; i < n; i++) {\n    int price = in.nextInt();\n    if (price >= 30) {\n        count++;\n    }\n}\nSystem.out.println(count);','3 30 12 45','2'],
  points:[
    ['for (','拆开 for 的三部分','int i = 0 只做一次。每轮先看 i < n，循环体完成后执行 i++。i 从 0 到 n − 1，恰好 n 轮。'],
    ['int price','每轮读下一个数','n 表示后面有多少笔订单。读取金额要放在循环体里，才能每轮前进一个位置。price 只在这次循环体内可用。'],
    ['count++;','区分轮数和命中数','每看一笔都要推进 i，但只有达到门槛的订单才让 count 增加 1。count 在循环结束后仍然可用。']
  ],
  predict:['输入 3 30 12 45，最后 count 等于几？',['1','2','3'],1,'30 和 45 达到门槛。开头的 3 只是订单数量，不计入金额。'],
  experiment:'把门槛提高到 40，再看哪一笔仍让 count 增加。',
  task:'统计达标人数',brief:'先读人数 n，再读 n 个分数。统计分数至少为 60 的人数。',format:'0 ≤ n ≤ 100，后面恰有 n 个 0 到 100 的整数。输出达标人数。',
  start:'int n = in.nextInt();\nint count = 0;\nfor (int i = 0; i < n; i++) {\n    int score = in.nextInt();\n    // 达标时才增加 count\n}\nSystem.out.println(count);',
  solve:'int n = in.nextInt();\nint count = 0;\nfor (int i = 0; i < n; i++) {\n    int score = in.nextInt();\n    if (score >= 60) {\n        count++;\n    }\n}\nSystem.out.println(count);',
  tests:[['4 59 60 85 10','2','及格线与普通分数'],['0','0','没有学生'],['3 60 60 60','3','全部刚好达标'],['2 0 59','0','无人达标']],
  hints:['每轮已经读好了一个 score，只需要补充筛选逻辑。','分数等于 60 时也应该计入。','在循环体中加入 if (score >= 60) { count++; }。'],
  review:['想在循环结束后输出总人数，保存总数的变量应该在哪里声明？',['循环体内','循环之前','if 的花括号内'],1,'在循环外声明，总数才能跨轮次保存，并且可以在循环结束后读取。']
}),
unit({
  ch:4,id:'A',title:'自助收银台',short:'阶段项目',time:35,
  goal:'把读入、累加和优惠规则组合成一个可测试的程序。',
  story:'一笔订单有多件商品。我们先读数量，再逐个读取价格算出合计，最后只对整笔订单结算一次。先研究一个收配送费的例程。',
  example:['int n = in.nextInt();\nint total = 0;\nfor (int i = 0; i < n; i++) {\n    total += in.nextInt();\n}\nint due = total;\nif (total < 30) {\n    due += 5;\n}\nSystem.out.println(due);','2 10 14','29'],
  points:[
    ['total +=','第一步，汇总商品','每次读取一个整数，并加入 total。输入中的第一个值只代表件数。'],
    ['int due','第二步，保留原价','把原价复制给 due。之后修改 due，不会改变 int 类型的 total。'],
    ['if (total','第三步，整单结算','满额条件要用最终总价判断。把这一步放在循环外，整单只会收一次配送费。']
  ],
  predict:['如果输入 2 10 20，最后应付多少？',['30','35','40'],0,'原价恰好是 30，不满足 total < 30，因此不额外收费。'],
  experiment:'把两件商品价格交换，结果应当保持不变。试着解释为什么。',
  task:'独立完成满减结算',brief:'先读商品件数 n，再读 n 个价格。整单满 100 元减 10 元一次。第一行输出原价，第二行输出应付金额。',format:'0 ≤ n ≤ 100，每件商品为 0 到 1000 的整数元。没有商品时两行均输出 0。',note:'20 + 50 + 40 = 110，优惠后为 100',
  start:'int n = in.nextInt();\n// 1. 逐个读取价格，计算原价\n\n// 2. 对整笔订单判断一次优惠\n\n// 3. 分两行输出原价和应付金额',
  solve:'int n = in.nextInt();\nint total = 0;\nfor (int i = 0; i < n; i++) {\n    total += in.nextInt();\n}\nint due = total;\nif (total >= 100) {\n    due -= 10;\n}\nSystem.out.println(total);\nSystem.out.println(due);',
  tests:[['3 20 50 40','110\n100','多件商品'],['0','0\n0','空购物车'],['1 99','99\n99','不满门槛'],['2 55 45','100\n90','刚好达标'],['3 100 100 100','300\n290','整单只减一次']],
  hints:['先完成原价计算，确认第一行正确，再做第二行。回看 4.3 的循环读取和 4.2 的累加。','用两个变量 total 和 due 保留原价与实付。判断写在循环外。','先令 int due = total; 再写 if (total >= 100) { due -= 10; }。最后使用两句 println。'],
  review:['如果把满减逻辑放进循环里，每轮都用累计总价判断，会有什么风险？',['优惠可能重复计算','读不到第一件商品','一定会编译失败'],0,'总价一旦过了门槛，后面几轮也可能继续满足条件。整单只减一次的规则应在汇总后执行。']
}),...extension
]
for(const item of course)item.time+=minutesFor(item.id)

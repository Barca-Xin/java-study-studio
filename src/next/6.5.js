import {unit,C,W,L,P,T,D,J} from './shared.js'

export default unit(
['6.5','同名变量会互相影响吗','调用栈与重载',38,'沿着调用栈追踪每次调用的局部变量，解释 Java 的值传递和编译器选择重载的依据。'],
[
C('两张订单都叫 amount，会冲突吗',
'main 里有一个名叫 amount 的变量，调用方法时，方法签名里也写着 amount。刚开始读代码很容易觉得这两个名字连接在一起，里面一改，外面也变。|请回到“变量在哪一对花括号里有效”这个问题。参数和局部变量各自属于一次方法调用。main 的 amount 与另一方法的形参 amount 分别存放一个值。传进来的是调用当时算出的值，方法拿到自己的那一份。|在下面三个时刻之间切换。外面的 80 在等待期间仍然存在，只是程序暂时在另一个方法里工作。',D('当前调用中的值',['调用前','int amount = 80;\nint y = addFee(amount);','main 里为 80','先计算实参，准备把值 80 交给方法。'],['方法内部','static int addFee(int amount) {\n    amount += 5;\n    return amount;\n}','addFee 里为 85','内部参数收到 80，再把自己那份变为 85。'],['返回以后','System.out.println(amount);\nSystem.out.println(y);','80 和 85','main 用 y 接住新结果，原来的 amount 没有被赋值。']),
'如果调用时只写 addFee(amount); 而不接收返回值，外面的 amount 是多少？','80','方法会正常计算并返回，但没有语句把返回值写回 main 的 amount。','85','85 是内部参数更新的结果。找到 main 中的那条语句，是否存在 amount = ... 的写入？','两个名字相同，所以无法编译','两个声明属于不同的方法作用域。把内部形参改名为 x，调用的含义仍然一样。','你把原价 80 抄给同事。他在自己的纸上加了 5。如果你没有拿回结果替换自己的那张纸，原价记录会变吗？'),
W('调用栈记录谁在等谁',
'main 调用 order，order 又调用 doubleIt。电脑需要记住每一次调用的局部变量，以及结束后回到哪一行。这份记录常叫作一个~栈帧~。几个尚未结束的调用叠在一起，就是~调用栈~。|最后进入的方法最先完成。最里面的 doubleIt 返回后，order 才能继续计算。order 返回后，main 才能接着打印。各层可以同时拥有自己的 n。|把返回值写在每次调用的旁边，再把它带回上一层。请注意两层的 +1 分别发生在什么时候。',
'static int doubleIt(int n) {\n    return n * 2;\n}\nstatic int order(int n) {\n    return doubleIt(n + 1) + 1;\n}\n// main 中\nint x = order(3);',
'doubleIt 收到的 n、它交回的值、order 交回的值各是多少？分三行写。','4\n8\n9','先算 3 + 1，将 4 交给 doubleIt。内层返回 8，外层再加 1 得到 9。','先看 doubleIt 括号里面的加法，它发生在调用之前。括号外的加法要等到返回之后。','在纸上写 order(3) → doubleIt(4)。然后从右边开始往回填答案，每遇到一个等待的运算再完成它。'),
L('保存调用结果，保留原来的数',
'一个方法把收到的积分翻倍。现在要求先打印顾客原来的积分，再打印奖励后的积分。下面的方法可以正确返回结果，但 main 忘了接住。|请修改 main 里面的那一行，保留 base，使用另一个变量保存返回值。试试将局部变量名字写成一样的情况，看看 two 方法里给 base 赋值能不能直接改掉外面那份。',
`int base = in.nextInt();
⟦two(base);
int reward = base;¦int reward = two(base);⟧
System.out.println(base);
System.out.println(reward);`,[['8','8\n16'],['0','0\n0'],['37','37\n74']],
'把调用写到新变量赋值号的右边，外面的 base 不参与接收。','同一笔数据就有了原始值和奖励值。下一步我们换成数组，看看“复制值”在引用上意味着什么。',J('Scanner in = new Scanner(System.in);\n__EDIT__','static int two(int base) {\n    base *= 2;\n    return base;\n}')),
C('数组也是按值传递，为什么能改到外面',
'Java 调用方法时总是按值传递。对 int，复制的是那个整数。对 int[]，变量中保存的是一个引用，复制的也是这个引用。传进去以后有两个变量，但它们起初能找到同一组元素。|访问 ~a[0]~ 是沿着引用去修改数组内部的格子。给 ~a~ 重新赋一个新数组，则只改了方法里那份引用指向哪里。外面那份引用依然指向原数组。|下面两次实验独立执行，外面都先有 ~int[] items = {5};~。比较两种方法的赋值号左边究竟是谁。',
P('static void change(int[] a) {\n    a[0] = 9;\n}','static void change(int[] a) {\n    a = new int[]{9};\n}',['沿引用修改格子','让参数改指向']),
'调用 change(items) 后再读 items[0]，左边和右边各得到什么？','左边 9，右边 5','左边修改了两份引用共同找到的元素。右边只把局部形参改成了一个新引用。','都是 9','右边重新赋值的变量叫 a，外面叫 items 的变量有没有执行重新赋值？','都是 5','左边的 a[0] 选中了原数组的真实位置。两个引用原来是否指向同一组格子？','把同一间仓库的地址抄两份。用其中一份地址去仓库换掉物品，另一位也能看见。只在自己的地址纸上改成另一间仓库，原来的仓库不会跟着变。'),
W('同一个方法名，编译器怎样选择',
'一个程序既想算整数商品件数的两倍，也想算小数重量的两倍。可以在同一个类里定义两个名叫 twice 的方法，只要它们的参数类型列表不同。这叫方法~重载~。|比较参数列表时要看数量、类型以及排列顺序。只改参数名字不能构成重载，只改返回类型也不行。编译器根据调用处能够确定的参数类型，寻找适用并且更具体的方法。|在下面的例子里，两次调用都有完全匹配的版本。一个是 3，另一个是 3.0。数学上同样的量，写成的 Java 类型不同。',
'static int twice(int x) { return x * 2; }\nstatic double twice(double x) { return x * 2; }\n// main 中\nSystem.out.println(twice(3));\nSystem.out.println(twice(3.0));',
'分别写出两行打印结果。','6\n6.0','3 匹配 int 版本，3.0 匹配 double 版本。两行显示形式不同。','观察字面量有没有小数点。第二个方法的返回值类型是 double，println 会保留 .0。','在 3 旁边写 int，在 3.0 旁边写 double。把标签和形参类型配对，再看每个方法左边写了什么返回类型。'),
C('同名并不总是允许的',
'同一个类里的两个方法，若名称和参数列表相同，Java 无法仅靠返回类型区别调用。试想只写一句 ~read(3);~，连赋值目标都没有，编译器就没有办法根据接收者来区分。|同一方法内部也不能在仍然有效的局部变量作用域里，再声明一个同名局部变量。相反，两个先后结束、互不重叠的 for 循环可以各自声明自己的 i。|先在纸上划出每一对花括号。一个变量能否使用，要看声明处与使用处之间的范围关系。',
P('static int fee(int a) { return 5; }\nstatic int fee(int a, int b) {\n    return a + b;\n}','static int fee(int a) { return 5; }\nstatic double fee(int b) {\n    return 5.0;\n}',['参数个数不同','只改名字和返回类型']),
'两个版本并列写在同一个类里，哪边能通过编译？','左边','调用 fee(8) 和 fee(8, 2) 足以分别选定一个方法。右边两者都是 fee(int)。','右边','右边两个方法虽然交回的类型不同，但调用 fee(8) 时形参列表并没有区别。','只要方法名相同就都不行','Java 允许重载。先区分“只同名”和“同名且参数类型列表也一样”。','删掉参数变量名，只保留方法名和括号里的类型。左边变成 fee(int) 与 fee(int,int)，再对右边做同样的事。'),
L('写一个重载，避免把规则复制两遍',
'门店有两种结算入口。普通结算只传原价，默认优惠 5 元。活动结算传入原价和优惠额。两种情况下，应付都不能低于零。|下面只需要给单参数版本补一行。它可以把默认优惠作为第二个参数，交给已有的双参数版本。这样以后修改最低应付规则，只用改一个地方。',
`static int pay(int price, int cut) {
    if (price < cut) return 0;
    return price - cut;
}
static int pay(int price) {
    ⟦return price;¦return pay(price, 5);⟧
}`,[['12','7\n10'],['4','0\n2'],['0','0\n0']],
'写出带两个实参的调用。第一个是本次收到的 price，第二个是默认的 5，再把结果 return 出去。','由于调用时交了两个参数，程序会进入双参数版本。如果误写成 pay(price)，就会再次进入自身。',J('int price = in.nextInt();\nSystem.out.println(pay(price));\nSystem.out.println(pay(price, 2));','__EDIT__'),'编辑同名方法，主程序已给出')
],
['给方法传入 int 和 int[]，两者的复制规则有什么相同点？为什么执行现象可能不同？','复制的都是变量当前保存的值。整数副本彼此独立，数组引用副本最初能访问同一组元素，所以改元素会被外部看到。',['能按相反顺序追踪方法返回','会区分修改对象与给引用重新赋值','能用参数列表解释重载'],
[['形参名必须跟实参的名字一致吗？','不需要。Java 按位置传递求得的值。外面可能是表达式 3 + 5，里面可以叫 amount。'],['如果方法名和参数类型都一样，写在另一个类里呢？','不同类可以各自定义同名方法。调用时还要看通过哪个类或哪个对象发起调用。后面会结合继承讨论重写。']]],
[J(`int x = in.nextInt();
int[] box = {x};
int result = adjust(x, box);
System.out.println(x);
System.out.println(box[0]);
System.out.println(result);`,`static int plus(int n) {
    return n + 2;
}
static int adjust(int n, int[] a) {
    n = plus(n);
    a[0] = n;
    a = new int[]{99};
    return a[0];
}`),'5','5\n7\n99',
[['int result','追踪谁在等结果','main 等待 adjust，adjust 又要等 plus。回放能看到多层方法调用。'],['a[0] = n','修改共同的格子','这里 a 与外面的 box 还是同一个数组的引用。'],['a = new','只改变内部指向','重新指向新数组后，a[0] 和 box[0] 的值不同。']],
['输入 1 时，程序输出的第二行是什么？',['1','3','99'],1,'box 的第一格先被设置为 1 + 2。a 后来重新指向 99 所在的数组，不影响 box。'],'把 a = new int[]{99}; 改成 a[0] = 99;，比较后两行输出。'],
['补全两种 add 方法。一个接收原数和增量，返回相加结果。只给一个参数时默认增加 1。再写 update，让它把数组首项直接增加指定值。','输入 x 和 delta，绝对值均小于 10000。主程序依次输出默认增加的结果、指定增加的结果、数组首项和原来的 x。',
J(`int x = in.nextInt();
int delta = in.nextInt();
int[] box = {x};
System.out.println(add(x));
System.out.println(add(x, delta));
update(box, delta);
System.out.println(box[0]);
System.out.println(x);`,`static int add(int n, int delta) {
    return ⟦n¦n + delta⟧;
}
static int add(int n) {
    return ⟦n¦add(n, 1)⟧;
}
static void update(int[] a, int delta) {
    ⟦// 写回数组首项¦a[0] = add(a[0], delta);⟧
}`),
[['7 4','8\n11\n11\n7','默认和指定增量'],['0 0','1\n0\n0\n0','增量为零'],['-5 2','-4\n-3\n-3\n-5','负起点'],['5 -9','6\n-4\n-4\n5','负增量']],
['先让双参数版本返回 n + delta，再复用它。','单参数版本应该调用 add(n, 1)。','update 要给 a[0] 赋值，不要给 a 换新数组。'],
['已有 int test(int x)，哪一个可以作为另一个同名方法？',['double test(int a)','int test(double x)','int test(int y)'],1,'只有第二项改变了形参的类型。'] ]
)

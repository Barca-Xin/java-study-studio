import {unit,C,W,L,P,T,D,J} from './shared.js'

export default unit(
['8.1','顾客买几件，清单就有几行','List 与泛型',40,'用 ArrayList 保存数量事先不确定的记录，正确读取、更新与删除，并理解尖括号和包装类型。'],
[
C('为什么要换一种容器',
'上一章的购物车只保存一件商品。如果今天一位顾客加了两件，下一位加了十七件，你可以预留一个很大的数组，但还得记住已经占用多少格。删除中间的一项时，后面的记录可能需要整体往前移动。|~List~ 描述一种有顺序、可按位置读取、允许重复的列表。~ArrayList~ 是实现这套操作的一种具体类。先理解谁负责给出规则、谁负责真的存放数据，后面会用接口再解释这段关系。|这里创建的是可增删的 ArrayList。选一个操作，看看 size 数的是实际记录数，还是预留空间。',
D('当前有效记录',['空清单','List<String> x = new ArrayList<>();','0 项','一开始还没有加入任何商品。'],['加入两次','x.add("TEA");\nx.add("TEA");','TEA, TEA','两次加入都会保留，允许重复。'],['删掉第一行','x.remove(0);','TEA','剩下的一条成为新的第 0 行。']),
'如果使用 new ArrayList<>(100) 预先准备容量，尚未 add，size() 是几？','0','容量为以后添加元素准备空间，size 只数实际加入的元素。','100','这是预先告诉底层容器可能要用多少空间，不是已经加入的商品数。','1','创建了一个列表对象，和列表里面已经有一条记录是两件事。','预订一间有 100 个座位的会议室。还没有人签到时，签到表上有几个人？'),
C('把尖括号里的文字读出来',
'读 ~List<String> names = new ArrayList<>();~，左边说明 names 这个变量能引用一个列表，列表中按 String 类型存取元素。右边通过 new 创建具体的 ArrayList。空的尖括号表示这里让编译器从上下文推断元素类型。|这套把类型写在尖括号里的机制叫~泛型~。写明类型后，添加整数 12 到文字清单通常会在编译时被拦住。从里面取出的元素可以直接交给 String 变量，不需要临时猜它是什么类型。|完整程序顶部还需要导入 java.util.List 和 java.util.ArrayList。课堂会展示完整代码，先熟悉声明本身的读法。',P('List<String> names = new ArrayList<>();\nnames.add("12");\nString s = names.get(0);','List<String> names = new ArrayList<>();\nnames.add(12);',['加入一段文字','试图加入整数']),
'为什么右边这句不能通过编译？','列表要求 String，实参是整数','12 和 "12" 的显示可能相同，但它们是不同类型。泛型让这个错误在运行前被发现。','列表不能存数字字符','左边的 "12" 本身就是由数字字符组成的字符串，问题在传入的类型。','ArrayList 只能放一个元素','同一个可变列表可以多次 add。这里第一个添加动作就违反了哪条类型约定？','先看尖括号里的 String，再为 add 括号里面的内容贴上类型标签。两个标签能否直接对应？'),
W('四个常用动作各改了哪里',
'~add(value)~ 把新元素放到末尾，~get(i)~ 读取下标 i 的元素，~set(i, value)~ 替换已有位置，~remove(i)~ 移除指定位置。和数组一样，下标从 0 开始，最后一个下标是 ~size() - 1~。|要注意 set 只替换已经存在的元素。空列表上直接 set(0, ...) 会越界。删除中间一项以后，后面每项的下标会向前挪动一位。|请把下面每一次操作之后的清单写下来。不要按最早的下标去理解最后一次 get。',
'List<String> s = new ArrayList<>();\ns.add("A");\ns.add("B");\ns.add("C");\ns.set(1, "D");\ns.remove(0);\nSystem.out.println(s.get(0));\nSystem.out.println(s.size());',
'请分两行写出最终输出。','D\n2','替换以后是 A、D、C。删掉 A 后，D 向前移动为下标 0，列表还剩两项。','先执行替换再删除。set 并没有增加长度，remove 才使长度减一。','把三张便签放在一排。换掉第二张的文字，拿走第一张，再把剩下两张向左靠拢。'),
L('建立一份到店名单',
'输入 n 个姓名代号，有几个人就加几条。允许一个人先后到店两次。主程序会报告登记总数，并在非空时查询最后一条。|数组的 length 是字段，String 的 length() 是方法。这里改用列表的 size()。补全添加和最后一项的下标。数量为零时，只输出 0。',
`int n = in.nextInt();
List<String> names = new ArrayList<>();
for (int i = 0; i < n; i++) {
    String name = in.next();
    ⟦// 按顺序追加一条记录¦names.add(name);⟧
}
System.out.println(names.size());
if (!names.isEmpty()) System.out.println(names.get(⟦0¦names.size() - 1⟧));`,
[['3 A B A','3\nA'],['2 X Y','2\nY'],['0','0'],['1 007','1\n007']],
'add 每次只需要一个名字。若 size 是 2，最后的下标是 1。若 size 是 1，最后的下标是 0。','列表能保存重复值，也保留加入顺序。isEmpty 先保证最后一个下标确实存在。',J('Scanner in = new Scanner(System.in);\n__EDIT__','','','java.util.List java.util.ArrayList')),
C('为什么不是 List<int>',
'泛型的类型参数需要引用类型。~int~ 是基本类型，Java 为它提供了对应的包装类 ~Integer~。因此整数清单写 ~List<Integer>~。添加时可以写 list.add(7)，编译器会把 int 转为 Integer，这个过程叫自动装箱。|反过来，~int n = list.get(0);~ 会把 Integer 的数值取出，这叫自动拆箱。若拿到的引用是 null，就没有整数可以取出，拆箱会失败。本例约定所有数量都有效且非空。|比较两个包装对象的数值时，不要依赖 == 比较引用是否碰巧相同。可以用 equals，或者先确认非空并取出 int 值再比较。',
T(['要保存的值','基本类型','放进泛型时的类型'],['数量','int','Integer'],['大金额','long','Long'],['重量','double','Double'],['开关','boolean','Boolean']),
'你要保留每笔以分计价的 long 金额，列表应该怎样声明？','List<Long> amounts','Long 是 long 对应的包装类，可以作为类型参数。','List<long> amounts','小写 long 仍然是基本类型。泛型的尖括号需要哪一类类型？','List<Integer> amounts','Integer 虽然也表示整数，范围却只对应 int。它能否覆盖所有 long 金额？','把声明中的尖括号暂时读成“这里写对象类型”。再找出表格中和 long 在同行的名字。'),
W('同一个 remove，删的是下标还是数值',
'整数列表有一个特别容易踩的坑。List 有按位置删除的 ~remove(int index)~，还有按内容删除第一处匹配对象的 ~remove(Object value)~。这是之前学过的重载。|直接写 remove(1)，实参 1 是 int，因此删除下标 1 的元素。如果想删除数值 1，可以用 ~Integer.valueOf(1)~ 明确提供一个 Integer 对象，从而让这一次调用选择按值删除。|下面两段各自从 1、9、1 开始。用方括号和英文逗号打印整个列表时，Java 会在逗号之后放一个空格。',
P('a.remove(1);\nSystem.out.println(a);','a.remove(Integer.valueOf(1));\nSystem.out.println(a);',['传入 int','传入 Integer']),
'把两种列表的打印结果分行写在下面，保留方括号和逗号后的空格。','[1, 1]\n[9, 1]','左边删去下标 1 的 9。右边寻找数值 1，只删除最早匹配的那一项。','第一行在想“第几个”，第二行在想“哪个值”。同一个数字承担的含义不同。','给三件商品分别贴上位置标签 0、1、2，再给它们贴价格标签 1、9、1。拿掉位置 1 和拿掉第一个价格 1 会拿掉不同的商品。'),
L('连续删除时，别让元素从眼前滑过去',
'把清单中所有负数记录删除。若从左往右删，删掉下标 i 以后，原来 i + 1 的元素会移动到 i。循环再把 i 加 1，就可能漏掉刚刚移动过来的元素。|一种容易推演的做法是从末尾往前。删除当前位置只会移动它后面已经检查过的记录，尚未处理的前半段下标不变。本题练习这种方式。不要在增强 for 内随意改变列表长度。',`List<Integer> a = new ArrayList<>();
int n = in.nextInt();
for (int i = 0; i < n; i++) a.add(in.nextInt());
for (⟦int i = 0; i < a.size(); i++¦int i = a.size() - 1; i >= 0; i--⟧) {
    if (a.get(i) < 0) a.remove(i);
}
System.out.println(a);`,[['5 -3 -2 7 -1 0','[7, 0]'],['0','[]'],['3 -1 -1 -1','[]'],['2 2 2','[2, 2]']],
'最后一个位置是 size() - 1。只要 i 仍然非负就检查，然后用 i-- 向前走。','这个办法保证删除不会跳项。对于很长的 ArrayList，逐次移动可能比较慢，重建一份只含保留项的新列表也是一个选择。',J('Scanner in = new Scanner(System.in);\n__EDIT__','','','java.util.List java.util.ArrayList'))
],
['列表有三个数 4、8、4。如何表达“删第二项”和“删第一处数值 4”？','删除第二项用 remove(1)。删除数值 4 的第一处用 remove(Integer.valueOf(4))。要区分整数下标和包装对象。',['能选择数组或可变列表','会区分替换、追加与删除','能按类型判断整数列表的重载'],
[['为什么写 List<String> 而右边写 ArrayList？','左边只承诺使用列表共有的操作，右边选择一种具体实现。以后换成另一种 List 实现时，依赖这些共有操作的代码通常可以保持不变。'],['Arrays.asList 得到的列表能直接 add 吗？','Arrays.asList 返回固定大小的列表视图，不能依赖它增加或删除元素。需要可增删的独立容器时，可以写 new ArrayList<>(Arrays.asList(...))。']]],
[J(`List<Integer> a = new ArrayList<>();
int n = in.nextInt();
for (int i = 0; i < n; i++) {
    a.add(in.nextInt());
}
if (a.size() >= 2) a.remove(1);
System.out.println(a);
a.remove(Integer.valueOf(1));
System.out.println(a);`),'4 1 9 1 5','[1, 1, 5]\n[1, 5]',
[['new ArrayList','容量和数量','先观察空列表，每次 add 以后元素数量都会变化。'],['a.remove(1)','按位置删除','这一行选的是整数下标，第二个元素被移除。'],['Integer.valueOf','按内容删除','寻找数值 1 的首个匹配项。没有这个数时列表保持原样。']],
['若输入 3 4 8 4，第二次删除会删什么？',['第一个 4','第二个 4','不删除任何元素'],2,'按下标删除 8 后只剩两个 4，没有数值 1。'],'交换两次 remove 操作的先后顺序，先手算原样例，再运行比较。'],
['建立一个可变整数清单。先删除第一次出现的指定数值，再将剩余元素反向逐行打印。若剩余清单为空，输出 EMPTY。','输入 n（0 至 50），后面 n 个整数，最后是要删除的目标值。目标不存在时保留全部记录。输出不带方括号。',
J(`List<Integer> list = new ArrayList<>();
int n = in.nextInt();
for (int i = 0; i < n; i++) list.add(in.nextInt());
int target = in.nextInt();
⟦System.out.println("EMPTY");¦list.remove(Integer.valueOf(target));
if (list.isEmpty()) System.out.println("EMPTY");
for (int i = list.size() - 1; i >= 0; i--) {
    System.out.println(list.get(i));
}⟧`),
[['4 1 9 1 5 1','5\n1\n9','只删首个匹配'],['1 7 7','EMPTY','删到空'],['0 1','EMPTY','原本为空'],['3 1 2 3 8','3\n2\n1','目标不在清单中'],['4 -1 2 -1 8 -1','8\n-1\n2','负数是值而非下标']],
['先确定 target 是数值而不是位置。','删除后再读取 size，避免用旧的末项下标。','用 remove(Integer.valueOf(target)) 后从 size() - 1 往前打印。'],
['从空的 ArrayList 开始，第一步要放入一个值，应当选哪个？',['set(0, x)','add(x)','get(0)'],1,'set 需要位置已经存在，get 只读取。add 可以追加第一项。'] ]
)

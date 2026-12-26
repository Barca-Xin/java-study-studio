import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const student=`class Guest {
    private String name;
    Guest(String name) { this.name = name; }
    String getTag() { return name; }
}`
export default teach('8.5',44,'通过本例未指定元素类型的 ArrayList 例子理解列表如何增减、按下标访问。能安全取回 Guest，解释装箱和拆箱，知道为什么下一步需要泛型。',
[
 ['动态列表 · ArrayList','按顺序保存元素的类。可用 add 添加、get 读取、set 替换、remove 移除，size() 报告当前有几项。','ArrayList a = new ArrayList();'],
 ['原始类型 · Raw type','使用本来可以指定类型参数的类，却没有写出参数。这里的 get 结果按 Object 使用，添加时可能出现未检查警告。','Object value = a.get(0);'],
 ['装箱 · Boxing','把基本类型值转换为对应包装类的对象引用，例如 int 到 Integer，boolean 到 Boolean。','Integer n = 5;'],
 ['拆箱 · Unboxing','从非空包装类对象中取得相应基本类型数值。若目标为 null，要求拆箱时会导致空引用异常。','Integer boxed = 5;\nint n = boxed;']
],
[
C('预留了十个位置，为什么 size 仍然是零',
'数组一旦创建长度就固定下来。若课堂名单的实际人数会不断增减，每加一个人都手动换一份更长的数组非常不便。Java 在 java.util 包中提供 ArrayList，让我们按当前需求添加与移除元素。|一个新建的空列表最初有零项。即使写 ~new ArrayList(10)~，这里的 10 表示内部容量方面的准备，不是已经加入十名访客。此刻 get(0) 或 set(0, x) 都没有对应的现有位置。|本节先按要求使用没有尖括号的原始写法，观察读取为什么麻烦。若编译器提示未经检查的操作，请把它当成下一节泛型要解决的问题。新代码通常应明确写出合适的元素类型。',
T(['任务','数组','ArrayList'],['当前有几个位置','a.length','a.size()'],['读取第 i 项','a[i]','a.get(i)'],['替换已有项','a[i] = x','a.set(i, x)'],['在后面新增一项','原长度不能改变','a.add(x)']),
'刚执行 ArrayList a = new ArrayList(10)，尚未 add，a.size() 返回多少？','0','容量准备与实际加入的元素数量是两回事。','10','这个参数没有填入十个实际元素。','1','创建的是列表对象，内部还没有第一项。','先想想当前能否合法访问第一个元素。'),
R('add、set 与 remove 对位置的影响',
'先用三个单词观察变化。add 默认把新数据放到末尾，set(1, "X") 则把已经存在的第二项换掉，列表大小不变。remove(0) 按下标移除第一项，后面各项向前移动一位。|本例的打印直接把列表交给 println。ArrayList 的文字表示会用一对方括号包住元素，各项之间用逗号和一个空格分隔。这里是输出中的方括号，不代表列表也能用 a[0] 读写。|请在每次操作后先把名单写在纸上。移除以后再次读取位置 0，看看它如今是谁。',
`ArrayList a = new ArrayList();
System.out.println(a.size());
a.add("A");
a.add("B");
a.add("C");
a.set(1, "X");
System.out.println(a);
a.remove(0);
System.out.println(a.get(0));
System.out.println(a.size());`,
'0\n[A, X, C]\nX\n2','B 被替换成 X，移除 A 后留下 X 与 C，新的第一个元素是 X。','set 不会额外增加一项，remove 以后剩两项。','画出 [A, B, C] 后，先把位置 1 换掉再删除位置 0。'),
F('把访客放入原始列表再取回来',
'本例先创建一个空 ArrayList，再循环三次添加 Guest。若第一轮就用 i < a.size() 作为循环条件，起初 size 为零，程序会连一份资料也没有加入。先用已知的人数决定需要添加几次，填完以后再按实际 size 读取。|下面主程序负责加入姓名对象，方法接收原始列表和有效下标。get 返回的编译时类型是 Object，不能直接发出访客专有的 getTag 请求。本例约定列表只加入了 Guest，可以把取出的值转换成 Guest 再查询。',
`static String lookup(ArrayList a, int i) {
    Object item = a.get(⟦0¦i⟧);
    Guest s = (Guest) item;
    return s.getTag();
}`,
[['A B C 2','C'],['Alice Bob Mei 1','Bob'],['Lin Li Wu 0','Lin']],
'按传入的 i 读取真正的目标位置。转换之后才能通过 Guest 类型的 s 调用 getTag。','原始列表不会把元素的具体类型写进 get 的结果声明，所以这里要亲手恢复适合的引用类型。',s=>J(`ArrayList a = new ArrayList();
for (int i = 0; i < 3; ++i) a.add(new Guest(in.next()));
System.out.println(lookup(a, in.nextInt()));`,s,student),'输入三位访客姓名和一个 0 至 2 的位置'),
C('为什么整数也能放进只存对象的列表',
'本例提出一个看起来矛盾的现象。列表保存对象引用，却可以直接写 ~a.add(5)~。Java 在这里把基本类型 int 的 5 转为 Integer 这一包装类型的对象引用，再交给列表的添加入口。这个自动转换叫装箱。|从原始列表 get 取出的表达式按照 Object 使用。若知道当初存进去的是 int 装箱的值，可以先用 ~(Integer)~ 恢复包装类型，再赋给 int 变量自动拆箱。本例也展示了直接写 ~(int) a.get(i)~，这里要确保实际包装类型正确。|若存进去的是 Double，即使它表示 5.0，也不能把该对象直接当成 Integer。若位置里是 null，强行拆成 int 同样会失败。',
T(['原始值','包装类型','取回基本值的一种形式'],['int','Integer','int n = (Integer) a.get(i)'],['double','Double','double d = (Double) a.get(i)'],['boolean','Boolean','boolean ok = (Boolean) a.get(i)']),
'若原始列表执行 a.add(5.0)，里面对应的包装对象是什么类型？','Double','5.0 是 double 字面量，对应 Double。','Integer','数学上等于整数，不代表实参的类型是 int。','String','add 不会为了存储自动把数字变成文字。','先按第一讲的规则判断字面量是什么类型。'),
R('把本例的三个数逐一拆箱',
'第一个 for 的 i 从 0 到 2，每次调用 a.add(i)，数字会装入 Integer。列表初始为空，所以添加循环的结束界限使用明确的 3。读回时就可以从 a.size() 得到实际项数。|取第一项时顺便调用 getClass 看装进去的实际对象名字。下一段增强 for 让每轮的 Object value 接收当前位置的引用。再把它还原成 Integer，赋给 int n，才能直接累计到整数总和里。|这里不在遍历期间增删这个列表，防止位置和迭代进度发生冲突。',
`ArrayList a = new ArrayList();
for (int i = 0; i < 3; ++i) a.add(i);
System.out.println(a.get(0).getClass().getSimpleName());
int total = 0;
for (Object value : a) {
    int n = (Integer) value;
    total += n;
    System.out.println("value: " + n);
}
System.out.println(total);`,
'Integer\nvalue: 0\nvalue: 1\nvalue: 2\n3','列表实际保存的是包装对象，取出并拆箱后依次得到 0、1、2，总和为 3。','第一行需要写包装类名 Integer 而非基本类型名 int。','先写第一次 get 看见的类型，再列出三次循环内容。'),
F('原始列表混入另一种类型时先检查',
'主程序会在一份原始名单中混合加入访客对象和一段说明文字。只统计真正的访客姓名，说明文字不能强制转换成 Guest。为了看清保留下来的结果，先逐行打印访客，再输出访客数量。|本例用 ~for (Object o : a)~ 逐项取得引用，再按需要转换。这里借用第五讲的 instanceof 拦住不相容的对象。不要为了过滤数据就直接在遍历中的列表上 remove。|下一节会从源头要求容器只装 Guest，减少临时判断与向下转型。',
`static int printGuests(ArrayList a) {
    int count = 0;
    for (Object item : a) {
        ⟦// 跳过非访客项¦if (!(item instanceof Guest)) continue;⟧
        Guest s = (Guest) item;
        System.out.println(s.getTag());
        count++;
    }
    return count;
}`,
[['3 A - C','A\nC\n2'],['2 - -','0'],['2 Bob Mei','Bob\nMei\n2']],
'只有 item instanceof Guest 才能继续向下转型。其他项使用 continue 跳过本轮。','原始列表容纳多种类型，读取端不得不自己确认。访问期间保持列表结构不变，统计结果就容易推演。',s=>J(`ArrayList a = new ArrayList();
int n = in.nextInt();
for (int i = 0; i < n; i++) {
    String word = in.next();
    if (word.equals("-")) a.add("说明");
    else a.add(new Guest(word));
}
System.out.println(printGuests(a));`,s,student),'输入数量与各项，短横线代表说明文字，其余为访客姓名'),
C('不要一边按增强 for 遍历，一边直接删同一份列表',
'数组遍历通常依据固定长度，ArrayList 的增强 for 则会用负责依次取元素的迭代器。若在遍历期间绕开它，直接调用同一列表的 add 或 remove 改变结构，接下来的操作可能遭遇 ConcurrentModificationException，也可能出现漏处理等现象。不能依靠它每次都必然抛异常。|想筛选出合格项，初学阶段可以新建一份结果列表，只向结果列表 add。也可以在合适的场合使用迭代器自己提供的删除能力。只通过引用修改某个 Guest 的姓名，与改变原列表的项数不同。|接下来值得想一想，既然知道名单只该保存访客，能不能从一开始就告诉编译器？下一节把原始 ArrayList 改成参数化类型。',
P('for (Object o : list) {\n    // 不直接 list.remove(o)\n}','ArrayList result = new ArrayList();\nfor (Object o : list) {\n    if (o instanceof Guest) result.add(o);\n}',['避免改动正在遍历的结构','建立另一份结果列表']),
'从名单中选出访客，同时保留原来的资料，哪项最容易推演？','遍历原名单，向另一份列表添加合格引用','读取路线和写入目标分开。','遍历时对同一列表直接 remove 所有非访客','结构变化可能打乱迭代。','到达最后一项时清空原名单','无法继续保留原记录。','想清楚哪份列表正在被依次访问。')
],
[J(`ArrayList a = new ArrayList();
for (int i = 0; i < 3; ++i) {
    a.add(new Guest("Guest " + i));
}
for (int i = 0; i < a.size(); i++) {
    Guest s = (Guest) a.get(i);
    System.out.println("访客名 " + s.getTag());
}
System.out.println("名单人数 " + a.size());`,'',student),'','访客名 Guest 0\n访客名 Guest 1\n访客名 Guest 2\n名单人数 3',
[['i < 3','先决定加几次','空列表的 size 起初为零，不能拿它作为首次填充次数。'],['i < a.size()','再看已有项数','三个访客加入以后，就能按当前 size 遍历。'],['(Guest) a.get','由一般类型回到具体类型','原始容器没有记录编译时的访客类型约束，手动转换后才能发出相应查询。']],
['如果把第一段循环条件改成 i < a.size()，初始列表为空，最后 size 是多少？',['0','1','3'],0,'第一次检查时 i 和 size 都为零，循环体没有机会启动。'],'把第二轮改成 for (Object o : a)，用 (Guest) o 取得引用。观察两种遍历方式是否输出相同姓名。'],
['按要求原始列表的方式读入 n 个整数。去掉最前一项（若存在），再把剩余元素拆箱求和。第一行打印剩余项数，第二行打印总和。','输入 n（0 至 100）和 n 个绝对值不超过 1000 的整数。输出两行整数。',
J(`int n = in.nextInt();
ArrayList a = new ArrayList();
for (int i = 0; i < n; i++) a.add(in.nextInt());
if (⟦a.size() > 1¦a.size() > 0⟧) a.remove(0);
int sum = 0;
for (Object item : a) {
    int value = (Integer) item;
    sum += ⟦1¦value⟧;
}
System.out.println(a.size());
System.out.println(sum);`),
[['3 10 2 5','2\n7','去掉首项后求和'],['1 3','0\n0','唯一元素也要移除'],['0','0\n0','空表不可删除'],['4 0 -4 9 -2','3\n3','负数与零']],
['只有 size() 大于 0 时才能 remove(0)。','先完成结构修改，再开始增强遍历。','item 的实际类型是 Integer，拆成 int value 后将 value 加到 sum。'],
['为什么原始 ArrayList 里读出一名访客后经常要强制转换？',['get 的编译时结果按 Object 提供','访客一进入列表就被改造成字符串','每次读取都要新建访客'],0,'原始用法没有把 Guest 类型信息交给编译器。']],
['把 int 值 5 放进原始列表，再取回作运算，经历哪些类型变化？','加入时 int 被装箱为 Integer 对象，按一般对象入口放入。get 返回的表达式类型是 Object，确认实际类型后转为 Integer，再拆箱取出 int 进行运算。',['能区分 length 与 size()','能按顺序安全增删和读取','能解释包装类型与手动转型的风险'],
[['为什么会有 unchecked 或 unsafe operations 的编译提示？','本例这里有意展示原始列表。编译器无法检查每次加入的对象是否都属于预期类型。下一节用泛型约束解决这类问题。'],['remove(0) 是删除数值 0 吗？','这里 0 选择按下标删除的重载，意思是移除第一项。若要按对象内容移除整数零，可传 Integer.valueOf(0)，需要分清重载。']]]
)

import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const kind=`String kind(char a, char b) { return "char"; }
String kind(int a, int b) { return "int"; }
String kind(double a, double b) { return "double"; }`
const higher=`char higher(char a, char b) { return a > b ? a : b; }
int higher(int a, int b) { return a > b ? a : b; }
double higher(double a, double b) { return a > b ? a : b; }`
export default teach('3.1',38,'从本例的三种 higher 方法和 Profile 的三种构造方式理解重载。能根据参数数量、类型和顺序判断调用，说明只改返回类型为什么不够。',
[
 ['重载 · Overloading','同一类中可以有多个同名方法，只要它们的参数列表构成不同的签名。调用时编译器按实参和适用规则选择。','int higher(int a, int b)\ndouble higher(double a, double b)'],
 ['方法签名 · Method signature','对于本节的普通方法，主要看方法名与按顺序排列的参数类型。参数变量名和返回类型不能单独区分两个声明。','higher(int, int)'],
 ['扩大转换 · Widening','有些参数可以从较窄的基本类型转换到可接受它的类型。没有精确匹配时，仍可能有适用的声明。','double larger = higher(1, 2.5);']
],
[
C('三个动作都在求较大者，为什么用同一个名字',
'本例用三个 higher 比较两个字符、两个整数、两个小数。每次使用者要表达的意图都一样，都是选出较大的值。若分别给它们起完全不同的名字，调用者就必须背下三套命名规则。重载让这些相关动作可以共用一个清楚的名字。|区分它们的关键在形参列表。~higher(char, char)~ 接收两个字符，~higher(int, int)~ 接收两个整数，~higher(double, double)~ 接收两个双精度浮点数。调用时编译器先看给出的表达式分别是什么类型。|本例也把重载称为一种特设多态。此处先理解调用入口在编译时确定。以后看到继承中的方法重写，再来比较两者发生的阶段。',
T(['调用','实参类型','最合适的入口'],["higher('A', 'B')",'char、char','higher(char, char)'],['higher(1, 2)','int、int','higher(int, int)'],['higher(1.0, 2.0)','double、double','higher(double, double)']),
'在以上三个版本都存在时，higher(1, 2) 优先匹配哪一项？','higher(int, int)','两个整数字面量的类型都正好匹配。','higher(double, double)','虽然可以扩大，但已有更具体的整型入口。','higher(char, char)','普通方法调用不会在这里自动把 int 缩成 char。','关注数字后面有没有小数点或类型后缀。'),
R('让每个入口先报出自己接到的类型',
'如果只打印较大值，2 和 2.0 还有一点区别，有些返回结果却很难看出究竟选了哪个方法。调试重载时，可以临时在各个方法体开头写出一个短标记。下面的三个方法暂时只返回标记，便于集中观察选择过程。|先读前两次完全匹配。第三次调用将一个整数和一个小数放在一起。要使用整数版本，就得把小数缩成整数，方法调用不会自动这样做。反过来，整数可以扩大到 double，因而双精度版本能够接收两项。|请按 main 的三次调用顺序写出三个标记。',
J(`Main t = new Main();
System.out.println(t.kind('A', 'B'));
System.out.println(t.kind(1, 2));
System.out.println(t.kind(1, 2.5));`,kind),
'char\nint\ndouble','前两次分别精确匹配字符与整数，最后一次让 1 扩大为 double 以适应两个参数。','最后一行先看 2.5 的类型，它不能自动缩为 int。','逐个排除不能同时接住两个实参的声明。'),
F('为小数添加真正的比较',
'让比较结果进入下一段计算。两个 higher 方法的参数类型已经写好，整数入口用条件表达式返回较大的数。小数入口却先把两个数强制转成 int，调用整数方法，再把整数结果交回 double。这样得到的数虽然带小数点，原来的小数部分却丢了。|请让小数版本直接比较两个原始值。输入可能为负数，−1.5 比 −1.8 大。不要靠转成整数再比较来判断大小。',
`int higher(int a, int b) {
    return a > b ? a : b;
}
double higher(double a, double b) {
    return ⟦higher((int) a, (int) b)¦a > b ? a : b⟧;
}`,
[['1.25 1.75','1.75'],['-1.5 -1.8','-1.5'],['3.0 2.9','3.0']],
'比较写法可以复用，变量的类型由各自方法头决定。直接写 a > b ? a : b。','两个入口的运算意图一致，保留了各自参数类型对应的数值细节。',s=>J(`in.useLocale(java.util.Locale.ROOT);
Main t = new Main();
System.out.println(t.higher(in.nextDouble(), in.nextDouble()));`,s),'补全双精度版本，输入两个有限小数'),
C('决定重载的是哪些差别',
'固定一个声明 ~int score(int age, String name)~。把 age 改名为 n、把 name 改名为 text，调用处仍然只能给出一个整数和一个字符串，编译器无法把它们分成两个入口。单独把结果从 int 改成 double 也一样。|若把两个不同类型的参数调换位置，实参顺序由 int、String 变为 String、int，就得到新的参数列表。增加一个参数，或者把某个参数改成不同类型，也可能产生新签名。|请注意，两个参数本来都是 int 时，只交换变量名字并没有改变按顺序排列的类型。方法返回值可以随着不同重载而变化，真正将两项声明区分开的仍然是参数列表。',
T(['再加入一个声明','能否与原声明共存'],['int score(int n, String text)','不能，仅改名字'],['double score(int age, String name)','不能，仅改结果'],['int score(String name, int age)','可以，类型顺序变化'],['int score(int age)','可以，参数个数变化']),
'已有 int higher(int a, int b)，哪一项可以构成新的重载？','int higher(int a, int b, int c)','多了一个实参位置。','double higher(int a, int b)','只改变结果类型。','int higher(int b, int a)','参数类型序列仍是 int、int。','只抄下方法名和括号里的类型，比较两份记录。'),
R('返回值放进 double，会改变刚才的选择吗',
'下面先对两个整数做一次选择，结果却保存在 double 变量中。普通的这组基本类型重载先根据实参选中 higher(int, int)，方法算完以后，返回的整数才在赋值时扩大成 double。|我们让每个方法在计算前输出自己的名字。请从输出顺序判断哪一步先发生。第二次调用只把一个实参改为 2.0，这次选择就可能不同。|看到最终两次打印的数字都长成 2.0 时，回想前面的入口标记。一样的显示结果不代表执行了同一个方法体。',
J(`Main t = new Main();
double first = t.higher(1, 2);
System.out.println(first);
System.out.println(t.higher(1, 2.0));`,`int higher(int a, int b) {
    System.out.print("int ");
    return a > b ? a : b;
}
double higher(double a, double b) {
    System.out.print("double ");
    return a > b ? a : b;
}`),
'int 2.0\ndouble 2.0','第一次先调用整数版本再把结果扩大。第二次实参中已有 double，选择双精度入口。','第一行左侧 double 是用来接结果的类型。看看传给 higher 的实参是不是小数。','标记在 higher 内使用 print，最终的 println 才结束这一行。'),
F('按要求补全三种 Profile 构造方式',
'本例准备了编号 id 与年龄 age。无参创建时编号为 0、年龄为 20。只给一个整数时把它视作年龄，编号保留 0。给两个整数时按编号、年龄的顺序保存。|构造声明没有返回类型，也可以按参数列表重载。第一次读这段代码时，不能只看传了一个整数就认定它是编号。参数含义要结合构造内部赋值和约定来判断。',
`class Profile {
    private int id, age;
    Profile() { id = 0; age = ⟦0¦20⟧; }
    Profile(int i) { ⟦id = i;¦id = 0; age = i;⟧ }
    Profile(int n, int i) { id = n; age = i; }
    String info() { return id + " " + age; }
}`,
[['7 25','0 20\n0 25\n7 25'],['42 0','0 20\n0 0\n42 0']],
'无参入口显式提供 20。单参入口给的是年龄，不要把它保存成编号。','三种输入形状得到三种初始化路径。两个整数形式的语义由调用双方约定的先后顺序确定。',s=>J(`int n = in.nextInt(), age = in.nextInt();
System.out.println(new Profile().info());
System.out.println(new Profile(age).info());
System.out.println(new Profile(n, age).info());`,'',s),'输入编号与年龄，依次输出无参、单参、双参创建的记录'),
C('当两个候选各有一个位置更合适',
'若一组方法签名是 ~mix(int, double)~ 和 ~mix(double, int)~，给出 mix(1, 2) 时，前一个需要把第二项扩大，后一个需要把第一项扩大。两者都适用，但没有一个在所有相应位置都更具体。编译器可能报告调用有歧义。|可以明确写成 mix(1, 2.0) 或 mix(1.0, 2)，让某个版本精确匹配。真实项目里，如果调用者经常需要猜这种差异，也可以重新设计方法名，表达两个动作不同的含义。|排查时把候选签名列出来，圈出每个实参的编译时类型，先排除不适用的，再看能不能确定一个更合适的。',
P('int mix(int a, double b) { return 1; }\nint mix(double a, int b) { return 2; }','mix(1, 2.0);\nmix(1.0, 2);',['两种候选','明确指定类型']),
'要优先匹配 mix(double, int)，哪次调用最清楚？','mix(1.0, 2)','两项类型依次完全匹配。','mix(1, 2)','两个版本各有一个参数需要扩大，会产生歧义。','mix(1, 2.0)','这次匹配的是另一个版本。','先把预期的类型顺序写成 double、int。')
],
[J(`Main t = new Main();
System.out.println(t.higher('A', 'B'));
System.out.println(t.higher(1, 2));
System.out.println(t.higher(1.0, 2.0));`,higher),'','B\n2\n2.0',
[["t.higher('A'","字符版本","A 和 B 都是 char，比较字符编码值，交回较大的 B。"],['t.higher(1,','整数版本','两个 int 直接匹配，较大者为 2。'],['t.higher(1.0','小数版本','传入两个 double，结果以 2.0 显示。']],
['把第三次调用改成 t.higher(1, 2.5)，结果是多少？',['2','2.0','2.5'],2,'整数能够扩大为 double，小数的部分得以保留。'],'把第一行的第二个实参换成 66。比较结果会按字符还是整数输出？检查 int 版本怎样接收提升后的字符。'],
['为现有的两个 higher 入口补上第三个三整数版本。分别输出两个字符中较大的字符、两个整数中较大的整数、三个整数中最大的整数。三整数版本可以在内部复用两整数入口。','输入两个英文字母，再输入三个有符号整数。三行依次为字符比较、前两个整数比较、三个整数比较的结果。',
J(`Main t = new Main();
char x = in.next().charAt(0), y = in.next().charAt(0);
int a = in.nextInt(), b = in.nextInt(), c = in.nextInt();
System.out.println(t.higher(x, y));
System.out.println(t.higher(a, b));
System.out.println(t.higher(a, b, c));`,`char higher(char a, char b) { return ⟦a < b¦a > b⟧ ? a : b; }
int higher(int a, int b) { return a > b ? a : b; }
int higher(int a, int b, int c) {
    return ⟦c¦higher(higher(a, b), c)⟧;
}`),
[['A B 8 2 3','B\n8\n8','第一项最大'],['Z A 1 7 4','Z\n7\n7','第二项最大'],['a b -9 -3 -1','b\n-3\n-1','负数与第三项'],['C C 4 4 4','C\n4\n4','相等情况']],
['先检查字符入口的比较方向。','两整数版本已经能正确工作，可以先求前两个数的较大者。','在三参数版本中写 higher(higher(a, b), c)，两次内部调用都只有两个整数。'],
['为什么两个重载不能仅靠不同的返回类型区分？',['括号里的实参不足以区别相同签名的两个声明','所有重载必须返回 int','不同类型数据不能比较'],0,'本节普通方法的签名由名字和参数类型序列等决定，返回类型单独变化并不会形成新签名。']],
['说明 double m = t.higher(1, 2) 中为什么可能执行 int 版本。','两个实参都是 int，若有精确的整数重载，编译器先选择该入口。算完得到整数后，赋值给 double 变量时再扩大转换。',['能为普通方法写不同参数列表','能从调用推断入口','能识别只改返回类型或参数名的冲突'],
[['重载后每个方法的返回类型一定要相同吗？','不必。只要声明本身合法且参数列表能形成不同签名，各自可以有合适的返回类型。'],['重载和重写是什么关系？','这里的重载靠不同的参数列表区分。重写需要先有继承或接口关系，由子类型提供匹配方法的新实现，第四、五讲会具体比较。']]]
)

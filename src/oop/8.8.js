import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const intInput=`Integer[] a = new Integer[in.nextInt()];
for (int i = 0; i < a.length; i++) a[i] = in.nextInt();`
const whole=`interface PeakSource<T extends Comparable<T>> {
    T max();
}
class PeakFinder<T extends Comparable<T>> implements PeakSource<T> {
    private T[] readings;
    PeakFinder(T[] o) { readings = o; }
    @Override
    public T max() {
        T best = readings[0];
        for (int i = 1; i < readings.length; ++i) {
            if (readings[i].compareTo(best) > 0) best = readings[i];
        }
        return best;
    }
}`
export default teach('8.8',50,'从本例的 PeakSource<T extends Comparable<T>> 逐段推导出泛型接口与实现类，能用同一套代码比较整数和字符，处理负数、相等与空输入，读懂 Iterable<T> 与增强循环的联系。',
[
 ['泛型接口 · Generic interface','接口也能声明类型参数。实现时选择具体的类型，或者把实现类自己的类型参数继续交给接口。','interface PeakSource<T extends Comparable<T>> { T max(); }'],
 ['自然顺序 · Comparable<T>','实现后可用 compareTo 和同类数据比较。结果为正表示当前值较大，零表示按该顺序比较相等，负表示较小。','int sign = candidate.compareTo(best);'],
 ['可迭代 · Iterable<T>','提供 iterator 方法来获得逐项访问元素的工具。实现了合适的 Iterable 类型，就能作为增强 for 的数据来源。','for (T item : source) { ... }'],
 ['迭代器 · Iterator<T>','负责记住一次访问的进度。hasNext 查询还有没有下一项，next 在有项时取得它并向前移动。','Iterator<Integer> it = values.iterator();']
],
[
C('先手算最大值，再把整数换成字符',
'五次采样得到 14、22、17、31、25。假设你只能从左往右读，每次手里保留目前为止最大的一个数。起初只能看到 14，第二项 22 成为新的最高记录，第三项 17 不能打破纪录。第四项把纪录改成 31。最后一项 25 仍然小于 31。|在下图点“下一项”做一遍。再换成本例给出的字符 a、c、j、h。虽然数据类型变了，“拿下一项和当前最佳比较，必要时替换”的动作却完全相同。|最后试全为负数的输入，想想为什么初值要选真实的第一项。若偷懒把已知最大值写成 0，结果可能根本没有在这组数据中出现过。',
T(['输入','起点','最终最大项'],['14、22、17、31、25','14','31'],['a、c、j、h','a','j'],['−8、−3、−5、−3','−8','−3']),
'只知道数组非空，为什么最大值变量从第一项开始更可靠？','初值来自输入，连全负数也能得到正确起点','还能自然处理单元素数组。','最大值一定是第一项','第一项只是当前读过部分的最大值。','0 一定比所有元素小','全负数就是反例。','从一组没有零的负数出发试一遍。'),
R('compareTo 只需要判断符号',
'普通整数可以用 > 比大小。但泛型变量 T 可能是一种引用类型，Java 不知道是否支持这个运算。本例要求 T 至少实现能与同类比较的 Comparable<T>，这样就可以调用 compareTo。|表达式 ~x.compareTo(y)~ 以 x 为当前值。结果大于 0 表示 x 排在 y 后面，这里按自然顺序视为更大。等于 0 表示排序意义相同，小于 0 表示更小。不要写成必须等于 1 或 −1，接口只约定符号。|下面分别试 Integer、Character 和 String。字符串按字符顺序比较，本例只用普通英文字母。第三项先比较第一个不同的字符。',
`Integer a = 8;
Character c = 'b';
String s = "Java";
System.out.println(a.compareTo(6) > 0);
System.out.println(c.compareTo('w') < 0);
System.out.println(s.compareTo("Java") == 0);
System.out.println("z".compareTo("a") > 0);`,
'true\ntrue\ntrue\ntrue','8 比 6 大，b 在 w 前，Java 与自身序列相同，z 在 a 后。四次都只判断正负或零。','第二项问的是小于零，第三项才检查相等。最后不要假定返回值一定为 1。','把每个比较先翻成“大于、早于、同序、晚于”。'),
F('先给整数写出正确的比较方向',
'在改成泛型之前，先固定为 Integer[]。数组已知非空，每项也都非空。当前最大值 best 从 readings[0] 取得。循环从下标 1 开始，每轮只关心眼前的候选比已经见过的最大值是否更大。|初稿把比较符号写反了，遇到更小的值反而替换。请修正这一处，分别用非递增、全负、只有一项与含有重复最大值的数据验证。|如果比较结果为 0，本题保留最先出现的那一项即可。',
`static Integer max(Integer[] readings) {
    Integer best = readings[0];
    for (int i = 1; i < readings.length; ++i) {
        if (readings[i].compareTo(best) ⟦<¦>⟧ 0) best = readings[i];
    }
    return best;
}`,
[['5 14 22 17 31 25','31'],['3 -8 -3 -5','-3'],['1 7','7'],['4 9 8 9 1','9']],
'点号左边是当前候选。当候选比 best 更大时，compareTo 才会交回正数。','每轮结束后，best 都是从下标 0 到本轮下标这段范围中的最大值，所以最后覆盖整组。',s=>J(intInput+'\nSystem.out.println(max(a));',s),'输入正长度 n 和 n 个整数，求最大元素'),
C('把两层尖括号逐个读出来',
'本例先说接口也能泛型化，例如 ~Report<T> implements Printable<T>~。实现类接收自己的类型参数，再把它继续交给接口。本例的 ~PeakSource<T extends Comparable<T>>~ 多了一项限制。|从内向外读，Comparable<T> 表示可以与 T 类型的值比较。T extends Comparable<T> 规定这次选择的 T 至少满足这项能力。PeakSource 声明一个返回 T 的 max。接口只约定查询最大项，实现类负责真正的遍历与比较。|实现类也写 ~PeakFinder<T extends Comparable<T>> implements PeakSource<T>~。前面是给本类的 T 定义上界，后面是使用已经定义好的 T。不能在每个使用 T 的地方反复重写 extends 部分。',
P('interface PeakSource<T extends Comparable<T>> {\n    T max();\n}','class PeakFinder<T extends Comparable<T>>\n        implements PeakSource<T> {\n    private T[] readings;\n    // 构造方法与 max 实现\n}',['定义接口需要的能力','在实现类中传递同一个 T']),
'若普通的 T 没有比较能力上界，直接写 readings[i].compareTo(best) 为什么可能无法通过？','编译器不能保证每一种 T 都提供这项操作','声明 Comparable<T> 上界才给出了这里需要的承诺。','所有泛型方法都不能被调用','可以使用类型已经明确提供的能力。','尖括号只允许写 Integer','也可以选择其他符合要求的引用类型。','实现要调用 compareTo，哪个声明保证这个方法存在？'),
R('同一份实现，替换两次类型',
'把整数版本中的 Integer 统一换成 T，保留数组、循环和替换动作，就得到本例的 PeakFinder。构造方法接收一份现成的 T[]，而没有直接写不合法的 new T[n]。主程序已经知道具体类型，因此可以分别提供 Integer[] 和 Character[]。|把 a 的 T 读成 Integer，a.max() 返回整数包装对象。把 b 的 T 读成 Character，b.max() 就能自然地返回字符包装对象。调用方不必再从 Object 手动转换。|下面正是本例的两组数据。遇到空数组时的处理会在后面的练习中安排，这段先遵守非空前提。',
J(`Integer[] samples = {14, 22, 17, 31, 25};
Character[] letters = {'a', 'c', 'j', 'h'};
PeakSource<Integer> a = new PeakFinder<>(samples);
PeakSource<Character> b = new PeakFinder<>(letters);
System.out.println(a.max());
System.out.println(b.max());`,'',whole),
'31\nj','最大读数是 31，字符依自然顺序比较得到 j。泛型接口让结果的类型和输入元素一致。','Integer 和 Character 使用各自提供的比较能力，算法没有更换。','回到开头的图解，分别选两组数据，走到最后一项。'),
F('让自己的容器也能交给增强 for',
'本例还给出 Iterable<T> 这份泛型接口。实现类需要提供 iterator()，交回一份 Iterator<T> 用来标记本次读取到了哪里。下面不要求你从头编写迭代器，可以让已有的 ArrayList<T> 负责这部分工作。|程序先加入输入值，再使用 ~for (Integer x : group)~ 依次累计。初稿每次都去一个新的空列表取迭代器，所以放入过数据也读不到。请把它接回真正保存数据的列表。|注意两个名字，Iterable 是能提供遍历入口的容器能力，Iterator 是一次实际遍历所用的对象。',
`class Group<T> implements Iterable<T> {
    private ArrayList<T> values = new ArrayList<>();
    void add(T x) { values.add(x); }
    @Override
    public Iterator<T> iterator() {
        return ⟦new ArrayList<T>().iterator()¦values.iterator()⟧;
    }
}`,
[['3 4 8 2','14'],['0','0'],['2 -9 2','-7']],
'用现有 values 的 iterator() 交回一次新的遍历器，不要另外建立空列表。','增强循环可以按 Iterable 约定逐项获取 T。内部由已经成熟的列表完成元素管理。',s=>J(`Group<Integer> group = new Group<>();
int n = in.nextInt();
for (int i = 0; i < n; i++) group.add(in.nextInt());
int sum = 0;
for (Integer x : group) sum += x;
System.out.println(sum);`,'',s),'补全泛型容器的遍历入口，输入数量和若干整数'),
C('在公开入口交代没有第一项时怎么办',
'先取 readings[0] 的算法默认至少有一项。若给出长度为零的数组，第一次下标访问就会越界。若内部有 null，后续比较也可能因缺少接收者而失败。泛型约束指出数据类型可以比较，却不能保证容器非空或元素一定存在。|可以在构造时明确拒绝空数组，也可以约定由调用者先处理空输入。本题让主程序在长度为 0 时打印 EMPTY，不去调用 max，其他情形保证元素非空。|最后总结这套写法。算法依赖的不是某个数值类的内部结构，只依赖比较能力。让上界写清这项要求，返回值跟随 T，就能够把一份实现用于不同元素。',
T(['输入情况','预期做法'],['只有一个元素','直接返回起点'],['全部为负数','仍从第一项开始'],['最大值重复','严格大于才替换，先出现的最大项保留'],['没有任何元素','在访问 readings[0] 之前明确处理']),
'如果传入长度为 0 的 Integer[]，直接用首项初始化的算法首先在哪一步会遇到问题？','取 readings[0] 作初值','空数组没有下标 0，甚至还没机会进入后面的比较。','比较最后两个值','根本没有两项。','把 Integer 当作 Comparable','Integer 已实现所需比较能力。','寻找程序最早读取数组元素的语句。')
],
[J(`Integer[] samples = {14, 22, 17, 31, 25};
Character[] letters = {'a', 'c', 'j', 'h'};
PeakFinder<Integer> a = new PeakFinder<>(samples);
PeakFinder<Character> b = new PeakFinder<>(letters);
System.out.println("整数最大项 " + a.max());
System.out.println("字符最大项 " + b.max());`,'',whole),'','整数最大项 31\n字符最大项 j',
[['PeakFinder<Integer>','第一种实参','T 被约束为可与同类比较的整数包装类型。'],['PeakFinder<Character>','第二种实参','同一份循环这次按字符自然顺序比较。'],['compareTo(best)','维护最大项','只有候选相对已知最大值返回正数时，才写入 best。']],
['若给出 Integer[] {-9, -2, -6}，max 结果是多少？',['0','-9','-2'],2,'初值从真实第一项开始，第二项更大，因此替换成 −2。'],'将比较的 > 改成 <，把方法与接口中的名字一起换成 min。用原来的两组数据核对是否分别得到 14 与 a。'],
['完成泛型 PeakSource 的最大值算法。第一组是 n 个整数，第二组是一个由小写英文字母构成的非空单词。分别打印最大整数和按字符自然顺序最大的字母。若整数个数为 0，第一行打印 EMPTY。','输入 n（0 至 50）、n 个整数与一个非空英文小写单词。输出两行。',
J(intInput+`
String word = in.next();
Character[] c = new Character[word.length()];
for (int i = 0; i < c.length; i++) c[i] = word.charAt(i);
if (⟦a.length <= 1¦a.length == 0⟧) System.out.println("EMPTY");
else System.out.println(new PeakFinder<Integer>(a).max());
System.out.println(new PeakFinder<Character>(c).max());`,'',whole.replace('i < readings.length;', 'i < ⟦readings.length - 1¦readings.length⟧;').replace('compareTo(best) > 0','compareTo(best) ⟦<¦>⟧ 0')),
[['5 14 22 17 31 25 acjh','31\nj','本例的两组资料'],['3 -8 -4 -1 abc','-1\nc','全负且最大值在最后'],['1 7 a','7\na','只有一项'],['0 word','EMPTY\nw','空整数数组'],['4 9 9 1 5 zebra','9\nz','并列最大与首个字符']],
['只有实际长度为 0 才打印 EMPTY，单个整数已有最大值。','循环从下标 1 开始，继续到 i < readings.length，不能漏掉最后一项。','检查候选相对于 best 是否大于零。Integer 与 Character 两组共用这一处修正。'],
['T extends Comparable<T> 在这里给算法的关键保证是什么？',['一定有第一项','可以对合适的 T 值调用 compareTo 比较同类数据','所有元素一定互不相同'],1,'约束的是类型能力，长度、空值和重复情况仍由程序处理。']],
['从第一项出发，解释为什么一份泛型 max 能同时处理整数与字符，并说出空数组的例外。','T 的上界保证可以和同类值比较。非空数组先取真实首项，再逐个比较，需要时替换，最终得到当前自然顺序下的最大项。不同类型提供各自的 compareTo。空数组没有首项，要在进入前处理。',['能读懂泛型接口与实现的两处类型参数','能用比较结果的符号维护最大值','能用 Iterable 提供增强循环所需的入口'],
[['为什么不能写 if (readings[i] > best)？','普通引用类型之间没有一条通用的 > 规则。通过 Comparable<T> 上界取得 compareTo 能力，才能让不同类型按自己的自然顺序比较。'],['为什么主程序用 Integer[] 而非 int[]？','这里的 T 选用引用类型 Integer，T[] 就对应 Integer[]。int[] 是另一类数组，Java 不会整体自动把一个 int[] 装箱成 Integer[]。']]],{project:true}
)

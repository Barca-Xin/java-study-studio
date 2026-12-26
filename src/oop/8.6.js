import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
const student=`class Guest {
    private String name;
    Guest(String n) { name = n; }
    public String getTag() { return name; }
    public void setTag(String n) { name = n; }
}`
export default teach('8.6',40,'把原始 ArrayList 改写为 ArrayList<Guest> 和 ArrayList<Integer>，能逐行解释类型参数怎样约束写入与读取，理解参数多态与重载、子类型多态的差别。',
[
 ['泛型 · Generics','把代码中需要确定的类型留成参数，使用时再给出实际类型，使同一份定义服务于多种类型的资料。','ArrayList<Guest> students = new ArrayList<>();'],
 ['类型实参 · Type argument','尖括号内用来指定本次所需类型的实际选择。这里 Guest 指定了访客列表可以怎样读写。','ArrayList<Guest>'],
 ['参数多态 · Parametric polymorphism','通过类型参数复用一份数据结构或算法，保留不同使用位置应有的类型约束。','ArrayList<Integer> counts = new ArrayList<>();'],
 ['菱形语法 · Diamond','在适用的对象创建位置用空尖括号，让编译器根据上下文推断类型实参。','ArrayList<String> names = new ArrayList<>();']
],
[
C('从上一份访客名单的隐患说起',
'上节明明打算保存访客，程序却能把一段说明文字也放进没有指定元素类型的原始列表。到了读取处，我们不得不拿到 Object、检查类型、再强制转换。能不能在最初就告诉 Java 这是一份访客名单？|写成 ~ArrayList<Guest>~。其中 ArrayList 仍然是原来那种动态列表，尖括号里的 Guest 说明这里希望使用什么元素类型。正常的泛型调用中，编译器会检查加入的值是否合适，也知道 get 应该交回 Guest。|对照下面两份代码。左边的访客身份靠程序员在读取时保证，右边把这个要求写进列表类型。即使元素以后由不同方法加入，使用相同的参数化类型也能在写入时获得检查。',
P('ArrayList a = new ArrayList();\na.add(new Guest("Lin"));\nGuest s = (Guest) a.get(0);','ArrayList<Guest> a = new ArrayList<>();\na.add(new Guest("Lin"));\nGuest s = a.get(0);',['原始列表，手工转型','给出元素类型，直接读取']),
'右边为什么可以直接把 a.get(0) 交给 Guest s？','列表类型已经说明读取结果按 Guest 使用','编译器据此检查并推断相应方法的参数和结果。','每次 get 都会新建一个访客','取回的是已保存的引用。','所有 ArrayList 都只能保存访客','另一个使用位置可以选择不同类型。','找出哪一段在创建之前就明确了元素类型。'),
R('把旧名单逐行改写成新名单',
'本例的完整形式是 ~new ArrayList<Guest>()~。这里用 ~new ArrayList<>()~，空尖括号仍然表示进行泛型类型推断，和直接把整对尖括号省掉的原始写法不同。|先看添加循环。列表刚刚建立时，实际项数仍然为零。加入三名访客，名字依旧按 Guest 0、Guest 1、Guest 2 顺序准备。|新变化在第二个循环里。冒号左侧现在可以直接写 Guest s，不再需要先接收 Object o 再强制转换。类型参数帮我们确认了调用 getTag 时需要的类型，遍历顺序没有变化。',
J(`ArrayList<Guest> a = new ArrayList<>();
System.out.println(a.size());
for (int i = 0; i < 3; ++i) {
    a.add(new Guest("Guest " + i));
}
for (Guest s : a) {
    System.out.println("访客名 " + s.getTag());
}`,'',student),
'0\n访客名 Guest 0\n访客名 Guest 1\n访客名 Guest 2','初始为空，随后加入三份对象。增强循环的元素已经有 Guest 类型。','尖括号确定的是元素类型，没有预先增加人数。','先看第一条输出出现在 add 之前还是之后。'),
F('把按位置读取改成清晰的访客入口',
'方法 getTagAt 接收一份参数化的访客列表和一个要检查的位置。若下标为负或超过最后位置，返回 OUT。合法时直接从该位置的访客对象读姓名。本例保证已添加的每个元素都是非空访客。|初稿只检查了下限，还总返回第一人。请补好边界判断与取值表达式。观察这里为什么既需要泛型，也仍然需要 size。一个解决元素是什么类型，另一个解决这个位置是否存在。',
`static String getTagAt(ArrayList<Guest> a, int i) {
    if (⟦i < 0¦i < 0 || i >= a.size()⟧) return "OUT";
    return a.get(⟦0¦i⟧).getTag();
}`,
[['A B 1','B'],['Lin Wu 0','Lin'],['A B 2','OUT'],['A B -1','OUT']],
'访问前排除 i < 0 或 i >= a.size()。通过后直接写 a.get(i).getTag()。','类型已明确，并不保证下标一定正确。这两道检查解决不同的问题。',s=>J(`ArrayList<Guest> list = new ArrayList<>();
list.add(new Guest(in.next()));
list.add(new Guest(in.next()));
System.out.println(getTagAt(list, in.nextInt()));`,s,student),'输入两名访客和整数位置，输出姓名或 OUT'),
C('为什么不能把 int 直接写进尖括号',
'本课程使用的 Java 泛型需要引用类型作为正常的类型实参。int 属于基本类型，不能在这里直接写 ArrayList<int>。上一节已经认识了包装类型，保存整数时应写 ~ArrayList<Integer>~。|调用 add(7) 时发生装箱，get(0) 的结果类型已经能按 Integer 使用，赋给 int 时又自动拆箱。若列表里允许加入 null，尝试把这个 null 拆成 int 仍会出错，所以泛型并不能代替所有输入检查。|另设一个活动人员体系。Visitor 表示到场人员，Guest 和 Staff 是它的两个子类，特邀访客则继承 Guest。若同一列表需保存访客和工作人员，可以选择它们共同的 Visitor。ArrayList<Guest> 接受适合当作 Guest 的对象，也能装特邀访客，却不能把普通的 Visitor 随意放进去。',
T(['要保存的数据','合适的元素声明'],['一组整数','ArrayList<Integer>'],['真假记录','ArrayList<Boolean>'],['访客和特邀访客','ArrayList<Guest>'],['访客与工作人员的共同信息','ArrayList<Visitor>']),
'想保存若干个 boolean 值，在本课中应怎样写？','ArrayList<Boolean>','包装类型 Boolean 是引用类型。','ArrayList<boolean>','基本类型不能直接作为这套泛型实参。','ArrayList<true>','true 是一个值，不是类型名。','想想装箱时 boolean 对应哪个类。'),
R('整数列表中的两个 remove 有什么不同',
'先加入 10、0、20。~remove(0)~ 里的实参是 int，匹配按下标移除的重载，因此移除第一项 10。若真正想取走数值 0，可以明确传入 ~Integer.valueOf(0)~，让调用优先匹配接收 Object 的按值删除操作。|接下来用增强 for 读取剩余的数。列表的元素类型是 Integer，循环变量却写成 int，这里能够自动拆箱。|请按两次删除写出列表的实际状态，方括号和逗号也要保留。第二次删除是在第一次结束后的列表上执行。',
`ArrayList<Integer> a = new ArrayList<>();
a.add(10);
a.add(0);
a.add(20);
a.remove(0);
System.out.println(a);
a.remove(Integer.valueOf(0));
System.out.println(a);
int sum = 0;
for (int n : a) sum += n;
System.out.println(sum);`,
'[0, 20]\n[20]\n20','第一次按位置删除 10，第二次按对象内容删除整数 0，留下 20。','第一次参数 0 本身是下标。第二次明确使用 Integer 对象表达要移除的值。','把三项标上位置 0、1、2，再重画删除后的新下标。'),
F('让方法同时说明接收和交回的列表类型',
'我们从一组分数里找出及格项，要求保留它们原来的顺序和重复次数，同时不能破坏原列表。输入列表和返回列表都使用 Integer 作为元素类型。|先准备一份新的空列表，增强循环中依次得到各门成绩，满足 60 分及以上时就加入结果列表。不要直接在遍历的原表上删除不合格成绩。最后交回结果列表的引用。|主程序还会打印原来的项数，以便发现误改了原名单的情况。',
`static ArrayList<Integer> passed(ArrayList<Integer> source) {
    ArrayList<Integer> result = new ArrayList<>();
    for (int score : source) {
        if (⟦score > 60¦score >= 60⟧) result.add(score);
    }
    return ⟦source¦result⟧;
}`,
[['4 60 59 80 60','[60, 80, 60]\n4'],['2 0 58','[]\n2'],['0','[]\n0']],
'60 也要保留。最后用 return result，原表只读不删。','编译器知道两个列表都装整数。新建结果列表让筛选和原数据保留同时成立。',s=>J(`ArrayList<Integer> a = new ArrayList<>();
int n = in.nextInt();
for (int i = 0; i < n; i++) a.add(in.nextInt());
System.out.println(passed(a));
System.out.println(a.size());`,s),'输入成绩数量与各分数，输出及格列表和原来项数'),
C('把本例所说的三种多态放回各自问题里',
'本例回顾三种复用方式。重载让同一个名字接收不同参数组合。子类型多态让一个 Visitor 参数接收不同子类，再发出共同请求。参数多态则让同一份 ArrayList 定义在不同使用位置承载 Guest 或 Integer。|两种子类型并不意味着相应的可修改列表也能任意替换。例如不能把 ArrayList<Guest> 直接赋给 ArrayList<Visitor>，否则拿到后一份引用的人可能放入一个 Teacher，破坏原名单只装访客的约定。|泛型给许多错误一个更早暴露的机会，尤其是把字符串误加到访客表。它不能保证下标有效、值非空、计算逻辑正确，也不等于所有使用方式都会自动加速。',
T(['要解决的问题','用到的思路'],['max 接收整数或小数','重载'],['同一入口调用各类人员的介绍','子类型多态'],['一份列表实现可以存不同类型','参数多态']),
'为什么不能把一份可修改的访客列表直接当成任意人员列表使用？','那样可能经由另一份引用加入工作人员','这会破坏原来约定的元素类型。','访客不能当作人员','单个访客可以作为人员使用。','ArrayList 不能装任何子类','元素与指定类型相容即可。','想想接收 ArrayList<Visitor> 的方法被允许往里面加谁。')
],
[J(`ArrayList<Guest> a = new ArrayList<Guest>();
int n = in.nextInt();
for (int i = 0; i < n; i++) a.add(new Guest(in.next()));
for (Guest s : a) {
    System.out.println(s.getTag());
}
System.out.println(a.size());`,'',student),'3 A B C','A\nB\nC\n3',
[['ArrayList<Guest>','指定本次元素类型','声明和创建都显式写明访客。'],['a.add','加入相符类型','若在这里误传字符串而非 Guest，编译器能尽早发现。'],['for (Guest','省下手动转型','每轮直接把访客交给 s。']],
['把 a.add(new Guest(in.next())) 改为 a.add(in.next()) 会怎样？',['直接变成 Guest','编译时拒绝 String','运行时再自动解析一次'],1,'Guest 列表不接受一份普通字符串引用。'],'先做上面的错误改动并编译，然后恢复。再把右侧的 <Guest> 简写成 <>，比较这次程序的输出。'],
['使用泛型访客名单。读取 n 名访客后，给指定下标的访客改名。下标越界则保持全部原名。按加入顺序逐行输出姓名，最后打印名单人数。','输入 n（0 到 50），接 n 个姓名，再给要修改的整数下标 k 与新姓名。最后一行为当前人数。',
J(`ArrayList<Guest> a = new ArrayList<>();
int n = in.nextInt();
for (int i = 0; i < n; i++) a.add(new Guest(in.next()));
int k = in.nextInt();
String replacement = in.next();
if (⟦k > 0¦k >= 0⟧ && k < a.size()) {
    ⟦a.get(k).setTag("new");¦a.get(k).setTag(replacement);⟧
}
for (Guest s : a) System.out.println(s.getTag());
System.out.println(a.size());`,'',student),
[['3 A B C 1 Mei','A\nMei\nC\n3','中间记录'],['1 Alice 0 Bob','Bob\n1','第一项'],['0 0 Lin','0','空名单'],['2 A B 2 C','A\nB\n2','恰好等于项数'],['2 Bo Bo -1 A','Bo\nBo\n2','负下标']],
['先根据 a.size() 判断 k 能否访问，0 也是合法位置。','a.get(k) 能直接作为 Guest 使用。','调用 setTag(replacement)，不需要增删元素，最后项数保持不变。'],
['泛型列表相对原始列表最直接的变化是什么？',['不再需要合法下标','可以在编译时约束元素类型，读取时省去手动向下转型','所有元素都自动非空'],1,'元素类型与下标、空值等其他要求分开处理。']],
['请把旧写法中的 Object o 与 (Guest) o 改成参数化形式，并解释类型检查移到了什么地方。','先声明 ArrayList<Guest>，添加时编译器检查对象能否成为 Guest。读取时直接写 Guest s = a.get(i) 或 for (Guest s : a)，程序员不再为每次读取写显式转换。',['能给列表选适合的引用类型','能使用参数化的增强循环','能区分类型安全和运行时边界'],
[['ArrayList<Object> 和不带尖括号的 ArrayList 一样吗？','都可能容纳多种对象，但前者明确以 Object 参数化，仍参与泛型类型检查。原始用法主要为兼容旧代码，容易产生未检查操作。'],['列表里可以放 null 吗？','ArrayList 允许 null，泛型的元素声明不会自动把它排除。调用实例方法或自动拆箱前仍要考虑是否有实际目标。']]]
)

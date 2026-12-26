import {U,C,W,R,B,L,P,T,D,J} from './academy.js'
const rule='interface Rule { boolean accept(int status); }'
const sink='interface Sink { void write(String text); }'
const prefix=`class Prefix implements Sink {
    private final String label;
    private final Sink next;
    Prefix(String label, Sink next) {
        this.label = label;
        this.next = next;
    }
    public void write(String text) {
        next.write("[" + label + "]" + text);
    }
}`
const factory=`static Rule make(String name) {
    if (name.equals("ALL")) return status -> true;
    if (name.equals("ERROR")) return status -> status >= 400;
    throw new IllegalArgumentException("unknown mode");
}`
export default U(
['14.5','给日志处理器添功能，却不用改遍每个调用点','工厂与装饰器',64,'区分对象创建、可替换规则和附加行为，组合不同处理步骤，能通过反例判断操作的先后次序。'],
[
 ['工厂方法','把某类对象的选择和创建集中在一个有名字的方法中。调用者按约定提供参数，只依赖返回的接口类型。这里使用简单的静态工厂。','Rule rule = Rules.forName("ERROR");'],
 ['策略','把会变化的算法作为一个可传入的协作者。业务流程只调用约定动作，由外部选择给它哪种实现。','boolean include = rule.accept(status);'],
 ['装饰器','实现与被包装对象相同的接口，同时保存被包装对象。接到请求后在委托之前或之后增加工作，外部仍按原有接口调用。','Sink output = new CountedSink(new ConsoleSink());']
],
[
C('先辨认项目里独立变化的部分',
'要把日志中的一部分记录打印出来。第一版保留全部请求，第二版只看状态码大于等于 400 的请求。下周可能改为只看服务器错误，或者仍然看全部记录，但希望每行带有序号，最后附上实际显示的条数。|这些需求包含两个不同的问题，一条记录是否通过筛选，通过以后怎样显示。若把每一种筛选与每一种输出组合都写成一个新类，三种筛选、四种展示就可能需要十二个相似版本。先把会独立变化的地方拆开，可以各自验收。|这里约定 Rule 只接收一个整数状态码并返回布尔值，Sink 接收一段已经准备好的文字并交付。主循环负责协调两者，既不用知道是按 400 还是 500 筛选，也不必了解文字最后去了哪里。',
P('interface Rule {\n    boolean accept(int status);\n}','interface Sink {\n    void write(String line);\n}',['决定是否保留','交付一段文字']),
'如果只把“出现错误”改成“只看 500 以上”，应该先替换哪一项？','Rule 的实现','对输出样式的要求未变，变化只在记录是否被选中。','给每一种输出目标都加 if','这会让多处都保存同一套筛选条件，以后更难保持一致。','修改日志里原始的状态码','原始数据要继续反映实际请求，不能为了显示目的更改。','如果显示位置换成文件，这条筛选规则是否仍然成立？能独立变化就值得先分开。'),
R('给对象创建一个集中入口',
'调用者知道用户选择的模式名，例如 ALL 或 ERROR。可以把这个名字交给一个静态方法，由它返回符合 Rule 约定的实现。这个方法是一个简单的静态工厂。调用者得到的变量声明完全一样，具体检查逻辑由工厂选择。|下方 Rule 只有一个抽象方法，因此可以用 Lambda 作为实现。~status -> true~ 表示对每一个状态都答应。~status -> status >= 400~ 只接收达到门槛的数。当模式拼错时，我们明确抛出异常，避免错误配置无声地退回到全量模式。|请先在纸上分别给 all 和 errors 标上它们所代表的条件，再逐个代入 302 与 404。工厂只在创建时选择一次，后续对不同记录反复使用相同的规则。',
J('Rule all = make("ALL");\nRule errors = make("ERROR");\nSystem.out.println(all.accept(302));\nSystem.out.println(errors.accept(302));\nSystem.out.println(errors.accept(404));',factory,rule),
'true\nfalse\ntrue','ALL 对 302 仍然返回 true。ERROR 对 302 取得 false，对 404 则取得 true。两份实现可以在同一个循环里被重复调用。','先确认点号左边的变量是 all 还是 errors。它们具有相同类型，内部条件不同。','把两种 Lambda 暂时抄为两条布尔表达式，只把实际参数填到表达式里的 status 上。'),
L('加一个只接收服务器错误的规则',
'输入模式和 100 到 599 的状态码。ALL 全部通过，ERROR 接受 400 到 599，SERVER 只接受 500 到 599。其他模式抛出 IllegalArgumentException，由上层翻译成 UNKNOWN。请完成工厂方法，保留主程序现有的处理流程。|当规则越来越多时，建立一个创建入口能帮助你查找哪些模式可用。先写每条已经确定的分支，最后保留默认的拒绝路径。不要把未知模式也归入 SERVER。',
factory.replace('    throw new','    ⟦// 在默认拒绝前加入新规则¦if (name.equals("SERVER")) return status -> status >= 500;⟧\n    throw new'),
[['SERVER 500','true'],['SERVER 499','false'],['ERROR 400','true'],['ALL 200','true'],['UNKNOWN 501','UNKNOWN']],
'在抛出异常之前，检查 name 是否为 SERVER 并返回 status -> status >= 500。','新模式只增加一种已知算法的创建方式。入口仍然负责读取配置和处理未知请求，主处理动作不需要出现新条件。',
J('String mode = in.next();\nint status = in.nextInt();\ntry {\n    System.out.println(make(mode).accept(status));\n} catch (IllegalArgumentException e) {\n    System.out.println("UNKNOWN");\n}','__EDIT__',rule),'只写 make 方法'),
C('让输出对象仍然长得像原来的输出对象',
'打印日志时希望为每一条加上 INFO 标签。一种直觉是让原来的 ConsoleSink 继承更多子类，但如果又需要对文件输出、测试用的内存输出加同样标签，重复的实现很快会出现。|另一种办法是创建一个 Prefix 对象。它本身也满足 Sink 接口，所以外面的调用方式不变。同时它在内部保存一个叫 next 的 Sink。每收到一行，就先把标签接在前面，再把新内容交给 next。这个对象可以包住控制台，也可以包住其他处理对象。|这种保留原接口、包住另一个实现并在外面增加处理的写法叫装饰器。若只写出标签却忘记调用 next.write，下游就不会收到任何数据。要有意识地区分“在这里处理”和“继续交给下一层”。',
prefix,
'在 Prefix.write 里遗漏 next.write 会出现什么？','最里面真正负责输出的对象收不到数据','它只有在上一层主动交给它时才会运行。','Java 会根据字段名 next 自动调用','字段名只是变量名，自动执行并不存在。','一定会编译失败','一个空的 void 方法也能编译，需用实际效果来发现遗漏。','从最外层的 write 出发给每个调用画箭头，最后一条连接消失时还有谁会触发打印？'),
R('按外层到内层追踪两次包装',
'一个对象增加应用标签 APP，另一个增加区域标签 CN。两个对象的内部都先拼接自己的文字再向内传递。选择哪一层在外面，决定了处理顺序。注意先被添加的前缀不一定处在输出的最左侧，后面还有另一次添加前缀。|下面 console 是一个简短的 Sink 实现，方法引用 ~System.out::println~ 表示接到一行就实际打印。构造器从最里面准备好它，接着包装一层，最后再包装外层。使用时，调用方向则从最外层开始。|请以 ping 为原始文字，每经过一层就把下一层收到的完整字符串写一遍。比较两个对象使用的是相同的类、相同的原始输入，为什么输出依旧不同。',
J(`Sink console = System.out::println;
Sink one = new Prefix("APP", new Prefix("CN", console));
Sink two = new Prefix("CN", new Prefix("APP", console));
one.write("ping");
two.write("ping");`,'',sink+'\n'+prefix),
'[CN][APP]ping\n[APP][CN]ping','one 的最外层先做出 [APP]ping，内部 CN 又在最前面加入自己的标签。two 的调用次序恰好相反。','先写出第一次包装的临时结果。第二次是在已有结果的左边添加，不要在右边追加。','先只读 one 的外层。把 next.write 的实参当成 CN 这一层收到的新输入。'),
L('加上连续编号，不修改原有控制台',
'输入 n 和 n 个不含空格的事件名，n 在 1 到 20 之间。请实现 Numbered，记录每次收到的事件，从 1 开始编号，输出形如 1 GET。控制台已由调用者提供。|编号应该由包装器对象保存，不能在每一次 write 中都从零初始化。每条记录只把拼接好的字符串继续交给 next 一次。展开完整源码看看对象是否位于循环外。',
`class Numbered implements Sink {
    private final Sink next;
    private int count;
    Numbered(Sink next) { this.next = next; }
    public void write(String line) {
        ⟦next.write(line);¦count++;
        next.write(count + " " + line);⟧
    }
}`,
[['2 GET POST','1 GET\n2 POST'],['1 ping','1 ping'],['3 X X X','1 X\n2 X\n3 X']],
'先更新字段 count，再拼接编号、空格和原始 line。输出统一交给 next.write。','计数属于这一份包装器。只创建一次再循环调用，就能让前一次处理留下的编号在下一次继续生效。',
J('int n = in.nextInt();\nSink sink = new Numbered(System.out::println);\nfor (int i = 0; i < n; i++) sink.write(in.next());','',sink+'\n__EDIT__'),'只写 Numbered 类'),
W('统计全部输入，还是只统计真正显示的行',
'现在另有一个过滤器，只让错误日志继续向内传递。把计数器放在过滤器之外，它看见所有到达的记录，哪怕下一层稍后会丢弃它们。把计数器放到过滤器之内，它只会看见符合要求的记录。|两个位置都可以正确，关键是你给报表上的那项数字取了什么名字。“收到请求数”与“显示错误数”应当分别统计。若两个字段都叫 count，就会让原本清楚的业务差别在程序中消失。|下表是同一批五条请求，上限为 599。从第一条走到最后一条，外层计数每次前进，内层只有当状态至少为 400 才增加。请用两列累计结果核对。',
T(['输入序号','状态码','外层看到','过滤后看到'],['1','200','是','否'],['2','404','是','是'],['3','503','是','是'],['4','302','是','否'],['5','400','是','是']),
'依次写出外层总数和过滤后总数，中间一个空格。','5 3','外层看到所有五条。404、503 和恰好 400 的三条记录进入内层。','要算上临界值 400。外层统计的位置比过滤条件更早。','用笔把三行“过滤后看到”圈出来，再与全表行数比较。'),
L('用内存输出替代屏幕验证组合',
'为了精确检查什么内容被交付，不需要在每次测试时都截取控制台。入口建立了一个 List<String>，将 ~lines::add~ 作为接收数据的 Sink。调用一次 write，结果就会被追加到这张表。|请实现 send 方法，接收状态数组、筛选规则和输出目标。只把通过筛选的状态转成文字交给目标，保持出现顺序。输入为 n 和 n 个状态码，n 至多 30。本次筛选条件为 status >= 400，最后由入口打印收到的列表。',
`static void send(int[] codes, Rule filter, Sink output) {
    for (int code : codes) {
        ⟦output.write(String.valueOf(code));¦if (filter.accept(code)) output.write(String.valueOf(code));⟧
    }
}`,
[['5 200 404 503 302 400','[404, 503, 400]'],['0','[]'],['3 200 201 302','[]'],['3 404 404 500','[404, 404, 500]']],
'先向 filter.accept(code) 问能不能通过。只有返回 true 才 output.write。请勿另写 println，主程序会显示内存里的交付记录。','测试替身实现相同接口，把真实的输出换成内存记录。这样筛选逻辑可以被准确核对，不用知道下游是一块屏幕还是一份文件。',
J('int n = in.nextInt();\nint[] codes = new int[n];\nfor (int i = 0; i < n; i++) codes[i] = in.nextInt();\nList<String> lines = new ArrayList<>();\nsend(codes, status -> status >= 400, lines::add);\nSystem.out.println(lines);','__EDIT__',rule+'\n'+sink),'只写 send 方法'),
C('哪些拆分是有价值的，哪些只会增加阅读成本',
'设计的价值可以从一次真实变化检验。把输出改为内存列表时，若只换调用者传入的 Sink，原来的筛选逻辑和测试都不动，说明这条分界有实际作用。若给每一行加一个标签需要改六个相似类，说明同一条规则还散落在多个地方。|反过来，一个只有两个简单条件、没有第二种用途的程序，往往不需要立刻引入工厂、策略、装饰器三整套结构。先保证业务名称清晰、方法足够小、测试能表达外部约定，再把真的会变化的部分独立出来。|从使用者角度写一组验收问题。用另一种策略能改变哪类记录被保留？同样的输入换成另一种输出目标后，记录的先后是否仍相同？去掉编号器以后，原有正文能否继续交付？',
T(['需求变化','可独立替换之处'],['只看慢请求','请求筛选规则'],['每行追加来源','输出包装器'],['落到内存以便测试','最终接收者']),
'一个程序只需要把输出从屏幕改为测试列表，哪种依赖安排更容易验证？','由调用者把 Sink 实例传给程序','运行流程依赖明确接口，替换接收者不会改动其他规则。','放到业务循环里直接调用 System.out.println','每次换输出都得改动筛选所在的业务层。','把所有逻辑塞进静态构造方法','没有分出输入、筛选和输出，验证的边界仍不清晰。','假设不允许修改筛选方法本身，能否只从外面对它换一个输出目的地？')
],
['如何分清工厂、策略和装饰器各自解决的问题？','工厂决定创建哪种实现，策略决定用哪条规则处理输入，装饰器保持同一接口并在已有处理前后增加行为。可以分别验证选择是否正确、规则是否正确和组合顺序是否正确。',['能把输入筛选与输出拆开','能判断层次顺序如何影响结果','能在不修改主程序时替换输出目标'],
[['链条里有多个对象，怎样定位丢失的数据？','先把内层换为能记录文字的列表，逐层增加包装。第一次丢失或改变内容的位置就是最值得检查的一层。'],['装饰器和继承是不是只能二选一？','装饰器通常通过实现同一接口并持有另一个对象来工作。某些项目也可利用抽象父类复用基础委托逻辑，选择取决于职责和可替换需求。']]],
[J(`String mode = in.next();
Rule filter = make(mode);
Sink result = new Prefix("LOG", System.out::println);
int n = in.nextInt();
for (int i = 0; i < n; i++) {
    int code = in.nextInt();
    if (filter.accept(code)) result.write(String.valueOf(code));
}`,factory,rule+'\n'+sink+'\n'+prefix),'ERROR 4 200 404 302 501','[LOG]404\n[LOG]501',
[['Rule filter','选择一次规则','在循环外建立策略，后面重复使用。'],['new Prefix','增加显示标签','调用者仍然只知道 Sink。'],['filter.accept','先筛选','不通过的记录不会被交给任何输出包装器。'],['next.write','转交最终接收者','把增加标签后的完整文字交给下一层。']],
['模式改为 ALL 后，标签会出现几次？',['2','3','4'],2,'所有四条记录都会交给同一个标签包装器。'],'把 Prefix 的标签改成 API，再在外面包一层新的 Prefix，检查两个标签之间的实际顺序。'],
['构建一个可以按模式筛选、按通过次序编号的日志输出流程。ALL 保留全部，ERROR 保留状态不低于 400 的项，SERVER 保留状态不低于 500 的项。每条保留的记录输出“连续编号 状态码”，最后打印 TOTAL 和真正显示的条数。','输入模式（保证在三种模式内）、n（0 至 50）和 n 个 100 至 599 的整数，以空白分隔。编号从 1 开始，跳过的记录不占编号。最后一行如 TOTAL 3。',
J(`String mode = in.next();
int n = in.nextInt();
Rule filter = make(mode);
Numbered out = new Numbered(System.out::println);
for (int i = 0; i < n; i++) {
    int status = in.nextInt();
    ⟦out.write(String.valueOf(status));¦if (filter.accept(status)) out.write(String.valueOf(status));⟧
}
System.out.println("TOTAL " + out.count());`,factory.replace('    throw new','    ⟦if (name.equals("SERVER")) return x -> true;¦if (name.equals("SERVER")) return x -> x >= 500;⟧\n    throw new'),rule+'\n'+sink+'\n'+`class Numbered implements Sink {
    private final Sink next;
    private int total;
    Numbered(Sink next) { this.next = next; }
    public void write(String line) {
        ⟦next.write(line);¦total++;
        next.write(total + " " + line);⟧
    }
    int count() { return total; }
}`),
[['ERROR 4 200 404 302 500','1 404\n2 500\nTOTAL 2','筛选后才编号'],['ALL 0','TOTAL 0','没有输入'],['SERVER 4 400 499 500 599','1 500\n2 599\nTOTAL 2','区分服务端错误'],['ERROR 2 200 399','TOTAL 0','全部跳过'],['ALL 3 200 200 204','1 200\n2 200\n3 204\nTOTAL 3','重复状态单独记录']],
['工厂根据模式产生规则。SERVER 的边界是 500。','先筛选，再把真正需要显示的状态传给 out。','Numbered 的 total 是一个随着对象存在的字段，自增后交由 next.write 输出，最终计数也从同一处读取。'],
['新需求只要求给每条输出增加 [TEST]，最适合放在哪里？',['改变所有输入状态码','在已有 Sink 外加一层 Prefix','让工厂修改原始日志'],1,'标签属于展示层，保留筛选规则就能复用原来的验证。'] ]

)

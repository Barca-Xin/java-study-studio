import {U,C,W,R,B,L,P,T,D,J} from './academy.js'
const range=`final class Range {
    final int low, high;
    private Range(int a, int b) { low = a; high = b; }
    static class Builder {
        int low = 0, high = 100;
        Builder low(int n) { low = n; return this; }
        Builder high(int n) { high = n; return this; }
        Range build() {
            if (low < 0 || high > 60000 || low > high) {
                throw new IllegalArgumentException();
            }
            return new Range(low, high);
        }
    }
}`
export default U(
['14.3','把一组经常改错的参数变成可靠配置','嵌套类与不可变对象',62,'使用静态嵌套类和构建器组织可选参数，在提交配置时统一校验，并通过独立副本保护已完成的配置。'],
[
 ['静态嵌套类','声明在另一个类内部并带 static 的类。它的名字属于外层类，但建立实例时不要求已有一个外层对象。','Report.Builder plan = new Report.Builder();'],
 ['不可变对象','在创建以后，对外能够观察到的逻辑状态不再改变。除了私有字段和固定引用，还要保护内部可变对象，不能把修改通道泄露出去。','List<String> safe = Collections.unmodifiableList(new ArrayList<>(source));'],
 ['构建器 Builder','用独立的对象收集创建所需的信息，允许分多步设置可选项。调用 build 时完成校验，并产生一份应用可以放心使用的对象。','Config c = new Config.Builder().limit(10).build();']
],
[
C('三个相邻整数为什么比三个不同名字难读',
'日志报表需要一页显示的条数、最小耗时、最大耗时。调用 ~new Report(20, 200, 500)~ 时，若把前两个数字放反，编译器仍只看见三个 int。要判断哪一个是页数上限，读代码的人不得不回到定义处查看。|一种改进是先把几个数字存进名字清楚的局部变量。若可选参数更多，也可以使用一个暂时的构建对象，依次调用 limit、minimum、maximum 这样带名字的方法。最后生成一份正式配置，此后执行报表时只需要接收这一个对象。|构建器会增加一些代码。一个参数的简单构造通常没有必要绕这么远。判断它是否有价值，要看调用者是否经常混淆同类型参数、默认值是否多、以及能否在一个地方检查跨字段约束。',
P('new Report(20, 200, 500);','new Report.Builder()\n    .limit(20)\n    .minimum(200)\n    .maximum(500)\n    .build();',['按位置传参','按名称逐项设置']),
'第二种写法直接改善了哪一个问题？','从调用位置就能辨认每个数字对应的业务含义','每个值靠近说明它用途的方法名，核对时不必只依赖位置记忆。','任何错误配置都会自动被拒绝','拒绝不合法参数仍然需要程序员实现校验。','对象一定会占用更少内存','引入构建器还多了一个构建过程，重点在调用清晰和约束组织。','试着不打开 Report 的定义，分别指出两段调用中 200 是什么。'),
R('把辅助类型放回它服务的对象旁边',
'构建器只用于生成 Report。可以把它声明在 Report 的类体里，名字就成为 ~Report.Builder~。这里在 class Builder 之前写 static，表示创建它无需先拥有一份 Report。否则想创建第一份报表时，还得先提供已经存在的报表，依赖关系就反了。|静态嵌套类本身仍然可以有实例字段。两个 Builder 对象的 limit 可以完全不同。static 描述它和外层类的关系，不会自动把 limit 变成所有构建器共享的字段。|下面默认值为 20。只修改 a 的字段，随后分别打印两份构建器中的数值。注意 new 出现了几次，还可以思考程序有没有创建过真正的 Report 实例。',
J('Report.Builder a = new Report.Builder();\nReport.Builder b = new Report.Builder();\na.limit = 5;\nSystem.out.println(a.limit);\nSystem.out.println(b.limit);','',`class Report {
    static class Builder {
        int limit = 20;
    }
}`),
'5\n20','程序创建了两个 Builder 对象，没有先创建 Report。a 和 b 分别有自己的实例字段，给其中一个赋值不会改变另一个。','static 写在 Builder 类型的声明上。limit 自己的声明并没有 static。','给 a 和 b 各画一个初始为 20 的格子，只在 a 的格子里改成 5。'),
L('给日志参数加一个有用的默认值',
'不提供条数时使用 20，调用 limit(n) 时记住新的值，合法输入 n 在 1 到 100 之间。入口会先打印默认值，再调用 limit，最后打印修改后的值和返回对象是否仍是原来的构建器。请完成这个静态嵌套类。|普通的 set 方法可以使用 void。这里为了让调用能够接着写成 ~builder.limit(5).build()~，希望方法交回当前正在使用的这个对象。返回类型与 return 表达式都要和这个目标一致。',
`static class Builder {
    private int value = ⟦0¦20⟧;
    Builder limit(int n) {
        ⟦return new Builder();¦value = n;
        return this;⟧
    }
    int value() { return value; }
}`,
[['5','20\n5\ntrue'],['20','20\n20\ntrue'],['100','20\n100\ntrue']],
'写入当前对象的 value，接着 return this。若返回 new Builder()，调用者后续修改的将是另一份空配置。','链式调用能够成立，是因为每次返回后仍得到具备相应方法的对象。本例选用同一份临时构建器继续积累修改。',
J('Report.Builder b = new Report.Builder();\nSystem.out.println(b.value());\nReport.Builder ref = b.limit(in.nextInt());\nSystem.out.println(b.value());\nSystem.out.println(b == ref);','','class Report {\n    __EDIT__\n}'),'只写 Report 里的静态 Builder 类'),
W('构建过程可变，交出去的结果保持稳定',
'下一步要区分两个生命周期。临时报表设置允许不断修改，用户也许会连续试 10 行与 50 行两种大小。已经生成的正式配置需要保持创建那一刻的值，避免第一份报表在生成到一半时被第二次操作影响。|下面 Report 把构造方法设为 private，外部只通过 Builder.build 创建。静态嵌套类可以访问外层类的私有构造方法，因此这个写法能够编译。每次 build 都新建一份 Report，把当前整数复制到它自己的 final 字段。|判断输出时，分别记录 builder、first、second。在调用 limit(8) 后，哪一个对象仍然保留早先的 4？两次调用 build 是否会返回同一个对象？',
`final class Report {
    final int limit;
    private Report(int n) { limit = n; }
    static class Builder {
        int n = 20;
        Builder limit(int x) { n = x; return this; }
        Report build() { return new Report(n); }
    }
}
// 在 main 中
Report.Builder b = new Report.Builder();
Report first = b.limit(4).build();
Report second = b.limit(8).build();
System.out.println(first.limit);
System.out.println(second.limit);
System.out.println(first == second);`,
'请按顺序写出这三次打印的结果。','4\n8\nfalse','第一次 build 时复制了 4，第二次复制了 8。创建了两个不同的 Report 实例，引用身份不相同。','b 被复用，两个 build 的结果却不是 b 本身。每次都运行 new Report。','把 build 视为一个明确的时间点，分别抄录那时的整数，不要让原来的记录自动跟着变。'),
C('只读视图会不会跟着原列表变化',
'现在要给配置添加要包含的日志级别。~Collections.unmodifiableList~ 可以返回不能通过这个入口直接增删的视图。如果直接包住调用者手中的原列表，调用者仍可通过旧名字追加内容，视图会看到同样的改变。|要冻结名单，先用 new ArrayList<>(source) 创建一个独立的内部列表，再把这个内部列表变成不可直接修改的视图。这样既避免外面从旧入口写入，也能限制从新入口增删。这里每个元素本身是不可变字符串，所以只复制这一层足够。|如果列表里是可变的 User 对象，复制的仍是指向同一批用户的引用。此时应进一步决定是否要复制用户字段、改存不可变值，或者只保存唯一代号。',
P('this.tags = Collections.unmodifiableList(tags);','this.tags = Collections.unmodifiableList(\n    new ArrayList<>(tags));',['只关闭当前入口','先独立复制再限制改动']),
'调用者保留传进来的列表并执行 clear，哪种写法能保证配置中的字符串名单仍然保留？','第二种','包装前先建立独立副本，不再依赖调用者的原列表。','第一种也一定可以','只读视图阻止通过视图改动，不能阻止原所有者从原对象上删除。','都不行，String 也一定会被一起清空','clear 删掉的是列表里的引用，不会自动清空独立列表。','先数目前有几个真实 ArrayList，再看 clear 操作的是哪一个。'),
L('为正式报表保存独立的级别名单',
'主程序输入两个级别，创建原列表后交给 Filter，随后清空原列表，再试着通过 filter.levels() 增加临时级别。要求仍能打印初始两项，且第二个入口拒绝增加。主程序会把预期的 UnsupportedOperationException 翻译为 LOCKED。|请在构造方法内复制并包装列表，保留原输入顺序。只把字段声明成 final 还不够，它限制字段以后换一个列表，无法直接限制列表内容。',
`final class Filter {
    private final List<String> levels;
    Filter(List<String> values) {
        levels = ⟦values¦Collections.unmodifiableList(new ArrayList<>(values))⟧;
    }
    List<String> levels() { return levels; }
}`,
[['INFO WARN','[INFO, WARN]\nLOCKED'],['A A','[A, A]\nLOCKED'],['ERROR DEBUG','[ERROR, DEBUG]\nLOCKED']],
'从内向外写。先 new ArrayList<>(values)，再调用 Collections.unmodifiableList 包住这个新的列表。','先清空原表检查有没有共享底层列表，再尝试从新入口改写检查访问限制。两种检查验证了不同的保护。',
J('List<String> values = new ArrayList<>();\nvalues.add(in.next());\nvalues.add(in.next());\nFilter filter = new Filter(values);\nvalues.clear();\nSystem.out.println(filter.levels());\ntry {\n    filter.levels().add("TEMP");\n    System.out.println("CHANGED");\n} catch (UnsupportedOperationException ex) {\n    System.out.println("LOCKED");\n}','','__EDIT__','java.util.Collections'),'只写 Filter 类'),
R('最低和最高耗时，应该在哪一步同时检查',
'我们先设置下限，再设置上限。假设原先上限是 100，用户准备将区间改成 300 到 500。刚调用 minimum(300) 时，临时状态是 300 到 100。如果立刻按完整区间校验，就会把本来能合法完成的操作拒绝在中间。|把只能单独判断的前提和依赖多个字段的前提分开。每个耗时必须非负可以单独验证。而 ~min <= max~ 依赖两个值的最终组合，适合放在 build 这一步。这样调用者还能自由调整设置顺序。|下面第一次 build 得到合格配置。之后程序改小上限，第二次 build 必须拒绝。请查看第一次交出的正式对象，在失败之后是否仍能正常使用。',
J(`Range.Builder b = new Range.Builder();
Range first = b.low(300).high(500).build();
try {
    b.high(200).build();
} catch (IllegalArgumentException ex) {
    System.out.println("BAD");
}
System.out.println(first.low + " " + first.high);`,'',range),
'BAD\n300 500','第二次构建时 300 大于 200，因此抛出异常。第一次已经产生了独立结果，不会随着构建器的临时状态一起损坏。','先创建的 first 与 b 是两个对象。第二次失败不代表第一次的结果会消失。','给 build 之前的设置列两行，只看哪一行满足 low 不大于 high。'),
L('只在提交配置时生成合法区间',
'输入两个整数作为最低和最高耗时。约定 0 ≤ low ≤ high ≤ 60000，等于时合法。成功时输出包含端点的整数取值个数，失败由调用者输出 BAD。请在 build 里先判断整个约定，不符合时抛出 IllegalArgumentException。|不要在校验外面执行一个事后修补，把上下限偷偷交换后交付，这会改变用户原先写下的条件。只在条件完整成立时调用外层私有构造方法。',
`Range build() {
    ⟦// 检查完整区间¦if (low < 0 || high > 60000 || low > high) {
        throw new IllegalArgumentException();
    }⟧
    return new Range(low, high);
}`,
[['0 0','1'],['20 35','16'],['30 20','BAD'],['-1 10','BAD'],['1 60001','BAD'],['0 60000','60001']],
'无效情况用 || 连接。只要下限为负、上限过大、或下限超过上限，就拒绝。','输入相等时表示恰好一个有效值。构建通过后，下游知道这一定是一个不会被随意修改的合法范围。',
J('int a = in.nextInt(), b = in.nextInt();\ntry {\n    Range r = new Range.Builder().low(a).high(b).build();\n    System.out.println(r.high - r.low + 1);\n} catch (IllegalArgumentException ex) {\n    System.out.println("BAD");\n}','',''+range.replace(/Range build\(\)[\s\S]*?\n        }/,'__EDIT__')),'只写 Builder 内的 build 方法'),
C('什么时候简单的构造方法就够了',
'通过构建器可以表达许多可选设置，代价是要维护一套附加的类型、字段和方法。若一个坐标只有两个必填参数，并且构造后无需反复分步设置，清楚的构造方法或有名字的静态工厂通常更简洁。对于参数很多、跨字段关系复杂的报表，构建器就更容易控制交付点。|静态嵌套类和普通内部类也有区别。非静态成员内部类持有关联的外层实例，可以直接使用那一个外层对象的实例状态。静态嵌套类没有自动关联的外层实例，自己需要某个实例时必须明确接收。|先选择最小的可维护设计，再用测试保证对象合法、重复构建独立、列表不被外部改写。这些可观察的性质才是我们选用实现手段的依据。',
T(['问题','优先考虑'],['只有两个明确必填值','直接构造'],['多项可选且组合时需要校验','构建器'],['必须依赖某个现有外部对象','显式引用或非静态内部类']),
'一个构建器用来创建第一份正式配置，哪一种关系更自然？','不要求先有外层配置实例的静态嵌套类','构建器在正式对象诞生之前就可以工作。','必须先建立正式配置才能建立构建器','这会让第一次创建配置时遇到循环依赖。','把所有设置字段都声明成 static','这样不同构建操作容易互相影响。','问一句，第一份配置还不存在时，谁负责先收集这些参数？')
],
['怎样避免第一份已经生成的报表被后面的修改悄悄改变？','每次 build 创建独立结果。结果保留经过校验的数值，引用类型按需要复制，暴露的访问方法避免交出可变的内部对象。构建器可以继续改动已有的临时设置。',['能解释静态嵌套类','会检查只读视图是否仍然共享数据','能把跨字段约束放到提交点'],
[['只把外层类声明为 final 会不可变吗？','final class 限制继承，不会阻止它自己的方法改写字段。还需要设计字段、构造路径和公开方法。'],['JDK 17 的 record 能替代所有构建器吗？','record 能简洁表达许多值对象，但引用分量仍可能指向可变数据。多项可选设置和分步收集也可能仍然需要额外构建逻辑。']]],
[J('int lower = in.nextInt();\nint upper = in.nextInt();\ntry {\n    Range r = new Range.Builder().low(lower).high(upper).build();\n    System.out.println(r.low + " " + r.high);\n} catch (IllegalArgumentException ex) {\n    System.out.println("BAD");\n}','',range),'10 30','10 30',
[['new Range.Builder','单独收集设置','两个设置方法都返回当前 builder，最终才调用 build。'],['private Range','限制构造入口','只从类型内部交付已经验证过的结果。'],['if (low <','检查关联条件','只要上限在下限之前，就拒绝生成对象。']],
['将输入换成 30 10，哪一处首先拒绝它？',['low 的赋值','build 的完整校验','println'],1,'设置阶段允许暂时不完整的组合，build 负责最后确认。'],'用 10 10 和 −1 10（负号用英文半角）各运行一次，观察边界是否按约定处理。'],
['为日志查询建立一份不可变的分页配置。页码须为 1 到 1000，每页条数为 1 到 100。构建器的默认条数为 20。先只设页码并构建第一份，再在同一构建器上设置条数并构建第二份。两份都成功才输出各自的起始下标，分别一行。任意失败只输出 BAD。','输入页码和第二份配置的条数，均为 int。第一项下标从 0 开始，起点为 (页码−1) × 条数。不要让修改临时设置影响第一份结果。',
J(`int page = in.nextInt(), size = in.nextInt();
try {
    Page.Builder builder = new Page.Builder().page(page);
    Page a = builder.build();
    Page b = builder.size(size).build();
    System.out.println(a.start());
    System.out.println(b.start());
} catch (IllegalArgumentException ex) {
    System.out.println("BAD");
}`,'',`final class Page {
    final int page, size;
    private Page(int page, int size) {
        this.page = page;
        this.size = size;
    }
    int start() { return ⟦page * size¦(page - 1) * size⟧; }
    static class Builder {
        int p = 1, s = ⟦1¦20⟧;
        Builder page(int n) { p = n; return this; }
        Builder size(int n) { s = n; return this; }
        Page build() {
            ⟦// 检查页码与条数¦if (p < 1 || p > 1000 || s < 1 || s > 100) {
                throw new IllegalArgumentException();
            }⟧
            return new Page(p, s);
        }
    }
}`),
[['3 5','40\n10','复用构建器'],['1 100','0\n0','首页'],['0 9','BAD','页码下限'],['1000 100','19980\n99900','合法上限'],['3 101','BAD','第二次构建失败'],['1001 1','BAD','页码超限']],
['在 Builder 内保留默认条数 20，只有第二次设置才会覆盖。','在 build 前用早返回或异常分别拒绝两个字段的上下界。','第 1 页前面已经有 0 页，起始下标是 (page - 1) * size。用第 3 页的两种条数验证独立性。'],
['Builder 中保存一个可以继续修改的列表，正式对象要冻结其中的字符串，怎样处理较稳妥？',['直接保留传入的列表','只把引用字段加 final','先独立复制，再用只读视图封装'],2,'独立副本隔离旧入口，只读视图限制通过新入口修改。'] ]

)

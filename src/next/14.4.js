import {U,C,W,R,B,L,P,T,D,J} from './academy.js'
const annotation=`@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.METHOD)
public @interface Check {
    String value();
}`
const methods=annotation+`
@Check("合计")
public static boolean sum() { return 2 + 3 == 5; }
@Check("空输入")
public static boolean empty() { return false; }
public static boolean helper() { return true; }`
const checks=`public static boolean ok() { return true; }
public static boolean wrong() { return false; }
public static boolean broken() { return Integer.parseInt("X") > 0; }`
export default U(
['14.4','让程序读懂方法旁边的说明','注解与反射',65,'区分注解与执行逻辑，能通过公开方法的元数据识别课堂自测、调用已知签名的方法并解释不同的失败阶段。'],
[
 ['注解 Annotation','附着在程序声明上的结构化信息，使用 @interface 定义。谁读取它、何时读取、读完做什么，需要由相应的编译器或程序明确决定。','@Retention(RetentionPolicy.RUNTIME)\n@Target(ElementType.METHOD)\npublic @interface Check { String value(); }'],
 ['反射 Reflection','运行时通过 Class、Method 等对象了解类型提供了哪些成员，读取它们的信息，或在具备访问权限时发起调用。','Method method = Main.class.getMethod("count");\nString name = method.getName();'],
 ['InvocationTargetException','通过 Method.invoke 调用的目标方法本身抛出异常时，反射 API 会用这个异常包裹原始原因。查找方法失败属于更早的阶段。','catch (InvocationTargetException e) {\n    Throwable cause = e.getCause();\n}']
],
[
C('先把注解和真正执行的动作分开',
'前面写重写方法时，常常在上面加 ~@Override~。如果签名拼错，编译器会给出提示。现在我们想仿照测试工具，给一些方法标注“这是一项自测”。这条标记本身会不会自动调用方法、比较答案并生成报告？|注解只是结构化信息。Override 有效果，是因为编译器知道如何检查它。我们自己定义的 ~@Check~ 需要另写一段读取规则的程序。它要决定找哪些方法、调用参数是什么、怎样解释返回值，以及遇到异常要不要继续。|普通注释适合人读，却不自动成为反射元数据。注解允许明确规定可以写在哪些地方、哪些信息必须提供。先把要实现的工具压缩成一个最小目标，只认识公开、静态、无参数并且返回 boolean 的方法。',
P('// 测试这条规则\npublic static boolean day() { return true; }','@Check("日期")\npublic static boolean day() { return true; }',['普通说明','工具可识别的标记']),
'只在方法上加自己声明的 @Check，程序启动时会自动运行所有自测吗？','不会，还要有主动查找和执行它们的程序','标记描述信息，执行逻辑需要专门编写。','会，任何 @ 开头的标记都由 JVM 自动执行','只有了解标记含义的工具才知道应该执行哪些动作。','只有把注解写到上一行才会自动运行','换行影响阅读，不能代替负责解释标记的程序。','把课程中的“已标记待复习”和“实际重新做了一遍题”分开想。'),
R('一个方法也能作为数据被查询',
'~Main.class~ 表示 Main 这个类型对应的 Class 对象。通过它的 getMethod 可以按方法名和形参类型取得一份公开方法描述。这里传入 calculate 和两个 ~int.class~，表示寻找两个基本类型整数作为参数的公开方法，不能把它们误写成 Integer.class。|取得的 ~Method~ 对象提供名字、参数个数、返回类型等信息。光是取得它并没有执行方法体。直到显式调用 invoke，才发生真正的计算。这里的 calculate 是静态方法，invoke 第一个参数放 null，不需要某个 Main 对象作为接收者。|请看四次打印，前三项都只是读取描述。最后一次把 4 和 5 交给之前定位的方法。int 结果通过反射接口返回时会被装箱，直接打印仍然看见它的数值。',
J(`Method m = Main.class.getMethod("calculate", int.class, int.class);
System.out.println(m.getName());
System.out.println(m.getParameterCount());
System.out.println(m.getReturnType().getSimpleName());
System.out.println(m.invoke(null, 4, 5));`,'public static int calculate(int x, int y) { return x * y; }','','checked'),
'calculate\n2\nint\n20','按名字和两个 int 找到同一个方法，描述显示参数数目 2，返回类型是基本类型 int。调用后得到 4 乘 5 的结果。','getReturnType 描述源码声明的返回类型，所以第三行写 int。最后一行才执行乘法。','先遮住方法体，只根据签名写出三项信息。再打开方法体，把两个参数代进去。'),
B('找出 String 的两个不同版本',
'String 提供一个参数和两个参数的 substring。输入由英文字母组成的单词，长度至少为 3。请通过反射取得两个 int 参数的公开版本，作用在输入字符串上，截取下标 1 到 3 之前的两个字符。第一行打印参数个数，第二行打印截取结果。|这次和刚才的静态调用不同，substring 属于具体字符串实例。invoke 的第一个位置要传哪个字符串，后面才是两个下标。可以用直接调用 text.substring(1,3) 手算核对。',
`String text = in.next();
Method cut = String.class.getMethod("substring", ⟦int.class¦int.class, int.class⟧);
System.out.println(cut.getParameterCount());
System.out.println(cut.invoke(⟦text, 1¦text, 1, 3⟧));`,
[['ABCDE','2\nBC'],['cat','2\nat'],['Java','2\nav'],['xyzq','2\nyz']],
'getMethod 中同时提供两个 int.class，invoke 中先放目标对象，再放实际整数 1 和 3。','getMethod 按声明的形参类型定位重载。调用是否需要接收者则由该方法是不是静态决定。普通项目明确知道方法时直接调用通常更清楚。','checked'),
C('哪些注解能在运行时找得到',
'自定义注解用 ~@interface~ 声明。下面的 value 看起来像无参数方法，它描述一个必须提供的字符串属性。只有这个属性需要写时，~@Check("金额")~ 可以省略 value 这个名字。|注解本身还可以带有说明它怎样工作的注解。~@Target(ElementType.METHOD)~ 限制我们的标记只放到方法上。~@Retention(RetentionPolicy.RUNTIME)~ 要求运行时仍然保留这份信息，这样反射 API 才能找到它。如果不声明 Retention，默认策略是 CLASS，编译产物中可以包含它，但运行时反射通常拿不到。|这三种保存策略可以联系编译和运行两个阶段。SOURCE 适合只由源码工具检查的标记，CLASS 会进入类文件，RUNTIME 还允许我们在运行时按注解类型读取。',
annotation,
'下面的测试工具要在程序运行时读到 @Check 的 value，哪种策略符合要求？','RUNTIME','工具在运行阶段使用 getAnnotation，需要标记保留到这个阶段。','SOURCE','这种信息离开源码处理阶段就不供后续读取。','只设置 Target 为 METHOD 就够了','Target 指定放在哪里，和保存到什么时候是两个决定。','把“贴在什么位置”和“保留到哪个阶段”分别写在两行。'),
L('判断公开方法是否参加自测',
'输入一个已经存在的方法名 sum、empty 或 helper。模板已经按名字找到公开无参方法，交给 describe。若它带有 @Check，返回标记中指定的名称，否则返回 SKIP。|此处不实际执行任何候选方法。~m.getAnnotation(Check.class)~ 在标记存在时给出对应的注解对象，不存在时返回 null。先检查，才能安全地调用 value()。请展开完整代码，比较两个带注解的方法和普通辅助方法。',
`static String describe(Method m) {
    Check tag = m.getAnnotation(Check.class);
    ⟦return m.getName();¦if (tag == null) return "SKIP";
    return tag.value();⟧
}`,
[['sum','合计'],['empty','空输入'],['helper','SKIP']],
'先处理 tag 为 null 的路径，然后 return tag.value()。方法的英文名字与标记里写的中文名字是两项不同信息。','筛选阶段只关心声明信息。把描述与执行分开，工具就能先列出所有将要进行的检查。',
J('String name = in.next();\nif (name.equals("sum") || name.equals("empty") || name.equals("helper")) {\n    System.out.println(describe(Main.class.getMethod(name)));\n}',methods+'\n__EDIT__','','checked java.lang.reflect.Method'),'只写 describe 方法'),
R('把允许执行的方法放在明确的范围里',
'反射提供了按名字间接调用的能力。工具越灵活，越应该明确哪些入口在预期范围内。这个自测程序只从自己声明的固定列表中依次寻找方法，要求有 Check 标记、返回 boolean 且公开静态无参数。工作区不需要从用户文字中动态加载陌生类。|这里使用 ~getMethod(name)~，已经要求存在公开无参方法。~Modifier.isStatic~ 检查修饰符，~getReturnType() == boolean.class~ 判断声明类型。全部满足以后才调用 invoke。反射没有自动承诺这些业务约定，需要程序自己确认。|下面 helper 没有标记。empty 的布尔值为假，它本身成功执行了，但报告为未通过。请把“没有资格参与”和“运行后答案是假”区分开。',
J(`for (String name : new String[]{"sum", "helper", "empty"}) {
    Method m = Main.class.getMethod(name);
    Check tag = m.getAnnotation(Check.class);
    if (tag == null) continue;
    if (!java.lang.reflect.Modifier.isStatic(m.getModifiers())) continue;
    if (m.getReturnType() != boolean.class) continue;
    boolean ok = (Boolean) m.invoke(null);
    System.out.println(tag.value() + " " + ok);
}`,methods,'','checked'),
'合计 true\n空输入 false','sum 通过并打印标记名。helper 没有标记，continue 直接跳过。empty 返回 false，它仍是一项已经完成的检查。','被跳过的方法不会打印 SKIP，本例的 continue 直接开始下一轮。','给三个方法先画一列“有标记吗”。只对打勾的两行计算方法体。'),
W('方法找不到和方法内部报错，先后相差哪一步',
'如果把 calculate 的名字拼错，~getMethod~ 可能抛出 NoSuchMethodException。这时压根还没有找到准备执行的方法。若查找成功，但传入的实际参数数量不对，调用入口可能拒绝不符合签名的实参。|另一种情况是方法本身已经进入，随后因数字格式问题发生了 NumberFormatException。这时 invoke 向外报告 InvocationTargetException，原来的异常可通过 getCause 追查。与前面线程池中的 ExecutionException 类似，外层描述由谁转交，内层说明目标操作为什么失败。|请看下面代码。~fail~ 方法真实存在也满足公开静态无参的约定。写出外层和原始原因的两个简短类名，试着在回放时区分异常由哪一行产生。',
`// public static void fail() { Integer.parseInt("X"); }
Method m = Main.class.getMethod("fail");
try {
    m.invoke(null);
} catch (InvocationTargetException e) {
    System.out.println(e.getClass().getSimpleName());
    System.out.println(e.getCause().getClass().getSimpleName());
}`,
'依次填入两行异常类名。','InvocationTargetException\nNumberFormatException','外层是反射调用包装的异常，里面是 parseInt 收到 X 时真正发生的格式异常。','方法存在，第一步已经顺利完成。先看 catch 的类型，再看 getCause 取出的原始异常。','把一个异常看作“目标执行失败”的通知，另一个看作这份通知中带回的技术细节。'),
L('让自测工具区分失败和中断',
'输入规则名 ok、wrong 或 broken。模板只会查找这三个自己提供的方法。被测方法返回 true 时输出 PASS，返回 false 时输出 FAIL，若执行时抛出异常则输出 ERROR 和原始异常的简短类名。|自测返回 false 表示运行结束但未满足约定。抛异常可能说明程序本身没有正常执行到结束，应该另作标记。请只捕获 InvocationTargetException，让其他调用配置问题保留原有的处理路径。',
`static String check(Method method) throws Exception {
    ⟦return (Boolean) method.invoke(null) ? "PASS" : "FAIL";¦try {
        boolean ok = (Boolean) method.invoke(null);
        return ok ? "PASS" : "FAIL";
    } catch (InvocationTargetException ex) {
        return "ERROR " + ex.getCause().getClass().getSimpleName();
    }⟧
}`,
[['ok','PASS'],['wrong','FAIL'],['broken','ERROR NumberFormatException']],
'把 invoke 包进 try，正常结果转成布尔值。异常分支从 ex.getCause() 开始取类名。','把工具自身的配置问题和目标代码里的异常分开，学生就能判断应该先修正测试入口还是被测试的实现。',
J('String name = in.next();\nif (Arrays.asList("ok", "wrong", "broken").contains(name)) {\n    System.out.println(check(Main.class.getMethod(name)));\n}',checks+'\n__EDIT__','','checked java.lang.reflect.Method java.lang.reflect.InvocationTargetException'),'只写 check 方法'),
C('一份稳定的检测报告还需要什么约定',
'用 getMethods 可以枚举公开方法，但也会看到继承来的方法，返回顺序也没有业务上的固定保证。若每次都按碰巧枚举到的顺序打印，报告可能在不同版本的 JDK 上换行次序。先筛选，再按约定的名称排序，或者明确指定一份固定名单。|这一节做的是教学用的小型反射实验。真正的测试框架还会处理测试实例、准备与清理、参数化输入、断言与错误报告。工程实验中的 JUnit 示例可以作为下一步，比较同一条测试约定在真实工具里怎样表达。|反射适合工具在运行时识别标记、读出已知结构。普通业务已经知道要调用哪个方法时，优先直接调用能让编译器更早发现参数变化。无需为了使用刚学到的技术把所有代码改写成字符串查找。',
T(['问题','较合适的做法'],['已知金额计算','直接调用 cost'],['按声明查找自测','反射读取 Check'],['输出顺序需固定','显式名单或按名字排序']),
'要求不同 JDK 的自测报告逐行一致，应该依赖哪条规则？','先按明确约定整理待执行方法的次序','输出次序属于应用自己的协议，需要明确确定。','假定反射总按源码从上到下返回','API 没有提供这样的业务顺序保证。','跳过所有返回 false 的方法','这样会遗漏最需要报告的未通过结果。','想象同一组方法按两种顺序到达。先排列好名单，再依次形成报告。')
],
['自己写的 @Check 为什么不会自动替你运行测试？反射工具还要完成哪几步？','注解只携带元数据。工具要找出允许范围内的公开方法，读取运行时保留的标记，核对签名，确定顺序，再调用并分别处理通过、未通过和目标异常。',['能给方法声明运行时标记','能区别查找与调用','能定位被反射包装的真实原因'],
[['getMethod 能找到私有方法吗？','getMethod 查找公开方法，包括继承来的公开方法。本节的自测协议只接受公开入口，避免依赖私有实现。'],['为什么 getMethod 不需要提供返回类型？','Java 不能只靠返回类型区分两个同名同参数的方法。查找主要依据名字和形参类型，返回类型作为结果的一部分再核对。']]],
[J(`for (String name : new String[]{"empty", "helper", "sum"}) {
    Method m = Main.class.getMethod(name);
    Check c = m.getAnnotation(Check.class);
    if (c == null) continue;
    boolean ok = (Boolean) m.invoke(null);
    System.out.println(c.value() + " " + (ok ? "PASS" : "FAIL"));
}`,methods,'','checked'),'','空输入 FAIL\n合计 PASS',
[['@interface Check','定义信息','value 是这项检查向人展示的名字。'],['getMethod(name)','固定名单','按程序声明的次序查找自己提供的入口。'],['m.getAnnotation','筛选','没有标记的方法直接跳过。'],['m.invoke','实际执行','只调用已经核对过的公开静态方法。']],
['把 helper 也标上 @Check("辅助")，它将怎样出现在报告中？',['仍然跳过','辅助 PASS','辅助 FAIL'],1,'helper 的返回值为 true，原来只因没有标记而被跳过。'],'给 helper 加上标记，运行后检查输出次序。再把 empty 的返回值从 false 改为 true，确认变的只是对应结论。'],
['为固定公开方法名单写一份自测统计。输入 n 和 n 个名称，均为 ok、wrong、broken、helper 之一。有 @Check 才参与。返回 true 记通过，false 记未通过，目标内部抛异常记错误，没标记记跳过。相同名称每次出现都要处理。','n 为 0 到 30。按通过、未通过、错误、跳过的次序打印四个数量，单个空格分隔。入口只接受给定名单，不需要操作其他类。',
J(`int n = in.nextInt();
int pass = 0, fail = 0, error = 0, skip = 0;
for (int i = 0; i < n; i++) {
    String name = in.next();
    if (!Arrays.asList("ok", "wrong", "broken", "helper").contains(name)) continue;
    Method m = Main.class.getMethod(name);
    ⟦// 先筛选标记，再区分三种执行结果¦if (!m.isAnnotationPresent(Check.class)) {
        skip++;
        continue;
    }
    try {
        if ((Boolean) m.invoke(null)) pass++;
        else fail++;
    } catch (InvocationTargetException ex) {
        error++;
    }⟧
}
System.out.println(pass + " " + fail + " " + error + " " + skip);`,annotation+'\n'+checks.replaceAll('public static boolean','@Check("case") public static boolean')+'\npublic static boolean helper() { return true; }','','checked java.lang.reflect.InvocationTargetException'),
[['4 ok wrong broken helper','1 1 1 1','四种结论'],['0','0 0 0 0','空名单'],['3 broken ok broken','1 0 2 0','异常后继续'],['2 helper helper','0 0 0 2','普通方法不执行'],['5 wrong ok ok wrong ok','3 2 0 0','重复检查']],
['先用 m.isAnnotationPresent(Check.class) 筛选，或检查 getAnnotation 的返回值。','没有标记就给 skip 加一并 continue。其余方法的调用放入针对这一项的 try 中。','用 (Boolean) m.invoke(null) 取正常结果，目标内部异常按 InvocationTargetException 捕获并给 error 加一。'],
['目标方法本身执行失败时，应该从哪里查真正的原因？',['异常包装对象的 getCause()','方法名的字符串长度','getParameterCount()'],0,'反射的包装异常说明调用失败，目标自己抛出的异常在原因链里。'] ]

)

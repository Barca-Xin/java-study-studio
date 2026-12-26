import {unit,C,W,L,P,T,D,J} from './shared.js'
const poolFrame=J('Scanner in = new Scanner(System.in);\nExecutorService pool = Executors.newFixedThreadPool(2);\ntry {\n    __EDIT__\n} finally {\n    pool.shutdown();\n}','','','checked java.util.concurrent.Future java.util.concurrent.ExecutionException')
export default unit(
['12.5','提交一批任务，收回结果和失败原因','线程池与 Future',55,'让线程池复用工作线程，用 Callable 和 Future 保存每项任务的完成情况，并在正常与异常路径上释放资源。'],
[
C('任务和工作线程不必一一对应',
'之前给北店和南店各创建了一条线程。假如一晚上要对 3000 份账单做独立检查，每份都创建一条新线程会增加资源开销。排队待办的任务数量，也不一定等于此刻适合同时执行的数量。|~ExecutorService~ 是负责接收并安排任务的一组接口。~Executors.newFixedThreadPool(2)~ 创建一个固定规模的线程池，在这里最多使用两条工作线程并行执行任务。其他任务可以等到有工作线程空出来。|这种简单线程池默认使用无界工作队列，不能拿“最多两个工作线程”推断“最多只会积压两个任务”。今天的练习输入有小上限。实际服务还要设计队列容量、拒绝和减速策略。',
D('任务怎样推进',['先交两份','pool.submit(jobA);\npool.submit(jobB);','最多两份执行中','两个工作线程各自可以承担一份任务。'],['再交一份','pool.submit(jobC);','可能先排队','如果两条工作线程都在忙，C 等待可用的线程。'],['一份完成','// A 已经结束','C 可以开工','工作线程可以继续执行下一份任务，无需人为创建第三条线程。']),
'已经提交十个很短的任务，线程池大小为 2。能由此断言什么？','该池至多用两条工作线程同时处理这些任务','十份任务可以先后由两条线程完成。实际进度还受任务耗时和系统调度影响。','整晚只会有两份任务完成','池大小限制的是同时执行的工作线程数。工作线程完成一项后还能继续接下一项。','十份任务一定按提交顺序完成','即使先提交的任务先开始，它可能用时更长。开始次序和完成次序是不同问题。','一间有两个服务窗口的大厅，队伍里可以有十位顾客。两个窗口描述的是同时服务能力。'),
C('让一份任务有一个返回值',
'Runnable 的 run 返回 void，适合“执行这个动作”。如果希望拿回一个计算结果，可以用 ~Callable<Integer>~。它的核心方法 call 可以返回一个 Integer，还可以向外报告异常。|把 Callable 交给 ~pool.submit(task)~，会得到一份 ~Future<Integer>~。这个对象表示将来可以查询的一次计算。拿到 Future 并不意味着最终结果已经算好。|调用 ~future.get()~ 时，如果结果还没准备好，当前调用者需要等待。成功后得到任务交回的值。若任务抛异常，会通过 ExecutionException 将失败原因带回来，避免只看到“线程好像结束了”。',
'Callable<Integer> task = () -> 6 * 7;\nFuture<Integer> ticket = pool.submit(task);\nint answer = ticket.get();',
'真正让 answer 收到 42 的是哪一个动作？','ticket.get() 正常返回','submit 先交出一份 Future。get 负责请求最终完成的值，并处理需要等待的情况。','只创建 Lambda','创建任务时，乘法描述的是稍后要完成的工作。没有决定何时执行。','仅仅声明一个 Future 变量','声明说明可以保存哪种引用。要有一次真实提交和读取，才会出现计算结果。','想象寄出一份检测样品。拿到取件凭证与拿到检测结果分别发生在不同时间。'),
W('先发出请求，再按需要的顺序取回',
'先把两份计算都 submit，再按业务所需的顺序 get。这样即使第二个任务先完成，主线程也能先打印第一份报告。代价是若第一份很慢，第二份结果也可能暂时不能向用户显示。|相反，如果每次提交后立刻 get，接下来才提交第二项，可能把两个本来互不依赖的任务排成先后顺序。是否需要固定输出次序和是否允许任务同时开始，应分别思考。|下方两个任务没有自己打印。把返回结果留给 main 统一显示，就能写出每次都一致的判断标准。',
'Future<Integer> a = pool.submit(() -> 7 + 2);\nFuture<Integer> b = pool.submit(() -> 4 * 5);\nSystem.out.println(b.get());\nSystem.out.println(a.get());',
'即便 a 比 b 先完成，最终打印顺序是什么？分两行写。','20\n9','第一句打印使用 b.get()，结果为 20，然后才打印 a.get() 的 9。两个任务的完成先后不会改变这里的读取次序。','先看哪一个 Future 被交给第一句 println，再去计算它提交的表达式。','两个窗口都已经做完各自的工作，但你手上的报告单按 B、A 的顺序装订。打开以后最先读哪一张？'),
L('把两份独立的计算都交出去',
'输入两个整数。线程池已经创建，外面也有负责关闭的 finally。请分别提交两个任务，第一个计算平方，第二个也计算平方，最后将取回的两个 long 值相加。|用 ~Future<Long>~ 记录任务，乘法前先扩大一个操作数。提交时两条 Lambda 各自捕获读好的输入，避免在工作线程里同时读取同一个 Scanner。|这里特意使用简单的平方帮助观察提交与收取。实际只求两个平方时，顺序程序通常更经济。',
`int x = in.nextInt();
int y = in.nextInt();
⟦System.out.println(0);¦Future<Long> a = pool.submit(() -> (long) x * x);
Future<Long> b = pool.submit(() -> (long) y * y);
System.out.println(a.get() + b.get());⟧`,[['3 4','25'],['-2 0','4'],['50000 50000','5000000000']],
'先写两条声明与 submit，再取两次 get。Lambda 应返回 long 乘法结果，它会被装箱成 Long。','两个 Future 就是两份明确的交接结果。每个任务使用自己的输入，不再需要两个线程争用同一份结果变量。',poolFrame,'pool 与 in 已创建，外层会关闭线程池'),
C('任务失败时，在哪里能看到原因',
'假如一份任务要把 "x" 解析成整数。错误发生在执行任务的线程里。提交往往已经顺利结束，所以只在 submit 外检查数字格式并不能处理这次失败。|对于由 submit 返回的 Future，如果任务因为异常没有正常完成，调用 get 会收到 ~ExecutionException~。通过 ~getCause()~ 可以查看原来的异常对象。用 instanceof 检查原因，可以区别预期的格式问题和程序自身的缺陷。|若调用 get 的当前线程在等待时被中断，收到的是 InterruptedException，含义又不同。可以让上层决定如何结束。若在本层处理而不继续抛出，通常需要恢复中断状态并停止本次工作。',
P('Future<Integer> f = pool.submit(\n    () -> Integer.parseInt(text));','try {\n    int value = f.get();\n} catch (ExecutionException e) {\n    Throwable why = e.getCause();\n}',['提交可能失败的任务','读取真正的完成情况']),
'一份任务中的 parseInt 抛出 NumberFormatException，调用 f.get 的一侧首先应处理哪种包装异常？','ExecutionException','通过 getCause 取回原始 NumberFormatException。失败原因不会凭空消失。','只捕获原始 NumberFormatException','原始异常发生在工作线程执行任务的时候。Future 把它带到调用线程时包了哪一层？','一定是 InterruptedException','中断表示等待者收到了中断信号，和本次数据格式错误不是一回事。','把包装异常看成标注“委托任务失败”的外层信封。要知道里面具体出了什么问题，还需要打开信封。'),
W('关闭入口，和等待所有人离开',
'~shutdown()~ 的含义是停止接收新的任务，已提交的任务仍可继续执行。它本身不承诺返回时所有任务都已结束。若需要在有限时间里等待终止，可以用 awaitTermination 加超时与时间单位。|~shutdownNow()~ 只会尝试中断正在工作的任务，返回还没开始的一批任务。任务可能不响应中断，因此不能把它理解成无条件立刻结束。|下面的例子先提交两项，再关闭入口，仍然通过 Future 读取已提交任务。正常关闭后不能再提交第三项，所以所有提交必须放在正确位置。',
'ExecutorService pool = Executors.newFixedThreadPool(2);\nFuture<Integer> a = pool.submit(() -> 2);\nFuture<Integer> b = pool.submit(() -> 5);\npool.shutdown();\nSystem.out.println(a.get() + b.get());',
'两份任务都正常完成时，最终打印什么？','7','shutdown 拒绝新任务，却允许先前已提交的两份工作继续完成。get 仍然能取到结果。','已经交出去的任务不会因为 正常关闭 就被自动丢弃。先算 a、b 两个结果。','下班时先关闭门口取号机，已经拿到号码的顾客仍然要处理完。'),
L('只把确认过的格式失败翻译成 BAD',
'我们把一次文本解析放进线程池。合法输入直接打印解析后的整数。原始异常确实为 NumberFormatException 时打印 BAD，其他故障不应该被伪装成普通的格式问题。|请在 catch 中通过 getCause 检查。完整程序已经声明可向上抛出其他异常。用 finally 包住整个使用过程，保证两条路径都能请求关闭池。|先试合法输入 012，再试无法处理的内容。若忘记关闭线程池，程序可能在打印完成之后仍然迟迟不退出。',
`String s = in.next();
Future<Integer> f = pool.submit(() -> Integer.parseInt(s));
try {
    System.out.println(f.get());
} catch (ExecutionException ex) {
    ⟦throw ex;¦if (ex.getCause() instanceof NumberFormatException) {
        System.out.println("BAD");
    } else {
        throw ex;
    }⟧
}`,[['hello','BAD'],['012','12'],['-7','-7'],['9999999999999','BAD']],
'用 if (ex.getCause() instanceof NumberFormatException) 只接纳预期错误，else 把不认识的异常重新交给上层。','同一种数据错误会在任务内部产生、通过 Future 传递、最终在输入所属的层次得到解释。',poolFrame,'提交一个解析任务，外层已有 try 与 finally'),
C('给等待加一个边界',
'如果一个任务可能等待很久，可以调用带超时的 get，例如 ~f.get(2, TimeUnit.SECONDS)~。在限定时间内还没有结果会得到 TimeoutException。当前调用者停止等待，不代表底层工作自动停止。|要不要取消任务，要根据业务决定。~cancel(true)~ 尝试取消未完成的任务，并允许向执行线程发送中断请求。不能假设所有已经产生的外部影响都会自动回滚。|本课程把练习放在有耗时限制的独立 JVM 里，便于处理误写死循环。自己的程序仍应主动管理任务生命周期。记录哪一次提交失败，比把所有异常都变成数字 0 更可靠。',T(['现象','说明','下一步'],['正常得到数字','本次计算已完成','使用结果'],['ExecutionException','任务执行失败','查看 cause'],['TimeoutException','在规定时间内没拿到结果','决定继续等或尝试取消'],['InterruptedException','等待过程收到中断','向上报告或恢复中断状态']),
'get 超时后，再次提交一笔完全相同的扣款任务为什么有风险？','旧任务可能还在执行，两次都有机会生效','等待超时只说明现在没有拿到最终答复。重复提交有副作用的操作前，需要先核对原请求是否已经执行。','超时保证旧任务删除，所以没有风险','超时限制的是等待时间。负责取消、处理重复提交的是额外的业务流程。','Future 会自动合并内容相同的任务','普通线程池不理解两份工作在业务上是否相同。它只能看到两次提交。','同事暂时没回消息，并不表示他一定没有发货。此时再安排一份相同发货任务，需要先核对什么？')
],
['如何同时做到任务可以并发处理、输出有固定次序、错误有明确来源？','输入先由主线程准备，逐项提交并按约定保存 Future，再按需要的顺序 get。区分等待中断与任务失败，最后通过 finally 管理关闭。',['会分开提交和收取','会通过 cause 查看失败','能解释 shutdown 和超时的边界'],
[['既然有多核，是不是线程越多越快？','过多线程会带来额外开销。线程之间的切换、内存、锁竞争与队列都会带来成本。应先测量真实瓶颈，再根据任务是在计算还是等待外部资源选择并发度。'],['为什么示例不用 try-with-resources 直接声明线程池？','课程需要兼容 JDK 8。用 try 和 finally 加显式 shutdown，可以让同一份练习在不同版本运行，并清楚展示关闭入口的时机。']]],
[J(`int a = in.nextInt();
int b = in.nextInt();
ExecutorService pool = Executors.newFixedThreadPool(2);
try {
    Future<Long> first = pool.submit(() -> (long) a * a);
    Future<Long> second = pool.submit(() -> (long) b * b);
    System.out.println(first.get());
    System.out.println(second.get());
} finally {
    pool.shutdown();
}`,'','','checked'),'7 4','49\n16',
[['newFixedThreadPool','两条工作线程','两份任务可以重叠处理，输入都由主线程提前准备好。'],['Future<Long> first','用结果类型描述任务','平方计算用 long。这里得到的是 Future，还不是最终的数字。'],['pool.shutdown','在 finally 关闭入口','如果中途抛出异常，正常展开调用栈时仍会执行收尾。']],
['第二份任务先完成时，按这段 main 的打印顺序，第一行是什么？',['16','49','不能确定'],1,'第一句 get 取的始终是 first，任务本身没有自行输出。'],'把读取两个 Future 的打印顺序对调，保持提交顺序不变，再看输出。'],
['创建一个最多有两个工作线程的线程池。把每个输入整数的平方作为独立 Callable 提交，按输入顺序每行打印一个 long 结果，最后一行打印总和。所有路径都要关闭线程池。','输入 n（0 至 12）及 n 个绝对值不超过 100000 的整数。n 为 0 时只输出总和 0。请保留“先提交全部，再按顺序读取”的结构。',
J(`int n = in.nextInt();
ExecutorService pool = Executors.newFixedThreadPool(2);
try {
    List<Future<Long>> results = new ArrayList<>();
    for (int i = 0; i < n; i++) {
        int x = in.nextInt();
        ⟦// 提交并保存 Future¦results.add(pool.submit(() -> (long) x * x));⟧
    }
    long sum = 0L;
    for (Future<Long> f : results) {
        ⟦// 读取、显示、累计¦long value = f.get();
        System.out.println(value);
        sum += value;⟧
    }
    System.out.println(sum);
} finally {
    pool.shutdown();
}`,'','','checked'),
[['3 4 -2 5','16\n4\n25\n45','保持输入顺序'],['1 100000','10000000000\n10000000000','使用 long'],['0','0','空批次也要关闭'],['4 3 3 0 1','9\n9\n0\n1\n19','重复值和零']],
['每轮先把本次读到的 x 保存好，不在工作线程里同时读 Scanner。','使用 results.add(pool.submit(() -> (long) x * x));。','遍历 results 时每次用 long value = f.get();，由主线程打印并累加。'],
['成功调用 shutdown 后可以立即断言什么？',['所有任务已经计算完','不再接收新任务，已提交的任务仍可执行','所有 Future 的结果都是 null'],1,'关闭提交入口不等于等待全部任务结束，需要得到结果时仍要 get 或采用相应的等待机制。'] ]
)

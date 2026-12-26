import {unit,C,W,L,P,T,D,J} from './shared.js'

export default unit(
['11.5','日期相差几天，到期日怎么算','日期与时间',48,'用 LocalDate 表示日历日期，处理跨月、闰年和非法日期，区分自然日、累计天数与带时区的时刻。'],
[
C('借期 7 天，能不能直接给日号加 7',
'一张借用单写着 2024 年 2 月 26 日起借，7 天后归还。若直接把 26 加成 33，还要自己判断这个月有几天、是不是闰年、下一月甚至下一年是哪一天。|Java 提供 ~java.time~ 这一组日期与时间工具。~LocalDate~ 表示日历上的年、月、日，不带具体几点和时区。常见的借阅到期日、门店营业日都可以先用它保存。|~LocalDate.of(2024, 2, 26)~ 按年、月、日创建日期，这里的月份 2 就是二月。~plusDays(7)~ 按真实日历往后走七天。先在下方比较同一日期在不同年份的结果。',
D('七天以后的日期',['闰年','LocalDate.of(2024, 2, 26).plusDays(7)','2024-03-04','2 月 29 日也在经过的七天里面。'],['普通年份','LocalDate.of(2025, 2, 26).plusDays(7)','2025-03-05','这一年 2 月只有 28 天。'],['跨年','LocalDate.of(2025, 12, 28).plusDays(7)','2026-01-04','日历进入一月时，年份会一起改变。']),
'一份记录只要求写出公历生日，不要求具体时刻。哪种表达更合适？','LocalDate','它保存题目需要的日期信息，并提供日期校验和运算。','只保留 1 至 31 的整数','到了下个月，同一个日号还会再次出现。这里需要的是哪一年、哪一月的哪一天。','把日期当成一个八位整数随意加减','20250131 加 1 会变成 20250132。整数加法不会替你判断日历边界。','想想墙上挂历和计时秒表的差别。生日先要能在挂历上找出一格，不必精确到秒。'),
W('日期运算会交回一份新结果',
'和 String 一样，LocalDate 对象不会被这些加减操作原地改写。调用 ~start.plusDays(7)~ 会交回计算后的日期。若要在后面使用它，可以把结果保存为 due，原始 start 仍然代表借出那一天。|本课先约定“借出当天为第 0 天”。借 1 天意味着次日归还。若图书馆另有“当天算第 1 天”的规则，必须在需求里明确说明，再相应调整计算。日历工具只能替你跨月，业务口径要自己确定。|看下面的程序。第一次加一天的结果没有被接收，请判断后面的两句打印会不会受影响。',
'LocalDate start = LocalDate.of(2024, 2, 28);\nstart.plusDays(1);\nLocalDate due = start.plusDays(2);\nSystem.out.println(start);\nSystem.out.println(due);',
'请按 yyyy-MM-dd 的显示形式写出两个日期，各一行。','2024-02-28\n2024-03-01','原先的 2 月 28 日没有被修改。往后第 1 天是 29 日，第 2 天是 3 月 1 日。','第一次调用后没有写 start = ...。第二次仍然从 2 月 28 日算起。月份和日期要各写两位数字。','在挂历上用笔圈住 2 月 28 日，再从这格向后指两次。原来圈住的日期会不会自动消失？'),
L('日期正确时计算，不存在时报告',
'~LocalDate.parse(text)~ 默认能读取常用 ISO 日期，例如 2026-04-09。年份和月份不能随便省略位数，日期也必须在日历上存在。2025-02-29 格式长得很像日期，却不合法。|转换失败时可能抛出 ~DateTimeParseException~。这是日期处理的格式异常，不能只捕获处理整数用的 NumberFormatException。请把解析和计算放在 try 中，失败打印 INVALID。|为了排除其他因素，天数保证合法且非负。每次都使用输入给定的基准日期，不要依赖今天是哪天。',
`String text = in.next();
int days = in.nextInt();
try {
    LocalDate start = LocalDate.parse(text);
    System.out.println(⟦start¦start.plusDays(days)⟧);
} catch (DateTimeParseException ex) {
    System.out.println("INVALID");
}`,[['2024-02-28 1','2024-02-29'],['2025-02-29 1','INVALID'],['2026-12-31 1','2027-01-01'],['2025-01-01 0','2025-01-01']],
'把 start.plusDays(days) 的返回结果交给 println。题目要求的日期是从起点向后经过指定天数得到的。','你用同一条代码处理了闰年、非法日期、跨年和零天。日期变化可以用固定输入稳定复现。',J('Scanner in = new Scanner(System.in);\n__EDIT__','','','java.time.LocalDate java.time.format.DateTimeParseException')),
C('三种比较，要先定边界算不算逾期',
'某本书到期日是 4 月 10 日。规定在 10 日归还仍然按时，只有 11 日及以后才算逾期。~actual.isAfter(due)~ 正好表达“实际日期严格晚于到期日”。~isBefore~ 表示严格更早，~isEqual~ 表示同一天。|这次不能写 !actual.isBefore(due)，因为它既包括到期日之后，也包括当天。你会发现这和第 3 章的 > 与 >= 是同一个边界问题，只是把两边的整数换成了日期。|如果要计算逾期天数，可以先检查是否晚于，再计算两个日期之间的天数。提前还书一般计 0 天逾期，不需要输出负数。',
T(['归还日','晚于 04-10 吗','结果'],['04-09','false','按时'],['04-10','false','按时'],['04-11','true','逾期']),
'优惠券写着“有效期至 4 月 10 日当天结束”，哪个条件表示仍可使用？','!today.isAfter(end)','只要今天还没有晚于到期日，包括到期当天，就满足这里的截止条件。','today.isBefore(end)','到期日和今天相同时，严格早于会是 false，这会提前一天拒绝。','today.isAfter(end)','它选中的是已经过了截止日的情况。请问你想保留哪边？','把今天依次换成 9 号、10 号、11 号，正确判断的结果应当依次为真、真、假。'),
W('一个月零几天，和一共多少天',
'要知道两日期之间一共经过多少天，可以用 ~ChronoUnit.DAYS.between(start, end)~。它给出有方向的 long，起止顺序反过来，符号也会改变。同一天之间过去了 0 天。|~Period.between~ 则把日历差分解成年、月、日。对一个月又几天的结果，只读 getDays() 得到的是拆分后的天数分量，不是总天数。如果你要按每逾期一天收费，直接使用累计天数更清楚。|用下面的日期，先数从一月一号到二月一号的整月，再数多出来的天数。',
'LocalDate a = LocalDate.of(2025, 1, 1);\nLocalDate b = LocalDate.of(2025, 2, 3);\nSystem.out.println(ChronoUnit.DAYS.between(a, b));\nSystem.out.println(Period.between(a, b).getDays());',
'第一行总天数和第二行天数分量分别是多少？','33\n2','一月有 31 天，再经过 2 天，总共 33 天。Period 表示 1 个月 2 天，因此 getDays 仅为 2。','先把终点暂设为 2 月 1 日，想想经过了几天，再把终点移到 2 月 3 日。','问路程时，“1 公里又 20 米”中的 20 米只是余下的部分。日期里的月份长度还会随日历变化，不能固定乘 30。'),
C('读日期时也要约定格式',
'外部数据有时写成 2025/04/09。可以用 ~DateTimeFormatter.ofPattern("uuuu/MM/dd")~ 指定年、月、日和分隔符。u 表示连续年份，M 表示月份，小写 m 表示分钟。若要严格拒绝不可能的日期，可以再调用 ~withResolverStyle(ResolverStyle.STRICT)~。|我们用 LocalDate.parse(text, format) 把外面的文字转换为日期对象。要按同一格式显示，可以写 date.format(format)。只调用 date.toString() 则仍然按它默认的格式输出。|选择一种标准内部表示后，就不必到处用字符串切片去找年月日。只有输入和输出边界需要关心斜杠还是横线。',
'DateTimeFormatter f = DateTimeFormatter.ofPattern("uuuu/MM/dd")\n        .withResolverStyle(ResolverStyle.STRICT);\nLocalDate date = LocalDate.parse("2025/04/09", f);\nSystem.out.println(date);',
'上面的 println 会显示什么？','2025-04-09','f 参与了解析，直接打印 LocalDate 仍使用默认的横线格式。需要斜杠时显式调用 date.format(f)。','2025/04/09','斜杠是外部输入的约定。看看打印那一行有没有再次使用 f。','2025-09-04','这个模式里的 MM 写在 dd 前面。先按顺序确认月份和日号。','把“怎样从字符串读取”和“怎样重新打印”写成两个独立动作。你只给第一个动作指定了格式。'),
L('写一个按日计算的逾期检查',
'本题保证两份日期都合法。先读到期日，再读归还日。若实际归还日期不晚于到期日，打印 0。否则按实际跨过的日历天数打印，不计小时。|可以先比较再求差，也可以先求出有正负的天数，再用 Math.max(0L, value) 限制最低值。题目只有自然日，不要把月份换算成固定的 30 天。|请用跨月和闰日试验。对同一天还书也要有明确结果。',
`LocalDate due = LocalDate.parse(in.next());
LocalDate actual = LocalDate.parse(in.next());
long days = ⟦0L¦ChronoUnit.DAYS.between(due, actual)⟧;
System.out.println(⟦days¦Math.max(0L, days)⟧);`,[['2024-02-28 2024-03-01','2'],['2025-02-28 2025-03-01','1'],['2025-04-09 2025-04-09','0'],['2025-05-01 2025-04-20','0']],
'把到期日放在 between 的第一项，实际归还日放在第二项。提前归还时会得到负数，需要按约定改成 0。','你把日期计算和“计费最低天数为零”分成了两层规则。换成其他业务时不用重写跨月算法。',J('Scanner in = new Scanner(System.in);\n__EDIT__','','','java.time.LocalDate java.time.temporal.ChronoUnit')),
C('自然日和准确时刻解决不同的问题',
'图书馆按日期计费，只问归还记录属于哪一天。若接到另一条需求“从现在起恰好 24 小时后提醒”，仅存一个 LocalDate 已经不够，因为它连几点都没有。|~Instant~ 表示时间线上的一个时刻，~Duration~ 表示经过的时间长度。~LocalDateTime~ 有当地的日期和钟表时间，但没有时区。若要把时刻显示成某个城市的当地日期，可以用 ~ZoneId~ 指定该地区的时区。|下面同一时刻在两个时区属于不同的日期。统计跨地区的“今天”之前，先确认用哪个地点的日历。这个例子不需要读取学员机器的当前时区。',
'Instant t = Instant.parse("2025-01-01T18:00:00Z");\nSystem.out.println(t.atZone(ZoneId.of("UTC")).toLocalDate());\nSystem.out.println(t.atZone(ZoneId.of("Asia/Shanghai")).toLocalDate());',
'对于这一个固定时刻，两行日期是什么？','先 1 月 1 日，再 1 月 2 日','在这个时刻上海的本地时间比 UTC 晚 8 小时，18 点加 8 小时跨到了次日。','两个一定都是 1 月 1 日','Instant 表示同一时刻，但同一时刻在不同地区的日历日期不一定相同。','两次运行一定不同，因为机器时间变化','上面的输入是固定字符串，没有使用 now。与当前系统时间无关。','同时拨一通跨时区电话，一方可能已经过了午夜。双方身处同一时刻，日历上的日号可以不同。')
],
['如果题目问逾期总天数，为什么不应该只看 Period 的 getDays？','Period 可能已经把一部分时间拆成年或月。getDays 只取得天的分量。按自然日求总差额应使用 ChronoUnit.DAYS.between。',['能解释日期运算的不可变性','会核对到期当日与闰年','能按业务选择日期或时刻'],
[['为什么不直接用系统今天的日期做测试？','测试里若依赖今天，明天再次运行就可能出现不同答案。把基准日显式传进方法，生产使用时再选择当地今天，更容易稳定复现。'],['为什么有效期一个月不能简单加 30 天？','不同月份的长度不同。例如 1 月 31 日加一个月，LocalDate.plusMonths 会调整到目标月合法的月末。是否采用这个行为仍要以业务口径为准。']]],
[J(`LocalDate start = LocalDate.parse(in.next());
int days = in.nextInt();
LocalDate actual = LocalDate.parse(in.next());
LocalDate due = start.plusDays(days);
long late = ChronoUnit.DAYS.between(due, actual);
System.out.println(due);
System.out.println(Math.max(0L, late));`,'','','java.time.temporal.ChronoUnit'),'2024-02-26 3 2024-03-02','2024-02-29\n2',
[['LocalDate start','确定起点','用输入日期而非系统时钟，结果可以反复验证。'],['start.plusDays','按日历跨越边界','闰年 2 月 29 日是存在的日期。'],['ChronoUnit.DAYS','先求有方向的差','最后一步把提前归还的负值改成零。']],
['输入 2025-01-31 1 2025-02-01，第二行是什么？',['1','0','−1'],1,'到期日正好是 2 月 1 日，归还当天没有逾期。'],'把实际归还日期移到到期前一天与后一天，观察哪个判断负责截掉负数。'],
['批量处理借阅记录。每条包含借出日期、借期和归还日期。借出当天算第 0 天。日期不存在、借期小于 0 或归还早于借出时输出 INVALID。其余记录输出到期日期、一个空格和非负逾期天数。','输入 n（1 至 15），随后 n 组三项，日期为形如 2025-04-09 的字符串，年份 2000 至 2099，借期为 −1 到 365 的整数。每个字段都已按空白隔开。遇到非法日期仍要继续。',
J(`int n = in.nextInt();
for (int i = 0; i < n; i++) {
    String begin = in.next();
    int span = in.nextInt();
    String back = in.next();
    ⟦System.out.println("INVALID");¦try {
        LocalDate start = LocalDate.parse(begin);
        LocalDate end = LocalDate.parse(back);
        if (span < 0 || end.isBefore(start)) {
            System.out.println("INVALID");
            continue;
        }
        LocalDate due = start.plusDays(span);
        long late = ChronoUnit.DAYS.between(due, end);
        System.out.println(due + " " + Math.max(0L, late));
    } catch (DateTimeParseException e) {
        System.out.println("INVALID");
    }⟧
}`),
[['1 2024-02-28 1 2024-03-01','2024-02-29 1','跨闰日'],['2 2025-02-29 1 2025-03-02 2025-12-31 2 2026-01-01','INVALID\n2026-01-02 0','错误后继续与跨年'],['1 2026-01-05 7 2026-01-04','INVALID','归还早于借出'],['1 2025-01-01 -1 2025-01-02','INVALID','非法借期'],['1 2025-07-01 0 2025-07-01','2025-07-01 0','同日借还']],
['先把一条记录的三个字段取全，在单次循环体里处理日期解析异常。','检查业务条件后，用 start.plusDays(span) 求到期日。','用 ChronoUnit.DAYS.between(due, end)，最后用 Math.max(0L, late) 保证结果非负。'],
['要表示一个带年、月、日的生日，不要求时刻，优先选什么？',['LocalDate','Duration','表示分钟的 int'],0,'LocalDate 有完整的日历日期信息，不需要具体钟点。'] ]
)

import {U,C,W,R,B,L,P,T,D,J} from './academy.js'
import {connect,db,live,SQ,seedShop,seedLog,seedJoin,printItems} from './db.js'

export default U(
['15.3','按组汇总时，缺失的数字应该算几次','NULL、聚合与分组',66,'能区别未知值、真实的零与空结果，将过滤、分组、组后筛选和排序写成一条可核对的查询。'],
[
 ['SQL NULL','表示某个字段没有已知的值。与它进行普通相等比较得不到明确的真值。检查缺失时用 IS NULL，检查已有值时用 IS NOT NULL。','SELECT seq FROM hit WHERE ms IS NULL'],
 ['聚合函数','COUNT(*) 计行数，COUNT(ms) 只计 ms 非空的行，SUM(ms) 累加已知值。当没有已知值时 SUM 会返回 NULL，需明确怎样展示。','SELECT COUNT(*), COUNT(ms), SUM(ms) FROM hit'],
 ['GROUP BY 与 HAVING','GROUP BY 按键把行归组，HAVING 决定哪些已经算出统计量的组能出现。WHERE 在分组前先过滤原始行。','SELECT endpoint, COUNT(*) FROM hit\nGROUP BY endpoint HAVING COUNT(*) >= 2']
],
[
C('先看一张缺了一格的真实记录表',
'把上一章日志统计的工作交给数据库试一次。表 hit 有三列，seq 是请求序号，endpoint 是接口代号，ms 是耗时。一次请求留下了记录，却因为采集过程缺少时间，耗时列为 SQL 的 NULL。需要先决定这次请求还算不算发起过，以及能不能参加平均耗时计算。|这里约定请求只要留下一行就算一次。计算耗时时只使用实际测到的数字。把未知耗时当作 0，会让平均值看上去凭空变小。真正测到的 0 毫秒却是一份合法数据，应当参与统计。|下方五条记录中，有一条缺少耗时。先计算已知数字之和，再找正确分母。不要一看到是五行就把所有统计量都除以五。',
T(['seq','endpoint','ms'],['1','A','20'],['2','B','8'],['3','A','40'],['4','C','NULL'],['5','B','12']),
'按本次约定，统计请求条数与计算平均耗时的分母分别是多少？','5 行请求，4 个有效耗时','C 有记录但没有数字，两个统计问题的分母不同。','5 行请求，5 个有效耗时','把未采集到的值当成了 0，改变了事实。','4 行请求，4 个有效耗时','只要请求已经有行，缺失一个字段也不该让整行消失。','先遮住 ms 列统计每条请求，再展开这一列只数真有数字的格子。'),
live('先汇总整张表，给每一个值取清楚的名字',
'SQL 中的 COUNT、SUM 等聚合函数会将多行信息汇成一个结果。~COUNT(*)~ 计算行，~COUNT(ms)~ 计算 ms 不为 NULL 的行。SUM(ms) 把存在的数字相加。没有分组条件时，这些函数把满足条件的全部记录作为一个整体。|若把这些函数直接写成 SELECT 的几列，读取者看到 1、2、3 仍需回头对照。可以用 ~AS~ 给每个结果起别名，例如 row_count、measured、total_ms。这样 Java 可以用 rows.getLong("measured") 明确说明它正在取哪一种数量。|下面表中 A 的两个值是 20 和 40，B 是 8 和 12，C 的值缺失。先手算三个聚合结果，再阅读程序如何选择分母。样例保证至少有一个已知值。',
`String query = "SELECT COUNT(*) AS row_count, COUNT(ms) AS measured, "
        + "SUM(ms) AS total_ms FROM hit";
try (ResultSet r = sql.executeQuery(query)) {
    r.next();
    long valid = r.getLong("measured");
    long total = r.getLong("total_ms");
    System.out.println(r.getLong("row_count"));
    System.out.println(valid);
    System.out.println(total);
    System.out.println((double) total / valid);
}`,seedLog,
'5\n4\n80\n20.0','表里共五行，时间列四个已知值，共 80 毫秒。这里先转成 double，再除以四，输出 20.0。','第三行先单独求和。最后一行打印的是 double，整数 20 的显示也会带小数部分。','A 一共 60，B 一共 20，C 没有可供相加的数。只有四个样本可以分摊这 80。'),
SQ('单独查出时间还没有录入的行',
'本次使用相同的五条记录。请找出耗时缺失的请求，按序号从小到大输出一行一个编号，再用一行打印本次找到多少条。|写 ~ms = NULL~ 会带来容易误解的结果。普通相等判断要求有可被比较的已知值。SQL 里有些比较可能得到 UNKNOWN，WHERE 只保留明确为真的行。要表达缺失本身，请使用 ~IS NULL~ 这个专门的判断。',
`int count = 0;
String query = "SELECT seq FROM hit WHERE ms ⟦= NULL¦IS NULL⟧ ORDER BY seq";
try (ResultSet rows = sql.executeQuery(query)) {
    while (rows.next()) {
        count++;
        System.out.println(rows.getInt(1));
    }
}
System.out.println(count);`,seedLog,[['','4\n1']],
'把等号比较换成 ms IS NULL。只选中 seq 为 4 的那一行，末尾还要显示计数 1。','普通比较涉及未知值时不应把它当作普通数字。给“字段是否存在”单独的判断，查询才会符合统计口径。'),
R('JDBC 的整数返回了零，该怎样知道它原来是不是空',
'SQL 可以产生 NULL，但 Java 的 int 和 long 无法表达空值。对一个为 SQL NULL 的数值列调用 getInt 会得到 0。若业务含义需要区分“没有测到”与“真的测到零”，必须继续询问 ~wasNull()~。|wasNull 描述刚刚一次通过 getter 取得的列。它没有列号参数。若你先读取耗时，又读取另一个有效编号，再去检查 wasNull，就只会得到后一个字段的情况。因此把读取与判空紧挨着写，尤其适合多列报表。|下面第一行故意保存 NULL，第二行真实保存 0。两次读到的整数相同，后面的布尔标记应该不同。先想清楚打印顺序，再对比回放。',
db(`try (ResultSet r = sql.executeQuery("SELECT ms FROM hit ORDER BY seq")) {
    while (r.next()) {
        int ms = r.getInt(1);
        boolean missing = r.wasNull();
        System.out.println(ms + " " + missing);
    }
}`,`sql.executeUpdate("CREATE TABLE hit (seq INT PRIMARY KEY, ms INT)");
sql.executeUpdate("INSERT INTO hit VALUES (1, NULL), (2, 0)");`),
'0 true\n0 false','两行都会得到基本类型 0。第一行 getInt 刚才取得的是空字段，因此 wasNull 为 true。第二行有真实的 0，wasNull 为 false。','注意本例始终先读取 ms，马上判断 wasNull，两个结果之间没有其他 getter。','用两列分别记录数值和“原来有没有值”。数值一样时就看第二列。'),
SQ('合计没有值时，报告缺失而非零',
'输入一个接口代号 A、B、C 或 X。A 有 20 和 40 毫秒两次，B 有 8 和 12 两次，C 有一条 NULL，X 根本没有记录。第一行输出这个代号的行数，第二行输出耗时总和，若总和为 NULL 则输出 NA。|没有 GROUP BY 的聚合查询即使未匹配到原始数据，也能产生一行汇总。COUNT(*) 此时是 0，SUM(ms) 则为 NULL。因此要分别读取行数和合计，不能把是否有结果行当成是否存在时间值。',
`String name = in.next();
String query = "SELECT COUNT(*), SUM(ms) FROM hit WHERE endpoint = ?";
try (PreparedStatement p = db.prepareStatement(query)) {
    p.setString(1, name);
    try (ResultSet r = p.executeQuery()) {
        r.next();
        long count = r.getLong(1);
        long total = r.getLong(2);
        boolean missing = ⟦count == 0¦r.wasNull()⟧;
        System.out.println(count);
        if (missing) System.out.println("NA");
        else System.out.println(total);
    }
}`,seedLog,
[['A','2\n60'],['B','2\n20'],['C','1\nNA'],['X','0\nNA']],
'第二列刚用 getLong 取得时，调用 r.wasNull()。行数为 1 和总和缺失可以同时成立。','对 C 与 X 的比较是这道题的关键。前者有一条没有数据的记录，后者一行都没有，都不能自动被报告为耗时零。'),
W('从一行总计拆成每个接口一行',
'如果 SELECT 同时写 endpoint 和 SUM(ms)，程序必须知道“一行总计”前面到底配哪一个 endpoint。~GROUP BY endpoint~ 明确要求同一个接口的记录归在一起，分别执行聚合。因此结果中的每一行都有自己的接口代号与一组统计量。|分组没有自动给出稳定顺序。若要按接口代号升序，需要继续写 ORDER BY。下面把查询结果中的第一个数字理解为总调用数，第二个数字是已知耗时的样本数。C 那组虽然只有一条空的时间记录，组本身仍然存在。|先用第 14 章手写分组的思路在纸上建立 A、B、C 三行。按每条实际记录打勾，再将纸面结果和 SQL 的语义对应。',
`SELECT endpoint, COUNT(*), COUNT(ms)
FROM hit
GROUP BY endpoint
ORDER BY endpoint`,
'沿用五条记录，每组按“代号 总行数 有值行数”的格式各写一行。','A 2 2\nB 2 2\nC 1 0','A 和 B 各有两行且都有已知值。C 有一条请求，耗时为空，所以它的两个计数分别为 1 和 0。','GROUP BY 之前没有排除 C。不要因为它没有数值就把这一组也删除了。','先把五条请求按 endpoint 分三堆，再分别统计每一堆共有几张纸、几张纸写了耗时数字。'),
C('WHERE 先挑记录，HAVING 再挑分组',
'运维人员希望“只考虑耗时至少 10 毫秒的记录，再找其中至少有两条的接口”。这里有两次剔除动作。第一次针对每一条记录的 ms，放入 WHERE。第二次依赖某组已经累计了多少条，写到 HAVING 中。|对 A 来说，20 与 40 都能进入分组。对 B 来说，8 会被排除，12 留下。C 的空值没有得到明确为真的比较结果，不会进入剩余分组。接下来按 COUNT(*) 至少为 2 做第二轮筛选。|换一个需求，“找所有请求数至少为二的接口，并统计它们全部请求的耗时”，就不应沿用前面的 WHERE。即使只有一句中文的差异，统计范围也会改变。',
`SELECT endpoint, COUNT(*)
FROM hit
WHERE ms >= 10
GROUP BY endpoint
HAVING COUNT(*) >= 2
ORDER BY endpoint`,
'在原表中，哪一组能最终出现？','只有 A','A 的两行都达标，B 经 WHERE 只剩一行，C 没有保留行。','A 与 B','B 原本两行，但 WHERE 在分组之前已经排除了 8。','连 C 一起三组','C 的 NULL 不会满足 ms >= 10。','把 WHERE 想成先从原表取出一张较小的表，再对那张表执行 GROUP BY。'),
SQ('同时使用行门槛和分组门槛',
'输入 minMs 和 minCount，都是 0 到 1000 的非负整数。按刚才的两步条件查询。结果每组写为“接口=组内已知耗时之和”，放在一份按接口升序排列的 Java 列表中。没有通过的分组则输出 []。|两个位置绑定的都是整数，但第一个衡量毫秒，第二个衡量记录数。模板固定表名与列名，把两个真正会变化的数值交给 PreparedStatement。请在 SQL 中分别安排它们。',
`int minMs = in.nextInt(), minCount = in.nextInt();
String query = "SELECT endpoint, SUM(ms) FROM hit "
        + "⟦WHERE ms > ? GROUP BY endpoint HAVING COUNT(*) > ? ¦WHERE ms >= ? GROUP BY endpoint HAVING COUNT(*) >= ? ⟧"
        + "ORDER BY endpoint";
List<String> answers = new ArrayList<>();
try (PreparedStatement p = db.prepareStatement(query)) {
    p.setInt(1, minMs);
    p.setInt(2, minCount);
    try (ResultSet r = p.executeQuery()) {
        while (r.next()) answers.add(r.getString(1) + "=" + r.getLong(2));
    }
}
System.out.println(answers);`,seedLog,
[['10 2','[A=60]'],['0 1','[A=60, B=20]'],['12 1','[A=60, B=12]'],['40 1','[A=40]'],['50 1','[]']],
'两个门槛都包含等号。WHERE 看 ms，HAVING 看 COUNT(*)。各个字符串连接处要保留一个空格。','进入分组的行已经通过最小时长，因此 NULL 不会再出现在本题的 SUM 内。提高请求条数要求只会减少组，不会改变某个保留组内部的合计。'),
C('平均数为什么不能总是直接再平均一次',
'运营同事拿到了两组接口的平均耗时。A 只有一次调用，用时 100 毫秒。B 有三次调用，每次都是 20 毫秒。如果把两个平均数相加再除以 2，会得到 60。这相当于两个接口在最终报表中各占一半权重。|若问题是“随机取一次请求，平均耗时是多少”，四次真实请求才应该各占一份权重。先恢复 A 总耗时 100 与 B 总耗时 60，合计 160，再除以四个有效样本得到 40。若有 NULL，分母应当使用已测数量。|两种算法可能都能回答某个问题，但要先写清每一份权重到底代表接口还是请求。为以后继续汇总保留 SUM 和 COUNT 往往比只保存舍入后的平均值更有用。',
T(['组','有效样本','合计','平均'],['A','1','100','100'],['B','3','60','20']),
'如果要在新的日总表中合并每个小时的请求级平均，优先保留哪些数据？','每个时段的未舍入总耗时和有效样本数','可以分别相加，再按全部样本计算一次。','只保留每个时段显示到整数的平均','不仅丢了每组分母，提前舍入也会带来额外误差。','只保留两个时段中更大的平均','较大平均代表一个极端，并不能给出整体平均。','设想两组的平均都不变，却将其中一组的样本数量扩大一百倍，整体结果应当怎样变化？')
],
['为什么 COUNT(*)、COUNT(ms)、SUM(ms) 要分开写？WHERE 与 HAVING 各自决定什么？','总行数、有值行数和总量回答三个问题。WHERE 先确定参与计算的记录，GROUP BY 按键聚合，HAVING 再决定展示哪些组。组合平均时按有效样本数作权重。',['能准确处理 NULL 和 0','能按实际分母计算平均值','会对行与分组分别设置条件'],
[['不希望 SUM 为 NULL，能不能直接使用 0？','业务明确规定缺失总量按 0 展示时，可以用 COALESCE(SUM(ms), 0)。若仍要区分没有请求和没有测量，请同时保留两个计数。'],['分组后可以随意再取一列 seq 吗？','一组往往有多个序号，必须说明要哪个。可以按需取 MIN(seq)、MAX(seq) 等聚合，或调整分组定义。']]],
[db(`String q = "SELECT endpoint, COUNT(*), COUNT(ms), SUM(ms) "
        + "FROM hit GROUP BY endpoint ORDER BY endpoint";
try (ResultSet rows = sql.executeQuery(q)) {
    while (rows.next()) {
        String key = rows.getString(1);
        long all = rows.getLong(2);
        long valid = rows.getLong(3);
        long sum = rows.getLong(4);
        String total = rows.wasNull() ? "NA" : String.valueOf(sum);
        System.out.println(key + " " + all + " " + valid + " " + total);
    }
}`,seedLog),'','A 2 2 60\nB 2 2 20\nC 1 0 NA',
[['SUM(ms)','同时取得三项统计','把行数与有时间的行数分开。'],['rows.getLong(4)','取总量','读到数字以后先不要读取其他列。'],['rows.wasNull','恢复缺失信息','保留未采集和真实数值为 0 的差别。']],
['若把 C 那条 NULL 改成 0，第三行会怎样？',['C 1 0 NA','C 1 1 0','C 0 0 0'],1,'记录仍然存在，现在多了一个真正已知的零耗时。'],'在查询里加入 WHERE ms IS NOT NULL，再比较 C 是仍然出现、值变为 0，还是整组消失。'],
['对内存表 hit 做分组报告。表里有 A 的 20、40 毫秒，B 的 8、12 毫秒，C 的一条未测量记录，D 的一条真实 0 毫秒记录。输入最低请求总数，只列出总请求数不小于该值的接口，按代号升序。每个接口打印总行数、有效耗时数、总毫秒或 NA。','输入整数 0 到 10。每行格式为“代号 总行数 有值行数 总毫秒”，以单个空格分隔。没有已知值用 NA。若所有组都未达到要求，只打印 NONE。',
db(`int minCount = in.nextInt();
String q = "SELECT endpoint, COUNT(*), COUNT(ms), SUM(ms) FROM hit "
        + "GROUP BY endpoint HAVING ⟦COUNT(ms)¦COUNT(*)⟧ >= ? ORDER BY endpoint";
boolean seen = false;
try (PreparedStatement p = db.prepareStatement(q)) {
    p.setInt(1, minCount);
    try (ResultSet r = p.executeQuery()) {
        while (r.next()) {
            seen = true;
            String key = r.getString(1);
            long all = r.getLong(2), count = r.getLong(3);
            long sum = r.getLong(4);
            String text = ⟦String.valueOf(sum)¦r.wasNull() ? "NA" : String.valueOf(sum)⟧;
            System.out.println(key + " " + all + " " + count + " " + text);
        }
    }
}
⟦// 没有符合的组时打印 NONE¦if (!seen) System.out.println("NONE");⟧`,seedLog+'\nsql.executeUpdate("INSERT INTO hit VALUES (6, \'D\', 0)");'),
[['1','A 2 2 60\nB 2 2 20\nC 1 0 NA\nD 1 1 0','区分 NULL 和 0'],['2','A 2 2 60\nB 2 2 20','按总行数筛选'],['3','NONE','全部未达标'],['0','A 2 2 60\nB 2 2 20\nC 1 0 NA\nD 1 1 0','下界为零']],
['门槛针对请求数，HAVING 应使用 COUNT(*)，并且不要用 WHERE 提前丢掉未测量记录。','SUM 列用 getLong 读取后马上判断 wasNull，区别 C 的 NA 与 D 的 0。','seen 只在出现实际结果行后才为 true。循环结束后若仍为 false，打印 NONE。'],
['某组有两条耗时，一条为 NULL，另一条为 8，按本节口径平均耗时是多少？',['4','8','无法得出任何结果'],1,'有效耗时只有一个。8 除以 1 等于 8。'] ]

)

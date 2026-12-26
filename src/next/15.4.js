import {U,C,W,R,B,L,P,T,D,J} from './academy.js'
import {connect,db,live,SQ,seedShop,seedLog,seedJoin,printItems} from './db.js'

export default U(
['15.4','为什么没人报名的课从报表里消失了','外键与多表连接',68,'能用两张表表达一对多关系，区分内连接和左连接，正确统计零报名课程，理解连接条件与后置筛选的差别。'],
[
 ['外键','要求某列的有效引用能在另一张表的候选键中找到对应记录。这里 signup.cid 指向 course.id，禁止把报名记录挂在不存在的课程上。','CREATE TABLE signup (cid INT REFERENCES course(id), learner VARCHAR(10) NOT NULL, PRIMARY KEY(cid, learner))'],
 ['联合主键','由多列共同标识一行。学生可以报名多门课，同一课程也可有多人，但相同的课程和学生组合不能重复。','PRIMARY KEY (cid, learner)'],
 ['LEFT JOIN','保留左表中每一行。右表有多个符合 ON 的项就展开多行，没有符合项则保留左行，右侧字段补为 NULL。','FROM course c LEFT JOIN signup s ON c.id = s.cid']
],
[
C('课程名称为什么不应在每位学生旁边重复维护',
'假设选课表只有一张，每条报名都抄一遍课程标题。Java 课有 50 人报名，改名就要更新 50 处。更麻烦的是新开一门课时还没有人报名，你甚至找不到一条自然的报名记录来存这门课的名称。|把课程本身放进 course 表，每门课只登记一次，使用 id 作主键。另建 signup 表，每一行保存课程编号 cid 和学员代号 learner。这两列合在一起表示一次明确的报名。想知道名称时可以循着编号去找课程表。|下面课程 3 没有报名，却依然真实存在。学员 LIN 可以同时出现在 Java 和 SQL 两门课里。由此可见，单独使用 learner 作为报名表主键会错误地禁止合理情况。',
T(['course.id','title','目前匹配到的学员'],['1','Java','LIN、BO'],['2','SQL','LIN'],['3','HTTP','无人']),
'哪一项最适合作为本例中一次报名的唯一身份？','课程编号和学员代号共同组成的键','同一人可以选择不同课程，同一个组合只允许登记一次。','只使用课程编号','会错误限制一门课只能有一名学员。','只使用学员代号','会错误限制一人只能选一门课。','分别尝试加入 LIN 的两门课程和 Java 的两位学生，看看哪种键都能容纳。'),
live('数据库怎么拒绝无效的关联',
'~REFERENCES course(id)~ 声明外键关联。这里 cid 同时参与主键，必须存在，所指向的课程也必须已经登记。不能仅仅因为某个整数长得像课程编号就把它写进报名表。第二条约束是 (cid, learner) 这一对不能重复。|下方初始有三门课和三条报名。第一次尝试给不存在的 9 号课报名。第二次想给已经报名 1 号课的 LIN 再登记一次。两个操作都会被完整性约束阻止。第三次给 3 号课登记新学员，才会真正增加一条记录。|此处只捕获与预设实验相符的约束异常。正常查询和连接故障不应被随意翻译为业务上的重复报名。请判断执行三次之后，数据库里共有几行报名。',
`try (PreparedStatement p = db.prepareStatement("INSERT INTO signup VALUES (?, ?)")) {
    for (int cid : new int[]{9, 1, 3}) {
        p.setInt(1, cid);
        p.setString(2, "LIN");
        try {
            p.executeUpdate();
            System.out.println("OK");
        } catch (SQLIntegrityConstraintViolationException ex) {
            System.out.println("REJECT");
        }
    }
}
try (ResultSet rows = sql.executeQuery("SELECT COUNT(*) FROM signup")) {
    rows.next();
    System.out.println(rows.getInt(1));
}`,seedJoin,
'REJECT\nREJECT\nOK\n4','第一项引用不存在的课，第二项重复已有组合，第三项才新增一行。原来三条报名加一条合法记录，得到 4。','初始报名表有 (1,LIN)、(1,BO)、(2,LIN) 三行。别把三次尝试都计作成功。','给每次尝试做两次检查，课程号是否有对应项，这个组合是否已经存在。'),
SQ('尝试增加一条报名，并核对行数',
'系统有课程 1、2、3，原报名为 (1,LIN)、(1,BO)、(2,LIN)。输入课程编号和学员代号，编号为 1 到 9，代号为 1 到 6 位大写字母。尝试用参数插入，成功输出 OK，违反外键或联合主键输出 REJECT。第二行输出报名总数。|本题依靠现有的数据库约束作最后检查。需要捕获的是约束异常，不要让不相关的错误静默消失。失败后再查 COUNT(*)，确认原数据仍然完整。',
`int cid = in.nextInt();
String name = in.next();
try (PreparedStatement p = db.prepareStatement("INSERT INTO signup VALUES (?, ?)")) {
    p.setInt(1, cid);
    p.setString(2, name);
    ⟦p.executeUpdate();
    System.out.println("OK");¦try {
        p.executeUpdate();
        System.out.println("OK");
    } catch (SQLIntegrityConstraintViolationException e) {
        System.out.println("REJECT");
    }⟧
}
try (ResultSet r = sql.executeQuery("SELECT COUNT(*) FROM signup")) {
    r.next();
    System.out.println(r.getInt(1));
}`,seedJoin,
[['3 LIN','OK\n4'],['1 LIN','REJECT\n3'],['9 BO','REJECT\n3'],['2 BO','OK\n4']],
'在 p.executeUpdate 周围包住 try 和 catch。成功后才打印 OK，约束冲突统一输出 REJECT。','同一位 BO 在 1 号课有记录，不妨碍他加入 2 号课。联合主键限制的是完整组合。'),
R('两张表根据哪一列配到一起',
'查询“学员选了哪些课程”时，报名表知道学员和编号，课程表保存编号与名称。~JOIN~ 的 ON 条件指定来自左右两边的哪些行能组成一条结果。这里把课程表简写成 c，报名表简写成 s，~c.id = s.cid~ 表示两边说的是同一门课。|普通 INNER JOIN 只保留配对成功的组合。1 号课能在报名表中找到 BO 和 LIN，因此课程名 Java 在结果中会出现两次。3 号课找不到任何报名，所以这个查询不会给它产生结果行。这并不代表课程被删除了。|程序最后按课程编号、学员代号排序。请先列出每一对成功组合，然后只取 SELECT 中列出的标题和名字。观察如何避免把课程对象数目误当成连接结果行数。',
db(`String q = "SELECT c.title, s.learner FROM course c "
        + "INNER JOIN signup s ON c.id = s.cid "
        + "ORDER BY c.id, s.learner";
try (ResultSet r = sql.executeQuery(q)) {
    while (r.next()) System.out.println(r.getString(1) + " " + r.getString(2));
}`,seedJoin),
'Java BO\nJava LIN\nSQL LIN','Java 对应的两行按学员名排序，SQL 只有 LIN，HTTP 没有配对项，所以结果为三行。','初始登记时 LIN 在 BO 前，但查询要求按 learner 排序。普通连接没有保留无报名的 HTTP。','把 1 号课程的纸条分别贴到报名表中每一行 cid 为 1 的记录旁边，其他课程同样处理。'),
SQ('按学员查询课程清单',
'输入一个学员代号，请使用带问号参数的连接查询列出该学员已经选过的课程标题。按课程编号升序打印为 Java 列表。没有任何记录时输出 []。|请先读每个列名是从哪张表取得的。要返回的 title 只在课程表中，过滤用的 learner 只在报名表中，两个表依靠 id 与 cid 交汇。不能直接按学员代号和课程名比较。',
`String learner = in.next();
String q = "SELECT c.title FROM course c JOIN signup s "
        + "ON ⟦c.id = c.id¦c.id = s.cid⟧ WHERE s.learner = ? ORDER BY c.id";
List<String> names = new ArrayList<>();
try (PreparedStatement p = db.prepareStatement(q)) {
    p.setString(1, learner);
    try (ResultSet r = p.executeQuery()) {
        while (r.next()) names.add(r.getString(1));
    }
}
System.out.println(names);`,seedJoin,
[['LIN','[Java, SQL]'],['BO','[Java]'],['TAO','[]']],
'ON 条件需要同时引用两张不同的表。比较左边 c.id 和右边 s.cid，不能比较同一个字段和自己。','若无意写成永远成立的条件，每一行课程都会和许多无关报名组合，结果会重复且包含未选课程。'),
W('换成左连接，补出来的空行也会被数到吗',
'如果报表要求列出所有课程，包括暂时没人选的课程，起点必须是 course 这张表。写 ~LEFT JOIN~ 后，左边的课程即使没有找到任何右边的报名，也至少保留一行，右侧各列临时表现为 NULL。这个空的报名位置是查询构造出来的，表里没有真正新增一个学员。|现在接上上节的 COUNT。~COUNT(*)~ 统计连接以后有几行，HTTP 刚好也有 1 行占位。~COUNT(s.learner)~ 只数右侧非空的名字。由于真实报名的 learner 不允许为空，它能准确给出这个课程真正的报名人数。|请把查询结果当作中间表看，不要直接去数原来的两张表。尤其核对第 3 组的两个统计量。',
`SELECT c.id, COUNT(*), COUNT(s.learner)
FROM course c LEFT JOIN signup s ON c.id = s.cid
GROUP BY c.id
ORDER BY c.id`,
'按课号升序分别写出每组的三个数字，用一个空格分隔。','1 2 2\n2 1 1\n3 1 0','前两门课的连接结果都有实际学员。第三门保留一条只为显示课程存在的记录，右侧姓名为空，所以两个计数是 1 与 0。','第三行仍然存在。只有针对右表非空列的 COUNT 才能得到真正的 0。','先写出第三门课的连接结果 (3, NULL)，再分别应用两种 COUNT。'),
C('把同一个条件从 ON 移到 WHERE，会少掉谁',
'想给每一门课显示“学员 BO 有没有报名”。需要所有课程都出现。若将 ~s.learner = ?~ 放进 ON，它决定哪些报名能成为本次配对。找不到 BO 的课程仍保留，右边补 NULL，于是可以统计为 0。|换成先连接全量报名，再在 WHERE 中只保留 learner 为 BO 的行，就已经把大部分课程移出结果。SQL 课上只有 LIN，整行不符合。HTTP 的补空行也没有明确为真的比较结果，因此同样被筛掉。|这两条语句看似只把几个单词挪了位置，却回答不同问题。前者问“每门课是否有这位学员”，后者问“只留下这位学员真正选的课”。',
P('LEFT JOIN signup s\n  ON c.id = s.cid AND s.learner = ?','LEFT JOIN signup s\n  ON c.id = s.cid\nWHERE s.learner = ?',['限制哪些行能匹配','再过滤查询结果']),
'要求清单里所有课程都出现，包括 BO 没选的课，选择哪一侧？','左侧，在 ON 中限制目标学员','匹配不到的课程会按左连接规则保留，再对学员列计数即可。','右侧，在 WHERE 中只留 BO','此时不符合条件的连接行会被筛掉，课程也可能一起消失。','直接用 INNER JOIN 再统计','找不到报名记录的课程会先被丢掉，后面没有机会再数为零。','先用没有任何选课的学员名代入，看看哪一种还能保留三门课。'),
SQ('生成一份个人选课标记表',
'输入学员代号。输出三行，按课程号从小到大，每行课程标题、一个空格和这位学员的报名次数。因为有联合主键约束，同一课程结果只可能是 0 或 1。|请把对目标学员的条件写到 ON 里。使用 GROUP BY c.id, c.title，可以同时取出标题又按独立编号分组。若将来出现两门同名课程，它们仍然有各自的位置。',
`String name = in.next();
String q = "SELECT c.title, COUNT(⟦*¦s.learner⟧) FROM course c "
        + "LEFT JOIN signup s ON c.id = s.cid ⟦WHERE¦AND⟧ s.learner = ? "
        + "GROUP BY c.id, c.title ORDER BY c.id";
try (PreparedStatement p = db.prepareStatement(q)) {
    p.setString(1, name);
    try (ResultSet r = p.executeQuery()) {
        while (r.next()) System.out.println(r.getString(1) + " " + r.getInt(2));
    }
}`,seedJoin,
[['LIN','Java 1\nSQL 1\nHTTP 0'],['BO','Java 1\nSQL 0\nHTTP 0'],['Z','Java 0\nSQL 0\nHTTP 0']],
'使用 AND 把学员要求并入 ON。COUNT 只看 s.learner，排除左连接产生的 NULL。','即使一门课已有别人选过，限制了目标学员之后，它仍然可能没有匹配项。你得到的是某个人的选课情况，不是全课总人数。'),
C('连接之后，左边的数字还能直接相加吗',
'再给课程表加一个 seat_limit 表示总座位数。Java 课限额 30，SQL 课 20，HTTP 课 10。三门课总容量为 60。如果先把课程与报名左连接，Java 因两位学员变成两行，每行都带着 30。这时候对连接结果直接 SUM(seat_limit)，Java 的容量就被算了两遍。|每次连接后都要重新确认“现在一行代表什么”。在报名明细里，一行代表一次配对。在课程容量报表里，一行应该只代表一门课。可以先在单独的课程表中计算容量，或把明细先按课程聚合到每门一行，再进行后续计算。|不要简单给数值加 DISTINCT 试图消除重复。若两门不同课程恰好都是 30 个座位，它们应该分别计算。身份应该由课程 id 区分。',
T(['连接行','标题','总座位'],['1 / BO','Java','30'],['1 / LIN','Java','30'],['2 / LIN','SQL','20'],['3 / 空','HTTP','10']),
'对上表不分组直接把总座位相加，会错误地得到多少？','90','30 被重复算了两次，加上 20 与 10 得到 90。','60','这是三门独立课程的真实容量，当前行已经因为连接而重复。','30','这里只考虑了一门课的座位，连其他两项也没有相加。','给每个不同课程号圈一次座位数，再比较直接从四行相加会多算哪一项。')
],
['要为所有课程列出真实报名人数，为什么要从课程表做 LEFT JOIN，再数报名表的非空列？','课程表列出所有需要出现的对象。左连接能保留没有报名的课程，这时右边只有一份 NULL 占位。COUNT(s.learner) 排除这种占位而保留真实报名。',['会设计联合主键和外键','能解释内连接与左连接的差别','能检查连接后统计是否被重复放大'],
[['内连接会把数据库里没有匹配的记录删除吗？','SELECT 的连接只决定本次查询返回哪些行，并没有改写表。下一次换成左连接仍然可以查到那些课程。'],['课程名一样时按 title 分组安全吗？','如果允许重名，单用 title 会把两门不同课合并。按 id 和 title 一起分组才能保留独立身份。']]],
[db(`String q = "SELECT c.id, c.title, COUNT(s.learner) FROM course c "
        + "LEFT JOIN signup s ON c.id = s.cid "
        + "GROUP BY c.id, c.title ORDER BY c.id";
try (ResultSet r = sql.executeQuery(q)) {
    while (r.next()) {
        System.out.println(r.getInt(1) + " " + r.getString(2) + " " + r.getInt(3));
    }
}`,seedJoin),'','1 Java 2\n2 SQL 1\n3 HTTP 0',
[['REFERENCES','先有课程再关联','报名依照课程的主键建立。'],['LEFT JOIN','保留空课程','没有匹配学员的 HTTP 仍然能出现。'],['GROUP BY','按课程编号和标题归组','多个学员的行在这里汇成每门课一行。']],
['把 COUNT(s.learner) 改成 COUNT(*)，哪一行最容易暴露问题？',['Java','SQL','HTTP'],2,'只有这门课尚无学员，保留的占位行会被 * 数进去。'],'把 LEFT JOIN 换成 INNER JOIN 再运行，核对最后一行是变成 1 还是直接消失。'],
['给选课中心编写开课人数报告。初始课程为 1 Java、2 SQL、3 HTTP。初始报名为 Java 两人、SQL 一人、HTTP 零人。输入最低报名门槛，按人数从多到少输出达到人数的所有课程，同人数按课程编号升序。门槛为零时也要展示无人报名的课程。','输入整数 0 到 10。每行输出课程编号、标题、报名人数，中间单个空格。没有任何课程符合则输出 NONE。必须使用报名表的非空字段计数。',
db(`int minimum = in.nextInt();
String q = "SELECT c.id, c.title, COUNT(s.learner) AS total FROM course c "
        + "⟦JOIN¦LEFT JOIN⟧ signup s ON c.id = s.cid "
        + "GROUP BY c.id, c.title "
        + "HAVING COUNT(⟦*¦s.learner⟧) >= ? "
        + "ORDER BY ⟦c.id¦total DESC, c.id⟧";
boolean printed = false;
try (PreparedStatement p = db.prepareStatement(q)) {
    p.setInt(1, minimum);
    try (ResultSet r = p.executeQuery()) {
        while (r.next()) {
            printed = true;
            System.out.println(r.getInt(1) + " " + r.getString(2) + " " + r.getInt(3));
        }
    }
}
if (!printed) System.out.println("NONE");`,seedJoin),
[['0','1 Java 2\n2 SQL 1\n3 HTTP 0','保留无人报名课程'],['1','1 Java 2\n2 SQL 1','去掉占位行'],['2','1 Java 2','达到门槛'],['3','NONE','没有课程达标']],
['用 LEFT JOIN 保留完整的课程表。','显示与筛选都需要 COUNT(s.learner)，不要在 HAVING 时改成 COUNT(*)。','为计数使用别名 total，ORDER BY total DESC, c.id，最后在 Java 中检查是否输出过。'],
['课程有两个学员时，左连接产生的课程行数是多少？',['0','1','2'],2,'有两份真实的报名记录，所以会得到两条配对结果。只有完全没有配对时才额外保留一条右侧为空的行。'] ]

)

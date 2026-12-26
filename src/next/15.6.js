import {U,C,W,R,B,L,P,T,D,J} from './academy.js'
import {connect,db,live,SQ,seedShop,seedLog,seedJoin,printItems} from './db.js'
import {available,report,action,createCourses,enrollmentExercise} from './enroll-code.js'
const countTable=`String query = "SELECT c.id, c.capacity, c.free_qty, COUNT(s.learner) "
        + "FROM course c LEFT JOIN signup s ON c.id = s.cid "
        + "GROUP BY c.id, c.capacity, c.free_qty ORDER BY c.id";
try (ResultSet r = sql.executeQuery(query)) {
    while (r.next()) {
        System.out.println(r.getInt(1) + " " + r.getInt(2) + " "
                + r.getInt(3) + " " + r.getInt(4));
    }
}`
export default U(
['15.6','把选课和退课放进同一套账','项目 · 课程报名系统',85,'用多文件组织两张表的业务操作，实现多门课程的报名、取消、余量与个人清单，并用成组命令核对每次事务的结果。'],
[
 ['数据访问层','把与表名、列名、参数、结果集直接相关的操作放在明确的方法内。调用者按业务含义调用，方便集中修改和测试数据库交互。','Store.free(db, id) 查剩余席位，Store.booked(db, id, name) 查是否已报名。'],
 ['一致性条件','一个应用状态中相关数据需要始终共同满足的关系。本例要求每门课的剩余数加上已报名人数等于容量，下限和上限也都要成立。','free_qty + COUNT(signup.learner) = capacity'],
 ['事务边界','由业务负责人决定哪些数据操作属于一次提交单元。一次申请失败只撤回它自己的变化，不能撤回上一名已确认的申请。','请求开始 → 数据访问方法 → 判断是否成功 → commit 或 rollback → 回复']
],
[
C('把一门课推广到多门，先明确哪件事允许重复',
'选课中心开放两门课。1 号课有 2 席，2 号课有 1 席。每名学员可以同时参加两门，但同一门不允许重复报名。学员退出一门课时，还要确保另一门课的记录不受影响。原先只用 learner 作唯一键的单课模型无法满足这些规则。|我们保留课程表 course，给每门课记录固定容量 capacity 和剩余 free_qty。signup 保存课程编号和学员代号，联合主键是 (cid, learner)。外键要求 cid 必须有对应课程。查个人清单时可以查同一个 learner 的全部行，退一门时则必须同时给出两个条件。|真实系统可以只存容量和报名表再计算剩余。这里为了练习跨表事务，有意保存可以快速查看的剩余值，因此也要承担保持两份信息一致的责任。',
T(['动作','课程 1','课程 2'],['初始','2 个名额','1 个名额'],['LIN 加入课程 1','1 个名额','1 个名额'],['LIN 加入课程 2','1 个名额','0 个名额'],['LIN 退出课程 1','2 个名额','0 个名额']),
'最后一次退课若只写 WHERE learner = ?，最严重的问题是什么？','两门课的报名都可能被删掉','条件必须指向一次具体报名。只用学员名会影响他选的其他课程。','不会影响任何行','两条现有记录都能满足学员条件。','会自动选择第一门报名的课','DELETE 不会替调用者猜测只想删除哪一个组合。','先在纸上写出 (1,LIN) 与 (2,LIN)。仅看 LIN 时两行能否区分？'),
R('在数据库中建立一次可核对的起点',
'先别急着写完整指令处理器。用最少的代码创建两张表，给课程表放入 1、2 两条记录。signup 尚且为空。我们可以直接使用左连接与聚合，查询每门课的总容量、当前剩余和已报名人数。|写入字段时同时限制剩余不能为负，也不能大于容量。这个 CHECK 可以挡住部分写错的更新，但它不能单独证明另外一张表中的人数刚好正确。要验证跨表关系，需要查询两边的实际状态再比较。|下面手工给课程 1 加入 LIN，并在同一次演示里把它的剩余数改成 1。观察查询输出中 2 号课为什么仍然能够出现。这里在构造测试用的初始状态，正式报名必须交给后面的事务逻辑。',
db('sql.executeUpdate("INSERT INTO signup VALUES (1, \'LIN\')");\nsql.executeUpdate("UPDATE course SET free_qty = 1 WHERE id = 1");\n'+countTable,createCourses),
'1 2 1 1\n2 1 1 0','课程 1 的总容量 2 等于剩余 1 加已有学员 1。课程 2 还没有任何报名，左连接保留课程这行，真实学员计数为 0。','看清输出列的顺序，第一列是课程号，随后是总容量、剩余、人数。','将每一行的最后两个数字相加，检查是否正好等于第二项。'),
L('先写一个只查剩余的工具方法',
'本轮数据库中仅有两门课，1 号课初始剩余 2，2 号课初始剩余 1。输入课程 id，合法时返回当前剩余数，没有课程则返回 −1。模板还可以把 2 号课设置成已经满额，用来检验零和不存在。输入第二个整数为 1 时执行这项准备，否则不变。|这一步的核心是给 free 一个清楚的约定，−1 不会和合法的席位数混淆。不要在查询方法里打印说明，也不要在这里偷偷提交调用者的其他更改。它只负责交回结果。',
`static int free(Connection db, int id) throws SQLException {
    try (PreparedStatement p = db.prepareStatement("SELECT free_qty FROM course WHERE id = ?")) {
        p.setInt(1, id);
        try (ResultSet r = p.executeQuery()) {
            ⟦return 0;¦return r.next() ? r.getInt(1) : -1;⟧
        }
    }
}`,
[['1 0','2'],['2 1','0'],['8 0','-1'],['2 0','1']],
'先 r.next()。有行就读取第一列，即使数值是 0 也要原样返回。没有行才返回 −1。','当所有有效的剩余都非负时，−1 是独立可识别的信号。它帮助上层区分不存在的课程和一门已经满额的课程。',
db('int id = in.nextInt();\nif (in.nextInt() == 1) sql.executeUpdate("UPDATE course SET free_qty = 0 WHERE id = 2");\nSystem.out.println(free(db, id));',createCourses,'__EDIT__','','java.sql.PreparedStatement java.sql.ResultSet java.sql.SQLException'),'只写 free 方法'),
W('错误答复的先后是产品规则的一部分',
'第 15.5 节只有一门课，约定先检查名额。这次需求改变了，已经报名的学员重新提交时，应该准确得到 DUP，就算这门课已经满额也是如此。新流程先查课程是否存在，再查当前学员是否已经报名，最后检查有没有席位。|一份好测试需要同时覆盖这两种失败的交叉处。2 号课只有一个位置，先让 LIN 报名成功，再让 LIN 重复，接着让从未报名的 BO 申请。后两次来到的是同一门满课，却应得到不同回复。|最后还要补一次查询，确认两次拒绝都没有改变剩余。把“错误如何描述”和“实际数据如何改变”分开验收。程序的动作名称为 ADD、DROP、FREE 和 LIST。',
T(['指令','先问什么','状态是否改变'],['ADD 2 LIN','是否有课、是否已报、是否有位','首次成功才改变'],['ADD 2 LIN','是否已报','不改变'],['ADD 2 BO','是否有位','不改变'],['FREE 2','还剩多少','不改变']),
'按执行次序写出四行回复，成功为 OK，重复为 DUP，满额为 FULL，查询直接输出数字。','OK\nDUP\nFULL\n0','第一次占掉唯一空位。原学员重复提交应优先得到 DUP。新学员未登记却没有名额，得到 FULL，最终空位数为 0。','本节的错误先后与上一节演示不同。遇到相同学员先检查登记关系。','把第二次和第三次申请的学员名分别拿去报名表查找，然后看是否还有必要检查余量。'),
L('让退课动作只释放真正占用过的位置',
'起始状态为 1 号课已登记 LIN，剩余 1 个空位。输入学员代号。若能删掉该学员的这条登记，给 1 号课增加一个空位并返回 OK。没有登记返回 ABSENT，不能平白增加空位。主程序统一负责提交或回滚并打印最终余量。|这一步只练退课的前置条件和方向。先执行精确删除，利用返回的行数决定是否继续。如果以后课号也由输入提供，两个 SQL 的课程编号都要绑定同一个值。',
`static String remove(Connection db, String name) throws SQLException {
    try (PreparedStatement p = db.prepareStatement(
            "DELETE FROM signup WHERE cid = 1 AND learner = ?")) {
        p.setString(1, name);
        ⟦p.executeUpdate();¦if (p.executeUpdate() == 0) return "ABSENT";⟧
    }
    try (Statement s = db.createStatement()) {
        s.executeUpdate("UPDATE course SET free_qty = free_qty ⟦-¦+⟧ 1 WHERE id = 1");
    }
    return "OK";
}`,
[['LIN','OK\n2'],['BO','ABSENT\n1'],['KAI','ABSENT\n1']],
'删除返回 0 时在增加席位之前退出。只有删掉那一行才把 free_qty 增加 1。','删除动作本身已经说明登记是否存在。不要在没有对应记录时给库存增加位置，也不要把释放的位置错误地再扣一次。',
db(`sql.executeUpdate("INSERT INTO signup VALUES (1, 'LIN')");
sql.executeUpdate("UPDATE course SET free_qty = 1 WHERE id = 1");
db.setAutoCommit(false);
try {
    String reply = remove(db, in.next());
    if (reply.equals("OK")) db.commit();
    else db.rollback();
    System.out.println(reply);
    System.out.println(free(db, 1));
    db.commit();
} catch (SQLException ex) {
    db.rollback();
    throw ex;
}`,createCourses,available+'\n__EDIT__'),'只写 remove 方法'),
C('把连接交给谁，决定回滚能管到哪里',
'完整程序将业务拆成三份文件。Main 负责读取操作、创建一次本轮连接并依次处理指令。Enrollment 知道一次报名或退课成功的标准，负责决定提交或回滚。Store 保存实际的参数查询和数据修改。|如果 Store.add 自己悄悄开启另一份连接，就算指向同一数据库，它也有自己的事务。外层 Enrollment 对原连接调用 rollback 时，无法替那份连接撤销已经完成的修改。因此内层方法都要接收调用者交进来的 db。|先看下面业务层代码。Store 可能用明确的回复拒绝，也可能抛 SQLException。前者给操作者可理解的状态，后者是没有预先承诺能恢复的系统故障。两条失败路径都不能确认半笔修改。',
action,
'某次退课已删除登记，随后释放名额未命中预期行，Store 返回 INCONSISTENT。外层怎么做？','回滚，不能用成功状态提交','只要业务结果不是 OK，这次事务就应撤销。','已经删过一行，必须提交','删除只是半步，释放名额失败意味着完整业务没有完成。','只要没有 SQLException 就可以认定成功','SQL 正常返回零行也可能不满足业务约定。','先把一条合法退课应同时出现的两个变化列出来，再看现在完成了几项。'),
SQ('从两张表中找出存在差异的课程',
'测试数据故意制造了一次漏扣。1 号课已经有一条报名，但空位还保持 2，2 号课暂时没有报名。输入 1 表示先修复漏扣，0 表示保持错误。请用左连接分组，找出“剩余 + 报名人数不等于总容量”的所有课号，打印升序列表。|这个查询是项目验收时的独立证据，不要让它再次调用已经被怀疑有问题的业务方法。对完全没人的课程，仍要使用 COUNT(s.learner) 得到零。',
`int repair = in.nextInt();
sql.executeUpdate("INSERT INTO signup VALUES (1, 'LIN')");
if (repair == 1) sql.executeUpdate("UPDATE course SET free_qty = 1 WHERE id = 1");
String q = "SELECT c.id FROM course c LEFT JOIN signup s ON c.id = s.cid "
        + "GROUP BY c.id, c.capacity, c.free_qty "
        + "HAVING ⟦c.free_qty <> c.capacity¦c.free_qty + COUNT(s.learner) <> c.capacity⟧ ORDER BY c.id";
List<Integer> errors = new ArrayList<>();
try (ResultSet r = sql.executeQuery(q)) {
    while (r.next()) errors.add(r.getInt(1));
}
System.out.println(errors);`,createCourses,
[['0','[1]'],['1','[]']],
'SQL 的 <> 表示不等于。左边应是 c.free_qty 加 COUNT(s.learner)，右边是 c.capacity。','空位少于容量可能只是有人已经报名。合并两个字段的证据以后，才能判断到底有没有丢失或重复名额。'),
R('为个人清单把编号顺序固定下来',
'同一位学员可以先选 2 再选 1。查询“我选了哪些课”时，要求按课程编号升序输出，不能依赖报名写入的先后。结果没有数据时就用空列表，避免把无记录当成异常。|下面注册三条关系，然后只读取 LIN 的清单。查询方法通过预编译语句绑定名称，以结果中的 cid 建立列表。每次调用都新建空列表，如果沿用一个共享字段，会让后一个学员的清单夹带前一个人的内容。|这一段单独构造报名关系只服务于查询练习，不在这里测试剩余名额。本项目后面的整体测试会改用正式的报名入口，统一核对两份状态。',
db(`sql.executeUpdate("INSERT INTO signup VALUES (2, 'LIN'), (1, 'BO'), (1, 'LIN')");
System.out.println(list(db, "LIN"));
System.out.println(list(db, "BO"));
System.out.println(list(db, "AN"));`,createCourses,report),
'[1, 2]\n[1]\n[]','LIN 有 2 与 1 两门，查询按编号重新排列。BO 只有 1，AN 没有任何登记。三个列表互相独立。','先按 WHERE 筛选名字，再按 ORDER BY 整理课程编号。不要把列表顺序当成插入顺序。','用三张纸分别记录每个人手里留下的课程号，再在每张纸里从小排到大。'),
C('最后检查一段失败后可以继续使用的会话',
'验收与一条语句的测试不同，它关心多个操作之间的联系。先让 2 号课的唯一名额被占，另一人报名失败，随后让没有登记的那个人尝试退课，检查空位仍为 0。真正的持有人退掉后，再让第二个人重新申请，应当可以成功。|这段流程可以暴露好几种错误。若错误退课也增加名额，FREE 提前变成 1。若事务回滚不完整，第二个人可能已经出现在个人清单里。若新申请没有提交，后续查询还能在同连接上暂时看见未确认数据，因此正式代码仍需检查提交边界。|完成后将工程导出，核对 lib 中的数据库驱动、三个源文件、run.mf、原始验收样例和检查脚本。当前版本按单客户端顺序执行，真实多人并发预约还需额外测试隔离级别、竞争与故障恢复。',
T(['操作','预期','还应检查'],['他人重复占满课','FULL','原持有人仍在'],['未登记者退课','ABSENT','空位未增加'],['真实持有人退课','OK','空位归还'],['新学员再报','OK','原持有人不再拥有']),
'要检查“未登记的人不能释放席位”，最直接的两条连续命令是什么？','对满课执行他人的 DROP，紧接着查询同课 FREE','同时核对拒绝答复和席位是否仍为零。','连续查询两遍没有报名的人','没有触发退课逻辑。','只查询其他课程的剩余','只能检查别处是否受影响，无法说明本课席位是否被错误释放。','先制造可能出错的刺激，再观察本次操作真正影响的那个字段。')
],
['如果一名学生重复报名或退出错误课程，怎样保证其他学员、其他课程和可用席位不受影响？','明确每条报名的联合身份。操作使用课程号与学员号同时定位，所有需要共同成立的修改使用同一连接。只有处理完成才提交，拒绝或异常时回滚，最后用 FREE、LIST 和一致性查询独立核对。',['能用联合键定位具体登记','能说明数据访问层与事务层各管什么','能在独立工程上重跑跨命令验收'],
[['能不能不用 free_qty，而从报名表计算剩余？','可以。按容量减去报名人数可以减少冗余状态。真实并发情况下仍要决定怎样串行化最后一个名额的分配，这和是否存储冗余值是两个问题。'],['为什么这个数据库不保存到明天？','每次实验使用全新的内存库，便于重放和自动评分。持久化服务需要额外的连接、升级、备份、权限与并发设计，练习不连接真实教务系统。']]],
[db(countTable,createCourses+'\nsql.executeUpdate("INSERT INTO signup VALUES (1, \'LIN\')");\nsql.executeUpdate("UPDATE course SET free_qty = 1 WHERE id = 1");'),'','1 2 1 1\n2 1 1 0',
[['CREATE TABLE course','建立课程','保存容量与剩余，并限制不合法的数字。'],['PRIMARY KEY(cid','建立联合键','相同课程和同一人只能登记一次。'],['LEFT JOIN','跨表核对','对每门课比较已登记人数、剩余数和固定容量。']],
['如果把第一门课的剩余错误地恢复为 2，哪一条等式会失败？',['剩余加已报人数等于容量','剩余数大于或等于 0','代号是整数'],0,'此时剩余和已有报名合计为 3，实际容量只有 2。'],'先注释掉例程中执行 UPDATE 的一整行，看看数据库为何没有阻止一个合法范围内、却跨表不一致的值。'],
['交付单会话选课终端。课程 1 有 2 席、课程 2 有 1 席，初始均无人报名。ADD 课号 姓名依次检查不存在 MISSING、已报名 DUP、没有空位 FULL。成功登记并减一席回复 OK。DROP 课号 姓名先查课程，缺失 MISSING，未登记回复 ABSENT。成功删除并恢复一席回复 OK。拒绝不能改变已有状态。','首项为命令数 n（0 至 30）。其后是 ADD、DROP、FREE 或 LIST，均按空白分隔。课号为 1 到 9，姓名为 1 到 6 位大写字母。FREE 课号 输出剩余或 MISSING。LIST 姓名 输出该生升序课号列表。每条命令一行回复。用同一连接为每次更改独立提交或回滚。',
enrollmentExercise,
[['5 ADD 2 LIN ADD 2 LIN ADD 2 BO LIST LIN FREE 2','OK\nDUP\nFULL\n[2]\n0','重复优先于满额'],['6 ADD 2 LIN DROP 2 BO FREE 2 DROP 2 LIN ADD 2 BO LIST LIN','OK\nABSENT\n0\nOK\nOK\n[]','错误退课不让位'],['5 ADD 2 LIN ADD 1 LIN LIST LIN DROP 1 LIN LIST LIN','OK\nOK\n[1, 2]\nOK\n[2]','跨课程独立性'],['4 FREE 9 ADD 9 A DROP 9 A LIST A','MISSING\nMISSING\nMISSING\n[]','课程不存在'],['5 ADD 1 A ADD 1 B ADD 1 C FREE 1 LIST C','OK\nOK\nFULL\n0\n[]','正好满员与失败后状态'],['4 DROP 1 A ADD 1 A DROP 1 A FREE 1','ABSENT\nOK\nOK\n2','恢复原容量'],['6 ADD 1 LIN ADD 1 LIN DROP 1 LIN DROP 1 LIN FREE 1 LIST LIN','OK\nDUP\nOK\nABSENT\n2\n[]','多次重复操作']],
['先看 Enrollment.request 的事务结束条件。只有结果等于 OK 才确认，其他分支回滚。','Store.add 中先判断是否已登记，只有 free_qty > 0 才可扣减。Store.drop 只在实际删除后才加一。','个人清单按 cid 排序。用同一学员加入两门课、再退出其中一门，核对另一门与原始容量。'],
['某学员已在仅剩零席的课程中，本节再次报名应优先返回什么？',['FULL','DUP','MISSING'],1,'本节明确规定按存在、重复、容量依次处理。业务顺序必须写在测试和实现里。'] ],{project:true}

)

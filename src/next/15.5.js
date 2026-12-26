import {U,C,W,R,B,L,P,T,D,J} from './academy.js'
import {connect,db,live,SQ,seedShop,seedLog,seedJoin,printItems} from './db.js'
const seed=`sql.executeUpdate("CREATE TABLE seat (id INT PRIMARY KEY, left_qty INT NOT NULL CHECK(left_qty >= 0))");
sql.executeUpdate("CREATE TABLE booking (learner VARCHAR(12) PRIMARY KEY)");
sql.executeUpdate("INSERT INTO seat VALUES (1, 2)");`
const showLeft=`try (ResultSet r = sql.executeQuery("SELECT left_qty FROM seat WHERE id = 1")) {
    r.next();
    System.out.println(r.getInt(1));
}`
const showCount=`try (ResultSet r = sql.executeQuery("SELECT COUNT(*) FROM booking")) {
    r.next();
    System.out.println(r.getInt(1));
}`
export default U(
['15.5','名额扣了，报名没成功，能退回来吗','事务、提交与回滚',70,'能把相互依赖的多条 SQL 组织成一次事务，同时处理零行更新和异常路径，用后续查询验证提交或回滚。'],
[
 ['事务 Transaction','需要共同生效的一组数据库操作。正常完成时提交，不能完整完成时回滚这组尚未提交的修改。它的范围由连接和事务边界决定。','db.setAutoCommit(false);\n// 多条相关数据修改\ndb.commit();'],
 ['自动提交','新 JDBC 连接通常处于自动提交模式，每条语句完成时各自提交。需要让多条更新一起成功时，先明确关闭自动提交并安排完整结束路径。','boolean wasAuto = db.getAutoCommit();'],
 ['回滚 rollback','撤回当前连接中尚未提交的事务修改。已经成功提交的历史、打印到控制台的内容和数据库之外的操作不会被这次回滚自动撤销。','db.rollback();  // 完整撤回当前未提交的数据库变化']
],
[
C('把一次报名拆成两条修改，就有中途失败的可能',
'课程有两个剩余名额，报名表中还没有本次申请人。成功报名需要将剩余名额减一，还要新增一行“这位同学已报名”。只做其中一条，都会造成状态互相矛盾。前者单独完成就像白白丢了一个位置，后者单独完成会让系统继续出售已经分配的名额。|新 JDBC 连接默认开启自动提交。单条数据修改完成后就各自提交，下一条语句失败通常不会自动撤销前一条已提交的修改。为了让两条语句共同生效，我们要明确划出同一段事务，使用同一个连接，成功后提交，拒绝或异常时回滚。|本节使用一门课来集中观察两张表的关联。第一张 seat 保存课程 id 和 left_qty。第二张 booking 只保存学员代号并设置主键，表示每人只能报名这门课一次。下一节再扩展到多门课。',
T(['情形','剩余名额','新增报名数','是否符合约定'],['操作前','2','0','是'],['只完成扣名额','1','0','否'],['两项都成功','1','1','是'],['报名失败后完整撤销','2','0','是']),
'为了避免报名表插入失败后仍损失名额，哪种安排更符合要求？','在同一个显式事务中做两步，两步完成才提交','这样在第二步失败时两条变化都还可由当前事务撤回。','先独立提交扣减，再尝试报名','已经提交的第一次扣减不在下一次回滚范围内。','仅用 try 捕获第二条异常就行','处理 Java 控制流不会自动撤销已经提交的数据库更改。','把两条变化画进同一个方框，最后只允许整个框被确认一次。'),
live('同一连接可以先看到未提交的修改',
'先把初始表和两份数据准备好，再调用 ~db.setAutoCommit(false)~。从这里开始，我们明确控制接下来一段数据操作的结束。UPDATE 已经把本连接能看到的值减一，但只要没有成功提交，仍可用 rollback 撤销。|下面三次查询使用同一个连接。第一处在修改后、回滚前。第二处在回滚后。第三次则重新执行了一次扣减并提交。请区分“我当前查得到这个值”和“这次修改已经提交”。观察本次连接中的读数，并不能推论别的并发连接也一定能看到它。|结束时再明确提交最后一次读取所在的事务。本课只在单连接中实验，并且把建表放在关闭自动提交之前，避免把不同数据库的建表行为和数据修改混在一起。',
`db.setAutoCommit(false);
sql.executeUpdate("UPDATE seat SET left_qty = left_qty - 1 WHERE id = 1");
`+showLeft+`
db.rollback();
`+showLeft+`
sql.executeUpdate("UPDATE seat SET left_qty = left_qty - 1 WHERE id = 1");
db.commit();
`+showLeft+`
db.commit();`,seed,
'1\n2\n1','第一次扣减后先看到 1，回滚后回到 2。第二次扣减完成并提交，再查得到 1。两次写入相同，结束事务的决定不同。','第一行查询在 rollback 前，所以可以先看到当前连接自己的修改。','把已提交状态与当前连接里正在进行的状态写成两列。rollback 把当前变化舍弃，commit 则确认它。'),
SQ('把同一条修改分别走完确认与取消',
'初始名额为 2。输入 OK 或 CANCEL，程序已经在关闭自动提交后扣掉 1 个名额。OK 表示确认这次修改，CANCEL 表示用户取消。请正确结束操作，随后查询并打印当前名额。|不要重新执行一条加一的 SQL 来模拟回滚。实际事务内未来可能还有其他字段与关联表的更改。应当选择 JDBC 同一连接上相应的提交或回滚动作。',
`String action = in.next();
db.setAutoCommit(false);
sql.executeUpdate("UPDATE seat SET left_qty = left_qty - 1 WHERE id = 1");
⟦db.commit();¦if (action.equals("OK")) db.commit();
else db.rollback();⟧
`+showLeft+'\ndb.commit();',seed,
[['OK','1'],['CANCEL','2']],
'只在 OK 时提交。另一条路径调用 db.rollback()，两种分支都在随后查询以前完成。','程序读取自己的未提交状态很正常。为了验证最终交付，先结束事务，再进行第二次检查更容易理解。'),
W('没有异常也可能没有完成任务',
'库存刚好为零时，~UPDATE seat SET left_qty = left_qty - 1 WHERE id = 1 AND left_qty > 0~ 不会找到符合条件的行。SQL 语法完全正确，返回了 0，不会凭空替我们抛出“课程已满”的异常。|一个事务需要处理至少三条逻辑路线。第一种是两步都成功，提交。第二种是业务前提不成立，例如改变零行，回滚并返回明确的拒绝。第三种才是数据库异常，回滚后按约定报告或继续向上抛出。不要只在 catch 里清理，把第二条路漏掉。|先按照每一步的实际影响手工处理三次报名。系统只剩 2 个位置，每次都是不同学员。第三次请求到达时，库存为零，应该在写入报名记录前结束。',
T(['请求','更新影响行数','随后动作'],['第一人','1','登记，提交'],['第二人','1','登记，提交'],['第三人','0','回滚并拒绝']),
'处理完第三次后，写出剩余名额、报名总数、最后一次更新影响行数，用空格隔开。','0 2 0','前两位各占一席。第三次 SQL 可正常结束却没有改动行，所以不能继续登记。','把“正常返回 0”和“抛出异常”分开。总报名数只应包含两位成功者。','画两个空格子，前两次各填一个。第三次没有新格子可以填，报名表也不能增加。'),
SQ('修改两行时，第二行不存在怎么办',
'仓库之间转移一件货物也需要两步。商品 A 有 9 件，B 有 5 件。输入目标商品代号 B 或 X。先从 A 扣 1，再给目标加 1。只有两条修改都命中一行才提交，缺少目标就回滚。最后输出 A、B 余量，用一个空格分隔。|本题用两种目标模拟第二步影响零行的情况。两条语句都没有违反语法，catch 不会替我们做这个判断。代码中的辅助查询是为了验证效果，使用了 ORDER BY 保证先 A 后 B。',
`String dest = in.next();
db.setAutoCommit(false);
try {
    int removed = sql.executeUpdate("UPDATE item SET qty = qty - 1 WHERE id = 'A' AND qty > 0");
    int added;
    try (PreparedStatement p = db.prepareStatement("UPDATE item SET qty = qty + 1 WHERE id = ?")) {
        p.setString(1, dest);
        added = p.executeUpdate();
    }
    ⟦db.commit();¦if (removed == 1 && added == 1) db.commit();
    else db.rollback();⟧
} catch (SQLException e) {
    db.rollback();
    throw e;
}
try (ResultSet r = sql.executeQuery("SELECT qty FROM item WHERE id IN ('A','B') ORDER BY id")) {
    r.next();
    int a = r.getInt(1);
    r.next();
    System.out.println(a + " " + r.getInt(1));
}
db.commit();`,seedShop,
[['B','8 6'],['X','9 5']],
'用 && 将 removed == 1 和 added == 1 连起来。任一个不满足就调用 rollback。','转移前后两边之和始终是 14。若第二步没有对应的目标，第一步也不能单独留下。'),
R('让第二条语句故意触发主键冲突',
'现在换回报名。假设表里已经有 LIN，课程另有两个空位。又发来一次同名报名。我们故意让程序先成功扣减，再尝试插入重复学员。这是验证回滚的好机会，因为这条路径确实已经改过一次数据库。|如果最初就查到重复，然后直接返回，测试只能说明前置校验在工作，还验证不了“中间已经成功一次，后面失败怎么办”。这里依靠数据库的主键约束让第二条修改确实失败，catch 再执行 rollback。|最后用两个查询分别核对剩余名额、总报名行数。程序打印的 REJECT 本身并不能保证余额已经恢复。请根据数据判断它是否留下了半笔操作。',
db(`sql.executeUpdate("INSERT INTO booking VALUES ('LIN')");
db.setAutoCommit(false);
try {
    sql.executeUpdate("UPDATE seat SET left_qty = left_qty - 1 WHERE id = 1");
    sql.executeUpdate("INSERT INTO booking VALUES ('LIN')");
    db.commit();
} catch (SQLIntegrityConstraintViolationException ex) {
    db.rollback();
    System.out.println("REJECT");
} catch (SQLException ex) {
    db.rollback();
    throw ex;
}
`+showLeft+'\n'+showCount+'\ndb.commit();',seed),
'REJECT\n2\n1','LIN 已经存在，第二次登记被拒绝。本轮扣减尚未提交，回滚将名额从 1 恢复为 2。最初那条 LIN 在上一次已经确认，仍然保留。','回滚不会删除进入事务前的历史记录。已有 LIN 一行和可用席位两个是本例的初始条件。','把 setAutoCommit(false) 上方已完成的 SQL 用框单独圈出。本次 rollback 的范围不包括它们。'),
L('把一次报名封装为完整的提交单元',
'初始有两席且已有 LIN 登记。主程序关闭自动提交后将连接交给 enroll，输入一位学员名。扣名额失败返回 FULL，重复报名返回 DUP，成功返回 OK。主程序随后检查剩余量与登记总数。|请确保所有正常返回都有明确的事务结束动作。这里捕获约束异常只针对本练习唯一可能违反的报名主键，其他 SQLException 回滚后继续抛给调用方。实际业务还要考虑回滚自身失败时如何保留错误信息。',
`static String enroll(Connection db, String name) throws SQLException {
    try {
        try (Statement st = db.createStatement()) {
            int n = st.executeUpdate("UPDATE seat SET left_qty = left_qty - 1 WHERE id = 1 AND left_qty > 0");
            if (n == 0) { db.rollback(); return "FULL"; }
        }
        try (PreparedStatement p = db.prepareStatement("INSERT INTO booking VALUES (?)")) {
            p.setString(1, name);
            p.executeUpdate();
        }
        ⟦// 确认成功路径¦db.commit();⟧
        return "OK";
    } catch (SQLIntegrityConstraintViolationException e) {
        ⟦// 撤销本次扣减¦db.rollback();⟧
        return "DUP";
    } catch (SQLException e) {
        db.rollback();
        throw e;
    }
}`,
[['BO','OK\n1\n2'],['LIN','DUP\n2\n1'],['HAN','OK\n1\n2']],
'成功插入后再 commit。约束异常出现时先 rollback，再返回业务层能理解的 DUP。','成功路径的 commit 也很重要，同一连接立刻查询会看见尚未提交的值。这里主程序核对剩余名额之后、核对登记数之前额外执行一次 rollback，以验证成功路径之前确实已经提交。',
db('sql.executeUpdate("INSERT INTO booking VALUES (\'LIN\')");\ndb.setAutoCommit(false);\nString reply = enroll(db, in.next());\nSystem.out.println(reply);\n'+showLeft+'\ndb.rollback();\n'+showCount+'\ndb.commit();',seed,'__EDIT__','','java.sql.PreparedStatement java.sql.SQLIntegrityConstraintViolationException java.sql.SQLException'),'只写 enroll 方法，连接已关闭自动提交'),
C('一个方法调用 commit，也可能提交别人的改动',
'在练习模板中，enroll 被指定为整次事务的负责人。它拿到的连接在本次操作前没有其他待处理业务。如果把这个方法移到更大的流程里，调用者可能已经先写入收费记录，打算最后统一提交。那么内部的一次 commit 也会让调用者在同一连接上的修改一起生效。|比较稳妥的分工是明确由最了解整个业务目标的外层方法决定开始、提交和回滚。内层的查询或插入方法接收这同一个连接，只完成自己的语句并返回结果。若各自重新开连接，就不再共享同一条本地事务。|在复用连接时，还要明确事务结束以后谁负责恢复原有状态。不能把切换回自动提交当成回滚使用。更改这一模式时，未结束的事务可能因此提交，先明确完成当前事务更加可靠。',
T(['操作','调用责任'],['同一业务的两条 SQL','使用同一个连接'],['中间步骤失败','向事务负责人传递信息'],['确认全部完成','由事务负责人决定提交']),
'收费、扣名额、登记三项必须一起成功，谁最适合管理最后一次提交？','了解三项是否全部完成的外层业务方法','它掌握完整的成功前提，内部步骤只需提供结果。','第一个完成扣减的底层方法','它还不知道另外两项能否成功。','每个方法各开一个连接独立提交','不同连接各自结束的交易不能依靠一次普通 rollback 统一撤销。','想一想，在哪一层代码能首次知道三项都成功了？'),
C('回滚不能把已发送的外部结果收回来',
'数据库事务只管理纳入它的数据库变化。程序在提交之前若已经打印“报名成功”，随后插入失败，rollback 也不会把控制台的一行字擦掉。同样，数据库回滚不会自动撤销已经完成的外部请求或文件写入。|在这份单机教学程序里，我们让业务方法只产生最终回复，确认数据库事务之后，再由调用者向控制台输出。若还涉及跨系统通知、网络断连或提交结果未知，真实系统需要另行设计可靠投递、核对与重试策略，不能只凭这个例子宣称所有外部动作都具有原子性。|最后给自己留一张验收清单。正常、刚好用完、已经无名额、重复申请、第二条语句失败。每一种都应该核对回复和数据库最终状态。继续操作几步，确保失败没有让下一位学员丢掉原本可用的名额。',
P('扣减 → 宣布成功 → 插入失败 → 回滚','扣减 → 登记 → 成功提交 → 输出结果',['会留下错误提示','在本课流程中确认后输出']),
'日志打印“成功”后数据库却回滚，哪一件事仍然已经发生？','控制台输出已经出现','控制台不属于 JDBC 事务，数据库无法代替它收回文字。','所有数据库修改都一定成功','控制台文字没有赋予数据库提交结果。','回滚一定会连同文字一起清除','两种资源由不同的机制管理。','先分别列出程序写入了哪些资源，再给每个资源标出哪个系统负责撤销。')
],
['为什么要同时处理异常和受影响行数，并在提交后再向用户确认？','数据库语句可能正常返回零行，但业务并没有完成。所有必需步骤满足条件时由同一负责人提交，失败时回滚。外部输出不受数据库回滚控制，所以要在结果明确后再交付回复。',['能写出事务开始与结束路径','能验证第二步失败后的恢复','知道连接边界与外部输出的差别'],
[['为什么不能只靠关闭连接来回滚？','对仍有活动事务的连接直接 close，最终处理可能依赖驱动和实现。应用应先明确调用 commit 或 rollback。'],['是否可以在事务里只撤销其中一段？','许多数据库支持保存点 Savepoint，可以在同一事务内回滚到某个明确位置。是否允许只撤回一段，要先看业务要求的是整体失败还是局部失败。']]],
[db(`String decision = in.next();
db.setAutoCommit(false);
try {
    sql.executeUpdate("UPDATE seat SET left_qty = left_qty - 1 WHERE id = 1");
    sql.executeUpdate("INSERT INTO booking VALUES ('BO')");
    if (decision.equals("OK")) db.commit();
    else db.rollback();
} catch (SQLException e) {
    db.rollback();
    throw e;
}
`+showLeft+'\n'+showCount+'\ndb.commit();',seed),'CANCEL','2\n0',
[['setAutoCommit','开始共同处理','两张表已经建好，相关的扣减和登记使用同一个连接。'],['INSERT INTO booking','第二项业务','这一次成功插入后仍需要等待最后确认。'],['decision.equals','确定结果','OK 确认两项，其他输入撤回两项。'],['SELECT left_qty','验证状态','比较两张表是否都回到操作前或都发生了相应变化。']],
['如果改为 OK，最后两个数字依次是？',['1 和 1','2 和 1','1 和 0'],0,'扣掉一席、新增一条，两步共同提交。'],'分别用 OK 和 CANCEL 运行。再在同一次事务中尝试重复插入 BO，观察异常向上传播前的回滚。'],
['完成一门课程的连续报名。初始剩余 2 席、无报名。每人先尝试扣减一席，名额不足回复 FULL。扣减成功后写入报名，若主键重复则撤销扣减并回复 DUP。全部成功才提交并回复 OK。名额检查先于重复检查。最后打印剩余席位数和已登记人数，各占一行。','输入 n（0 到 15）和 n 个只含 1 到 6 位大写字母的学员代号。每次申请单独一个事务。每个回复单独一行，所有申请处理完后打印两行数字。',
db(`int n = in.nextInt();
db.setAutoCommit(false);
for (int i = 0; i < n; i++) {
    String name = in.next();
    try {
        int changed = sql.executeUpdate("UPDATE seat SET left_qty = left_qty - 1 WHERE id = 1 AND left_qty > 0");
        if (changed == 0) {
            db.rollback();
            System.out.println("FULL");
            continue;
        }
        try (PreparedStatement p = db.prepareStatement("INSERT INTO booking VALUES (?)")) {
            p.setString(1, name);
            p.executeUpdate();
        }
        ⟦// 只在两项都完成后确认¦db.commit();⟧
        System.out.println("OK");
    } catch (SQLIntegrityConstraintViolationException e) {
        ⟦// 退回临时扣掉的名额¦db.rollback();⟧
        System.out.println("DUP");
    } catch (SQLException e) {
        db.rollback();
        throw e;
    }
}
db.rollback();
`+showLeft+'\n'+showCount+'\ndb.commit();',seed),
[['3 A A B','OK\nDUP\nOK\n0\n2','拒绝重复后保留最后一席'],['0','2\n0','没有申请'],['1 A','OK\n1\n1','单次成功必须提交'],['3 A B C','OK\nOK\nFULL\n0\n2','容量耗尽'],['3 A A A','OK\nDUP\nDUP\n1\n1','重复失败不得丢名额'],['3 A B B','OK\nOK\nFULL\n0\n2','先判断满额']],
['每次成功的修改都应在本次循环结束前提交。最终额外的一次 rollback 用于检查有没有遗漏。','重复时数据库可能只拒绝 INSERT，之前的 UPDATE 仍属于当前事务。显式回滚后再回复 DUP。','changed 为零时也要结束本次事务并直接 continue，避免再写入报名。'],
['只把所有 commit 挪到整个循环结束后有什么潜在问题？',['后面一次失败可能连带撤回前面尚未提交的成功申请','不会改变任何结果','会自动给每条 SQL 单独开启连接'],0,'同一连接尚未提交的修改仍属于当前未结束的事务，与本题每人独立确认的要求不符。'] ]

)

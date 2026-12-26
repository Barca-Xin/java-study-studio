import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
import {db,tableData,fillData} from './storage.js'
const update=`int id = in.nextInt(), delta = in.nextInt();
try (PreparedStatement change = conn.prepareStatement(
        "UPDATE data SET COUNTER = COUNTER + ? WHERE ID = ?")) {
    change.setInt(1, delta);
    change.setInt(2, id);
    System.out.println(change.executeUpdate());
}`
const list=`try (ResultSet rs = sql.executeQuery("SELECT ID, COUNTER FROM data ORDER BY ID")) {
    while (rs.next()) {
        System.out.println(rs.getInt(1) + " " + rs.getInt(2));
    }
}`
const check=`try (PreparedStatement read = conn.prepareStatement(
        "SELECT COUNTER FROM data WHERE ID = ?")) {
    read.setInt(1, id);
    try (ResultSet rs = read.executeQuery()) {
        if (rs.next()) System.out.println(rs.getInt(1));
        else System.out.println("MISSING");
    }
}`
export default teach('9.6',50,'按要求的 checkCounter 走完连接、查询、逐行读取和关闭。能用参数化 UPDATE 精确增加指定编号的计数，区分没有记录、计数为零与 SQL 执行失败。',
[
 ['连接 · Connection','表示和数据库之间的一次会话，可以从它准备语句。使用完要关闭，不能只等 Java 对象被回收。','Connection conn = DriverManager.getConnection(url, user, password);'],
 ['预备语句 · PreparedStatement','让 SQL 结构与参数值分开。问号代表准备绑定的值，按出现顺序从 1 开始编号。','PreparedStatement ps = conn.prepareStatement("SELECT COUNTER FROM data WHERE ID = ?");'],
 ['结果集 · ResultSet','查询产生的行集合。读取前先调用 next 移动到有效行，再按查询列序号或列名读取。','while (rs.next()) { System.out.println(rs.getInt(1)); }'],
 ['更新行数 · Update count','在本题的插入、更新、删除操作中，executeUpdate 返回这条语句影响的行数，要另作查询才能看到最新的计数。','int affected = ps.executeUpdate();']
],
[
C('沿本例的 checkCounter 找到五件工具',
'先看本例的 checkCounter。DriverManager 根据 JDBC 地址和驱动取得 Connection。接着从连接创建 Statement，交给它一条 SELECT，再用 ResultSet 逐行读结果。退出时还要把用完的资源关闭。|最初的例子查询整个 data 表的 COUNTER，再用 if 只读一行。若实际存在很多编号，又没有规定排序，第一行未必就是你想看的那一条。本节在示例上加 ~WHERE ID = ?~，明确要求查询哪个计数器。|这一区分与数组相似。表中的 ID 表达资料自己的编号，结果集中的列号则描述当前查询选出了哪些字段，它们不是同一件事。',
D('一次查询从请求到结果',['建立连接','Connection conn = DriverManager.getConnection(...);','连接会话','后续语句都要在可用连接中创建。'],['提出请求','SELECT COUNTER FROM data WHERE ID = 2','只要一个编号的计数','主键保证对应记录至多一条。'],['移动到记录','if (rs.next()) { ... }','有行才能读取','空结果返回 false。'],['读取列','rs.getInt(1)','11','本次查询只有 COUNTER 一列。']),
'要查 ID 为 2 的记录，SELECT 只返回 COUNTER，读取它时列号是多少？','1','第一列也是唯一一列，ID 只出现在筛选条件中。','2','2 是目标行的编号。','0','这里 JDBC 结果列按 1 开始编号。','把 SELECT 与 FROM 之间的列按出现顺序数一遍。'),
R('next 每调用一次都会尝试移动',
'结果集刚建立时，读取位置在第一条记录之前。~rs.next()~ 第一次成功，才有当前行可以使用 getInt。每次循环结束后，下一次 next 继续向后找。到末尾得到 false，循环结束。|如果在 while 条件处已经调用一次，进入循环后又立刻调用第二次，就可能跳过原来要读的那行。下方一次循环只有一处移动。查询按 ID 排序，取回 ID 和 COUNTER 两列。|请将第一列和第二列分别读成编号与当前次数。sum 只累计第二列，最后打印总次数。',
db(`int sum = 0;
try (ResultSet rs = sql.executeQuery(
        "SELECT ID, COUNTER FROM data ORDER BY ID")) {
    while (rs.next()) {
        int id = rs.getInt(1);
        int count = rs.getInt(2);
        System.out.println(id + " " + count);
        sum += count;
    }
}
System.out.println("合计 " + sum);`),
'1 7\n2 11\n合计 18','结果依次为 1、7 和 2、11。循环访问两行，计算 7 + 11。','只累计第二列的计数，不把编号也加进来。','把每次 next 成功对应的一整条记录分行列出来。'),
F('让一条查询正确处理零行与一行',
'收到一个要查询的编号。表本来有 1 和 2 两行，计数为 7 和 11。题目还单独准备了一条编号 3、计数为 0 的记录。若编号不存在打印 MISSING，已有记录的计数即便是零，也要照常打印。|初稿只在找到记录时输出，却把取到的计数与 0 比较来猜是否存在。我们应该使用 next 的结果决定是否有行。|把问号的参数填好，执行一次查询。主键唯一使 if 足以处理本题，查询多行时再换成 while。',
`int id = in.nextInt();
try (PreparedStatement query = conn.prepareStatement(
        "SELECT COUNTER FROM data WHERE ID = ?")) {
    query.setInt(1, id);
    try (ResultSet rows = query.executeQuery()) {
        if (rows.next()) {
            int value = rows.getInt(1);
            ⟦if (value > 0) System.out.println(value);¦System.out.println(value);⟧
        }⟦¦ else System.out.println("MISSING");⟧
    }
}`,
[['3','0'],['5','MISSING'],['1','7'],['2','11']],
'只用 rows.next() 判断记录存在与否，成功时无条件输出实际值，失败时输出 MISSING。','空结果与内容是 0 的一行有本质区别。先判行再读值，才能可靠地区分。',s=>db(s,fillData+'\nsql.executeUpdate("INSERT INTO data VALUES (3, 0)");'),'输入要查询的 ID，初始有 1、2、3 三个编号'),
C('查询交回表，更新交回影响数量',
'本例把 executeQuery 和 executeUpdate 放在一起比较。要读取内容的 SELECT 用 executeQuery，交回可逐行读取的 ResultSet。插入 INSERT、修改 UPDATE、删除 DELETE 在这里使用 executeUpdate，交回受影响的记录数量。|要给 ID 为 2 的记录增加 3，可以让数据库执行 ~UPDATE data SET COUNTER = COUNTER + ? WHERE ID = ?~。第一个问号给增加量，第二个给编号。输入值与 SQL 结构分别提供，参数顺序按问号出现次序决定。|请始终把条件读完整。若漏掉 WHERE，语句可能影响整张表。练习只在当前临时库中验证，先检查修改行数，再用 SELECT 读结果，是一种很有用的自查顺序。',
T(['目标','执行入口','本题拿到的结果'],['SELECT 查询','executeQuery()','ResultSet'],['INSERT 新增一行','executeUpdate()','插入的行数'],['UPDATE 增加计数','executeUpdate()','受影响的行数'],['DELETE 按条件移除','executeUpdate()','删除的行数']),
'目标记录从 11 加到 14，若只更新这一条，executeUpdate 在本题中交回什么？','1','这条更新影响了一个记录。','14','它是更新后的字段值，需要查询。','3','这是要增加的数量。','分开看增加量、新的次数和受影响行数。'),
R('按问号顺序给同一份表更新一行',
'下面从输入区按“编号、增加量”的顺序读两个整数。然而 SQL 里是增加量的问号写在前面，编号的问号在后。要根据 SQL 的顺序绑定，而不是机械地照着输入顺序写。|当输入 2 与 3，目标是编号 2，将原来 11 加到 14。随后在同一个连接中按编号依次查询两条记录。若第一条也变了，就要优先检查 WHERE 条件。|先打印语句影响了几行，再读回全表，让我们能够直接观察操作有没有超出目标范围。',
db(update+'\n'+list),
'1\n1 7\n2 14','第一项参数 3 表示增量，第二项参数 2 表示 ID。只影响一行，第一条保留 7。','最前面的 1 来自 executeUpdate，后面两行才是表里的实际内容。','在两个问号旁依次写上 delta 和 id。','2 3'),
F('资源的关闭顺序也属于程序行为',
'本例提醒我们，Java 回收对象内存并不替代数据库游标和连接的及时关闭。可以把连接、语句和结果集写入带资源的 try，让已成功取得的资源在退出时按相反顺序关闭。|这里用一组实现 AutoCloseable 的小资源模拟次序。每一个对象在 close 时会打印自己的名称。资源之间存在依赖，连接先打开，随后建立语句，最后拿到结果。请修正初稿中的声明顺序。|输入 1 表示处理中主动失败，0 表示成功。两种情况下都要完成关闭。请观察进入 catch 是在这些关闭记录之前还是之后。',
`try (Resource ⟦r = new Resource("结果");
     Resource s = new Resource("语句");
     Resource c = new Resource("连接")¦c = new Resource("连接");
     Resource s = new Resource("语句");
     Resource r = new Resource("结果")⟧) {
    System.out.println("读取");
    if (failed) throw new IOException("失败");
} catch (IOException e) {
    System.out.println(e.getMessage());
}`,
[['0','读取\n关闭结果\n关闭语句\n关闭连接'],['1','读取\n关闭结果\n关闭语句\n关闭连接\n失败']],
'圆括号里的声明按连接、语句、结果的顺序排列。退出时会自动从最后声明的资源开始关闭。','无论本次读取成功，还是产生需要捕获的异常，已建立的资源都会按反向顺序尝试关闭。',s=>J('boolean failed = in.nextInt() == 1;\n'+s,'',`class Resource implements AutoCloseable {
    private String name;
    Resource(String n) { name = n; }
    @Override
    public void close() { System.out.println("关闭" + name); }
}`),'调整 try 资源声明顺序。输入 0 正常，1 模拟读失败'),
C('查不到一条记录与根本没连上库，处理不同',
'rs.next() 返回 false 表示这次查询能够完成，只是没有符合条件的行。SQLException 则可能发生在建立连接、准备语句、执行请求或读取结果的不同位置。遇到失败先记下真正的异常类型和发生在哪一步。|独立的 MariaDB 工程可以先在自己的练习库管理页面核对 SQL 语法和目标表。连接问题则回到数据库服务是否启动、地址、库名、驱动及账号权限逐一检查。诊断中不要输出密码。|真实服务器上的改变可能在程序退出后仍保留。本工具练习在独立内存库里重复建立种子记录。若以后遇到需要多条更新一起成功或一起撤销的任务，可以切换到项目实战继续学习事务与回滚。',
T(['现象','含义'],['rs.next() 为 false','查询成功但没有下一条记录'],['UPDATE 影响 0 行','先核对条件和编号'],['SQLException','查看连接、SQL、参数或资源错误'],['打开资源后没有关闭','可能占用连接和游标']),
'要确认对 ID 2 的修改没有误伤其他记录，哪个验证更完整？','检查更新行数并查询更新后的各条资料','同时看受影响范围与最终数据。','只打印已执行','这不能证明修改目标或结果有效。','把所有异常都解释成没有这一行','语句失败和成功的空结果含义不同。','先问语句有没有成功，再问哪些数据改变了。')
],
[db(update+'\n'+check),'2 3','1\n14',
[['UPDATE data','数据库内部加计数','由条件筛选 ID，直接在原有值上增加指定量。'],['change.setInt(1','按 SQL 的顺序绑定','第一处是增量，第二处是 ID，和输入顺序正好相反。'],['if (rs.next())','对应本例的 checkCounter','定位到这份记录再读第一列。若不存在则给出明确结果。']],
['若输入 9 3，数据库中没有编号 9，程序会输出什么？',['0 和 MISSING','1 和 3','0 和 0'],0,'没有匹配到行，UPDATE 影响 0 条，后续 SELECT 也没有得到目标记录。'],'先输入 1 5，再输入 2 5。每轮从独立的 7、11 两条记录开始，分别检查更新目标和最终计数。'],
['更新一份计数器。初始表中编号 1 的次数为 7，编号 2 为 11。输入目标 ID 与正增量，对目标记录增加次数，打印受影响行数。随后按 ID 升序逐行输出所有编号和最新次数。不存在的编号不新增。','两个整数，ID 在 1 至 100，增量在 1 至 1000。第一行是影响行数，后两行每行 ID 和次数，用一个空格分隔。',
db(update.replace('change.setInt(1, delta);','change.setInt(1, ⟦id¦delta⟧);').replace('change.setInt(2, id);','change.setInt(2, ⟦delta¦id⟧);')+'\n'+list.replace('rs.getInt(2)','rs.getInt(⟦1¦2⟧)')),
[['2 3','1\n1 7\n2 14','只改第二条'],['1 8','1\n1 15\n2 11','只改第一条'],['9 2','0\n1 7\n2 11','缺失编号不新建'],['2 1','1\n1 7\n2 12','增量与编号不能颠倒']],
['先读 SQL，问号依次代表 COUNTER 的增量和 WHERE 使用的编号。','绑定第 1 项 delta、第 2 项 id。executeUpdate 打印影响的记录数。','SELECT ID, COUNTER 的第二列才是计数。用 rs.getInt(2) 取它。'],
['资源按 Connection、Statement、ResultSet 的顺序建立，正常离开带资源 try 时通常按怎样的顺序关闭？',['结果集、语句、连接','连接、语句、结果集','交给垃圾回收时随机处理'],0,'与成功建立的先后相反，让依赖上层资源的对象先关闭。']],
['把一条按编号增加次数的命令从连接讲到关闭，指出每个数字究竟代表什么。','取得 Connection，准备带两个问号的 UPDATE，第一项绑定增量，第二项绑定编号。执行得到影响行数，再通过 SELECT 和 next 定位实际记录，按列号读取最新值。关闭时先结果集、再语句、最后连接。',['能分别使用查询和更新入口','能按 SQL 顺序绑定并按列读取','能识别空结果与失败并安排关闭'],
[['为什么不用 SELECT COUNTER FROM data 后直接读第一行？','若有多个编号，语句没有指定哪一个，结果的顺序也没有保证。按目标 ID 加条件可以明确查询意图。'],['写了 try-with-resources 还需要考虑异常吗？','需要。它负责对已建立资源尝试关闭，读取和关闭本身仍然可能报告异常。可以按应用需要捕获或交给上层处理。']]],{project:true}
)

import {U,C,W,R,B,L,P,T,D,J} from './academy.js'
import {connect,db,live,SQ,seedShop,seedLog,seedJoin,printItems} from './db.js'
const create=`sql.executeUpdate("CREATE TABLE item (id VARCHAR(12) PRIMARY KEY, qty INT NOT NULL CHECK(qty >= 0))");`
export default U(
['15.1','第一张可以真正查询的表','关系表与 JDBC',65,'理解行、列、主键和约束，亲手建立内存数据库，通过 JDBC 写入数据并按明确顺序读取结果。'],
[
 ['关系表','表描述一类记录。列规定字段名和允许的数据类型，行是一次具体记录。表没有可供程序依赖的天然行序，要求固定次序时要明确排序。','item(id, qty) 中，A 和 9 组成商品 A 的一行记录。'],
 ['主键 PRIMARY KEY','能明确标识一行的列或列组合。主键值不得为空，也不能与表内其他行相同。主键约束是数据库最后一道一致性检查。','CREATE TABLE item (id VARCHAR(12) PRIMARY KEY, qty INT NOT NULL)'],
 ['JDBC','Java 程序操作关系数据库的一组标准接口。Connection 管理连接，Statement 负责发出语句，ResultSet 用于按列读取查询返回的行。','try (ResultSet rows = sql.executeQuery("SELECT id FROM item ORDER BY id")) {\n    while (rows.next()) System.out.println(rows.getString(1));\n}']
],
[
C('原来的存档文件里，哪一部分适合做成表',
'第 10 章把库存保存到文件，每行写代号、价格、剩余量和累计已售。文件很适合小项目。但如果另一个功能想找出零库存商品，每次都要读每一行、切字段、处理异常，再自己做筛选。关系数据库允许我们先写明一份数据结构，再用 SQL 描述希望取得的结果。|先把问题缩到两列。~id~ 是商品代号，~qty~ 是当前件数。每一行代表一种已经登记的商品。一列的数据具有同一类含义。两种商品都剩 5 件很自然，因此不能把件数当作唯一身份。我们约定每个商品代号只能出现一次。|课堂随包提供了 HSQLDB 的 Java 库。本章每一次运行都在该次程序中建立全新的内存数据库，不会安装服务。关掉这次程序后里面的记录就结束了。数据库有不同存储模式，我们先用能反复重建的环境练习。',
T(['id 商品代号','qty 库存件数'],['B','5'],['A','9'],['C','0']),
'再登记商品 D，库存也是 5。哪种主键选择符合需求？','使用 id，因为代号不能重复而数量可以','D 与 B 可以拥有同样数量，仍然是不同商品。','用 qty，因为整数好比较','比较方便并不保证唯一。已存在的 B 也有 5 件。','把 0 作为空行，不登记 C','商品已经登记但暂时卖完，与商品从未登记含义不同。','遮住商品代号，剩下两个都为 5 的值，你还能唯一指定应该给谁补货吗？'),
C('先读懂建表语句里的每个限制',
'SQL 是描述与操作关系数据的语言。~CREATE TABLE item~ 要求建立名为 item 的表，圆括号里用逗号分隔各列的定义。~VARCHAR(12)~ 表示可变长度文字，在本课仅给它不超过 12 位的简单代号。~INT~ 表示整数。|~PRIMARY KEY~ 要求代号非空且唯一。~NOT NULL~ 不允许数量缺失，~CHECK(qty >= 0)~ 不允许负数。零仍然是一个明确、合法的值。若没有 NOT NULL，只看数量是否非负并不能完整表达“必须填写数量”。|下方第二条语句把两行写进表里。SQL 的文字常量使用单引号，Java 中包住整条 SQL 的却是双引号。两种语言各有自己的语法层次。先一行一行解释，再把它们交给 Java 发送。',
`CREATE TABLE item (
    id VARCHAR(12) PRIMARY KEY,
    qty INT NOT NULL CHECK (qty >= 0)
)
INSERT INTO item (id, qty) VALUES ('B', 5), ('A', 9)`,
'已经有 B 和 A 两行，以下哪条新记录能通过这些约束？','代号 C，数量 0','C 没有重复，0 已明确给出且不小于零。','代号 A，数量 6','数量没问题，但 A 已经存在，违反主键唯一约束。','代号 D，数量 −1','新代号不重复，数量却违反 CHECK 条件。','依次问代号是否已存在、数量有没有填写、数量是否非负。'),
live('Java 怎样把一句 SQL 交给数据库',
'~DriverManager.getConnection~ 根据地址找到随程序提供的 JDBC 驱动。本例地址中的 mem 表示使用内存，studio 是本次数据库的名字。SA 和空字符串是这份临时练习库的初始化参数，仅适用于这个本地示例，不用于真实外部账号。|拿到 Connection 后，调用 createStatement 生成负责发送 SQL 的 Statement。把这两个对象一起写在 try 的圆括号里，即使中途失败也会按相反顺序关闭。executeUpdate 可以执行建表和增删改。对本例的 INSERT，返回值表示写入了几行。|查询使用 executeQuery，得到可以逐行检查的 ResultSet。先通过 next 到达一行，成功后才取字段。结果列从 1 开始编号。~ORDER BY id~ 明确要求按代号排序，不能拿插入的先后替代这条约定。',
`int written = sql.executeUpdate("INSERT INTO item (id, qty) VALUES ('B', 5), ('A', 9)");
System.out.println(written);
try (ResultSet rows = sql.executeQuery("SELECT id, qty FROM item ORDER BY id")) {
    while (rows.next()) {
        System.out.println(rows.getString(1) + " " + rows.getInt(2));
    }
}`,create,
'2\nA 9\nB 5','两行写入返回 2，下一条查询明确 ORDER BY id，因此先取到 A。getString(1) 读投影列表第一列，getInt(2) 读第二列。','第一行是写入行数，不会显示 CREATE TABLE 的返回值。查询输出的顺序与本次插入相反。','顺着程序从外向内找数据库、语句、结果三层对象，再单独读 SELECT 列出的字段。'),
SQ('让查询结果里的每一行都得到处理',
'初始库存是 B 有 5 件，A 有 9 件，C 为 0 件。请按代号升序输出三行，每行是代号、一个空格和数量。展开完整程序可以看到连接和初始化语句。|ResultSet 刚产生时位置在第一行之前。一次 next 返回 true 表明现在有一行可读。如果只写 if，就只能处理第一行。持续读取到 next 返回 false，才说明已经把整批结果处理完。',
`try (ResultSet rows = sql.executeQuery("SELECT id, qty FROM item ORDER BY id")) {
    ⟦if¦while⟧ (rows.next()) {
        System.out.println(rows.getString(1) + " " + rows.getInt(2));
    }
}`,seedShop,[['','A 9\nB 5\nC 0']],
'将只判断一次的 if 换成 while。注意每轮只调用一次 next，不能为了检查再多调用一次。','每一次成功向前移动只负责一行。三行都读完后最后一次 next 返回 false，循环停止。'),
W('SELECT 先列出要看的列，再决定哪些行可以来',
'用 SQL 读数据时，建议按问题来拆。先看 ~FROM item~，知道从哪张表出发。再看 WHERE，决定哪些行要保留。然后看 SELECT，确认返回哪几列、以什么先后给调用者。最后看 ORDER BY，确认结果按什么顺序出现。|~WHERE qty > 0~ 只留下有货商品。~ORDER BY qty DESC, id ASC~ 表示数量从大到小，同数量时按代号从小到大。若不写第二个字段，两种商品数量相同时，测试就可能依赖未约定的次序。|这一次 SELECT 先写 qty 再写 id。JDBC 的 getInt(1) 读的是结果中的第一列，不一定是建表时的第一列。把这些动作在纸面表格上依次做完，再写出两列结果。',
`-- 当前记录 A 9、B 5、C 0、D 5
SELECT qty, id
FROM item
WHERE qty > 0
ORDER BY qty DESC, id ASC`,
'按查询结果逐行输出数量和代号，中间一个空格。','9 A\n5 B\n5 D','C 的数量为 0，被筛掉。A 的 9 最大，5 件的两个代号由字母顺序决定先后。SELECT 改变了展示的列次序。','每行先放整数再放代号。不要把 WHERE 去掉的 C 继续写在最后。','先划掉 C，再把其余三行按数量与代号排好，最后把每行两列交换。'),
SQ('只查询低库存，规定并列时怎样显示',
'本次程序除 B、A、C 外还登记 D，库存为 5。请只取数量不超过 5 件的商品，数量少的排前面，相同按代号升序。每行打印代号和数量，空格分隔。|用 SQL 完成筛选和排序，让 Java 专门读取结果。WHERE 放在 FROM 之后，ORDER BY 放在最后。这里使用固定的 5，下一节会把这个值改为从输入安全传入的参数。',
`String query = "SELECT id, qty FROM item "
        + "⟦WHERE qty < 5 ORDER BY id¦WHERE qty <= 5 ORDER BY qty ASC, id ASC⟧";
try (ResultSet rows = sql.executeQuery(query)) {
    while (rows.next()) {
        System.out.println(rows.getString("id") + " " + rows.getInt("qty"));
    }
}`,seedShop+`
sql.executeUpdate("INSERT INTO item VALUES ('D', 5)");`,
[['','C 0\nB 5\nD 5']],
'用 <= 留住刚好为 5 的两行。第一排序字段是 qty，第二字段才是 id。','结果既可以按从 1 开始的列号取得，也能像本题这样按列名读取。清楚的列名能减轻投影顺序变化的影响。'),
live('排错时分清编译器和数据库返回的消息',
'Java 的编译器能检查括号、变量、方法名和类型，却不会完整理解一段字符串里写的 SQL。即使 Java 程序已成功编译，执行时仍可能因表名不对、语句语法错误或违反约束而收到 SQLException。|下面重复登记 A。数据库已有 A 这条主键记录，因此第二次插入被拒绝。我们在局部捕获异常，只用于演示这一条特意构造的失败。真实应用不能把任意数据库异常都当作“重复编号”，还需要考虑错误的类型、状态码和所在操作。|请特别观察失败之后的查询。重复插入没有用 100 替换已存在的数量。要更新一行应明确使用 UPDATE，并检查改动了几行。默认自动提交下，这个例子中第一次登记的 9 仍然有效。',
`try {
    sql.executeUpdate("INSERT INTO item VALUES ('A', 100)");
    System.out.println("NEW");
} catch (SQLException e) {
    System.out.println("REJECT");
}
try (ResultSet r = sql.executeQuery("SELECT qty FROM item WHERE id = 'A'")) {
    if (r.next()) System.out.println(r.getInt(1));
}`,seedShop,
'REJECT\n9','A 的主键已存在，第二条 INSERT 失败，因此不会打印 NEW。之前那行未被替换，查询仍是 9。','把第二次 INSERT 与 Map.put 区分开。相同主键被拒绝不会自动改写旧值。','只看 try 内第一条语句。它抛异常后，紧随的下一行会不会执行？'),
SQ('给一批项目设置稳定的显示次序',
'输入一个整数 0 到 2，分别选择按代号升序、数量升序、数量降序。按数量排序时都以代号升序打破并列。初始数据为 A 有 9 件，B 和 D 各有 5 件，C 有 0 件。按查询结果在一行打印代号列表。|这里的排序字段属于 SQL 结构。我们只从代码明确提供的三个固定片段中选择，不把输入原样加入 SQL。观察数字模式 1 和 2 时，数量相等的 B、D 应当一直保持什么次序。',
`int mode = in.nextInt();
String order = "id";
if (mode == 1) order = "⟦id¦qty ASC, id ASC⟧";
if (mode == 2) order = "⟦id DESC¦qty DESC, id ASC⟧";
List<String> ids = new ArrayList<>();
try (ResultSet r = sql.executeQuery("SELECT id FROM item ORDER BY " + order)) {
    while (r.next()) ids.add(r.getString(1));
}
System.out.println(ids);`,seedShop+`
sql.executeUpdate("INSERT INTO item VALUES ('D', 5)");`,
[['0','[A, B, C, D]'],['1','[C, B, D, A]'],['2','[A, B, D, C]']],
'模式 1 选择 qty ASC, id ASC，模式 2 只将第一个方向换成 DESC。','排序列和方向是应用允许的有限选项。需要变化的实际数据值可以交给下一节的预编译语句处理。'),
C('每次点击运行，为什么又是原来的三件商品',
'在本课程中，Java 程序每次运行使用新的进程，HSQLDB 使用 mem 模式建立内存数据库。执行 CREATE TABLE、INSERT 和 SELECT 时，确实有数据库引擎在处理约束、查询与事务。程序一旦退出，这一轮内存状态就不会留给下一轮。|这个安排允许每组测试从相同条件开始，也省去安装和重置外部数据库的步骤。若要观察一次写入对后续查询的影响，把相关动作放在同一次运行里，保持连接存在。后面完成选课项目时也会输入一连串命令来观察状态变化。|数据库和长期存盘是两个层次的问题。真实应用常用持久化服务或文件型数据库，要另外考虑连接配置、访问控制、备份和升级。本章把范围限制在小规模内存练习，不需要把个人或生产环境的账号写进代码。',
T(['动作','数据是否可见'],['同次运行先写入后查询','可以看到本次连接已写内容'],['重新启动课堂程序','重新建表'],['提交检测的下一组测试','独立初始数据']),
'要证明新增的一行能够被随后的查询查到，最合适的做法是什么？','在同次程序中执行写入和查询，并核对结果','两条语句使用同一份被测状态，才能验证前后关系。','关掉上次运行，只保留 SELECT','本节每次运行都创建新库，不会保留上一进程里的表。','把上一次输出复制成下一次输出','只复制结果没有检查数据库是否保存了该行。','画一个进程从创建连接到退出的区间，写入和随后的查询都要落在这段时间内。')
],
['对比读一份 CSV 存档，JDBC 查询把哪些职责交给了数据库，又有哪些工作仍由 Java 完成？','数据库按表结构和约束保存记录，根据 SQL 做筛选、排序和投影。Java 负责建立连接、提交语句、逐行读取结果、整理展示、处理异常和关闭资源。内存模式还明确限制了本次状态的寿命。',['能说明主键和非空约束','会用 next 读取完整结果','能写出固定排序与并列条件'],
[['为什么 getString(1) 从 1 起，而 Java 数组从 0 起？','这是两个不同接口的约定。JDBC 结果集与占位参数按 1 开始编号，Java 数组和 List 仍按 0。'],['导出以后还需要手工找驱动吗？','从本工具导出这套工程时会复制所需的 HSQLDB JAR 和许可文本。保留 lib 目录，再用附带的命令脚本构建。']]],
[db(printItems,seedShop),'','A 9\nB 5\nC 0',
[['DriverManager','先取得连接','驱动负责把 JDBC 入口与本轮的内存数据库连接起来。'],['CREATE TABLE','写明约束','代号主键、数量非空且不得为负数。'],['executeQuery','发送查询','按 id 升序取得两列。'],['rows.next','逐行读取','每次成功移动后才能读取当前行。']],
['如果把 SQL 最后改成 ORDER BY qty ASC，第一行是谁？',['B 5','A 9','C 0'],2,'0 是合法库存，按数量升序时排在最前。'],'在例程中增加一个代号为 D、库存为 5 的商品，再按数量降序和代号升序查询。核对 B 和 D 的先后。'],
['为库存编写三种报表。模式 0 只列零库存，按代号升序。模式 1 列出 1 到 5 件的商品，数量升序、同量代号升序。模式 2 列出全部有货商品，数量降序、同量代号升序。结果按 Java 列表样式打印，每项是代号、等号和数量。','唯一输入是 0、1、2、3 之一。模式 3 表示查询数量大于 100 的记录，返回空列表。初始表含 A=9、B=5、C=0、D=5、E=2。只能在已给出的固定 SQL 分支内修改条件和排序。',
db(`int mode = in.nextInt();
String suffix;
if (mode == 0) suffix = "⟦ORDER BY id¦WHERE qty = 0 ORDER BY id⟧";
else if (mode == 1) suffix = "⟦ORDER BY id¦WHERE qty >= 1 AND qty <= 5 ORDER BY qty, id⟧";
else if (mode == 2) suffix = "⟦ORDER BY id¦WHERE qty > 0 ORDER BY qty DESC, id⟧";
else suffix = "WHERE qty > 100 ORDER BY id";
List<String> result = new ArrayList<>();
try (ResultSet rows = sql.executeQuery("SELECT id, qty FROM item " + suffix)) {
    ⟦if¦while⟧ (rows.next()) result.add(rows.getString(1) + "=" + rows.getInt(2));
}
System.out.println(result);`,seedShop+`
sql.executeUpdate("INSERT INTO item VALUES ('D', 5), ('E', 2)");`),
[['1','[E=2, B=5, D=5]','限定范围与并列'],['0','[C=0]','零库存'],['2','[A=9, B=5, D=5, E=2]','有货且按量降序'],['3','[]','零行查询结果']],
['先用 WHERE 规定哪些行能来到结果里。SQL 写两个同时满足的条件时使用 AND。','模式 1 的范围是 qty >= 1 AND qty <= 5，模式 2 是 qty > 0。接着按要求补 ORDER BY。','模式 2 只有数量字段使用 DESC。读取结果用 while (rows.next()) 循环，空集时自然打印 []。'],
['ResultSet 已经执行到 next() 返回 false，下一步应该做什么？',['直接读取第一列','结束本轮读取并关闭结果集','再调用一次 getter 恢复最后一行'],1,'当前已经越过最后一行，没有可以读取的有效记录。'] ]

)

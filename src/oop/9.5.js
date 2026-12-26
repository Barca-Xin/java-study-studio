import {teach,J,C,W,R,B,L,F,T,P,D} from './kit.js'
import {db,tableData,fillData} from './storage.js'
export default teach('9.5',47,'分清数据库服务、管理页面、JDBC 与驱动的职责。能按要求准备 java 库的 data 表，在工具内连接独立内存库、创建表、写入并核对一条真实记录。',
[
 ['关系数据库 · Relational database','用有名称的表组织记录，列描述某项数据的类型，一行对应一份记录。主键用来稳定地区分不同的行。','CREATE TABLE data (ID INT PRIMARY KEY, COUNTER INT NOT NULL)'],
 ['Java 数据库连接 · JDBC','Java 提供的一组访问数据库的接口与类。程序通过它们建立连接、发出语句并取得结果。','Connection conn = DriverManager.getConnection(url, user, password);'],
 ['驱动 · JDBC driver','为特定数据库实现 JDBC 访问能力的组件。MariaDB 与 HSQLDB 使用不同的驱动和连接地址。','MariaDB Connector/J　·　HSQLDB JDBC'],
 ['连接地址 · JDBC URL','向驱动说明目标数据库与连接方式。不同数据库的协议、主机和库名部分可能不同。','jdbc:mariadb://localhost:3306/java']
],
[
C('从一个计数器文件转到一张表',
'上一节把整份对象写到文件中。假设现在有很多编号各自维护一个访问次数，要找出其中第 2 项并更新它。使用表格可以把编号和次数分成两列，每行是一份记录，查询时明确提出要哪个编号。|这一节和下一节是选学。本例把数据库命名为 java，把表命名为 data，两列分别叫 ID 和 COUNTER。INT 表示整数，PRIMARY KEY 表明用 ID 作为主键。在同一张表中，两个不同记录不能使用同一个主键值。|这里给计数值再加一条 NOT NULL，避免把未知值和数字零混在一起。请先把下面的两条记录读成完整中文句子，分清编号和次数，再去看 Java 连接程序。',
T(['ID · 编号','COUNTER · 次数','这一行表示'],['1','7','编号 1 已经出现 7 次'],['2','11','编号 2 已经出现 11 次']),
'若表中已经有编号 1，再添加另一行 ID 也为 1、次数为 9，哪条规则会起作用？','主键唯一性','现有编号已经占用，更新原行和插入新行是两种操作。','新行自动覆盖旧行','普通 INSERT 不会因此自动变成 UPDATE。','不同次数就一定允许','主键只由本题的 ID 列组成。','观察被标记为 PRIMARY KEY 的是哪一列。'),
R('先连接一次，看看数据库真实回答了什么',
'要运行本例的完整服务器版，需要准备 MariaDB 与相应驱动。为了现在就动手，工具为练习配有 HSQLDB 内存数据库。连接串中的 hsqldb 指定驱动，mem 表示数据留在当前练习进程内，studio 是库名。每次独立运行都会重新准备，临时的 SA 参数只用于这份内存示例。|这段程序实际请求一个 JDBC Connection，创建一个 Statement，再执行建表和一条统计查询。COUNT(*) 询问这张表当前有多少行。表刚建好，没有插入任何记录。|先看看 isClosed 的含义。此处仍在 try 的大括号内，连接尚在使用。再检查数据行数，切勿把两列字段误数成两条记录。',
db(`System.out.println(conn.isClosed());
try (ResultSet rows = sql.executeQuery("SELECT COUNT(*) FROM data")) {
    rows.next();
    System.out.println(rows.getInt(1));
}`,tableData),
'false\n0','使用中的连接没有关闭。CREATE TABLE 只建立表结构，还没有任何数据行。','isClosed 问的是是否已经关闭。COUNT(*) 在空表上产生一行数值 0。','把“表里有两列”和“目前有几行”分开。'),
F('亲手写入第一条记录',
'指令 ~INSERT INTO data (ID, COUNTER) VALUES (1, 7)~ 表示按列名的先后，将编号 1、次数 7 放进一条新记录。请完成两处 SQL 列名与数值的对应。随后查询会按 ID 为 1 取回次数，用来检验新加的记录是否真的存在。|已在外层创建好表与连接。输入给出第一次的计数值。SQL 中的问号是参数位置，用 ~setInt(1, value)~ 填写第一个待绑定值。这里 ID 已直接写成常量，只有 COUNTER 需要绑定。|执行更新返回受影响的行数。不要把这个数字误当作刚写入的计数值。',
`int value = in.nextInt();
try (PreparedStatement add = conn.prepareStatement(
        "INSERT INTO data (ID, COUNTER) VALUES (1, ?)")) {
    add.setInt(1, ⟦0¦value⟧);
    System.out.println(add.executeUpdate());
}
try (ResultSet rows = sql.executeQuery(
        "SELECT COUNTER FROM data WHERE ID = 1")) {
    if (rows.next()) System.out.println(rows.getInt(1));
}`,
[['7','1\n7'],['0','1\n0'],['31','1\n31']],
'SQL 的唯一问号对应输入值 value。第一行打印受影响的一行，第二行再从表中查询实际次数。','插入数量与记录中的计数是两类结果。即便 COUNTER 填零，成功插入的行数仍为一。',s=>db(s,tableData),'输入初始次数，补全连接中的语句。表已建立，初始为空'),
C('准备 MariaDB 和管理工具',
'若要在自己的工程里连接真实服务，先了解各部分的职责。本例采用 Windows 的 XAMPP 组合环境，数据库服务由 MariaDB 提供，控制面板里部分版本仍把对应模块标成 MySQL。Apache 为浏览器中的 phpMyAdmin 管理页面提供服务。它们是不同的程序。|使用这套组合时，按实际安装环境启动数据库和访问管理页所需的 Apache，浏览器打开本机的 ~http://localhost/phpmyadmin/~。在自己的练习环境中新建 java 库，选中它后建立下面的 data 表。若库或表已经存在，先核对结构，不要为了练习清空已有数据。|Java 驱动直接与数据库服务通信。只有在要使用这套网页管理入口时，才涉及管理页面那条路径。工具内的练习不要求启动这些服务。',
`-- 以下用于你自己的 MariaDB 练习环境
CREATE DATABASE IF NOT EXISTS java;
USE java;
CREATE TABLE IF NOT EXISTS data (
    ID INT,
    COUNTER INT NOT NULL,
    PRIMARY KEY (ID)
);`,
'phpMyAdmin 页面能打开，就说明 Java 工程已经拥有所需的 MariaDB 驱动了吗？','不能，管理页面与 Java 工程的依赖是两件事','JDBC 运行时还需要适合的 Connector/J。','能，浏览器会自动为项目添加 jar','网页管理工具不会设置 Java 项目依赖。','能，Apache 就是 JDBC 驱动','它负责提供 Web 服务。','把浏览器访问路线和 Java 访问路线分开画。'),
R('表建好后，增加两条彼此独立的记录',
'下面重新回到可以直接运行的内存练习。建表操作已包含在程序开头。依次插入编号 1、2 的两条记录。每次调用 executeUpdate 得到这条语句影响的行数，随后用一条查询要求按编号顺序读出编号与次数。|SQL 的 ORDER BY ID 明确规定显示先后。若没有规定顺序，不要依赖某次运行里碰巧看到的排列。rs.next() 每次尝试将读取位置移到一行，有现成记录时才能读取列。|请注意数据库结果列在这里从 1 编号。第一列 ID，第二列 COUNTER。它和上一讲的数组从 0 开始对应不同的 API 约定。',
db(`int a = sql.executeUpdate("INSERT INTO data VALUES (1, 7)");
int b = sql.executeUpdate("INSERT INTO data VALUES (2, 11)");
System.out.println(a + b);
try (ResultSet rs = sql.executeQuery("SELECT ID, COUNTER FROM data ORDER BY ID")) {
    while (rs.next()) {
        System.out.println(rs.getInt(1) + " " + rs.getInt(2));
    }
}`,tableData),
'2\n1 7\n2 11','两次插入各影响一行，先报告总数 2。再按 ID 输出两条真实记录。','a + b 计算的是写入行数，不能把 7 与 11 相加当作第一行。','先核对 SQL 中列出的字段顺序，再读 getInt 的参数。'),
F('由输入决定查询哪一个编号',
'练习数据库已经有两条记录，ID 1 的次数是 7，ID 2 的次数是 11。请让同一份预备语句按输入的编号查询。若编号不存在，要明确显示 NONE。|这里的问号在 WHERE 条件里。调用 setInt 时第一个参数仍然是问号的序号 1，第二个参数才是想查询的实际编号。一个常见错误是两项都填 1，导致无论输入多少都在查第一人。|结果列同样只有一列 COUNTER，所以读取时仍然用 getInt(1)，别把输入的编号误用作列号。',
`int id = in.nextInt();
try (PreparedStatement find = conn.prepareStatement(
        "SELECT COUNTER FROM data WHERE ID = ?")) {
    find.setInt(1, ⟦1¦id⟧);
    try (ResultSet rows = find.executeQuery()) {
        if (rows.next()) System.out.println(rows.getInt(1));
        else System.out.println("NONE");
    }
}`,
[['2','11'],['1','7'],['9','NONE']],
'只改 setInt 的第二项，传入 id。WHERE 决定查哪一行，getInt(1) 读取查询中唯一那列。','参数序号、查询编号、结果列序号各有含义。把它们分别说清楚，后续的带条件更新就容易了。',s=>db(s),'输入一个编号，查询已存在的两条计数资料'),
C('把 JDBC 驱动接到自己的工程',
'在独立的 Eclipse 工程里使用 MariaDB 时，按要求建立 lib 文件夹，从官方提供的 MariaDB Connector/J 中选择和自己 JDK 兼容的驱动 jar，复制进工程，再通过 Build Path 的 Add to Build Path 将它加入构建路径。若只是引用自己机器上的临时下载位置，复制工程到另一台电脑后就可能找不到它。|连接地址例如 ~jdbc:mariadb://localhost:3306/java~，本机、端口和库名以实际环境为准。账号需要有相应库的练习权限，密码按实际设置安全传入。不要把个人密码写进会分享出去的 Java 文件。|本工具内的语句用已配好的 HSQLDB 驱动，SQL 与 JDBC 的基本步骤能直接验证。两套数据库的驱动、连接串、方言和持久性会有差别，切换时要逐项核对。',
T(['排查现象','第一项检查'],['没有适合的驱动','驱动 jar 和 URL 协议是否匹配'],['无法连接服务','数据库是否启动、主机和端口是否正确'],['访问被拒绝','账号与对应库的权限'],['找不到 data','库名和表名、建表步骤']),
'将内存示例迁到自己的 MariaDB 工程，最先需要成对检查什么？','数据库驱动与连接地址','二者需要和实际目标数据库匹配。','只把 Java 类名改成 MariaDB','类名不决定 JDBC 连接协议。','只把控制台文字改成数据库','控制台文字不会改变数据来源。','回想 Java 和具体数据库之间由谁负责连接。')
],
[db(`sql.executeUpdate("INSERT INTO data (ID, COUNTER) VALUES (1, 7)");
try (ResultSet rs = sql.executeQuery("SELECT COUNTER FROM data WHERE ID = 1")) {
    if (rs.next()) System.out.println("计数 " + rs.getInt(1));
}
System.out.println("连接仍可用 " + !conn.isClosed());`,tableData),'','计数 7\n连接仍可用 true',
[['DriverManager.getConnection','真实的练习连接','本次目标是内存中的 HSQLDB，无需在本机准备服务器。'],['CREATE TABLE','建立示例的两列结构','ID 作为主键，COUNTER 保存整数次数。'],['rs.next()','先移动到记录','有行才读取结果中第一列的计数。随后结果集先关闭，连接仍在外层使用。']],
['把插入的次数从 7 改为 14，保留 ID，第一行会怎样？',['计数 14','计数 1','没有输出'],0,'查询定位到同一编号，读取更新后的初始值。'],'把 WHERE 条件改成 ID = 2。观察哪一条打印会缺席，再为没有结果的分支补一行说明。'],
['向空的 data 表写入一份编号与计数。再按第三个输入的查询编号读取。第一行输出插入影响的行数，第二行若查到就打印计数，查不到打印 NONE。已准备连接和建表语句。','输入三个 0 到 10000 的整数，依次为要写入的 ID、COUNTER 和要查询的 ID。输出两行。',
db(`int id = in.nextInt(), count = in.nextInt(), wanted = in.nextInt();
try (PreparedStatement add = conn.prepareStatement(
        "INSERT INTO data (ID, COUNTER) VALUES (?, ?)")) {
    add.setInt(1, id);
    add.setInt(2, ⟦id¦count⟧);
    System.out.println(add.executeUpdate());
}
try (PreparedStatement find = conn.prepareStatement(
        "SELECT COUNTER FROM data WHERE ID = ?")) {
    find.setInt(1, ⟦id¦wanted⟧);
    try (ResultSet rows = find.executeQuery()) {
        if (rows.next()) System.out.println(rows.getInt(1));
        else System.out.println("NONE");
    }
}`,tableData),
[['1 7 1','1\n7','成功写入再查询'],['20 15 21','1\nNONE','查询另一个编号'],['3 0 3','1\n0','存在且次数为零'],['0 42 0','1\n42','编号与次数来源不同']],
['INSERT 的两个问号分别对应 id 和 count。','查询的条件参数来自第三个输入 wanted。','无记录时 rows.next 返回 false。不要把缺失记录和已有记录的 0 混为一谈。'],
['为什么每次在本工具里重新点运行，都可以重新建立 data 表？',['每次运行在独立练习进程中使用新内存库','所有数据库都会自动删表','SQL 会覆盖同名表'],0,'本节的临时数据库随这次学习程序结束。实际服务器上的表可能持续存在。']],
['把本例的 MariaDB 路线和本节的内存演示放在一起，说明哪些部分相同，哪些需要更换。','两边都通过 JDBC 申请连接、创建语句、执行查询并读取结果。目标数据库不同，驱动 jar、URL、账号与环境准备不同。内存库随本次进程结束，服务器数据在正常配置下可以跨程序保存。',['能区分管理页面、服务器与 JDBC 驱动','能解释 ID 主键和计数列','能通过参数写入并核对一条记录'],
[['为什么已经装了 JDK 还要数据库驱动？','JDK 提供 JDBC 的标准入口，但具体数据库的通信实现需要相应驱动。本工具为内存练习配好了它所用的库。'],['这节课会改动我的 MariaDB 吗？','课程中的可运行示例连接本次 Java 练习内部的临时 HSQLDB。MariaDB 部分提供独立对照与独立工程说明，不会自动连接个人数据库。']]]
)

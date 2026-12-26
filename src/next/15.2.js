import {U,C,W,R,B,L,P,T,D,J} from './academy.js'
import {connect,db,live,SQ,seedShop,seedLog,seedJoin,printItems} from './db.js'

export default U(
['15.2','让输入的值进入参数，把成功与否交给结果','预编译语句与更新',65,'能用 PreparedStatement 绑定字符串和整数，区分零行与数值零，并用带条件的更新和实际影响行数表达一次操作。'],
[
 ['PreparedStatement','用固定 SQL 模板和参数分别交代操作与数据。问号代表一个可以绑定的值。调用对应的 set 方法后再执行。','PreparedStatement p = db.prepareStatement("SELECT qty FROM item WHERE id = ?");\np.setString(1, "A");'],
 ['参数位置','JDBC 参数按问号的出现顺序从 1 编号。参数编号描述 SQL 里的输入，ResultSet 的列号描述查询返回的输出，二者独立。','UPDATE item SET qty = ? WHERE id = ?\n第一个参数是数量，第二个参数是代号。'],
 ['受影响的行数','数据修改语句执行后返回与这次修改有关的行数。针对唯一主键且带额外条件的更新返回 0 时，可能是没有该记录，也可能是其他条件未满足。','int changed = p.executeUpdate();\nif (changed == 1) System.out.println("OK");']
],
[
C('把查询骨架和每次变化的数据分开',
'第 15.1 节用固定的语句查看商品 A。如果顾客每次都给出不同代号，总不能为每个代号再写一种查询。最直接的需求是一条固定规则加上一份变化的数据。SQL 需要知道“按 id 查库存”，程序才知道本次要查哪一个 id。|用 ~db.prepareStatement~ 创建一份模板，把需要变化的值放在问号位置，然后调用 setString 或 setInt 提供实际参数。问号本身不要写进单引号，单引号里的问号会被 SQL 按一段文字解释。|把文本和语句结构分开，也方便正确传递内部带撇号等特殊字符的真实名称。参数适合表示值，选择哪一列、按什么方向排序等结构问题应由程序从允许的固定写法中决定。',
P('String sql = "SELECT qty FROM item WHERE id = ?";\np.setString(1, code);','String sql = "SELECT qty FROM item WHERE id = \'?\'";',['一个待绑定的值','实际内容就是问号']),
'如果要让用户选择按编号还是按数量排序，比较合适的做法是什么？','由程序选定 ORDER BY id 或 ORDER BY qty 两种固定结构','占位符表达输入值，排序列属于语句结构，要明确限定可选项。','把任意列名当一个值传给问号即可','一个绑定值不能自动变成某个字段标识符。','绑定后仍必须手工为字符串加 SQL 引号','setString 已经将它作为一个值交给驱动，不需要自行写入语法引号。','先问改变这个位置是换要寻找的数据，还是换程序要执行的操作。'),
live('一份查询，依次交给它三个代号',
'下面的表中有 A、B、C，数量分别是 9、5、0。请特别注意 C 与 X 的区别。C 已登记，查询有一行，读取出来是一个整数 0。X 从未登记，查询返回的结果集中没有第一行，第一次 next 就返回 false。|PreparedStatement 在循环外面创建，循环中每次为第一个参数写入新的代号，再用不带 SQL 字符串实参的 executeQuery 执行。内层的 try 负责及时关闭上次结果，再准备下一次读取。|条件使用主键 id，所以最多返回一行。这里可以直接用 if。若以后改成按价格区间筛选，要重新检查是不是应该用 while。请逐次跟踪参数、返回行数和最终文字。',
`try (PreparedStatement find = db.prepareStatement("SELECT qty FROM item WHERE id = ?")) {
    for (String code : new String[]{"C", "X", "A"}) {
        find.setString(1, code);
        try (ResultSet rows = find.executeQuery()) {
            if (rows.next()) System.out.println(rows.getInt(1));
            else System.out.println("MISSING");
        }
    }
}`,seedShop,
'0\nMISSING\n9','C 有当前库存 0，X 根本没有记录，A 是 9。第一个问号绑定的是代号，返回的第一列却是数量，两个编号各自独立。','第二次 next 不成立时会直接打印 MISSING。请勿给缺少的记录擅自补一个数值 0。','把每次查询先写成“有没有一行”，只有回答“有”的时候才读这一行的数值。'),
SQ('补一条能接收原始名称的查询',
'现在给 item 额外登记一个包含英文撇号的短代号 O\'K。用例中的撇号是英文半角符号。输入一行代号，存在时只打印库存，找不到就打印 NONE。初始数据另外还包括 A=9、B=5、C=0。|请保留查询文本中的问号，修改参数绑定，把读取到的 code 原样交给驱动。不需要对字符做额外替换。展开完整程序可以看到初始化时也通过参数写入了这个特殊代号。',
`String code = in.nextLine();
try (PreparedStatement p = db.prepareStatement("SELECT qty FROM item WHERE id = ?")) {
    p.setString(1, ⟦"A"¦code⟧);
    try (ResultSet rows = p.executeQuery()) {
        if (rows.next()) System.out.println(rows.getInt(1));
        else System.out.println("NONE");
    }
}`,seedShop+`
try (PreparedStatement add = db.prepareStatement("INSERT INTO item VALUES (?, ?)")) {
    add.setString(1, "O'K");
    add.setInt(2, 17);
    add.executeUpdate();
}`,
[["O'K",'17'],['A','9'],['C','0'],['UNKNOWN','NONE']],
'第一个参数的编号就是 1。第二个 Java 实参是 code 变量，它已经保存整行文字。','撇号是代号的一部分。将实际名称绑定成数据后，查询模板的结构在各种输入下保持一致。'),
W('读懂两个不同的编号系统',
'查询库存落在指定区间内的商品，展示的第一列是商品代号，第二列是数量。WHERE 中也有两个问号，分别接收数量下限与上限。它们与结果的列数恰好相同，含义却没有直接关系。|例如希望得到 5 到 9 件的商品，就要先把 5 给发出语句时的第一个参数，9 给第二个参数。取得结果以后，~getString(1)~ 从当前行读取 id，而不是把绑定时传入的 5 取回来。|参数会保留到被覆盖或清理。对同一模板循环处理多对区间时，应该每次完整地设置当前所需的值，避免忘记更新一个位置后意外沿用上一轮数据。现在使用 A=9、B=5、C=0 手算下面的结果。',
`String query = "SELECT id, qty FROM item "
        + "WHERE qty >= ? AND qty <= ? ORDER BY qty, id";
try (PreparedStatement p = db.prepareStatement(query)) {
    p.setInt(1, 5);
    p.setInt(2, 9);
    try (ResultSet r = p.executeQuery()) {
        while (r.next()) System.out.println(r.getString(1) + " " + r.getInt(2));
    }
}`,
'写出完整输出，每个商品一行。','B 5\nA 9','两个端点都包含。先按数量排列，所以 5 件的 B 排在 A 前面。0 少于下限，被过滤掉。','结果的第一列按 SELECT 的书写次序取 id。ORDER BY 的第一项才是 qty。','把两个问号用 5、9 暂时替换到纸面，再按上一节的方法做筛选与排序。'),
SQ('用一个区间得到完整的代号清单',
'输入两个整数作为库存下限和上限，各在 0 至 100 以内。若下限大于上限，不可能有商品同时满足两个条件，直接得到空列表即可。查询仍基于 A=9、B=5、C=0，按编号升序输出代号列表。|模板故意调换了参数。用下限恰好等于上限的测试可能看不出这个错误，必须选择一对不等的边界，观察两侧的商品能否同时被保留。',
`int low = in.nextInt(), high = in.nextInt();
String query = "SELECT id FROM item WHERE qty >= ? AND qty <= ? ORDER BY id";
List<String> ids = new ArrayList<>();
try (PreparedStatement p = db.prepareStatement(query)) {
    p.setInt(1, ⟦high¦low⟧);
    p.setInt(2, ⟦low¦high⟧);
    try (ResultSet r = p.executeQuery()) {
        while (r.next()) ids.add(r.getString(1));
    }
}
System.out.println(ids);`,seedShop,
[['5 9','[A, B]'],['0 0','[C]'],['1 4','[]'],['9 5','[]'],['0 100','[A, B, C]']],
'第一个问号紧跟的是 qty >=，应该接收下限。第二个紧跟 qty <=，应该接收上限。','这个例子只有一个输出列，却有两个输入参数。把 Java 的 set 和 get 分开思考，可以减少位置混淆。'),
live('把“库存足够才卖”放进一条更新语句',
'假如程序先查出库存再做更新，这两个动作中间还有可能发生别的变化。对于只涉及一行的简单扣减，可以把要求放进同一条 UPDATE 语句。~SET qty = qty - ?~ 说明新值，~WHERE id = ? AND qty >= ?~ 指定只有对应商品且数量足够时才改变。|同一个购买数出现了两次，每一个问号都要分别绑定。执行后取得受影响的行数。代号是主键，所以只可能修改一行或零行。0 行表示没有满足全部条件的行，不能单凭它断定到底是商品不存在还是库存不足。|下方第一次从 B 的 5 件里卖 4 件，接着又尝试卖 4 件。重复使用同一份参数是故意的。最后查询实际库存，核对第二次失败是否留下负数。',
`String text = "UPDATE item SET qty = qty - ? WHERE id = ? AND qty >= ?";
try (PreparedStatement sell = db.prepareStatement(text)) {
    sell.setInt(1, 4);
    sell.setString(2, "B");
    sell.setInt(3, 4);
    System.out.println(sell.executeUpdate());
    System.out.println(sell.executeUpdate());
}
try (ResultSet r = sql.executeQuery("SELECT qty FROM item WHERE id = 'B'")) {
    r.next();
    System.out.println(r.getInt(1));
}`,seedShop,
'1\n0\n1','第一次修改一行，余 1 件。第二次不再满足 qty >= 4，所以改变零行。最后一行才显示库存本身。','前两行是受影响的数据库记录条数，不是卖出件数。','先把数量 5 更新成 1。再拿新的 1 代入第二次执行的 WHERE 条件。'),
SQ('拒绝非正数量并验证实际库存',
'输入一个 −20 到 20 的整数，表示尝试从商品 B 扣减的件数。B 初始库存是 5。正数且库存足够才允许扣减。第一行打印受影响行数，第二行打印操作后的真实库存。数量不合法时不发出更新，第一行按 0 处理。|如果允许负数通过检查，SET 使用减法时反而会增加库存。因此先用 Java 验证购买数为正。再用完整的 SQL 条件保证扣减不会超过库存。',
`int amount = in.nextInt();
int changed = 0;
if (⟦amount != 0¦amount > 0⟧) {
    String query = "UPDATE item SET qty = qty - ? WHERE id = ? AND qty >= ?";
    try (PreparedStatement p = db.prepareStatement(query)) {
        p.setInt(1, amount);
        p.setString(2, "B");
        p.setInt(3, ⟦1¦amount⟧);
        changed = p.executeUpdate();
    }
}
System.out.println(changed);
try (ResultSet r = sql.executeQuery("SELECT qty FROM item WHERE id = 'B'")) {
    r.next();
    System.out.println(r.getInt(1));
}`,seedShop,
[['3','1\n2'],['5','1\n0'],['6','0\n5'],['-2','0\n5'],['0','0\n5']],
'检查 amount > 0，然后让第三个问号和第一个一样，都绑定 amount。','输入合法性由程序先检查，行级前提与修改由同一条 SQL 表达。两者共同保证负数不会补货，过大的购买数也不会使库存为负。'),
C('把数量改成零，和删除一条记录有何不同',
'售空后商品仍在目录中，只是此刻数量等于 0。将来还可以给它补货。若执行 ~DELETE FROM item WHERE id = ?~，数据行本身消失，之后按代号查询就找不到它了。这两个操作会影响库存统计、种类数和后续命令的合法性。|对修改与删除语句，限定要处理哪些行非常重要。若需求只操作一个已知代号，应明确写出主键条件并核对影响行数。先在可重建的课堂数据库上，用查询预先看一遍将要被选中的行，再执行修改并核对。|当一条记录还被其他表引用时，数据库可以用外键保护关系。第 15.4 节会看到这种约束。这里先确认“仍有一行但数量为零”和“完全没有该行”会给 JDBC 调用者带来哪些不同。',
T(['动作','查询同一代号时 next()','可读数量'],['UPDATE 数量为 0','true','0'],['DELETE 删除该行','false','没有当前行']),
'哪一种需求会更自然地保留数量为 0 的行？','商品暂时售空，明天同一代号还会补货','商品仍然存在，只是库存发生变化。','录入了不存在的商品，已确认应移除','这和暂时售空是不同的业务情况。','直接依赖 getInt 返回 0 来判断是否存在','应先用 next 确认有行，再解释字段本身。','如果顾客还可以把这件商品放进到货提醒，商品身份是否应该保留？'),
C('一条语句已经成功，为何还要再做查询',
'UPDATE 返回 1 说明按本题的主键和条件更新了一行，却不直接告诉你改动后的每一列是否符合业务预期。如果把 SET 中的减号误写成加号，条件仍然可能命中一行。测试只检查 changed 就发现不了方向错误。|一条完整的修改测试可以记录初始状态、输入操作、返回行数和最终状态。对于拒绝路径，确认没有影响其他商品。对修改目标唯一的一笔交易，还可以把初始库存减去最终库存，与请求件数再比较一次。|多步操作例如库存减少后还要写销售凭证，不能只让两条 SQL 各自正常运行就算完成。若中途失败，理想结果需要同时撤回。后面的事务课会解决这件事。',
T(['测试证据','可以回答的问题'],['changed = 1','是否命中一行'],['再次 SELECT','实际余量是什么'],['核对其他行','是否意外扩大了影响范围']),
'把 UPDATE 中的减号误写成加号，哪条额外检查最容易发现？','比较执行前后余量与扣减数','语句可能仍命中一行，只有检查数值变化才能识别方向错误。','只看编译是否成功','两种 SQL 文本对 Java 都可能是合法字符串。','只看是否有 SQLException','合法的加法也可能不会触发任何异常。','拿 5 件卖出 2 件，正确结果 3 与错误结果 7 都会命中一条数据行。')
],
['为什么既要绑定参数，又要核对输入范围和结果行数？','参数绑定分离语句与数据。范围检查决定这个值是否能用于当前业务。受影响行数说明本次是否命中了对应记录，最终数值还需要按业务核对。三者回答不同的问题。',['能区分问号位置和结果列','会用参数查询含撇号的名称','能核对条件更新的结果与状态'],
[['能在问号外再加单引号吗？','不要把占位符包成字面量。SQL 里的单引号会让问号变成普通字符，驱动不再把它识别为可绑定的位置。'],['更新返回零是否一定需要抛异常？','看业务。没有满足条件的记录可能是预期内的拒绝，例如缺货。应把它与连接失败或 SQL 本身无法执行区分开。']]],
[db(`String code = in.next();
int amount = in.nextInt();
String statement = "UPDATE item SET qty = qty + ? WHERE id = ?";
try (PreparedStatement p = db.prepareStatement(statement)) {
    p.setInt(1, amount);
    p.setString(2, code);
    System.out.println(p.executeUpdate());
}
`+printItems,seedShop),'B 2','1\nA 9\nB 7\nC 0',
[['qty = qty +','本例做补货','假设每次补货为 1 至 100。'],['p.setInt','第一个问号','数量是整数，按数值传递。'],['p.setString','第二个问号','代号按文字值交给查询。'],['rows.getString','读取完整状态','检查只改了目标商品的数量。']],
['如果代号换成 X，其余不变，第一行是什么？',['0','1','2'],0,'UPDATE 只修改已有记录，不会替缺少的 X 自动新建一行。'],'用 C 3 补一次货，再改成 X 3 比较。每次运行都从原始库存开始。'],
['库存中 A 有 9 件、B 有 5 件、C 已售空。输入一个商品代号和请求购买数。只在请求为正、商品存在且余量足够时完成扣减。第一行返回 SOLD 或 REJECT，第二行打印该商品操作后的数量，代号不存在时打印 MISSING。','代号为 1 至 8 个大写英文字母，请求在 −100 至 100 之间。只通过参数化语句操作当前商品，不查询或更改其他代号。',
db(`String code = in.next();
int n = in.nextInt();
int changed = 0;
if (n > 0) {
    String q = "UPDATE item SET qty = qty - ? WHERE id = ? AND qty >= ?";
    try (PreparedStatement p = db.prepareStatement(q)) {
        ⟦// 按 SQL 中的出现次序逐个绑定，并执行修改¦p.setInt(1, n);
        p.setString(2, code);
        p.setInt(3, n);
        changed = p.executeUpdate();⟧
    }
}
System.out.println(changed == 1 ? "SOLD" : "REJECT");
try (PreparedStatement p = db.prepareStatement("SELECT qty FROM item WHERE id = ?")) {
    p.setString(1, code);
    try (ResultSet r = p.executeQuery()) {
        ⟦System.out.println("MISSING");¦if (r.next()) System.out.println(r.getInt(1));
        else System.out.println("MISSING");⟧
    }
}`,seedShop),
[['B 2','SOLD\n3','普通扣减'],['A 9','SOLD\n0','恰好售空'],['B 6','REJECT\n5','数量不足'],['X 1','REJECT\nMISSING','商品不存在'],['C 1','REJECT\n0','存在但为零'],['A -2','REJECT\n9','拒绝负数']],
['第一个和第三个问号都是本次数量，第二个问号是商品代号。','执行 executeUpdate 后给 changed 赋值。只有命中一行时才输出 SOLD。','随后查询同一个代号。用 next 检查是否有行，存在时 getInt(1)，无行才打印 MISSING。'],
['更新条件包含 id = ? AND qty >= ?，改变了 0 行，凭这一个返回值能知道什么？',['一定是库存为零','没有行满足这组全部条件','一定是没有这件商品'],1,'可能没有该代号，也可能代号存在但库存不足。'] ]

)

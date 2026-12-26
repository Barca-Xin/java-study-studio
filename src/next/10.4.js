import {unit,C,W,L,P,T,D,J} from './shared.js'
import {dataPath,models,layers} from './store-code.js'
export default unit(
['10.4','关掉再打开，账能对得上吗','项目四 · 数据持久化',52,'为库存设计带版本号的存档，拒绝损坏或重复记录，跨两次启动验证完整恢复。'],
[
C('先决定哪些内容必须留到明天',
'昨天的程序能处理很多订单，但窗口一关，Map 也随进程消失。今天要加两条命令。~SAVE~ 保存操作发生时的完整账本，~LOAD~ 从上一份已保存的文件恢复。程序启动不会偷偷载入，用户需要明确发出 LOAD。|如果文件只保存 code 和 stock，第二天虽然还能看到库存，却无法确定单价和历史已售。因此这两个字段也要保存。收入可以由它们算出，没必要保存一份独立的总金额。|下面这份存档的第一行 STOCK1 是格式标识。将来若增加单据日期，旧版程序遇到不认识的标识应当拒绝，以免按错误格式解释。',
'STOCK1\nTEA,1200,3,2\nMILK,800,1,3',
'要从这份存档恢复累计收入，最直接使用每行的哪两个数？','单价与累计已售','固定单价乘已售件数，逐行相加就是这份账本累计的收入。','库存与已售','这两个数可以帮助推算有多少件进过仓库，却完全没有货币单位。','单价与库存','这算的是货架上剩余商品按当前单价计值后的金额，和已经收取的金额不同。','假设今天没有卖出任何一件。库存的价值可能很高，但销售收入应该是多少？'),
W('自己写出一份可恢复的文件',
'存档和控制台要分开看。SHOW 报告用普通空格分隔，文件约定用英文逗号。由于代号已经限制为大写字母和数字，我们可以把 ~item.describe()~ 里的分隔空格换成逗号。~replace(\' \', \',\')~ 返回新字符串，不会修改原对象。|snapshot 先加入格式头，再按登记顺序遍历每件商品，每件占一整行。若仓库为空，仍然要保存 STOCK1，这样才能区分一份合法的空仓快照和一个内容丢失的空文件。|假设先登记 B，再登记 A，随后卖出一件 B。把下面的动作逐步转换成最终状态。',
'NEW B 5 4\nNEW A 12 2\nSELL B 1\nSAVE',
'请写出这个文件的全部三行内容，包括格式头。','STOCK1\nB,5,3,1\nA,12,2,0','B 仍排在前面，库存减少一件，已售增加一件。文件内不需要保存 SOLD 或 OK 这些控制台回复。','第一行是大写 STOCK 和数字 1。每条明细依次为代号、单价、当前库存和累计已售。逗号两侧不加空格。','先分别写出 SHOW B 和 SHOW A 的结果，再把行内空格换为逗号，最前面放上格式头。'),
L('让仓库提供稳定的快照',
'下面编辑 Stock.snapshot 方法。它应该返回一份 List<String>。主程序会先添加一件商品并尝试售出若干件，再打印这份快照的所有行。|把第一行格式标识和每一行商品记录分别加入列表。这里暂时只检查字符串，不碰真实文件。先把序列化规则单独验证好，下一步才接入文件操作。|序列化在这里指的是把对象当前状态转换成约定的可保存文本，不需要学习其他二进制对象格式。',
`public List<String> snapshot() {
    List<String> rowsOut = new ArrayList<>();
    ⟦// 加入格式头和每件商品的状态¦rowsOut.add("STOCK1");
    for (Item item : rows.values()) {
        rowsOut.add(item.describe().replace(' ', ','));
    }⟧
    return rowsOut;
}`,[['A 9 4 2','STOCK1\nA,9,2,2'],['Z 7 0 5','STOCK1\nZ,7,0,0'],['K 10 5 5','STOCK1\nK,10,0,5']],
'使用 rowsOut.add("STOCK1") 添加首行。遍历本类已有的 rows.values()，取每件商品的 describe，调用 replace 后再追加。','这份返回值只有字符串。之后即使商品继续销售，已经生成的这些文字仍代表快照发生时的状态。',J('Stock s = new Stock();\nItem item = new Item(in.next(), in.nextInt(), in.nextInt(), 0);\ns.add(item);\nitem.sell(in.nextInt());\nfor (String row : s.snapshot()) System.out.println(row);','',models.replace(/    public List<String> snapshot[\s\S]*?\n    }/,'    __EDIT__')).replace('public class Stock', 'import java.util.List;\nimport java.util.ArrayList;\n\npublic class Stock'),'编辑 Stock.snapshot，完整类已提供'),
C('不要让损坏的一列悄悄消失',
'读回时使用 ~line.split(",", -1)~。这里的 −1 要求保留末尾的空字段。如此一来，~T,8,2,~ 仍能分成四格，最后一格是空字符串。~T,8,2,1,~ 则有五格。两者都不符合格式，但拒绝原因不同。|先判断列数，确认可以安全读取 a[0] 到 a[3]，再把后三项转换成整数。最后调用 Item 构造方法复用已有的范围约束。任何一步失败，都不应让这张候选表成为正式库存。|特别注意只调用 split(",") 时，结尾的空字段通常会被丢弃。原本多出的尾逗号，可能就这样被当成合法输入。',
D('拆分结果',['合法记录','"T,8,2,1".split(",", -1)','4 个非空字段','继续检查数值与范围。'],['缺少已售','"T,8,2,".split(",", -1)','4 格，末项为空','列数正确，但第四格不能转换成整数。'],['多一个逗号','"T,8,2,1,".split(",", -1)','5 格','列数已经不符合约定，先拒绝。']),
'记录 T,8,-1,0 分成四格且能转换成整数，为什么仍然要拒绝？','库存为负，违反 Item 的状态要求','文件结构、数字解析和业务约束是三道不同的检查。不能只通过前两道就接受。','负号不能由 parseInt 识别','它可以识别负整数。这里要关注的是此字段允许的数值范围。','因为文件里的代号必须有三个字母','项目代号可用 1 至 12 个大写字母或数字，T 本身是允许的。','设想单据各栏都填了，也能读清每个字，但库存一栏写着负数。纸张格式没错，内容是否可信还要检查。'),
C('只在读完所有行后替换',
'先建立一个空的 Stock next，再逐行创建并添加商品。若同一个代号出现两次，就拒绝这份快照。因为存档保存的是某一时刻唯一的状态，两行同名记录并没有告诉你应该取哪一份。|若数字不合法或构造检查失败，可以用 ~new IOException("row " + (i + 1), e)~ 包装原来的异常。第一个参数给出文件中的行号，第二个参数保留原始原因，便于进一步排查。|关键的替换语句在调用端。~Stock next = Storage.load(file);~ 完整返回以后才执行 ~stock = next;~。失败时第二句不会运行，因此旧引用仍然有效。',
P('Stock next = Storage.load(file);\nstock = next;','stock = new Stock();\nstock = Storage.load(file);',['验证完成再替换','先丢弃当前仓库']),
'如果存档第四行重复，load 抛出了 IOException，哪边仍保有旧库存？','左边','赋值右侧必须先正常完成，才会交出一个新表。左边没有提前覆盖原来的 stock。','右边','右边第一句在真正读取之前就已经把 stock 换成了空表。哪一份还保存着旧的引用？','两边都会自动还原','抛异常不会自动撤销已经完成的字段赋值。只有安排好修改的时刻，才能避免半份状态。','先在草稿纸上核对新表的每一行。全部盖章后才换掉墙上的正式表。哪一版的顺序和这个过程一致？'),
L('拒绝一份有重复代号的存档',
'外层已从测试输入取得两条商品记录并准备好空仓库。下面的 decode 只负责把一条存档行加入候选表，出错时用 IOException 报告。|请完成列数和重复代号检查。Stock.add 返回 false 表示该记录不能被加入，不能只调用它而忽略结果。方法内已经把不合法数字和字段范围问题转换成异常。|主程序只会在两条记录都成功时打印新的报告，任一行有问题则打印 BAD。',
`static void decode(Stock next, String row) throws IOException {
    String[] a = row.split(",", -1);
    ⟦// 必须恰好四列¦if (a.length != 4) throw new IOException("columns");⟧
    try {
        Item p = new Item(a[0], Integer.parseInt(a[1]),
            Integer.parseInt(a[2]), Integer.parseInt(a[3]));
        ⟦next.add(p);¦if (!next.add(p)) throw new IOException("duplicate");⟧
    } catch (IllegalArgumentException ex) {
        throw new IOException("value", ex);
    }
}`,[['A,2,1,3\nA,1,7,0','BAD'],['A,2,1,3\nB,4,2,1','2 3 10'],['A,1,3,0,\nB,4,2,1','BAD'],['A,9,-3,1\nB,7,2,1','BAD']],
'先写 if (a.length != 4) throw new IOException("columns");。添加时把布尔结果作为判断，不允许悄悄略过重复项。','格式符合、所有值合法、还能加入候选表，三件事缺一不可。某一行失败后，调用者不接收这份候选结果。',J('Stock next = new Stock();\ntry {\n    decode(next, in.nextLine());\n    decode(next, in.nextLine());\n    System.out.println(next.report());\n} catch (IOException ex) {\n    System.out.println("BAD");\n}','__EDIT__',models),'实现一个存档行的验证与加入'),
W('SAVE 之后又卖了一件，LOAD 会怎样',
'保存是一张时间点上的快照。执行 SAVE 后，后续售出只会更新当前内存，直到下次成功 SAVE 才改变磁盘里的快照。因此在同一次运行中执行 LOAD 也可能回到更早的状态。|这和撤销最后一条命令不同。若保存后发生了多次操作，LOAD 会一起放弃所有尚未重新保存的部分。要保留每一笔历史，通常需要额外记录操作日志。|下面把同一件商品的两个版本并排写出来。价格是 5 分，初始数量为 10，已售 0。',
T(['命令','内存中的库存 / 已售','文件中的库存 / 已售'],['SELL A 2','8 / 2','无文件'],['SAVE','8 / 2','8 / 2'],['SELL A 3','5 / 5','8 / 2'],['LOAD','？','8 / 2']),
'LOAD 成功后，SHOW A 和 REPORT 各输出什么？分两行写。','A 5 8 2\n1 8 10','恢复的是最近保存的库存 8、已售 2。收入由已售 2 乘单价 5 得到 10。','从表格最右侧抄回库存和已售。不要把第二次销售也算到已保存的版本里。','把 SAVE 时的纸面记录放到一旁。等 LOAD 时拿回来逐项覆盖白板上的数。现在读到的是哪一版？'),
C('把项目交给别人之前，实际重启一次',
'文件能在同一进程里被读回是第一步。第二步应当启动一个全新的程序实例，先确认内存为空，再通过 LOAD 恢复。这样能排除程序只是一直保留了旧对象，根本没从文件读取的情况。|研习室里可以在“运行例程”的输入框先填 SAVE 指令和数据，运行一次，再改成 LOAD 单独运行。每次启动的是新 JVM，本页的 inventory.txt 文本会恢复到新的练习目录。提交检测的用例各自从空目录开始。|如果你导出项目到终端，就要从同一工作目录启动两次，或者显式指定相同的 lab.dir。不要把自己的重要文件夹当作练习目录。',
T(['试验','可以回答的问题'],['同一程序内先 SAVE 再 LOAD','序列化与解析能否接上'],['清除内存后重新启动','是否真的依赖文件恢复'],['用坏文件尝试 LOAD','失败时旧状态能否保住']),
'为了验证“坏文件不能清空正在工作的库存”，应该怎样设计试验？','先建立一份非空库存，再载入坏文件并查询旧商品','开始时故意保留可辨认的旧值。即便加载失败，也要能看到原来的数据。','从空库存开始，读空文件后查看空库存','即使错误地把表清空，前后看起来也都是空的。哪一组初始状态更容易揭露错误？','只确认程序打印 ERR FILE','错误码只是一个结果。查一遍旧数据，才能确认程序没有在报错前先把状态改坏。','在桌上放一份明确写着 A=8 的旧表。处理坏表之后，检查原来的 A 是否仍为 8。')
],
['怎样验证存档有用，而不是代码恰好一直在使用内存中的同一张表？','保存后换一个全新进程，先看空状态，再从文件恢复。对照原有的每种商品及报告，并用一份坏文件确认失败仍保留旧状态。',['能写出存档的字段规范','会在全部验证后提交候选表','能通过两次启动验证持久性'],
[['为什么不自动在退出时保存？','自动保存可以设计，但也要考虑是否把试验操作覆盖到正式存档。本项目采用明确 SAVE，方便你清楚看见内存与文件何时相同，何时不同。'],['只有 STOCK1 一行是损坏吗？','本项目允许空仓。只有合法头行表示内容完整的空仓快照。完全空的文件缺少格式标识，解析方法应拒绝。']]],
[J(`${dataPath}
String mode = in.next();
if (mode.equals("SAVE")) {
    Stock s = new Stock();
    s.add(new Item("T", 500, in.nextInt(), 2));
    Storage.save(s, file);
    System.out.println("OK");
} else if (mode.equals("LOAD")) {
    try {
        Stock restored = Storage.load(file);
        System.out.println(restored.report());
    } catch (IOException ex) {
        System.out.println("ERR FILE");
    }
}`,'',layers,'throws'),'SAVE 4','OK',
[['Storage.save','第一次运行写入真实快照','输入 SAVE 4，查看练习文件中是否出现 STOCK1 和 T,500,4,2。'],['Storage.load','第二次运行只输入 LOAD','本例的第二次启动会读取上一次手动运行保存的小型文件。'],['Stock next =','候选表','在 Storage.java 中找到 next。所有行成功后它才会被返回。']],
['从 SAVE 4 切换到 LOAD，第二次应看到什么？',['1 4 1000','1 2 2000','0 0 0'],0,'库存为 4，历史售出 2 件，每件 500 分，收入为 1000。'],'按“运行”依次试 SAVE 4、LOAD，再用练习文件按钮清空个人存档，最后再试一次 LOAD。'],
['实现稳妥的整表加载。初始仓库有一件 OLD，单价 10，库存 2，已售 1。主程序将给定的存档文本写入练习目录，再尝试加载。存档无效时必须保留旧表并输出 ERR FILE。成功输出 OK。最后打印当前报告。','第一行是文件行数 n（0 至 15），接着 n 行存档文本。首行必须是 STOCK1，后面每行恰好四格“代号,价格,库存,已售”。代号 1 至 12 位大写英文字母或数字，不得重复。其余校验已由 Item 提供。报告用空格隔开种类数、剩余总件数、累计收入。',
J(`${dataPath}
Stock live = new Stock();
live.add(new Item("OLD", 10, 2, 1));
int n = in.nextInt();
in.nextLine();
List<String> text = new ArrayList<>();
for (int i = 0; i < n; i++) text.add(in.nextLine());
Files.write(file, text, StandardCharsets.UTF_8);
try {
    ⟦live = new Stock();
    Storage.load(file);¦Stock next = Storage.load(file);
    live = next;⟧
    System.out.println("OK");
} catch (IOException ex) {
    System.out.println("ERR FILE");
}
System.out.println(live.report());`,'',layers.replace('if (!next.add(item)) throw new IOException("duplicate or full");','⟦next.add(item);¦if (!next.add(item)) throw new IOException("duplicate or full");⟧'),'throws'),
[['2\nSTOCK1\nT,7,9,2','OK\n1 9 14','完整替换'],['3\nSTOCK1\nX,2,2,2\nX,9,0,0','ERR FILE\n1 2 10','重复行不能部分提交'],['1\nSTOCK1','OK\n0 0 0','合法空仓'],['0','ERR FILE\n1 2 10','文件为空'],['2\nSTOCK1\nT,4,-2,0','ERR FILE\n1 2 10','非法数量'],['2\nSTOCK0\nT,2,2,0','ERR FILE\n1 2 10','文件头错误']],
['先检查 Main 中 live 被替换的时机。','只有 load 正常返回以后，才把返回的候选对象交给 live。','在 Storage.load 中检查每一次 next.add(item) 的结果，为 false 就抛出 IOException。'],
['为什么需要格式头 STOCK1？',['表示仓库肯定有一件商品','识别当前解析器支持的文件格式','防止所有磁盘故障'],1,'它描述存档格式版本。即使没有任何商品，也应保留头行。'] ],{files:true,disk:true}
)

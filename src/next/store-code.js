// Inventory project. Keep these files usable outside the desktop app.
import {J} from './shared.js'
export const itemSource=`public final class Item {
    private final String code;
    private final int price;
    private int stock;
    private int sold;
    public static final int LIMIT = 1000000;

    public Item(String code, int price, int stock, int sold) {
        if (!code.matches("[A-Z0-9]{1,12}")) {
            throw new IllegalArgumentException("code");
        }
        if (price < 1 || price > LIMIT || stock < 0 || stock > LIMIT
                || sold < 0 || sold > LIMIT) {
            throw new IllegalArgumentException("range");
        }
        this.code = code;
        this.price = price;
        this.stock = stock;
        this.sold = sold;
    }

    public String code() { return code; }
    public int price() { return price; }
    public int stock() { return stock; }
    public int sold() { return sold; }

    public boolean restock(int n) {
        if (n < 1 || n > LIMIT - stock) return false;
        stock += n;
        return true;
    }

    public boolean sell(int n) {
        if (n < 1 || n > stock || n > LIMIT - sold) return false;
        stock -= n;
        sold += n;
        return true;
    }

    public long revenue() {
        return (long) price * sold;
    }

    public String describe() {
        return code + " " + price + " " + stock + " " + sold;
    }
}`
export const itemFile='// file: Item.java\n'+itemSource
export const stockSource=`public class Stock {
    private final Map<String, Item> rows = new LinkedHashMap<>();

    public boolean add(Item item) {
        if (rows.containsKey(item.code()) || rows.size() >= 100) return false;
        rows.put(item.code(), item);
        return true;
    }

    public Item find(String code) {
        return rows.get(code);
    }

    public String report() {
        long units = 0;
        long money = 0;
        for (Item item : rows.values()) {
            units += item.stock();
            money += item.revenue();
        }
        return rows.size() + " " + units + " " + money;
    }

    public List<String> snapshot() {
        List<String> lines = new ArrayList<>();
        lines.add("STOCK1");
        for (Item item : rows.values()) {
            lines.add(item.describe().replace(' ', ','));
        }
        return lines;
    }
}`
export const stockFile='// file: Stock.java\n'+stockSource
export const storageSource=`public class Storage {
    public static void save(Stock current, Path file) throws IOException {
        Path tmp = file.resolveSibling("stock-next.tmp");
        Files.write(tmp, current.snapshot(), StandardCharsets.UTF_8);
        Files.move(tmp, file, StandardCopyOption.REPLACE_EXISTING);
    }

    public static Stock load(Path file) throws IOException {
        List<String> lines = Files.readAllLines(file, StandardCharsets.UTF_8);
        if (lines.isEmpty() || !lines.get(0).equals("STOCK1")) {
            throw new IOException("header");
        }
        Stock next = new Stock();
        for (int i = 1; i < lines.size(); i++) {
            String[] a = lines.get(i).split(",", -1);
            if (a.length != 4) throw new IOException("columns");
            try {
                Item item = new Item(a[0], Integer.parseInt(a[1]),
                    Integer.parseInt(a[2]), Integer.parseInt(a[3]));
                if (!next.add(item)) throw new IOException("duplicate or full");
            } catch (IllegalArgumentException e) {
                throw new IOException("row " + (i + 1), e);
            }
        }
        return next;
    }
}`
export const storageFile='// file: Storage.java\n'+storageSource
export const opsSource=`public class Commands {
    private Stock stock = new Stock();
    private final Path file;

    public Commands(Path file) {
        this.file = file;
    }

    public String execute(String text) {
        String[] a = text.trim().split("\\\\s+");
        String op = a[0];
        try {
            if (op.equals("REPORT") && a.length == 1) return stock.report();
            if (op.equals("SAVE") && a.length == 1) {
                Storage.save(stock, file);
                return "OK";
            }
            if (op.equals("LOAD") && a.length == 1) {
                Stock next = Storage.load(file);
                stock = next;
                return "OK";
            }
            if (a.length < 2 || !a[1].matches("[A-Z0-9]{1,12}")) {
                return "ERR FORMAT";
            }
            String code = a[1];
            if (op.equals("NEW") && a.length == 4) {
                int price = Integer.parseInt(a[2]);
                int initial = Integer.parseInt(a[3]);
                Item item = new Item(code, price, initial, 0);
                if (stock.find(code) != null) return "ERR EXISTS";
                if (!stock.add(item)) return "ERR LIMIT";
                return "OK";
            }
            Item item = stock.find(code);
            if (op.equals("SHOW") && a.length == 2) {
                if (item == null) return "ERR MISSING";
                return item.describe();
            }
            if ((op.equals("IN") || op.equals("SELL")) && a.length == 3) {
                int n = Integer.parseInt(a[2]);
                if (n < 1 || n > Item.LIMIT) return "ERR RANGE";
                if (item == null) return "ERR MISSING";
                if (op.equals("IN")) {
                    if (!item.restock(n)) return "ERR LIMIT";
                    return "OK";
                }
                if (n > item.stock()) return "ERR STOCK";
                if (!item.sell(n)) return "ERR LIMIT";
                return "SOLD " + ((long) item.price() * n);
            }
            return "ERR FORMAT";
        } catch (NumberFormatException e) {
            return "ERR FORMAT";
        } catch (IllegalArgumentException e) {
            return "ERR RANGE";
        } catch (IOException e) {
            return "ERR FILE";
        }
    }
}`
export const opsFile='// file: Commands.java\n'+opsSource
export const dataPath='Path file = Paths.get(System.getProperty("lab.dir", "."), "inventory.txt");'
export const mainBody=`${dataPath}
Commands commands = new Commands(file);
while (in.hasNextLine()) {
    String text = in.nextLine().trim();
    if (text.equals("END")) break;
    System.out.println(commands.execute(text));
}`
export const models=[itemFile,stockFile].join('\n\n')
export const layers=[models,storageFile].join('\n\n')
export const appSources=(ops=opsFile,main=mainBody)=>J(main,'',layers+'\n\n'+ops)
export const fullStore=appSources()
export const inventoryCases=[
 ['NEW T 1200 4\nSELL T 2\nSHOW T\nIN T 3\nREPORT\nEND','OK\nSOLD 2400\nT 1200 2 2\nOK\n1 5 2400','进货、售出和营业额','售出后同时更新剩余与累计售出，补货不应增加销售额。'],
 ['NEW A 20 2\nSELL A 3\nSHOW A\nNEW A 99 3\nSHOW A\nSELL Z 1\nREPORT','OK\nERR STOCK\nA 20 2 0\nERR EXISTS\nA 20 2 0\nERR MISSING\n1 2 0','失败不改旧值','不允许重复登记覆盖价格。库存不足不能进入扣减分支。'],
 ['LOAD\nNEW B 2 4\nNEW A 3 2\nSELL B 1\nSAVE\nIN A 5\nLOAD\nSHOW A\nREPORT','ERR FILE\nOK\nOK\nSOLD 2\nOK\nOK\nOK\nA 3 2 0\n2 5 2','存档覆盖之后的临时修改','LOAD 只在完整读取成功后替换当前表。','STOCK1\nB,2,3,1\nA,3,2,0'],
 ['NEW tea 5 1\nNEW T X 0\nNEW T 0 1\nIN T -1\nSHOW\nNEW   T  10   0\nSELL T 0\nREPORT','ERR FORMAT\nERR FORMAT\nERR RANGE\nERR RANGE\nERR FORMAT\nOK\nERR RANGE\n1 0 0','格式与取值分流','先检查命令结构和代号，再解析数值、检查范围，最后查找商品。'],
 ['NEW H 1000000 1000000\nIN H 1\nSELL H 1000000\nIN H 1\nSELL H 1\nREPORT','OK\nERR LIMIT\nSOLD 1000000000000\nOK\nERR LIMIT\n1 1 1000000000000','数值边界和累计上限','交易金额先转 long 再乘。库存和累计已售分别检查上限。'],
 ['REPORT\nSAVE\nLOAD\nREPORT\nEND\nNEW A 5 2','0 0 0\nOK\nOK\n0 0 0','空表与结束指令','没有明细时仍要保存版本头。END 后不能继续处理。','STOCK1'],
 ['NEW Z 7 1\nSELL Z 1\nSAVE\nNEW A 8 4\nSAVE\nLOAD\nREPORT','OK\nSOLD 7\nOK\nOK\nOK\nOK\n2 4 7','第二次保存替换旧版本','不能把上一份整表和这一份整表追加到一起。','STOCK1\nZ,7,0,1\nA,8,4,0'],
 ['NEW 007 50 4\nSELL 007 2\nSELL 007 1\nSHOW 007\nREPORT','OK\nSOLD 100\nSOLD 50\n007 50 1 3\n1 1 150','单次收入与累计收入','SOLD 是本笔，REPORT 才是累计。']
]
export const storeSpec=`每行一条命令，字段用一个或多个空白分隔。代号由 1 至 12 位大写英文字母或数字组成。价格以整数分计。表中最多 100 种商品。价格、一次入库量和一次售出量为 1 到 1000000，初始库存为 0 到 1000000，库存和累计已售各不得超过 1000000。每次启动先用空表，LOAD 才恢复文件。

NEW 代号 单价 初始库存　登记，返回 OK
IN 代号 数量　补货，返回 OK
SELL 代号 数量　售出，返回 SOLD 加空格和本笔金额
SHOW 代号　输出代号、单价、当前库存、累计售出件数
REPORT　输出种类数、剩余总件数、累计收入
SAVE　写入 inventory.txt，返回 OK
LOAD　整表恢复，返回 OK
END　结束，不输出。也可读到输入结束。

多项输出用一个空格连接。各行独立。先检查格式、命令参数数目和代号，数字按 Integer.parseInt 解释。不能解析或命令错误为 ERR FORMAT，数字超范围为 ERR RANGE。再检查重复登记 ERR EXISTS、找不到商品 ERR MISSING、库存不足 ERR STOCK、超容量或累计上限 ERR LIMIT。文件缺失、损坏或读写失败返回 ERR FILE。拒绝操作保留原状态。

存档为 UTF-8 文本，首行 STOCK1，每种商品一行，按首次登记顺序写成 代号,单价,库存,累计已售。读取时验证字段、范围和重复，全部成功才替换。仅限本课程数据量与单进程使用。`

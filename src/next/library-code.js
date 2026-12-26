import {J} from './shared.js'
export const loan=`// file: Loan.java
public final class Loan {
    private final String reader;
    private final LocalDate start;
    public Loan(String reader, LocalDate start) {
        this.reader = reader;
        this.start = start;
    }
    public String reader() { return reader; }
    public LocalDate start() { return start; }
    public LocalDate due() { return start.plusDays(14); }

    public BigDecimal fee(LocalDate returned) {
        long days = Math.max(0L, ChronoUnit.DAYS.between(due(), returned));
        BigDecimal charge = new BigDecimal("0.50").multiply(BigDecimal.valueOf(days));
        return charge.min(new BigDecimal("10.00"));
    }
}`
export const bookFile=`// file: Book.java
public final class Book {
    private final String code;
    private Loan loan;
    public Book(String code) { this.code = code; }
    public String code() { return code; }
    public Loan loan() { return loan; }
    public boolean free() { return loan == null; }

    public String lend(String reader, LocalDate day) {
        if (!free()) return "ERR BUSY";
        loan = new Loan(reader, day);
        return "DUE " + loan.due();
    }

    public String show() {
        if (free()) return "FREE";
        return loan.reader() + " " + loan.due();
    }

    public void close() { loan = null; }
}`
export const shelf=`// file: Library.java
public class Library {
    private final Map<String, Book> books = new LinkedHashMap<>();
    private BigDecimal collected = new BigDecimal("0.00");

    private LocalDate date(String s) {
        if (!s.matches("20[0-9]{2}-[0-9]{2}-[0-9]{2}")) {
            throw new IllegalArgumentException("date");
        }
        return LocalDate.parse(s);
    }

    private String report() {
        long active = books.values().stream().filter(b -> !b.free()).count();
        return books.size() + " " + active + " " + collected.toPlainString();
    }

    private String late(LocalDate day) {
        String text = books.values().stream()
            .filter(b -> !b.free() && b.loan().due().isBefore(day))
            .sorted(Comparator.comparing((Book b) -> b.loan().due())
                    .thenComparing(Book::code))
            .map(Book::code)
            .collect(Collectors.joining(","));
        if (text.isEmpty()) return "NONE";
        return text;
    }

    private String takeBack(Book b, LocalDate day) {
        if (b.free()) return "ERR FREE";
        if (day.isBefore(b.loan().start())) return "ERR DATE";
        BigDecimal amount = b.loan().fee(day);
        collected = collected.add(amount);
        b.close();
        return "FEE " + amount.toPlainString();
    }

    public String execute(String text) {
        String[] a = text.trim().split("\\\\s+");
        String op = a[0];
        try {
            if (op.equals("REPORT") && a.length == 1) return report();
            if (op.equals("LATE") && a.length == 2) return late(date(a[1]));
            if (a.length < 2 || !a[1].matches("[A-Z0-9]{1,10}")) return "ERR FORMAT";
            String id = a[1];
            Book b = books.get(id);
            if (op.equals("BOOK") && a.length == 2) {
                if (b != null) return "ERR EXISTS";
                books.put(id, new Book(id));
                return "OK";
            }
            if (op.equals("SHOW") && a.length == 2) {
                if (b == null) return "ERR MISSING";
                return b.show();
            }
            if (op.equals("LEND") && a.length == 4) {
                if (!a[2].matches("[A-Z0-9]{1,10}")) return "ERR FORMAT";
                LocalDate day = date(a[3]);
                if (b == null) return "ERR MISSING";
                return b.lend(a[2], day);
            }
            if (op.equals("BACK") && a.length == 3) {
                LocalDate day = date(a[2]);
                if (b == null) return "ERR MISSING";
                return takeBack(b, day);
            }
            return "ERR FORMAT";
        } catch (DateTimeParseException e) {
            return "ERR DATE";
        } catch (IllegalArgumentException e) {
            return "ERR DATE";
        }
    }
}`
export const entry=`Library desk = new Library();
while (in.hasNextLine()) {
    String text = in.nextLine().trim();
    if (text.equals("END")) break;
    System.out.println(desk.execute(text));
}`
export const library=J(entry,'',[loan,bookFile,shelf].join('\n\n'))
export const assignment=J(entry,'',[
    loan.replace(/        long days =[\s\S]*?return charge\.min[^\n]+/,'        // 1. 计算逾期费，用十进制金额保留两位\n        return new BigDecimal("0.00");'),
    bookFile.replace(/        if \(!free\(\)\)[\s\S]*?return "DUE "[^\n]+/,'        // 2. 拒绝重复借出，创建借阅记录并报告到期日\n        return "ERR BUSY";'),
    shelf.replace(/        long active =[\s\S]*?return books\.size\(\)[^\n]+/,'        // 3. 汇总图书总量、在借数量、已收费用\n        return "0 0 0.00";')
         .replace(/        String text = books\.values[\s\S]*?return text;/,'        // 4. 只列出当前仍未归还且在指定日已逾期的书\n        return "NONE";')
         .replace(/        if \(b\.free\(\)\)[\s\S]*?return "FEE "[^\n]+/,'        // 5. 检查还书条件，通过后记账并清除本次借阅\n        return "ERR FREE";')
].join('\n\n'))
.replace('// file: Loan.java\n','// file: Loan.java\nimport java.time.temporal.ChronoUnit;\n')
.replace('// file: Library.java\n','// file: Library.java\nimport java.util.Comparator;\nimport java.util.stream.Collectors;\n')
export const librarySpec=`实现一台单次会话的图书借还终端。每本书一册，每条命令占一行。字段以空白分隔。书号和读者号为 1 至 10 位大写英文字母或数字。日期格式 20xx-MM-dd，必须是有效日期。计费规则仅用于编程练习。

BOOK 书号　登记成功打印 OK
LEND 书号 读者号 借出日　打印 DUE 和到期日。借出日为第 0 天，14 天后到期
SHOW 书号　可借时打印 FREE，在借时打印读者号和到期日
BACK 书号 归还日　按时 0.00，逾期每天 0.50 元，一笔最多 10.00 元。输出 FEE 和本次金额，清除借阅并累计实际收取的金额
LATE 查询日　筛选当前未归还且到期日严格早于查询日的书。先按到期日升序，同日按书号的字符串自然顺序升序。输出英文逗号连接的书号，空结果输出 NONE
REPORT　打印登记册数、当前在借册数、累计已收的金额
END 或输入结束　停止，不另输出

除 LATE 的逗号外，多字段回复使用一个空格。金额始终两位小数。每组从空馆开始，不要求存盘。顺序检查动作、字段数和编号（ERR FORMAT），再验证日期（ERR DATE），再查书。重复登记 ERR EXISTS，未登记 ERR MISSING，重复借出 ERR BUSY，未借先还 ERR FREE，归还早于借出 ERR DATE。错误不改变状态。`

export const libraryCases=[
 ['BOOK A\nLEND A R1 2024-02-15\nSHOW A\nBACK A 2024-03-02\nREPORT\nEND','OK\nDUE 2024-02-29\nR1 2024-02-29\nFEE 1.00\n1 0 1.00','跨闰日与逾期两天','到期日从借出日加 14 天，到期当天不计费。'],
 ['BOOK 007\nLEND 007 U 2025-01-01\nLEND 007 B 2025-01-02\nBACK 007 2024-12-31\nSHOW 007\nBACK 007 2025-01-15\nSHOW 007','OK\nDUE 2025-01-15\nERR BUSY\nERR DATE\nU 2025-01-15\nFEE 0.00\nFREE','失败后保留借阅与到期日当天归还'],
 ['BOOK C\nBOOK B\nBOOK A\nLEND C R 2025-01-01\nLEND B T 2025-01-02\nLEND A X 2025-01-02\nLATE 2025-01-16\nLATE 2025-01-17\nREPORT','OK\nOK\nOK\nDUE 2025-01-15\nDUE 2025-01-16\nDUE 2025-01-16\nC\nC,A,B\n3 3 0.00','主次排序及等号边界','按日期优先，再按代号。查询不应该自动收钱。'],
 ['BOOK A\nBACK A 2025-01-01\nBOOK A\nLEND A B 2025-02-29\nLEND X B 2025-02-28\nSHOW A\nREPORT','OK\nERR FREE\nERR EXISTS\nERR DATE\nERR MISSING\nFREE\n1 0 0.00','拒绝不存在的日期与非法状态'],
 ['BOOK A\nLEND A B 2025-01-01\nBACK A 2025-06-20\nLEND A C 2025-12-20\nBACK A 2026-01-04\nREPORT','OK\nDUE 2025-01-15\nFEE 10.00\nDUE 2026-01-03\nFEE 0.50\n1 0 10.50','单次封顶、再次借出和跨年','收费上限作用于每一次归还，馆内累计收入不按一次上限截断。'],
 ['LATE 2025-01-01\nSHOW X\nREPORT\nEND\nBOOK A','NONE\nERR MISSING\n0 0 0.00','空馆与 END 后面多余输入'],
 ['BOOK bad\nLEND A ? 2025-01-01\nBOOK T\nLEND T K 2025-1-1\nSHOW T Z\nREPORT','ERR FORMAT\nERR FORMAT\nOK\nERR DATE\nERR FORMAT\n1 0 0.00','命令形状和日期位数'],
 ['BOOK A\nLEND A Z 2025-06-01\nLATE 2025-06-16\nBACK A 2025-06-16\nLATE 2025-06-17\nREPORT','OK\nDUE 2025-06-15\nA\nFEE 0.50\nNONE\n1 0 0.50','还书后不再进入逾期名单']
]

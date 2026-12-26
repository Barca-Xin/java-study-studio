import java.io.Console;
import java.sql.*;
import java.util.Arrays;

/** 第九讲选学。--check 使用随包内存库。普通运行只查询自己准备的本机 MariaDB。 */
public final class JdbcCounter {
    private static final String URL = "jdbc:mariadb://localhost:3306/java";

    // null 表示没有这条记录。本课的 COUNTER 列规定为 NOT NULL。
    static Integer query(Connection conn, int id) throws SQLException {
        String sql = "SELECT COUNTER FROM data WHERE ID = ?";
        try (PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, id);
            try (ResultSet rs = stmt.executeQuery()) {
                if (!rs.next()) return null;
                return rs.getInt(1);
            }
        }
    }

    private static void check() throws SQLException {
        try (Connection c = DriverManager.getConnection("jdbc:hsqldb:mem:check", "SA", "");
             Statement s = c.createStatement()) {
            s.executeUpdate("CREATE TABLE data (ID INT PRIMARY KEY, COUNTER INT NOT NULL)");
            s.executeUpdate("INSERT INTO data VALUES (1, 7), (2, 0)");
            if (query(c, 1) != 7 || query(c, 2) != 0 || query(c, 3) != null) {
                throw new AssertionError("请分别检查正常计数、零与缺失记录。");
            }
            System.out.println("PASS JDBC, zero and missing rows (HSQLDB)");
        }
    }

    public static void main(String[] args) throws SQLException {
        if (args.length == 1 && "--check".equals(args[0])) {
            check();
            return;
        }
        // 先核对是否有适用驱动，再请求本次输入，不将口令写进源码或文件。
        try {
            DriverManager.getDriver(URL);
        } catch (SQLException e) {
            System.err.println("请先参照 README 将 MariaDB Connector/J 放在本实验的 lib 目录。");
            return;
        }
        Console keyboard = System.console();
        if (keyboard == null) {
            System.err.println("请在交互式终端进入工程目录运行 run.cmd。");
            return;
        }
        String user = keyboard.readLine("本机练习库的查询账号　");
        if (user == null || user.trim().isEmpty()) return;
        String text = keyboard.readLine("要查询的 ID　");
        if (text == null) return;
        int id;
        try {
            id = Integer.parseInt(text.trim());
        } catch (NumberFormatException bad) {
            keyboard.printf("请填写 int 范围内的编号。%n");
            return;
        }
        char[] password = keyboard.readPassword("本次连接口令（不会回显）　");
        if (password == null) return;
        try (Connection c = DriverManager.getConnection(URL, user.trim(), new String(password))) {
            Integer count = query(c, id);
            keyboard.printf("%s%n", count == null ? "MISSING" : count.toString());
        } catch (SQLException error) {
            keyboard.printf("数据库操作失败，SQLState 为 %s，错误码 %d。请按 README 检查服务、库表和权限。%n",
                    error.getSQLState(), error.getErrorCode());
        } finally {
            Arrays.fill(password, '\0');
        }
    }
}

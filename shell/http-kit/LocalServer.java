import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.awt.Desktop;
import java.io.*;
import java.net.*;
import java.nio.ByteBuffer;
import java.nio.charset.*;
import java.nio.file.*;
import java.sql.*;
import java.util.Arrays;
import java.util.concurrent.*;

/**
 * The transport adapter only. SlotApi, SlotStore and Reply are compiled directly from src/.
 * The server is restricted to this computer and one application thread for this exercise.
 */
public final class LocalServer implements AutoCloseable {
    private static final int LIMIT = 8192;
    private final Connection db;
    private final SlotApi api;
    private final HttpServer server;
    private final ExecutorService loop;
    private final String host;
    private final byte[] page, style, script;

    public LocalServer() throws Exception {
        page = Files.readAllBytes(Paths.get("http", "index.html"));
        style = Files.readAllBytes(Paths.get("http", "lab.css"));
        script = Files.readAllBytes(Paths.get("http", "lab.js"));
        db = DriverManager.getConnection("jdbc:hsqldb:mem:localwork;shutdown=true", "SA", "");
        try (Statement sql = db.createStatement()) {
            sql.executeUpdate("CREATE TABLE slot (id INT PRIMARY KEY, learner VARCHAR(8))");
            sql.executeUpdate("INSERT INTO slot (id) VALUES (1), (2)");
        }
        api = new SlotApi(new SlotStore(db));
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 12);
        host = "127.0.0.1:" + server.getAddress().getPort();
        loop = Executors.newSingleThreadExecutor();
        server.setExecutor(loop);
        server.createContext("/", this::dispatch);
        server.start();
    }
    public String base() { return "http://" + host; }

    private static void send(HttpExchange x, int status, String type, byte[] data) throws IOException {
        x.getResponseHeaders().set("Cache-Control", "no-store");
        x.getResponseHeaders().set("X-Content-Type-Options", "nosniff");
        x.getResponseHeaders().set("Content-Security-Policy",
                "default-src 'none'; style-src 'self'; script-src 'self'; connect-src 'self'; img-src 'self'; " +
                "frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
        if (status == 405) x.getResponseHeaders().set("Allow", "GET, POST, DELETE");
        boolean noContent = status == 204 || "HEAD".equals(x.getRequestMethod());
        if (!noContent) x.getResponseHeaders().set("Content-Type", type);
        x.sendResponseHeaders(status, noContent ? -1 : data.length);
        if (!noContent) {
            try (OutputStream out = x.getResponseBody()) { out.write(data); }
        }
    }
    private static void answer(HttpExchange x, Reply reply) throws IOException {
        send(x, reply.status, "application/json", reply.body.getBytes(StandardCharsets.UTF_8));
    }
    private void dispatch(HttpExchange x) throws IOException {
        try {
            String origin = x.getRequestHeaders().getFirst("Origin");
            if (!host.equalsIgnoreCase(x.getRequestHeaders().getFirst("Host"))
                    || (origin != null && !base().equals(origin))) {
                answer(x, Reply.error(403, "LOCAL_ONLY"));
                return;
            }
            String method = x.getRequestMethod();
            String path = x.getRequestURI().getRawPath();
            if (method.equals("GET")) {
                if (path.equals("/")) { send(x, 200, "text/html; charset=utf-8", page); return; }
                if (path.equals("/lab.css")) { send(x, 200, "text/css; charset=utf-8", style); return; }
                if (path.equals("/lab.js")) { send(x, 200, "text/javascript; charset=utf-8", script); return; }
            }
            String type = x.getRequestHeaders().getFirst("Content-Type");
            // HTTP permits a parameter list. Pass only the base media type to the shared lesson logic.
            if (type != null) type = type.split(";", 2)[0].trim();
            String body = "";
            if (method.equals("POST")) {
                ByteArrayOutputStream bytes = new ByteArrayOutputStream();
                try (InputStream input = x.getRequestBody()) {
                    byte[] buf = new byte[1024];
                    for (int n; (n = input.read(buf)) != -1;) {
                        if (bytes.size() + n > LIMIT) {
                            answer(x, Reply.error(413, "SIZE"));
                            return;
                        }
                        bytes.write(buf, 0, n);
                    }
                }
                try {
                    body = StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(bytes.toByteArray())).toString();
                } catch (CharacterCodingException e) {
                    answer(x, Reply.error(400, "INPUT"));
                    return;
                }
            }
            Reply reply;
            try {
                reply = api.handle(method, path, type, body);
            } catch (SQLException | RuntimeException ex) {
                System.err.println("课堂请求处理异常，请检查源码与控制台用例。");
                ex.printStackTrace();
                reply = Reply.error(500, "INTERNAL");
            }
            answer(x, reply);
        } finally {
            x.close();
        }
    }
    @Override public void close() throws SQLException {
        server.stop(0);
        loop.shutdownNow();
        db.close();
    }
    public static void main(String[] args) throws Exception {
        try (LocalServer lab = new LocalServer()) {
            System.out.println("本机预约实验已启动。请在这台电脑打开以下地址。");
            System.out.println(lab.base() + "/");
            System.out.println("使用虚构姓名。实验结束后在这个窗口按 Enter，关闭服务并清空练习数据。");
            if (Arrays.asList(args).contains("--open") && Desktop.isDesktopSupported()) {
                try { Desktop.getDesktop().browse(URI.create(lab.base() + "/")); }
                catch (IOException | UnsupportedOperationException ignored) {
                    System.out.println("请把上方地址复制到浏览器。");
                }
            }
            new BufferedReader(new InputStreamReader(System.in)).readLine();
        }
    }
}

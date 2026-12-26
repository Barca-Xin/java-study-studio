import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;

/** A local, real HTTP client. No external service, cloud key, proxy or fixed port. */
public class CheckHttp {
    private static int checks;
    private static void test(LocalServer server, String method, String path, String type,
                             String input, int expected, String expectedBody) throws Exception {
        HttpURLConnection c = (HttpURLConnection) URI.create(server.base() + path)
                .toURL().openConnection(Proxy.NO_PROXY);
        try {
            c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(3000);
            c.setReadTimeout(6000);
            c.setRequestMethod(method);
            c.setRequestProperty("Accept", "application/json");
            if (input != null) {
                byte[] bytes = input.getBytes(StandardCharsets.UTF_8);
                c.setRequestProperty("Content-Type", type);
                c.setDoOutput(true);
                c.setFixedLengthStreamingMode(bytes.length);
                try (OutputStream out = c.getOutputStream()) { out.write(bytes); }
            }
            int status = c.getResponseCode();
            InputStream data = status >= 400 ? c.getErrorStream() : c.getInputStream();
            ByteArrayOutputStream response = new ByteArrayOutputStream();
            if (data != null) {
                try (InputStream read = data) {
                    byte[] buffer = new byte[512];
                    for (int n; (n = read.read(buffer)) != -1;) {
                        if (response.size() + n > 8192) throw new IOException("response too large");
                        response.write(buffer, 0, n);
                    }
                }
            }
            String actual = new String(response.toByteArray(), StandardCharsets.UTF_8);
            if (status != expected || !expectedBody.equals(actual)) {
                throw new AssertionError(method + " " + path + " expected " + expected + " " + expectedBody
                        + " but received " + status + " " + actual);
            }
            if (status == 405 && !"GET, POST, DELETE".equals(c.getHeaderField("Allow"))) {
                throw new AssertionError("Missing Allow header");
            }
            if (status != 204 && !"application/json".equalsIgnoreCase(c.getContentType())) {
                throw new AssertionError("Missing response type");
            }
            // Some older built-in JDK HTTP servers add a zero Content-Length despite sendResponseHeaders(204, -1).
            // RFC 9110 section 8.6 forbids this header. Retain the warning and always check that there are no bytes.
            if (status == 204 && c.getHeaderField("Content-Length") != null) {
                if (!"0".equals(c.getHeaderField("Content-Length"))) {
                    throw new AssertionError("Non-zero Content-Length with 204");
                }
                System.out.println("NOTE: this JDK HttpServer automatically added Content-Length: 0 on 204. See RFC 9110 section 8.6.");
            }
            System.out.println(++checks + " PASS " + method + " " + path + " -> " + status);
        } finally { c.disconnect(); }
    }
    public static void main(String[] args) throws Exception {
        String a = "/slots/1", b = "/slots/2", json = "application/json";
        String name = "{\"student\":\"LIN\"}", another = "{\"student\":\"BO\"}";
        String free = "{\"slot\":1,\"taken\":false}", used = "{\"slot\":1,\"taken\":true}";
        try (LocalServer lab = new LocalServer()) {
            test(lab, "GET", a, null, null, 200, free);
            test(lab, "POST", a, json, name, 201, used);
            test(lab, "POST", a, json, another, 409, "{\"error\":\"TAKEN\"}");
            test(lab, "GET", a, null, null, 200, used);
            test(lab, "POST", b, "text/plain", name, 415, "{\"error\":\"TYPE\"}");
            test(lab, "POST", b, json, "{}", 400, "{\"error\":\"INPUT\"}");
            test(lab, "POST", b, json, "{\"student\":\"中文\"}", 400, "{\"error\":\"INPUT\"}");
            test(lab, "GET", b, null, null, 200, "{\"slot\":2,\"taken\":false}");
            test(lab, "DELETE", a, null, null, 204, "");
            test(lab, "DELETE", a, null, null, 404, "{\"error\":\"EMPTY\"}");
            test(lab, "GET", a, null, null, 200, free);
            test(lab, "PUT", b, null, null, 405, "{\"error\":\"METHOD\"}");
            test(lab, "GET", "/slots/10", null, null, 404, "{\"error\":\"PATH\"}");
            test(lab, "POST", a, json, new String(new char[8193]).replace('\0', 'x'), 413, "{\"error\":\"SIZE\"}");
            test(lab, "POST", a, json + "; charset=utf-8", another, 201, used);
        }
        System.out.println(checks + " real HTTP checks passed.");
    }
}

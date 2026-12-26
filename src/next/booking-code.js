import {J} from './shared.js'
import {connect} from './db.js'
export const replyClass=`class Reply {
    final int status;
    final String body;
    Reply(int status, String body) {
        this.status = status;
        this.body = body;
    }
    static Reply error(int status, String reason) {
        JsonObject data = new JsonObject();
        data.addProperty("error", reason);
        return new Reply(status, data.toString());
    }
    static Reply state(int status, int slot, boolean taken) {
        JsonObject data = new JsonObject();
        data.addProperty("slot", slot);
        data.addProperty("taken", taken);
        return new Reply(status, data.toString());
    }
    String line() {
        return body.isEmpty() ? String.valueOf(status) : status + " " + body;
    }
}`
export const student=`static String student(String body) {
    try {
        Gson gson = new GsonBuilder().setStrictness(Strictness.STRICT).create();
        JsonElement root = gson.fromJson(body, JsonElement.class);
        if (root == null || !root.isJsonObject()) return null;
        JsonObject obj = root.getAsJsonObject();
        JsonElement value = obj.get("student");
        if (obj.size() != 1 || value == null || !value.isJsonPrimitive()) return null;
        if (!value.getAsJsonPrimitive().isString()) return null;
        String name = value.getAsString();
        return name.matches("[A-Z]{1,8}") ? name : null;
    } catch (JsonParseException ex) {
        return null;
    }
}`
export const initSql=`sql.executeUpdate("CREATE TABLE slot (id INT PRIMARY KEY, learner VARCHAR(8))");
sql.executeUpdate("INSERT INTO slot (id) VALUES (1), (2)");`
export const bookMethod=`boolean book(int id, String name) throws SQLException {
    String query = "UPDATE slot SET learner = ? WHERE id = ? AND learner IS NULL";
    try (PreparedStatement p = db.prepareStatement(query)) {
        p.setString(1, name);
        p.setInt(2, id);
        return p.executeUpdate() == 1;
    }
}`
export const cancelMethod=`boolean cancel(int id) throws SQLException {
    String query = "UPDATE slot SET learner = NULL WHERE id = ? AND learner IS NOT NULL";
    try (PreparedStatement p = db.prepareStatement(query)) {
        p.setInt(1, id);
        return p.executeUpdate() == 1;
    }
}`
const ind=s=>s.split('\n').map(l=>l?'    '+l:l).join('\n')
export const storeClass=`class SlotStore {
    private final Connection db;
    SlotStore(Connection db) {
        this.db = db;
    }
    boolean taken(int id) throws SQLException {
        try (PreparedStatement p = db.prepareStatement("SELECT learner FROM slot WHERE id = ?")) {
            p.setInt(1, id);
            try (ResultSet row = p.executeQuery()) {
                if (!row.next()) throw new SQLException("slot missing");
                return row.getString(1) != null;
            }
        }
    }
${ind(bookMethod)}
${ind(cancelMethod)}
}`
export const handle=`Reply handle(String method, String path, String type, String body) throws SQLException {
    if (!path.matches("/slots/[12]")) return Reply.error(404, "PATH");
    int id = Integer.parseInt(path.substring(7));
    if (method.equals("GET")) return Reply.state(200, id, store.taken(id));
    if (method.equals("DELETE")) {
        if (!store.cancel(id)) return Reply.error(404, "EMPTY");
        return new Reply(204, "");
    }
    if (!method.equals("POST")) return Reply.error(405, "METHOD");
    if (!"application/json".equalsIgnoreCase(type)) return Reply.error(415, "TYPE");
    String name = student(body);
    if (name == null) return Reply.error(400, "INPUT");
    if (!store.book(id, name)) return Reply.error(409, "TAKEN");
    return Reply.state(201, id, true);
}`
export const apiClass=`class SlotApi {
    private final SlotStore store;
    SlotApi(SlotStore store) { this.store = store; }
${ind(student)}

${ind(handle)}
}`
export const startMain=`int n = Integer.parseInt(in.nextLine());
try (Connection db = ${connect};
     Statement sql = db.createStatement()) {
${ind(initSql)}
    SlotApi api = new SlotApi(new SlotStore(db));
    for (int i = 0; i < n; i++) {
        String[] request = in.nextLine().split(" ", 4);
        String body = request.length == 4 ? request[3] : "";
        System.out.println(api.handle(request[0], request[1], request[2], body).line());
    }
}`
export const pieces='// file: SlotApi.java\n'+apiClass+'\n\n// file: SlotStore.java\n'+storeClass+'\n\n// file: Reply.java\n'+replyClass
export const booking=J(startMain,'',pieces,'checked')
export const bookingTemplate=booking
  .replace('if (!path.matches("/slots/[12]"))','⟦if (path.isEmpty())¦if (!path.matches("/slots/[12]"))⟧')
  .replace('if (!store.cancel(id)) return Reply.error(404, "EMPTY");','⟦store.cancel(id);¦if (!store.cancel(id)) return Reply.error(404, "EMPTY");⟧')
  .replace('if (!"application/json".equalsIgnoreCase(type)) return Reply.error(415, "TYPE");','⟦// 限定媒体类型¦if (!"application/json".equalsIgnoreCase(type)) return Reply.error(415, "TYPE");⟧')
  .replace('if (name == null) return Reply.error(400, "INPUT");','⟦// 拒绝无效正文¦if (name == null) return Reply.error(400, "INPUT");⟧')
  .replace('if (!store.book(id, name)) return Reply.error(409, "TAKEN");','⟦store.book(id, name);¦if (!store.book(id, name)) return Reply.error(409, "TAKEN");⟧')
  .replace('AND learner IS NULL','⟦¦AND learner IS NULL⟧')
  .replace('AND learner IS NOT NULL','⟦¦AND learner IS NOT NULL⟧')

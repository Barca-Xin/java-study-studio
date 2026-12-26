import {J} from './shared.js'
import {connect} from './db.js'
export const createCourses=`sql.executeUpdate("CREATE TABLE course (id INT PRIMARY KEY, capacity INT NOT NULL,"
        + " free_qty INT NOT NULL CHECK(free_qty >= 0 AND free_qty <= capacity))");
sql.executeUpdate("CREATE TABLE signup (cid INT REFERENCES course(id),"
        + " learner VARCHAR(10) NOT NULL, PRIMARY KEY(cid, learner))");
sql.executeUpdate("INSERT INTO course VALUES (1, 2, 2), (2, 1, 1)");`
export const available=`static int free(Connection db, int id) throws SQLException {
    try (PreparedStatement p = db.prepareStatement("SELECT free_qty FROM course WHERE id = ?")) {
        p.setInt(1, id);
        try (ResultSet r = p.executeQuery()) {
            return r.next() ? r.getInt(1) : -1;
        }
    }
}`
export const lookup=`static boolean booked(Connection db, int id, String who) throws SQLException {
    try (PreparedStatement p = db.prepareStatement(
            "SELECT 1 FROM signup WHERE cid = ? AND learner = ?")) {
        p.setInt(1, id);
        p.setString(2, who);
        try (ResultSet r = p.executeQuery()) { return r.next(); }
    }
}`
export const reserve=`static String add(Connection db, int id, String who) throws SQLException {
    if (free(db, id) < 0) return "MISSING";
    if (booked(db, id, who)) return "DUP";
    try (PreparedStatement p = db.prepareStatement(
            "UPDATE course SET free_qty = free_qty - 1 WHERE id = ? AND free_qty > 0")) {
        p.setInt(1, id);
        if (p.executeUpdate() == 0) return "FULL";
    }
    try (PreparedStatement p = db.prepareStatement("INSERT INTO signup VALUES (?, ?)")) {
        p.setInt(1, id);
        p.setString(2, who);
        p.executeUpdate();
    }
    return "OK";
}`
export const release=`static String drop(Connection db, int id, String who) throws SQLException {
    if (free(db, id) < 0) return "MISSING";
    try (PreparedStatement p = db.prepareStatement(
            "DELETE FROM signup WHERE cid = ? AND learner = ?")) {
        p.setInt(1, id);
        p.setString(2, who);
        if (p.executeUpdate() == 0) return "ABSENT";
    }
    try (PreparedStatement p = db.prepareStatement(
            "UPDATE course SET free_qty = free_qty + 1 WHERE id = ? AND free_qty < capacity")) {
        p.setInt(1, id);
        if (p.executeUpdate() != 1) return "INCONSISTENT";
    }
    return "OK";
}`
export const report=`static String list(Connection db, String who) throws SQLException {
    List<Integer> ids = new ArrayList<>();
    try (PreparedStatement p = db.prepareStatement(
            "SELECT cid FROM signup WHERE learner = ? ORDER BY cid")) {
        p.setString(1, who);
        try (ResultSet r = p.executeQuery()) {
            while (r.next()) ids.add(r.getInt(1));
        }
    }
    return ids.toString();
}`
export const action=`static String request(Connection db, String op, int id, String who) throws SQLException {
    try {
        String result = op.equals("ADD") ? Store.add(db, id, who) : Store.drop(db, id, who);
        if (result.equals("OK")) db.commit();
        else db.rollback();
        return result;
    } catch (SQLException e) {
        db.rollback();
        throw e;
    }
}`
const pad=text=>text.split('\n').map(l=>l?'    '+l:'').join('\n')
const store=`class Store {
${pad([available,lookup,reserve,release,report].join('\n\n'))}
}`
const input=`int n = in.nextInt();
try (Connection db = ${connect};
     Statement sql = db.createStatement()) {
${pad(createCourses)}
    db.setAutoCommit(false);
    for (int i = 0; i < n; i++) {
        String op = in.next();
        if (op.equals("LIST")) {
            System.out.println(Store.list(db, in.next()));
            db.commit();
        } else if (op.equals("FREE")) {
            int count = Store.free(db, in.nextInt());
            System.out.println(count < 0 ? "MISSING" : String.valueOf(count));
            db.commit();
        } else {
            int id = in.nextInt();
            String who = in.next();
            System.out.println(Enrollment.request(db, op, id, who));
        }
    }
}`
export const enrollment=J(input,'','// file: Enrollment.java\nclass Enrollment {\n'+pad(action)+'\n}\n\n// file: Store.java\n'+store,'checked')
export const enrollmentExercise=enrollment
 .replace('if (result.equals("OK")) db.commit();\n            else db.rollback();','⟦db.rollback();¦if (result.equals("OK")) db.commit();\n            else db.rollback();⟧')
 .replace('if (booked(db, id, who)) return "DUP";','⟦// 已登记的优先处理¦if (booked(db, id, who)) return "DUP";⟧')
 .replace('id = ? AND free_qty > 0','id = ? AND ⟦free_qty >= 0¦free_qty > 0⟧')
 .replace('if (p.executeUpdate() == 0) return "ABSENT";','⟦p.executeUpdate();¦if (p.executeUpdate() == 0) return "ABSENT";⟧')
 .replace('free_qty = free_qty + 1','free_qty = free_qty ⟦-¦+⟧ 1')
 .replace('WHERE learner = ? ORDER BY cid','WHERE learner = ? ⟦¦ORDER BY cid⟧')
export const enrollCalls=`System.out.println(Enrollment.request(db, "ADD", 2, "LIN"));
System.out.println(Enrollment.request(db, "ADD", 2, "LIN"));
System.out.println(Enrollment.request(db, "ADD", 2, "BO"));
System.out.println(Enrollment.request(db, "DROP", 2, "LIN"));
System.out.println(Store.free(db, 2));
db.commit();`
export const storeClass=store
export const engineClass='class Enrollment {\n'+pad(action)+'\n}'

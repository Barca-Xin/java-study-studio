import {J,L,variants} from './shared.js'
import {R} from './academy.js'
const lines=s=>String(s).split('\n').map(l=>l?'    '+l:l).join('\n')
export const connect='DriverManager.getConnection("jdbc:hsqldb:mem:studio", "SA", "")'
export const seedShop=`sql.executeUpdate("CREATE TABLE item (id VARCHAR(12) PRIMARY KEY, qty INT NOT NULL CHECK(qty >= 0))");
sql.executeUpdate("INSERT INTO item VALUES ('B', 5), ('A', 9), ('C', 0)");`
export const seedLog=`sql.executeUpdate("CREATE TABLE hit (seq INT PRIMARY KEY, endpoint VARCHAR(12), ms INT)");
sql.executeUpdate("INSERT INTO hit VALUES (1, 'A', 20), (2, 'B', 8), (3, 'A', 40), (4, 'C', NULL), (5, 'B', 12)");`
export const seedJoin=`sql.executeUpdate("CREATE TABLE course (id INT PRIMARY KEY, title VARCHAR(12) NOT NULL)");
sql.executeUpdate("CREATE TABLE signup (cid INT REFERENCES course(id), learner VARCHAR(10) NOT NULL, PRIMARY KEY(cid, learner))");
sql.executeUpdate("INSERT INTO course VALUES (1, 'Java'), (2, 'SQL'), (3, 'HTTP')");
sql.executeUpdate("INSERT INTO signup VALUES (1, 'LIN'), (1, 'BO'), (2, 'LIN')");`
export function db(body,setup='',members='',peers='',extra=''){
 return J('try (Connection db = '+connect+';\n     Statement sql = db.createStatement()) {\n'+lines([setup,body].filter(Boolean).join('\n'))+'\n}',members,peers,'checked '+extra)
}
export function SQ(title,body,part,setup,cases,help,why,flags=''){
 const [a,b]=variants(part)
 const frame=db('// START\n'+b+'\n// END',setup,'','',flags).replace(/\/\/ START[\s\S]+?\/\/ END/,'__EDIT__')
 return L(title,body,part,cases,help,why,frame,'补全连接中的代码，展开可见建表与初始数据')
}
export function live(title,body,code,setup,want,why,miss,help,input=''){
 return R(title,body,db(code,setup),want,why,miss,help,input)
}
export const printItems=`try (ResultSet rows = sql.executeQuery("SELECT id, qty FROM item ORDER BY id")) {
    while (rows.next()) System.out.println(rows.getString(1) + " " + rows.getInt(2));
}`

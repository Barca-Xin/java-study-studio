import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const base=path.resolve(process.env.STUDIO_ROOT||'dist/JavaLab','app','engine')
const java=process.env.TEST_JAVA||path.join(process.env.JAVA_HOME||path.resolve('.cache/jdk8-73aaa322a40c'),'bin/java.exe')
const cp=base+';'+path.resolve(path.dirname(java),'../lib/tools.jar')+';'+path.join(base,'lib','gson-2.13.2.jar')
const p=spawn(java,['-Duser.language=en','-Duser.country=US','-Dfile.encoding=UTF-8','-Xmx256m','-cp',cp,'IslandEngine'],{windowsHide:true,env:{...process.env,JAVA_HOME:'',PATH:process.env.SystemRoot+'\\System32'}})
p.stderr.pipe(process.stderr)
const lines=createInterface({input:p.stdout})[Symbol.asyncIterator]()
let id=0
async function send(cmd,code,inputs=['']){
 p.stdin.write([++id,cmd,...[code,...inputs].map(s=>Buffer.from(s,'utf8').toString('base64'))].join('\t')+'\n')
 const {value}=await lines.next()
 if(!value)throw Error('No response')
 const res=JSON.parse(value)
 if(res.error)throw Error(res.error)
 assert.equal(res.id,id);return res
}
const tasks=[
 ['jdbc',`import java.sql.*;
public class Main {
    public static void main(String[] args) throws Exception {
        try(Connection c=DriverManager.getConnection("jdbc:hsqldb:mem:studio","SA","");
            Statement s=c.createStatement()){
            s.executeUpdate("CREATE TABLE inventory (id VARCHAR(8) PRIMARY KEY, left_qty INT NOT NULL CHECK (left_qty>=0))");
            s.executeUpdate("INSERT INTO inventory VALUES ('ABC',6), ('茶',7)");
            c.setAutoCommit(false);
            try(PreparedStatement st=c.prepareStatement("UPDATE inventory SET left_qty=left_qty-? WHERE id=?")){
                st.setInt(1,2);
                st.setString(2,"ABC");
                System.out.println(st.executeUpdate());
            }
            c.rollback();
            try(ResultSet rows=s.executeQuery("SELECT SUM(left_qty) FROM inventory")){
                rows.next();
                System.out.println(rows.getLong(1));
            }
        }
    }
}`,'1\n13'],
 ['json',String.raw`import com.google.gson.*;
public class Main {
    public static void main(String[] args){
        JsonObject x=new JsonObject();
        x.addProperty("name","茶");
        x.addProperty("size",5);
        Gson gson=new GsonBuilder().setStrictness(Strictness.STRICT).create();
        JsonObject y=gson.fromJson(x.toString(),JsonObject.class);
        System.out.println(y.get("name").getAsString());
        System.out.println(y.get("size").getAsInt());
    }
}`,'茶\n5'],
 ['reflection',`import java.lang.annotation.*;
import java.lang.reflect.*;
public class Main {
    @Retention(RetentionPolicy.RUNTIME)
    public @interface Point { String value(); }
    @Point("OK") public static String add(){return "run";}
    public static void main(String[] args) throws Exception {
        Method m=Main.class.getMethod("add");
        System.out.println(m.getAnnotation(Point.class).value());
        System.out.println(m.invoke(null));
    }
}`,'OK\nrun']
]
try{
 console.log('Library tests on JDK', (await send('ping','')).version)
 for(const [name,src,want] of tasks){
  const v=await send('test',src,['',''])
  const ok=v.ok&&v.runs.length===2&&v.runs.every(r=>!r.exit&&r.out.trim()===want)
  console.log(name,ok,v.runs?.map(r=>[r.ms,r.steps.length]))
  if(!ok){console.log(v.diagnostics,v.runs?.[0].err?.slice(-1950),v.runs?.[0].out);process.exitCode=1}
 }
 if(fs.existsSync(path.join(base,'classes.list'))){
   const api=(await send('api','')).types
   for(const k of ['PreparedStatement','Connection','JsonParser','Method'])assert.ok(api[k],k)
   console.log('JDBC, JSON and reflection completions OK')
 }
}finally{p.stdin.end()}

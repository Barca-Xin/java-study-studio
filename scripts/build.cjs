const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process')
const tools=path.resolve('node_modules')
const pkg=name=>require(name)
const {buildJdk,libs}=require('./bootstrap.cjs')
const esbuild=pkg('esbuild')
const base=path.resolve('dist/JavaLab'),ui=path.join(base,'app/ui'),engine=path.join(base,'app/engine')
const web=fs.mkdtempSync(path.join(path.dirname(base),'app-source-'))
const read=f=>fs.readFileSync(f,'utf8')
async function build(){
  require('./index-next.cjs')
  require('./oop/index.cjs')
  fs.mkdirSync(web,{recursive:true})
  if(!fs.existsSync(path.join(ui,'electron.exe')))throw Error('请先运行 npm run prepare:app')
  const {Resvg}=pkg('@resvg/resvg-js')
  const pngToIco=(await import('png-to-ico')).default
  const ico=await pngToIco([16,32,48,64,128,256].map(value=>new Resvg(read('assets/studio.svg'),{fitTo:{mode:'width',value}}).render().asPng()))
  fs.writeFileSync(path.join(engine,'studio.ico'),ico)
  if(process.argv.includes('--full')||!fs.existsSync(path.join(base,'Java 研习室.exe'))){
    fs.writeFileSync('dist/icon.rc','1 ICON "JavaLab/app/engine/studio.ico"\n')
    execFileSync('windres.exe',['icon.rc','-O','coff','-o','icon.o'],{cwd:'dist',stdio:'inherit'})
    execFileSync('gcc.exe',['-O2','-static','-municode','-mwindows','-s','-o','dist/JavaLab/Java 研习室.exe','shell/launch.c','dist/icon.o'],{stdio:'inherit'})
    const j8=buildJdk()
    execFileSync(path.join(j8,'bin/javac.exe'),['-encoding','UTF-8','-cp',path.join(j8,'lib/tools.jar'),'-d',engine,'backend/IslandEngine.java','backend/ApiIndex.java','backend/ClassroomSwing.java'],{stdio:'inherit'})
  }
  const hashes=Object.fromEntries(libs.map(x=>[x.name,x.sha]))
  for(const f of [...Object.keys(hashes),'GSON-LICENSE.txt','HSQLDB-LICENSE.txt']){
    const input=path.resolve('assets/lib',f)
    if(hashes[f]&&require('node:crypto').createHash('sha256').update(fs.readFileSync(input)).digest('hex')!==hashes[f])throw Error('课用依赖校验失败 '+f)
    fs.mkdirSync(path.join(engine,'lib'),{recursive:true})
    fs.copyFileSync(input,path.join(engine,'lib',f))
  }
  const types=JSON.parse(read('src/api.json'))
  fs.writeFileSync(path.join(engine,'classes.list'),Object.entries(types).map(([k,v])=>v[0]+'.'+k).concat(['javax.swing.SwingUtilities','javax.swing.JOptionPane','javax.swing.JLabel','javax.swing.JButton','javax.swing.JPanel','javax.swing.JFrame','javax.swing.JDialog','javax.swing.JMenu','javax.swing.JMenuBar','javax.swing.JMenuItem','javax.swing.JTextArea','javax.swing.JTextField','javax.swing.JComponent','java.awt.Color','java.awt.Font','java.awt.Graphics','java.awt.GridLayout','java.awt.FlowLayout','java.awt.BorderLayout','java.awt.image.BufferedImage','java.io.File','java.io.PrintWriter','java.io.FileInputStream','java.io.FileOutputStream','java.io.ObjectOutputStream','java.io.ObjectInputStream','java.io.Serializable','java.lang.Comparable','java.lang.Iterable','java.util.SequencedMap','java.util.SequencedCollection','java.util.SequencedSet','java.lang.ScopedValue','java.lang.Record','java.util.stream.Gatherer','java.util.stream.Gatherers','java.sql.DriverManager','java.sql.Connection','java.sql.PreparedStatement','java.sql.ResultSet','java.sql.Statement','java.sql.SQLException','java.sql.Types','java.sql.SQLIntegrityConstraintViolationException','java.util.ArrayDeque','java.util.Deque','java.util.PriorityQueue','java.util.regex.Pattern','java.util.regex.Matcher','java.net.URI','java.net.URLDecoder','java.net.URLEncoder','java.net.HttpURLConnection','java.lang.reflect.Method','java.io.ByteArrayInputStream','java.io.ByteArrayOutputStream','java.io.DataInputStream','java.io.DataOutputStream','com.google.gson.Gson','com.google.gson.GsonBuilder','com.google.gson.JsonObject','com.google.gson.JsonArray','com.google.gson.JsonParser','com.google.gson.JsonElement','com.google.gson.JsonPrimitive','com.google.gson.Strictness']).join('\n'))
  const meta=await esbuild.build({stdin:{contents:read('src/prelude.js')+'\n'+read('src/classroom.js')+'\n'+read('src/tutor.js')+'\n'+read('src/revision.js')+'\n'+read('src/deep-reader.js')+'\n'+read('src/mentor.js')+'\n'+read('src/lab-studio.js')+'\n'+read('src/learning-plan.js')+'\n'+read('src/edition.js')+'\n'+read('src/reader-track.js')+'\n'+read('src/visual-oop.js')+'\n'+read('src/main.js'),resolveDir:path.resolve('src'),sourcefile:'studio.js'},bundle:true,nodePaths:[tools],minify:true,target:'chrome130',define:{'process.env.NODE_ENV':'"production"','process.env.PRETTIER_DEBUG':'"false"','process.env':'{}'},outfile:path.join(web,'main.js'),platform:'browser',metafile:true,legalComments:'eof'})
  fs.writeFileSync(path.join(web,'main.css'),read('src/main.css')+'\n'+read('src/extra.css')+'\n'+read('src/course.css')+'\n'+read('src/tutor.css')+'\n'+read('src/revision.css')+'\n'+read('src/mentor.css')+'\n'+read('src/deep-reader.css')+'\n'+read('src/textbook.css'))
  fs.copyFileSync('src/index.html',path.join(web,'index.html'))
  fs.copyFileSync('assets/course-cover.png',path.join(web,'course-cover.png'))
  fs.copyFileSync('assets/studio.svg',path.join(web,'studio.svg'))
  for(const f of ['main.cjs','preload.cjs','mentor.cjs','discovery.cjs','export.cjs','VerifyExamples.java','package.json'])fs.copyFileSync('shell/'+f,path.join(web,f))
  fs.cpSync('shell/http-kit',path.join(web,'http-kit'),{recursive:true})
  const packages=new Set()
  for(const file of Object.keys(meta.metafile.inputs)){
    const name=file.split('node_modules/').pop()
    if(!file.includes('node_modules/'))continue
    const mod=name.split('/').slice(0,name.startsWith('@')?2:1).join('/')
    packages.add(mod)
  }
  let text=''
  for(const name of [...packages].sort()){
    const dir=path.join(tools,name)
    if(!fs.existsSync(dir))continue
    const file=fs.readdirSync(dir).find(f=>/^licen[sc]e(\.|$)/i.test(f))
    const data=JSON.parse(read(path.join(dir,'package.json')))
    const notice=fs.readdirSync(dir).find(f=>/^notice(\.|$)/i.test(f))
    text+=name+' '+data.version+'  '+data.license+'\n'+(file?read(path.join(dir,file)):data.homepage||'')+'\n'+(notice?read(path.join(dir,notice))+'\n':'')+'\n'
  }
  fs.writeFileSync(path.join(engine,'THIRD-PARTY.txt'),text)
  const asar=await import('@electron/asar')
  await asar.createPackage(web,path.join(ui,'resources/app.asar'))
  if(!process.env.KEEP_WEB_STAGE)fs.rmSync(web,{recursive:true,force:true,maxRetries:2})
  console.log('Built',base,fs.statSync(path.join(ui,'resources/app.asar')).size)
}
build().catch(e=>{console.error(e);process.exit(1)})

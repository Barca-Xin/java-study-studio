'use strict'
const {app,BrowserWindow,ipcMain,dialog,Menu,session,clipboard}=require('electron')
const path=require('node:path'),fs=require('node:fs'),os=require('node:os'),rl=require('node:readline')
const {spawn}=require('node:child_process')
const {pathToFileURL}=require('node:url')
const UI=path.join(__dirname,'index.html')
const BASE=path.resolve(process.resourcesPath,'..','..')
const {scan,inspect}=require('./discovery.cjs')
let registry=[],JDK='',verified=null
const ENGINE=path.join(BASE,'engine')
let java=JDK?path.join(JDK,'bin','java.exe'):'',javac=JDK?path.join(JDK,'bin','javac.exe'):''
const env={SystemRoot:process.env.SystemRoot,windir:process.env.windir,TEMP:os.tmpdir(),TMP:os.tmpdir(),PATH:path.join(JDK||'','bin')+';'+path.join(process.env.SystemRoot,'System32'),JAVA_HOME:JDK}
const runOpts={cwd:os.tmpdir(),windowsHide:true,env,shell:false}
let win,worker,id=0,queued=0,advancedJob
const pending=new Map()
const testSession=app.commandLine.hasSwitch('studio-test')
const profile=path.join(app.getPath('appData'),'JavaStudyStudioOSS',app.commandLine.hasSwitch('studio-test')?'test':'learner')
app.setPath('userData',profile)
app.setAppUserModelId('Studio.JavaStudyStudio.Community')
app.commandLine.appendSwitch('disable-background-networking')
app.commandLine.appendSwitch('disable-component-update')
app.commandLine.appendSwitch('disable-features','Translate,MediaRouter')
const single=app.requestSingleInstanceLock()
if(!single)app.quit()
function stopWorker(msg,kill=true){
  let p=worker;worker=null
  for(const job of pending.values()){clearTimeout(job.timeout);job.resolve({error:msg})}
  pending.clear()
  if(p&&p.exitCode===null){
    p.stdin.end()
    if(kill)killTree(p)
  }
}
function killTree(p){
  if(!p?.pid||p.exitCode!==null)return
  const t=spawn(path.join(env.SystemRoot,'System32','taskkill.exe'),['/pid',String(p.pid),'/T','/F'],{...runOpts,stdio:'ignore'})
  t.on('error',()=>{try{p.kill()}catch{}})
}
function startWorker(){
  if(worker)return
  if(!fs.existsSync(java)||!fs.existsSync(path.join(ENGINE,'IslandEngine.class')))throw new Error('未检测到可用的 JDK 8 或更高版本。请点击右上角的 JDK 按钮选择已有的 JDK 目录。')
  const p=worker=spawn(java,['-Xmx256m','-Duser.language=en','-Duser.country=US','-Dfile.encoding=UTF-8','-Dstdout.encoding=UTF-8','-Dstderr.encoding=UTF-8','-cp',ENGINE+path.delimiter+path.join(JDK,'lib','tools.jar')+path.delimiter+path.join(ENGINE,'lib','gson-2.13.2.jar'),'IslandEngine'],runOpts)
  let err=''
  p.stdin.on('error',()=>{})
  p.stderr.on('data',b=>{err=(err+b.toString()).slice(-640)})
  p.on('error',e=>{if(p===worker)stopWorker('启动 JDK 失败。'+e.message,false)})
  p.on('exit',()=>{if(p===worker)stopWorker('编译进程已退出，请重试。'+err,false)})
  rl.createInterface({input:p.stdout}).on('line',line=>{
    if(p!==worker)return
    try{
      const resp=JSON.parse(line),job=pending.get(resp.id)
      if(job){pending.delete(resp.id);clearTimeout(job.timeout);job.resolve(resp)}
    }catch{stopWorker('未能读取编译器结果，请重试。')}
  })
}
function request(cmd,src='',inputs=[]){
  if(!['api','ping','check','trace','test','run','persist'].includes(cmd)||typeof src!=='string'||!Array.isArray(inputs)||inputs.length>8||inputs.some(x=>typeof x!=='string'||x.length>24000))return {error:'输入数据无效或超过 24000 个字符。'}
  if(src.length>64000)return {error:'练习代码最多支持 64000 个字符。'}
  if(pending.size>4)return {error:'有任务正在运行，请稍后重试。'}
  try{startWorker()}catch(e){return {error:String(e.message)}}
  return new Promise(resolve=>{
    const n=++id
    const timeout=setTimeout(()=>stopWorker('编译或回放用时过长，已停止。请检查循环和输入。'),24000)
    pending.set(n,{resolve,timeout})
    worker.stdin.write([n,cmd,...[src,...inputs].map(s=>Buffer.from(s,'utf8').toString('base64'))].join('\t')+'\n')
  })
}
function handle(name,fn){
  ipcMain.handle('lab:'+name,async(ev,...args)=>{
    if(!win||ev.sender!==win.webContents||ev.senderFrame!==win.webContents.mainFrame||ev.senderFrame.url!==pathToFileURL(UI).href)throw Error('Invalid window')
    try{return await fn(...args)}catch(e){return {error:e.message}}
  })
}
const mentor=require('./mentor.cjs').makeMentor({profile,safeStorage:require('electron').safeStorage,streamText:chunk=>{
  if(win&&!win.isDestroyed()&&win.webContents.getURL()===pathToFileURL(UI).href)win.webContents.send('lab:mentorText',chunk)
}})
handle('mentor',mentor.handle)
let swingExample
handle('swingExample',async()=>{
  if(!verified||!java)return {error:'请先在右上角选择完整的 JDK。'}
  if(swingExample&&swingExample.exitCode===null)return {error:'实验窗口已经打开。请从任务栏切换到它。'}
  const args=['-Dfile.encoding=UTF-8','-Dstdout.encoding=UTF-8','-cp',ENGINE,'ClassroomSwing']
  if(testSession)args.push('--check')
  return new Promise(resolve=>{
    const sample=swingExample=spawn(java,args,{...runOpts,stdio:['ignore','pipe','pipe']})
    let error='',out=''
    sample.stdout.on('data',b=>{out=(out+b.toString('utf8')).slice(-300)})
    sample.stderr.on('data',b=>{error=(error+b.toString('utf8')).slice(-350)})
    sample.once('error',e=>{if(swingExample===sample)swingExample=null;resolve({error:'启动图形实验失败。'+e.message})})
    sample.once('close',code=>{
      if(swingExample===sample)swingExample=null
      resolve(code===0?{ok:true,check:out}:{error:'图形实验没有成功启动。'+error})
    })
    if(!testSession)sample.once('spawn',()=>setTimeout(()=>{if(sample.exitCode===null)resolve({ok:true})},650))
  })
})
handle('refreshCourse',()=>{setImmediate(()=>{if(win&&!win.isDestroyed())win.webContents.reload()});return true})
function selectHome(dir){
  stopWorker('更换 JDK',false)
  JDK=dir;java=dir?path.join(dir,'bin','java.exe'):'';javac=dir?path.join(dir,'bin','javac.exe'):''
  env.JAVA_HOME=dir;env.PATH=path.join(dir,'bin')+';'+path.join(env.SystemRoot,'System32')
  verified=null
}
async function activate(entry,save=false){
  if(!entry)return {error:'请选择包含 bin、javac 和 release 的完整 JDK 8 或更高版本。'}
  const old=verified
  selectHome(entry.dir)
  const result=await request('ping')
  if(!result.ready){
    selectHome(old?.dir||'')
    verified=old
    entry.problem=result.error||'试编译失败'
    return {error:entry.problem}
  }
  verified={...entry,version:result.version,vendor:result.vendor,major:result.major}
  Object.assign(entry,verified);delete entry.problem
  if(save){
    fs.mkdirSync(profile,{recursive:true})
    fs.writeFileSync(path.join(profile,'selected-jdk.txt'),entry.dir)
  }
  return {...verified,ready:true}
}
handle('init',async()=>{
  if(verified)return {...verified,ready:true}
  registry=scan(profile)
  for(const entry of registry){
    const v=await activate(entry)
    if(v.ready)return v
  }
  return {error:registry.length?'检测到了 JDK，但未能通过启动验证。点击右上角检查或切换。':'没有找到 JDK。点击右上角选择机器上已有的 JDK 目录。'}
})
handle('versions',async(refresh=false)=>{
  if(refresh)registry=scan(profile)
  return {list:registry,current:verified}
})
handle('pick',async(index)=>{
  if(advancedJob||pending.size)return {error:'请等当前任务结束后再切换。'}
  let item
  if(Number.isInteger(index)&&index>=0)item=registry[index]
  else {
    const res=await dialog.showOpenDialog(win,{title:'选择 JDK 根目录或 bin 目录',properties:['openDirectory']})
    if(res.canceled)return null
    item=inspect(res.filePaths[0],'手动选择')
    if(item&&!registry.some(x=>x.dir.toLowerCase()===item.dir.toLowerCase()))registry.push(item)
  }
  return activate(item,true)
})
handle('run',request)
handle('stop',()=>{stopWorker('已停止运行。');if(advancedJob)killTree(advancedJob);return true})
handle('materials',async type=>{
  const name=type==='workshop'?'工程实验':type==='extended'?'项目实战手册.html':'学习与项目手册.html'
  const target=path.join(BASE,'..',name)
  if(!fs.existsSync(target))throw new Error('未找到'+name+'。请确认已完整解压，且文件与主程序放在一起。')
  const problem=await require('electron').shell.openPath(target)
  if(problem)throw Error(problem)
  return true
})
handle('project',async data=>{
  const exp=require('./export.cjs')
  exp.material(data)
  const answer=await dialog.showOpenDialog(win,{title:'选择存放位置，将新建独立项目目录',properties:['openDirectory','createDirectory']})
  if(answer.canceled)return null
  return {folder:exp.saveNew(answer.filePaths[0],data)}
})
handle('save',async(src,name)=>{
  if(typeof src!=='string'||Buffer.byteLength(src,'utf8')>12000000)throw Error('记录过大，请分开保存。')
  const res=await dialog.showSaveDialog(win,{title:'保存 Java 源文件',defaultPath:name==='练习记录.json'?name:'Main.java',filters:name==='练习记录.json'?[{name:'学习记录',extensions:['json']}]:[{name:'Java 源文件',extensions:['java']}]})
  if(res.canceled)return false
  await fs.promises.writeFile(res.filePath,src,'utf8');return true
})
handle('open',async(type)=>{
  const ext=type==='json'?'json':'java'
  const r=await dialog.showOpenDialog(win,{title:ext==='json'?'导入学习记录':'打开 Java 代码',properties:['openFile'],filters:[{name:ext.toUpperCase(),extensions:[ext]}]})
  if(r.canceled)return null
  const f=r.filePaths[0]
  if(path.extname(f).toLowerCase()!=='.'+ext||(await fs.promises.stat(f)).size>(ext==='java'?256000:12000000))throw Error('请选择合适的文件。')
  return (await fs.promises.readFile(f,'utf8')).replace(/^\uFEFF/,'')
})
handle('folder',async()=>{
  const res=await dialog.showOpenDialog(win,{title:'选择编译工作目录',properties:['openDirectory','createDirectory']})
  return res.canceled?null:res.filePaths[0]
})
handle('javac',async(src,raw,cwd,addMain)=>{
  if(advancedJob)return {error:'上一次编译尚未结束。'}
  if(typeof src!=='string'||src.length>64000||typeof raw!=='string'||raw.length>8000)throw Error('参数过长')
  const opts=raw.match(/(?:[^\s"]+|"[^"]*")+/g)?.map(s=>s.replaceAll('"',''))||[]
  if((raw.match(/"/g)||[]).length%2)throw Error('请补齐双引号。')
  const dir=await fs.promises.mkdtemp(path.join(os.tmpdir(),'java-lab-cli-'))
  try{
    if(addMain){
      for(const [name,body] of require('./export.cjs').split(src)){
        const file=path.join(dir,name)
        await fs.promises.writeFile(file,body,'utf8')
        opts.push(file)
      }
    }
    if(cwd&&(!path.isAbsolute(cwd)||!fs.statSync(cwd).isDirectory()))throw Error('请重新选择工作目录。')
    return await new Promise(resolve=>{
      let stdout='',stderr='',cut=false
      const p=advancedJob=spawn(javac,['-J-Dfile.encoding=UTF-8','-J-Dstdout.encoding=UTF-8','-J-Dstderr.encoding=UTF-8','-J-Duser.language=en',...opts],{...runOpts,cwd:cwd||dir})
      const timer=setTimeout(()=>{cut=true;killTree(p)},20000)
      p.stdin.end()
      p.stdout.setEncoding('utf8');p.stderr.setEncoding('utf8')
      p.stdout.on('data',d=>{stdout=(stdout+d).slice(0,64000)})
      p.stderr.on('data',d=>{stderr=(stderr+d).slice(0,64000)})
      p.on('error',e=>{stderr=e.message})
      p.on('close',exit=>{clearTimeout(timer);advancedJob=null;resolve({exit,text:(cut?'编译超时，已停止。\n':'')+(stdout+stderr).replaceAll(dir+path.sep,'')})})
    })
  }finally{fs.promises.rm(dir,{force:true,recursive:true,maxRetries:2}).catch(()=>{})}
})
function create(){
  Menu.setApplicationMenu(null)
  const {width,height}=require('electron').screen.getPrimaryDisplay().workAreaSize
  win=new BrowserWindow({title:'Java 研习室',width:Math.min(1530,width),height:Math.min(975,height),minWidth:880,minHeight:600,show:false,backgroundColor:'#f3f6f8',autoHideMenuBar:true,icon:path.join(BASE,'engine','studio.ico'),webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,webSecurity:true,spellcheck:false,offscreen:testSession,backgroundThrottling:!testSession}})
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  win.webContents.on('will-navigate',e=>e.preventDefault())
  win.webContents.on('will-attach-webview',e=>e.preventDefault())
  win.webContents.on('context-menu',(_,p)=>{
    if(!p.isEditable&&!p.selectionText)return
    const template=[{label:'剪切',role:'cut',enabled:p.editFlags.canCut},{label:'复制',role:'copy',enabled:p.editFlags.canCopy},{label:'粘贴',role:'paste',enabled:p.isEditable},{type:'separator'},{label:'全选',role:'selectAll'}]
    Menu.buildFromTemplate(template).popup({window:win})
  })
  win.once('ready-to-show',()=>{if(!testSession){if(width<1450||height<880)win.maximize();win.show()}})
  win.on('closed',()=>{win=null})
  win.loadFile(UI)
}
if(single){
  app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.show();win.focus()}})
  app.whenReady().then(()=>{
    session.defaultSession.setPermissionRequestHandler((c,p,cb)=>cb(false))
    session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','ws://*/*','wss://*/*']},(d,cb)=>cb({cancel:true}))
    create()
  })
  app.on('window-all-closed',()=>app.quit())
  app.on('before-quit',()=>{mentor.abort();stopWorker('关闭应用',pending.size>0);if(advancedJob)killTree(advancedJob)})
}

const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const pw=require('playwright-core')
fs.mkdirSync('preview/oop',{recursive:true})
const root=path.resolve(process.env.STUDIO_ROOT||'dist/JavaLab')
const exe=path.join(root,'app/ui/electron.exe')
async function testWindow(fn,clean=true){
  const app=await pw._electron.launch({executablePath:exe,args:['--studio-test'],timeout:17000,env:{...process.env,ELECTRON_RUN_AS_NODE:undefined}})
  const errors=[]
  try{
    const page=await app.firstWindow({timeout:15000})
    page.on('pageerror',e=>{console.log('PAGEERROR',e.message,e.stack?.slice(0,600));errors.push(e.message)})
    page.on('console',log=>{if(log.type()==='error')console.log('CONSOLE',log.text().slice(0,500))})
    page.setDefaultTimeout(9000)
    if(clean){
      await page.evaluate(()=>localStorage.clear())
      await page.reload()
    }
    await page.waitForTimeout(1300)
    await fn(page,app)
    assert.deepEqual(errors,[])
  }finally{await app.close()}
}
module.exports={testWindow}
if(require.main===module)testWindow(async (p,app)=>{
  await p.waitForTimeout(2700)
  console.log((await p.locator('body').innerText()).slice(0,1000))
  console.log('env',await p.evaluate(()=>[location.href,typeof window.studio,innerWidth,innerHeight,window.devicePixelRatio]))
  await p.screenshot({path:'preview/start.png',scale:'css'})
  if(await p.locator('.cm-editor').count()){
    await p.locator('[data-do=catalog]').first().click()
    await p.screenshot({path:'preview/catalog.png',scale:'css'})
    await p.locator('[data-course="0"]').click()
    await p.waitForTimeout(700)
    await p.screenshot({path:'preview/lesson.png',scale:'css'})
  }
}).catch(e=>{console.error(e);process.exitCode=1})

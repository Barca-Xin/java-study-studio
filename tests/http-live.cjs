const {chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{spawn}=require('node:child_process'),{once}=require('node:events'),{createInterface}=require('node:readline')
const {setTimeout:pause}=require('node:timers/promises')
const cwd=path.resolve(process.argv[2]||'dist/JavaLab/工程实验/09-本机预约接口/参考实现')
const root=process.env.TEST_JAVA||path.join(process.env.JAVA_HOME||path.resolve('.cache/jdk8-73aaa322a40c'),'bin/java.exe')
async function run(){
 const srv=spawn(root,['-Dfile.encoding=UTF-8','-Dstdout.encoding=UTF-8','-cp','out;http-out;lib/*','LocalServer'],{cwd,windowsHide:true,stdio:['pipe','pipe','inherit']})
 const lines=createInterface({input:srv.stdout})
 let browser
 try{
  let address
  const timeout=setTimeout(()=>{if(srv.exitCode===null)srv.kill()},75000)
  timeout.unref()
  for await(const line of lines){
     if(line.startsWith('http://127.0.0.1:')){address=line;break}
  }
  assert.match(address,/^http:\/\/127\.0\.0\.1:\d+\/$/)
  browser=await chromium.launch({channel:'msedge',headless:true})
  const p=await browser.newPage({viewport:{width:1440,height:1024}})
  p.setDefaultTimeout(5500)
  const errors=[]
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('request',req=>{if(!req.url().startsWith(address))errors.push(req.url())})
  p.on('response',async res=>{if(res.status()===204)console.log('204 headers',res.headers())})
  await p.goto(address)
  await p.waitForSelector('#s1 strong:text("空闲")')
  for(const [i,c] of [200,201,409,400,204,404,405].entries()){
    if(i)await p.locator('#next').click()
    await p.locator('#send').click()
    await p.waitForFunction(()=>document.querySelector('#send').disabled===false)
    assert.ok((await p.locator('#status').innerText()).startsWith(String(c)))
    assert.equal(await p.locator('#s1 strong').innerText(),[1,2,3].includes(i)?'已预约':'空闲')
    assert.equal(await p.locator('#s2 strong').innerText(),'空闲')
    if(i===2)await p.screenshot({path:'preview/local-api.png',fullPage:true})
    console.log('Step',i+1,'ok',c)
  }
  await p.selectOption('#path','/slots/9')
  await p.click('#send');await p.waitForFunction(()=>document.querySelector('#send').disabled===false)
  assert.match(await p.locator('#status').innerText(),/^404/)
  await p.setViewportSize({width:830,height:700})
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.click('#history button:last-child')
  assert.equal(await p.locator('#verb').inputValue(),'GET')
  await p.click('#clear');assert.equal(await p.locator('#history button').count(),0)
  assert.deepEqual(errors,[])
  console.log('PASS loopback UI, workflow, state, 405→404, history restore, narrow width')
 }finally{
  if(browser)await browser.close()
  if(srv.exitCode==null){
    srv.stdin.end('\n')
    const ended=await Promise.race([once(srv,'exit').then(()=>true),pause(5000,false,{ref:false})])
    if(!ended)srv.kill()
  }
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})

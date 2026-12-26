const {setTimeout:pause}=require('node:timers/promises')
const fs=require('node:fs')
function helper(page,app){
 const go=sel=>page.locator(sel).first().evaluate(el=>el.click())
 const act=k=>go('[data-do="'+k+'"]:visible')
 const ai=k=>go('[data-ai="'+k+'"]:visible')
 const txt=s=>page.locator(s).first().innerText()
 const wait=(s,w,timeout=14000)=>page.waitForFunction(([s,w])=>document.querySelector(s)?.innerText.includes(w),[s,w],{timeout})
 const put=async s=>{await page.locator('.cm-content').focus();await page.keyboard.press('Control+a');await page.keyboard.insertText(s);await pause(100)}
 const snap=async f=>{
   await pause(480)
   const url=await app.evaluate(async ({BrowserWindow})=>{
     const win=BrowserWindow.getAllWindows()[0]
     const shot=await win.webContents.capturePage(undefined,{stayHidden:true})
     return shot.toDataURL()
   })
   if(url.length<2000)throw Error('No capture '+f)
   fs.writeFileSync('preview/'+f+'.png',Buffer.from(url.split(',')[1],'base64'))
 }
 const size=async(w,h)=>{await app.evaluate(({BrowserWindow},wh)=>BrowserWindow.getAllWindows()[0].setContentSize(...wh),[w,h]);await pause(300)}
 const connect=async(base,secret='',remember=false,model='local-classroom',json=true)=>{
   await ai('config')
   await page.selectOption('#aiProvider','compatible')
   await page.fill('#aiBase',base);await page.fill('#aiModel',model)
   await page.fill('#aiKey',secret)
   async function tick(sel,val){
     await page.locator(sel).evaluate((e,v)=>{if(e.checked!==v)e.click()},val)
   }
   await tick('#aiRemember',remember);await tick('#aiJSON',json)
   await ai('probe')
   await wait('#aiConfigStatus','连接正常',45000).catch(async err=>{console.error('probe purpose',await txt('#aiConfigStatus'));throw err})
   await ai('apply')
   await page.waitForSelector('#aiSend',{timeout:8000})
 }
 const send=async(prompt,timeout=24000)=>{
   if(prompt!=null)await page.fill('#aiQuestion',prompt)
   await go('#aiSend')
   await pause(180)
   await page.waitForSelector('#aiSend',{timeout})
 }
 const forget=async()=>{await ai('config');await ai('forget');await ai('forget');await page.waitForSelector('#modal',{state:'hidden'})}
 return {go,act,ai,txt,wait,put,snap,size,connect,send,forget,pause}
}
module.exports={helper}

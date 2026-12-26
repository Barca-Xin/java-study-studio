const {testWindow}=require('../window.cjs')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
testWindow(async(p,app)=>{
 const {catalog,books}=await import('../../src/oop/index.js')
 const dir=path.resolve(process.env.STUDIO_ROOT||'dist/JavaLab')
 const ready=app.waitForEvent('window')
 await app.evaluate(({BrowserWindow},file)=>{
    const m=new BrowserWindow({show:false,width:1370,height:900,webPreferences:{sandbox:true,contextIsolation:true,backgroundThrottling:false}})
    return m.loadFile(file)
 },path.join(dir,'学习与项目手册.html'))
 const guide=await ready
 const errors=[]
 guide.on('pageerror',e=>errors.push(e.message))
 await guide.waitForSelector('#book')
 const img=await app.evaluate(async({BrowserWindow})=>(await BrowserWindow.getAllWindows().find(w=>w.getTitle().includes('基础精讲手册')).webContents.capturePage(undefined,{stayHidden:true})).toDataURL())
 fs.writeFileSync('preview/oop/manual.png',Buffer.from(img.split(',')[1],'base64'))
 assert.equal(await guide.locator('.lesson').count(),87)
 assert.equal(await guide.locator('.term').count(),286)
 const pages=await guide.evaluate(books=>{
   const result=[]
   for(const [i,book] of books.entries()){
     const menu=document.getElementById('book')
     menu.value=String(i);menu.dispatchEvent(new Event('change'))
     for(let j=1;j<=book.lessons.length;j++){
       document.getElementById('sectionnum').value=j
       document.getElementById('locate').click()
       result.push(location.hash)
     }
   }
   return result
 },books)
 assert.deepEqual(pages,catalog.map(c=>'#lesson-'+c.id))
 await guide.fill('#term','2.8')
 assert.equal(await guide.locator('.lesson:not([hidden])').count(),1)
 await guide.fill('#term','instanceof')
 assert.ok(await guide.locator('.lesson:not([hidden])').count()>2)
 const links=await guide.locator('a').evaluateAll(els=>els.map(el=>el.getAttribute('href')))
 for(const l of links)if(!l.startsWith('#')&&!l.startsWith('https://'))assert.ok(fs.existsSync(path.join(dir,l)),l)
 assert.deepEqual(errors,[])
 console.log('PASS all',pages.length,'lesson links, 87 lessons, 286 terms, offline lookup and',links.length,'references')
}).catch(e=>{console.error(e);process.exitCode=1})

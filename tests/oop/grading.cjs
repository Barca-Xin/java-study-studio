const {testWindow}=require('../window.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs')
testWindow(async(p,app)=>{
 const {course,books}=await import('../../src/oop/index.js')
 const {challenges}=await import('../../src/oop/challenges.js')
 const {go,act,snap,size,put,txt,wait,pause}=require('../ai-tools.cjs').helper(p,app)
 const screen=to=>p.waitForSelector('body[data-screen="'+to+'"]')
 const stage=async n=>{await go('[data-stage="'+n+'"]');await screen(['read','example','exercise','review'][n])}
 const expand=async()=>{if(await p.locator('#home .unitlist').count()<10)await act('openAll')}
 await p.waitForFunction(()=>document.querySelector('#environment').innerText.includes('JDK '))
 await size(1360,805)
 await snap('oop/cover')
 const clickCase=async (q,code,yes=true)=>{
   await put(code);await go('#submit')
   try{
     await p.waitForFunction(()=>document.querySelector('#summary')?.innerText.includes('组通过')||document.querySelector('#summary')?.innerText.includes('编译错误'),null,{timeout:47000})
     if(yes){await wait('#bottom','全部测试通过',9000);assert.match(await txt('#summary'),new RegExp(q.cases.length+' / '+q.cases.length))}
     else assert.doesNotMatch(await txt('#bottom'),/全部测试通过/)
   }catch(e){console.log('failed submit',q.id,await txt('#bottom'),await txt('#summary'));throw e}
 }
 try{
   const from=+(process.env.COURSE_FROM||0),end=+(process.env.COURSE_END||87)
   for(let i=from;i<end;i++){
      const q=course[i]
      console.log('OPEN',q.id,q.title)
      await expand();await go('#home [data-course="'+i+'"]');await screen('read')
      await stage(1);await go('#lesson [data-choice="'+q.predict[2]+'"]');await wait('#lesson','答对了')
      if(['1.1','2.8','7.4','9.1','9.2','9.4','9.6','10.2','10.3','10.4','10.5','10.6'].includes(q.id)){
        await go('#run');await wait('#bottom','运行结束',30000)
        if(q.id==='9.1')assert.match(await txt('#bottom'),/诊断单独输出/)
        if(q.id==='9.2'||q.id==='9.4'||q.id.startsWith('10.')){
          await act('viewArtifact')
          if(q.id.startsWith('10.'))assert.ok(await p.locator('#modal img').evaluate(img=>img.naturalWidth>0))
          await snap('oop/actual-'+q.id);await act('close')
        }
      }
      await stage(2)
      if(q.id==='9.2'){
        await clickCase(q,q.answer.replace('mydata.txt','wrong.txt'),false)
        assert.match(await txt('#bottom'),/mydata.txt|文件仍需检查/)
      }
      if(q.id==='10.4'){
        await clickCase(q,q.answer.replace('g.fillRect(x, y, 80, 45);','g.fillRect(x, y, 80, 45);\\n        g.setColor(Color.BLUE); g.fillRect(0,0,1,1);'.replace('\\n','\n')),false)
        assert.match(await txt('#bottom'),/第一个不同的像素/)
        await snap('oop/draw-mismatch')
      }
      await clickCase(q,q.answer)
      if(q.id==='2.8'||q.id==='1.1'||q.id==='10.4')await snap('oop/pass-'+q.id)
      await go('#bottom [data-do=quiz]');await screen('review');await go('#reader [data-choice="'+q.review[2]+'"]')
      await wait('#reader','答对了');await act('home')
      console.log('PASS',i+1,q.id,q.cases.length)
   }
   if(!from&&end===course.length){
     await wait('#home','主线 79 / 79 节');await wait('#home','选学 8 / 8 节');await snap('oop/complete')
   }
   if(end===course.length)for(const [i,q] of challenges.entries()){
      await go('#home [data-hub=challenge]')
      if(!i)await snap('oop/challenges')
      await go('#modal [data-challenge="'+i+'"]');await screen('exercise')
      await clickCase(q,q.answer)
      console.log('CHALLENGE',q.id,'PASS',q.cases.length)
      await act('home')
   }
   if(end===course.length)await wait('#home','挑战已通过 10 / 10')
   console.log('PASS all tested editor submissions and review answers',from,end)
 }catch(e){await snap('oop/grade-problem');throw e}
}).catch(e=>{console.error(e);process.exitCode=1})

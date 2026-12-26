const {testWindow}=require('../window.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs')
testWindow(async(p,app)=>{
 const {units}=await import('../../src/oop/index.js')
 const click=k=>p.locator(k).first().evaluate(el=>el.click())
 const act=k=>click('[data-do="'+k+'"]:visible')
 const {snap}=require('../ai-tools.cjs').helper(p,app)
 const shot=async f=>{if(process.env.GUIDE_SHOTS)await snap('oop/guide-'+f)}
 const scrollToBottom=async()=>p.locator('#guideScroll').evaluate(e=>e.scrollTop=e.scrollHeight)
 const positives=async()=>p.waitForSelector('#microFeedback .positive',{timeout:30000})
 await p.waitForFunction(()=>document.querySelector('#environment').innerText.includes('JDK '))
 await shot('home-v3',true)
 await act('openAll')
 let count=0
 for(let i=Number(process.env.COURSE_FROM||0);i<Math.min(units.length,Number(process.env.COURSE_END||999));i++){
   await click('#home [data-course="'+i+'"]')
   await p.waitForSelector('#guideScroll')
   if(i===0)await shot('guided',true)
   const t=units[i]
   if(t.words?.length){
     await act('words')
     assert.ok((await p.locator('#lexResults').innerText()).includes(t.words[0][0]))
     if(i===0){await p.fill('#lexFilter','语句');assert.ok((await p.locator('#lexResults').innerText()).includes('语句'));await shot('words')}
     await act('close')
   }
   for(let j=0;j<t.steps.length;j++){
     const item=t.steps[j]
     if(j===0)console.log('start',i+1)
     const title=await p.locator('.guide-head h1').innerText()
     assert.equal(title,item.title)
     if(i===0&&j===0){
       await click('[data-slide="1"]');await click('[data-slide="2"]')
       await act('faq');await act('close')
     }
     if(i===0&&j===3)await shot('code-guided')
     if(i===10&&j===1)await shot('sum-table')
     if(i===14&&j===0||i===27&&j===3||i===34&&j===3||i===49&&j===1||i===61&&j===2)await shot('chapter-'+i+'-'+j,true)
     if(item.type==='choose'){
       const wrong=item.answers.findIndex(s=>!s.ok),right=item.answers.findIndex(s=>s.ok)
       await click('[data-guidechoice="'+wrong+'"]')
       assert.ok((await p.locator('#microFeedback').innerText()).includes(item.answers[wrong].why.replaceAll('~','')))
       if(!i&&!j){
         await act('simpler')
         await scrollToBottom()
         await shot('guided-help',true)
       }
       await act('againStep')
       await click('[data-guidechoice="'+right+'"]')
     }else if(item.type==='write'){
       await p.fill('#studentValue',item.want);await act('judgeValue')
     }else{
       if(i===0&&j===2){
         await act('runLab');await p.waitForSelector('#microFeedback .repair');await scrollToBottom();await shot('guided-error',true)
         await act('focusLab');await act('simpler')
       }
       await p.fill('#studentCode',item.solution);await act('runLab')
     }
     try{await positives()}catch(e){console.log('failed',i,j,item,await p.locator('#microFeedback').innerText());throw e}
     if(i===0&&j===2){await scrollToBottom();await shot('guided-pass',true)}
     if(item.live){
        await act('deepRun')
        await p.waitForSelector('#deepResult .depth-trace',{timeout:30000}).catch(async e=>{console.error('Demo error',i,j,await p.locator('#deepResult').innerText());throw e})
        const result=await p.locator('#deepResult .pair pre').last().innerText()
        assert.equal(result.trimEnd(),item.want)
        if(!await p.locator('[data-do=deepNext]').isDisabled()){
           await act('deepNext');await act('deepBack')
        }
        if([0,4,12,15,22,31,55,61,68,76,80,81,82,83,84,85,86].includes(i)){
           await p.locator('#deepResult').evaluate(el=>el.scrollIntoView({block:'center'}));await shot('demo-'+i)
        }
        await act('deepRun')
     }
     const scroll=await p.locator('#guideScroll').evaluate(e=>e.scrollWidth-e.clientWidth)
     assert.ok(scroll<6,'overflow '+i+' '+j+' '+scroll)
     count++
     await act('stepNext')
   }
   await p.fill('#reflection','第 '+(i+1)+' 节的回顾。')
   await act('seeModel');await click('[data-rating="0"]')
   if(!i)await shot('reflection')
   await act('example')
   await p.waitForSelector('#editor .cm-content')
   await click('[data-stage="0"]')
   assert.equal(await p.locator('#reflection').inputValue(),'第 '+(i+1)+' 节的回顾。')
   await act('home')
   console.log('unit',i+1,'checked',count)
 }
 await p.reload()
 await act('begin')
 assert.equal(await p.locator('#reflection').inputValue(),'第 '+Math.min(units.length,Number(process.env.COURSE_END||999))+' 节的回顾。')
 console.log('PASS',count,'steps. Exercises, hints, answers, lab failures and saved reflections')
}).catch(e=>{console.error(e);process.exitCode=1})

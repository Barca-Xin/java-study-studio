const {testWindow}=require('../window.cjs'),{helper}=require('../ai-tools.cjs')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
async function main(){
 const {units,course}=await import('../../src/oop/index.js'),{scaffold}=await import('../../src/guide-model.js')
 const code=fs.readFileSync('src/lab-studio.js','utf8')
 const fn=new Function('scaffold',code.substring(code.indexOf('function fragmentFrom('),code.indexOf('function fullLesson('))+'\nreturn fragmentFrom')(scaffold)
 const positions=[]
 let labs=0,lives=0
 for(const [i,t] of units.entries()){
   for(const [j,s] of t.steps.entries()){
     if(s.type!=='lab'&&!s.live)continue
     if(s.type==='lab'){
       const full=scaffold(s.solution,s).source
       const value=fn(full,s,s.initial)
       assert.ok(value!==null&&scaffold(value,s).source.trimEnd()===full.trimEnd(),course[i].id+' step '+j)
       labs++
     }else lives++
     positions.push({i,j,title:s.title})
   }
 }
 console.log('Reversible region checks',labs,'lab programs and',lives,'example buffers')
 await testWindow(async(p,app)=>{
   const {go,act,wait,snap,size,put,pause}=helper(p,app)
   const entry=async (id,index=0)=>{
      const i=course.findIndex(c=>c.id===id)
      const j=units[i].steps.findIndex((s,k)=>index===-1?!!s.live:s.type==='lab'&&k>=index)
      await act('catalog');await go('#modal [data-course="'+i+'"]')
      await go('[data-lessonstep="'+j+'"]')
      return {i,j,s:units[i].steps[j]}
   }
   await wait('#environment','JDK ')
   await act('begin')
   if(!process.env.QUICK){
     for(let k=0;k<positions.length;k+=10){
       const result=await p.evaluate(seq=>{
          for(const x of seq){
            const click=s=>{
              const el=document.querySelector(s)
              if(!el)throw Error('missing '+s+' '+JSON.stringify(x))
              el.click()
            }
            click('#reader [data-course="'+x.i+'"]')
            click('.stepnav [data-lessonstep="'+x.j+'"]')
            click('#reader [data-do=fullLab]')
            if(document.body.dataset.screen!=='exercise'||document.querySelector('#lesson h1').textContent!==x.title)return [x,'open']
            click('#roomBar [data-do=fromFull]')
            if(document.body.dataset.screen!=='read'||document.querySelector('.guide-head h1').textContent!==x.title)return [x,'return']
          }
          return true
       },positions.slice(k,k+10))
       assert.equal(result,true,JSON.stringify(result))
     }
     console.log('PASS',positions.length,'open and return interactions')
   }
   await size(1410,900)
   const one=await entry('4.2'),original=one.s.initial+'\n// 小程序'
   await p.fill('#studentCode',original);await act('fullLab')
   await wait('.cm-content','小程序')
   await put(scaffold(one.s.solution,one.s).source)
   await go('#submit')
   await wait('#bottom','全部测试通过')
   await snap('oop/full-program')
   await go('#bottom [data-do=fromFull]')
   assert.equal(await p.locator('#studentCode').inputValue(),one.s.solution)
   await wait('#microFeedback','通过')
   const memory=await p.evaluate(()=>JSON.parse(localStorage.getItem('java-class-oop-1')))
   assert.equal(memory.guided['4.2'].entries[one.j].ok,true)
   assert.equal(memory.done['4.2'],undefined)
   await p.fill('#studentCode','int onlyInSmall = 1;');await act('fullLab')
   await go('#submit');await wait('#bottom','全部测试通过')
   await go('#roomBar [data-do=fromFull]')
   assert.equal(await p.locator('#studentCode').inputValue(),'int onlyInSmall = 1;')
   await act('fullLab');await go('[data-do=pullFull]');await act('confirm');await wait('.cm-content','onlyInSmall')
   await go('#roomBar [data-do=fromFull]')
   const live=await entry('6.2',-1);await act('fullLab')
   await go('#run');await wait('#bottom',live.s.want.split('\n')[0])
   await go('#roomBar [data-do=fromFull]')
   assert.ok(!(await p.locator('#microFeedback .positive').count()))
   for(const id of ['1.1','2.8','3.6','7.3','8.8','9.4','9.6','10.4','10.6']){
     const a=await entry(id);await act('fullLab')
     await put(scaffold(a.s.solution,a.s).source)
     await go('#submit');await wait('#bottom','全部测试通过',24000)
     await go('#roomBar [data-do=fromFull]');await wait('#microFeedback','已在完整编辑器中通过')
   }
   await p.reload();await wait('#environment','JDK ')
   await act('begin')
   assert.match(await p.locator('.guide-head h1').innerText(),/run/)
   await act('fullLab');await wait('.cm-content','invokeLater')
   console.log('PASS transfer, grade, keep divergent drafts, pull, unchanged predictions, lesson progress and resume')
 })
}
main().catch(e=>{console.error(e);process.exitCode=1})

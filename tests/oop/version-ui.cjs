const {testWindow}=require('../window.cjs'),{helper}=require('../ai-tools.cjs'),assert=require('node:assert/strict')
testWindow(async(p,app)=>{
 const {act,go,size,txt,wait,put,snap}=helper(p,app)
 const {classVersions:versionPairs}=await import('../../src/oop/versions.js'),versionExercises=versionPairs.flatMap(g=>[g.classic,g.modern])
 assert.equal(versionExercises.length,new Set(versionExercises.map(q=>q.id)).size)
 await wait('#environment','JDK ')
 const v=(await p.evaluate(()=>studio.versions())).current.major
 assert.ok(v>=17)
 await size(1410,915);await act('versionList');await wait('#modal','选学实验')
 assert.equal(await p.locator('.edition-index button').count(),11)
 await go('[data-edition="5"]')
 assert.ok((await txt('.edition-pair')).includes('record Line'))
 await snap('oop/versions')
 await go('.version-toolbar button')
 assert.ok((await txt('.edition-pair')).includes('public static void main'))
 await go('.version-toolbar button')
 for(const [i,group] of versionPairs.entries()){
   await go('[data-edition="'+i+'"]')
   const available=v>=group.level
   assert.equal(await p.locator('.edition-buttons button[data-versionlab]').count(),available?2:1)
   for(const q of [group.classic,group.modern]){
      if(q.modern&&!available)continue
      await go('[data-versionlab="'+q.id+'"]')
      assert.equal(await txt('#lesson h1'),q.title)
      await put(q.answer);await go('#submit')
      await wait('#bottom','全部测试通过',18000)
      await go('#bottom [data-do=versionList]')
   }
 }
 await act('close');await act('home')
 await wait('#home','已练习 11 / 11')
 const count=await p.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('java-class-oop-1')).done).length)
 console.log('PASS version gallery, '+count+' variants, standalone drafts and local submissions on JDK '+v)
 await go('#home [data-course="0"]');await go('.stepnav button:last-child')
 await go('.edition-call')
 assert.match(await txt('.edition-content h2'),/第一条指令/)
 await size(900,620)
 await snap('oop/versions-compact')
 assert.ok(await p.evaluate(()=>document.querySelector('.edition-layout').scrollWidth<=document.querySelector('.edition-layout').clientWidth+2))
}).catch(e=>{console.error(e);process.exitCode=1})

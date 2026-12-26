// Independent black-box reference checks. Generate valid and rejected operations, then compare the console transcript.
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
let seed=572361
const rnd=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n}
const pick=a=>a[rnd(a.length)]
const clients=['T','A','B','P','007','C','D','M']
function run(project,seq){
  const cwd=path.resolve('dist/JavaLab/工程实验',project,'参考实现')
  assert.ok(fs.existsSync(path.join(cwd,'App.jar')))
  const script=seq.map(x=>x[0]).join('\n')+'\nEND\n'
  const result=spawnSync('java.exe',['-ea','-Dfile.encoding=UTF-8','-jar','App.jar'],{cwd,input:script,encoding:'utf8',windowsHide:true,timeout:18000})
  assert.equal(result.status,0,result.stderr)
  const lines=result.stdout.replaceAll('\r','').trimEnd().split('\n')
  for(let i=0;i<seq.length;i++)assert.equal(lines[i],seq[i][1],JSON.stringify({i,last:seq.slice(Math.max(0,i-4),i+1),observed:lines[i]}))
  assert.equal(lines.length,seq.length)
  console.log(project,'PASS',seq.length,'replies')
}
{
 const seq=[]
 let store={},backup
 const add=(cmd,out)=>seq.push([cmd,String(out)])
 for(let i=0;i<600;i++){
   const id=pick(clients),x=store[id],n=pick([-1,0,1,3,7,10,500,999999,1000000,1000001]),cmd=pick(['NEW','IN','SELL','SHOW','SELL','SAVE','NEW','REPORT','LOAD','IN','SELL'])
   if(cmd==='NEW'){
     const price=1+rnd(10000),qty=1+rnd(20)
     add('NEW '+id+' '+price+' '+qty,x?'ERR EXISTS':'OK')
     if(!x)store[id]={price,left:qty,count:0}
   }else if(cmd==='IN'||cmd==='SELL'){
     let status
     if(n<=0||n>1000000)status='ERR RANGE'
     else if(!x)status='ERR MISSING'
     else if(cmd==='IN'){
       if(x.left+n>1000000)status='ERR LIMIT'
       else{x.left+=n;status='OK'}
     }else if(n>x.left)status='ERR STOCK'
     else if(n+x.count>1000000)status='ERR LIMIT'
     else{x.left-=n;x.count+=n;status='SOLD '+n*x.price}
     add(cmd+' '+id+' '+n,status)
   }else if(cmd==='SHOW')add('SHOW '+id,x?[id,x.price,x.left,x.count].join(' '):'ERR MISSING')
   else if(cmd==='REPORT'){
     const entries=Object.values(store)
     add(cmd,[entries.length,entries.reduce((s,r)=>s+r.left,0),entries.reduce((s,r)=>s+r.price*r.count,0)].join(' '))
   }else if(cmd==='SAVE'){backup=JSON.stringify(store);add(cmd,'OK')}
   else{if(backup)store=JSON.parse(backup);add(cmd,backup?'OK':'ERR FILE')}
 }
 const bucket=path.resolve('dist/JavaLab/工程实验/02-库存与销售/参考实现')
 // Start in a fresh working directory on every invocation, never touch someone else's data.
 const tmp=fs.mkdtempSync(path.join(bucket,'qa-'))
 fs.copyFileSync(path.join(bucket,'App.jar'),path.join(tmp,'App.jar'))
 const data=spawnSync('java.exe',['-ea','-Dfile.encoding=UTF-8','-jar','App.jar'],{cwd:tmp,input:seq.map(x=>x[0]).join('\n')+'\nEND\n',encoding:'utf8',windowsHide:true,timeout:15000})
 assert.equal(data.status,0,data.stderr)
 const lines=data.stdout.replaceAll('\r','').trimEnd().split('\n')
 assert.equal(lines.length,seq.length)
 for(const [i,[command,output]] of seq.entries())assert.equal(lines[i],output,'line '+i+' '+command)
 console.log('02-库存与销售 PASS',seq.length,'replies')
}
{
 const seq=[],records=new Map()
 const emit=(cmd,out)=>seq.push([cmd,out])
 let fees=0
 const date=d=>new Date(Date.UTC(2024,1,1+d)).toISOString().slice(0,10)
 for(let i=0;i<600;i++){
   const id=pick(clients),day=rnd(65)
   const op=pick(['LEND','LEND','BACK','LATE','REPORT','BOOK','SHOW','BACK','BACK','LATE'])
   const b=records.get(id)
   if(op==='BOOK'){
     emit(op+' '+id,b?'ERR EXISTS':'OK')
     if(!b)records.set(id,{id,open:null})
   }else if(op==='LEND'){
     const reader=pick(clients)
     emit([op,id,reader,date(day)].join(' '),!b?'ERR MISSING':b.open?'ERR BUSY':'DUE '+date(day+14))
     if(b&&!b.open)b.open={reader,start:day}
   }else if(op==='SHOW')emit(op+' '+id,!b?'ERR MISSING':b.open?b.open.reader+' '+date(b.open.start+14):'FREE')
   else if(op==='BACK'){
     const error=!b?'ERR MISSING':!b.open?'ERR FREE':day<b.open.start?'ERR DATE':null
     if(error)emit([op,id,date(day)].join(' '),error)
     else{
       const fee=Math.max(0,Math.min((day-b.open.start-14)*50,1000))
       fees+=fee;b.open=null
       emit([op,id,date(day)].join(' '),'FEE '+(fee/100).toFixed(2))
     }
   }else if(op==='REPORT'){
     emit(op,[records.size,Array.from(records.values()).filter(v=>v.open).length,(fees/100).toFixed(2)].join(' '))
   }else{
     const late=Array.from(records.values()).filter(v=>v.open&&v.open.start+14<day).sort((a,b)=>a.open.start-b.open.start||(a.id<b.id?-1:a.id>b.id?1:0))
     emit(op+' '+date(day),late.map(x=>x.id).join(',')||'NONE')
   }
 }
 run('03-图书借还',seq)
}

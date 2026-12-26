import path from 'node:path'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
// The oracle keeps small JavaScript collections independent of the SQL or logging implementations.
let seed=416226
const rnd=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n}
const pick=a=>a[rnd(a.length)]
const word=()=>pick(['LIN','BO','LI','MEI','WU'])
function enrollment(){
 const q=[],out=[]
 const db=[0,new Set(),new Set()],limit=[0,2,1]
 for(let i=0;i<30;i++){
   const op=pick(['ADD','FREE','ADD','DROP','ADD','LIST','DROP']),name=word(),id=pick([1,2,1,2,1,2,3])
   const set=db[id]
   q.push(op+' '+(op==='LIST'?name:op==='FREE'?id:id+' '+name))
   if(op==='LIST'){out.push('['+[1,2].filter(k=>db[k].has(name)).join(', ')+']');continue}
   if(!set){out.push('MISSING');continue}
   if(op==='FREE')out.push(String(limit[id]-set.size))
   if(op==='ADD'){
     if(set.has(name))out.push('DUP')
     else if(set.size===limit[id])out.push('FULL')
     else{set.add(name);out.push('OK')}
   }
   if(op==='DROP')out.push(set.delete(name)?'OK':'ABSENT')
 }
 return [q,out]
}
function booking(){
 const q=[],out=[]
 const set=new Set()
 for(let i=0;i<20;i++){
   const method=pick(['GET','GET','POST','POST','DELETE','DELETE','POST','PUT','GET','POST','POST'])
   const slot=pick([1,1,2,2,1,2,2,1,8])
   const json=method==='POST'?pick(['application/json','application/json','application/json','TEXT/PLAIN','APPLICATION/JSON']):'-'
   const valid=rnd(5)>0
   const body=method==='POST'?' '+(valid?'{"student": "'+word()+'"}':pick(['[]','{"student": null}','{"student":"li"}','{}'])):''
   q.push([method,'/slots/'+slot,json].join(' ')+body)
   const error=(code,error)=>code+' '+JSON.stringify({error}),state=code=>code+' '+JSON.stringify({slot,taken:set.has(slot)})
   if(slot>2)out.push(error(404,'PATH'))
   else if(method==='GET')out.push(state(200))
   else if(method==='DELETE')out.push(set.delete(slot)?'204':error(404,'EMPTY'))
   else if(method!=='POST')out.push(error(405,'METHOD'))
   else if(json.toLowerCase()!=='application/json')out.push(error(415,'TYPE'))
   else if(!valid)out.push(error(400,'INPUT'))
   else if(set.has(slot))out.push(error(409,'TAKEN'))
   else{set.add(slot);out.push(state(201))}
 }
 return [q,out]
}
function logs(){
 const n=rnd(400),q=[],sum=new Map()
 let invalid=0
 for(let i=0;i<60;i++){
   const bad=rnd(6)===0
   const endpoint=pick(['/c','/a','/ca','/b','/cba']),code=pick([100,399,400,500,599,601,99]),time=pick([rnd(900),n,n+1,999999])
   q.push((bad?'BAD':pick(['GET','POST']))+' '+endpoint+' '+code+' '+time+'ms')
   if(code<100||code>=600||bad){invalid++;continue}
   if(!sum.has(endpoint))sum.set(endpoint,[0,0,0,0])
   const row=sum.get(endpoint)
   row[0]++
   row[1]+=Number(code>=400)
   row[2]+=Number(time>=n)
   row[3]+=time
 }
 const out=['BAD '+invalid,...[...sum.keys()].sort().map(k=>k+' '+sum.get(k).join(' '))]
 return [q,out,' '+n]
}
for(const version of [process.env.JAVA_HOME?'custom':'8']){
 const root=path.resolve(process.env.STUDIO_ROOT||'dist/JavaLab','工程实验')
 const jdk=process.env.JAVA_HOME||path.resolve('.cache/jdk8-73aaa322a40c')
 for(const [folder,check] of [['07-日志汇总',logs],['08-选课系统',enrollment],['09-本机预约接口',booking]]){
   const cwd=path.join(root,folder,'参考实现')
   let lines=0
   for(let i=0;i<12;i++){
     const [ops,expected,suffix='']=check()
     const input=String(ops.length)+suffix+'\n'+ops.join('\n')+'\n'
     const output=execFileSync(path.join(jdk,'bin/java.exe'),['-ea','-Dfile.encoding=UTF-8','-jar','App.jar'],{cwd,windowsHide:true,encoding:'utf8',input,timeout:18000})
     assert.equal(output.replaceAll('\r','').trimEnd(),expected.join('\n'),check.name+' '+i+'\n'+input)
     lines+=ops.length
   }
   console.log('JDK',version,check.name,lines,'operations in 12 independent sessions PASS')
 }
}

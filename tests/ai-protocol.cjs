const assert=require('node:assert/strict'),{makeMentor,PRESETS,parseSettings,normalBase,makeBody,readResponse}=require('../shell/mentor.cjs')
const path=require('node:path'),os=require('node:os'),fs=require('node:fs/promises')
const c={...PRESETS.deepseek,provider:'deepseek',secret:require('node:crypto').randomUUID()}
const blank={context:'',question:'怎么写条件判断',history:[]}
const config=parseSettings(c)
const sse=(s)=>new Response(s,{headers:{'content-type':'text/event-stream; charset=utf-8'}})
async function check(){
 const {readExercise,cleanExtras}=await import('../src/extra-tasks.js')
 const fixture={title:'sample',brief:'simple',format:'output only',cases:[{input:'',out:'Hello',what:'固定输出',why:'打印 Hello。'}],hints:['字面值','打印'],insight:'顺序'}
 assert.equal(readExercise(JSON.stringify(fixture)).cases[0].tip,'打印 Hello。')
 assert.equal(readExercise('```json\n'+JSON.stringify(fixture)+'\n```').title,'sample')
 assert.throws(()=>readExercise('oops'))
 assert.throws(()=>readExercise({...fixture,cases:[...fixture.cases,...fixture.cases]}))
 assert.throws(()=>readExercise({...fixture,cases:[{input:'0',out:'2',why:'x'}]}))
 assert.throws(()=>cleanExtras([{...fixture,id:'../hello',link:'1.1'}],[{id:'1.1'}]))
 for(const u of ['javascript:hi','http://my.ai','http://localHost.evil:80','http://my.ai@127.0.0.1','https://api.deepseek.com?key=abc','https://api.deepseek.com/#a','https://foo.com/ui path','file:///a','http://[::2]'])assert.throws(()=>normalBase(u))
 for(const u of ['http://localhost:11434/v1/','http://127.0.0.1:11434','http://[::1]:1234'])assert.equal(normalBase(u).local,true)
 assert.equal(normalBase('https://model.test/v1/chat/completions/').base,'https://model.test/v1')
 assert.throws(()=>parseSettings({...c,base:'https://other.invalid'}))
 assert.throws(()=>parseSettings({...c,secret:'first\nlast'}))
 const d=makeBody(config,'ask',blank)
 assert.equal(d.model,'deepseek-flash')
 assert.equal(d.stream,true);assert.ok(d.max_tokens>0)
 assert.equal(d.thinking.type,'disabled');assert.equal(d.stream_options.include_usage,true)
 assert.equal(d.tools,undefined)
 assert.throws(()=>makeBody(config,'ask',{...blank,history:[{role:'system',content:'bad'}]}))
 assert.throws(()=>makeBody(config,'ask',{...blank,context:'a'.repeat(25000)}))
 assert.equal(makeBody(config,'task',blank).response_format.type,'json_object')
 assert.equal(makeBody(config,'probe',{}).messages.length,1)
 const other=parseSettings({...c,provider:'compatible',base:'http://127.0.0.1:8080/v1',modern:true,stream:false})
 assert.equal(makeBody(other,'ask',blank).max_completion_tokens,2600)
 assert.equal(makeBody(other,'ask',blank).thinking,undefined)
 assert.equal(makeBody(other,'ask',blank).max_tokens,undefined)
 const chunks=[{choices:[]},{choices:[{delta:{role:'assistant'}}]},{choices:[{delta:{reasoning_content:'do not forward'}}]},...['<thi','nk>hidden\n','</think>我','们','\n','好'].map(content=>({choices:[{delta:{content}}]})),{choices:[{finish_reason:'stop',delta:{}}]},{choices:[],usage:{prompt_tokens:23,completion_tokens:43,prompt_tokens_details:{cached_tokens:19}}}]
 const stream=': keep-alive\r\n'+chunks.map(x=>'data: '+JSON.stringify(x)+'\r\n\r\n').join('')+'data: [DONE]'
 const segment=new ReadableStream({start(ctl){for(const byte of Buffer.from(stream))ctl.enqueue(Buffer.of(byte));ctl.close()}})
 let allText=''
 const r=await readResponse(sse(segment),s=>allText+=s)
 const streamed=[]
 const echoSSE=['开始 '+c.secret.slice(0,10),c.secret.slice(10)+' 结束'].map(content=>'data: '+JSON.stringify({choices:[{delta:{content}}]})+'\n\n').join('')+'data: [DONE]\n'
 const masked=await readResponse(sse(echoSSE),s=>streamed.push(s),c.secret)
 assert.equal(masked.text,'开始 [密钥已隐藏] 结束')
 assert.equal(streamed.join(''),masked.text)
 assert.equal(allText,'我们\n好');assert.equal(r.text,allText);assert.equal(r.usage.cached,19)
 await assert.rejects(()=>readResponse(sse('data: {"choices":[]}\n')),/断开/)
 await assert.rejects(()=>readResponse(sse('data: {invalid}\n')),/数据/)
 await assert.rejects(()=>readResponse(new Response(JSON.stringify({choices:[{message:{content:' '}}]}))),/没有返回/)
 await assert.rejects(()=>readResponse(new Response(JSON.stringify({choices:[{message:{tool_calls:[{}]}}]}))),/工具/)
 await assert.rejects(()=>readResponse(new Response(JSON.stringify({choices:[{message:{content:'a'.repeat(36001)}}]}))),/过长/)
 for(const code of [301,400,401,402,403,404,422,429,502,503]){
   await assert.rejects(()=>readResponse(new Response('do not leak '+c.secret,{status:code})),err=>!err.message.includes(c.secret))
 }
 const profile=await fs.mkdtemp(path.join(os.tmpdir(),'JavaMentorTests-'))
 try{
   let received=[],show=true
   const data={profile,safeStorage:{isAsyncEncryptionAvailable:async()=>false},timeout:350,fetcher:async(url,req)=>{
     received.push({url,req})
     if(show)return new Response(JSON.stringify({choices:[{message:{content:'说明'},finish_reason:'stop'}],usage:{prompt_cache_hit_tokens:15}}))
     return new Promise((resolve,reject)=>{req.signal.addEventListener('abort',()=>reject(Error('aborted')))})
   }}
   const svc=makeMentor(data)
   assert.equal((await svc.handle('info')).active,false)
   assert.ok((await svc.handle('ask',blank)).error)
   assert.ok((await svc.handle('save',{...c,remember:true})).error.includes('加密'))
   const res=await svc.handle('save',c)
   assert.equal(res.active,true)
   assert.ok(!JSON.stringify(res).includes(c.secret))
   const file=path.join(profile,'tutor-api-v1.json')
   assert.ok(!(await fs.readFile(file,'utf8')).includes(c.secret))
   assert.equal(received.length,0)
   assert.match((await svc.handle('ask',{...blank,question:c.secret})).error,/API Key/)
   const result=await svc.handle('ask',blank)
   assert.equal(result.text,'说明')
   assert.equal(result.usage.cached,15)
   const first=received[0]
   assert.equal(first.url,'https://api.deepseek.com/chat/completions')
   assert.equal(first.req.redirect,'manual')
   assert.equal(first.req.headers.authorization,'Bearer '+c.secret)
   assert.ok(!first.req.body.includes(c.secret))
   assert.ok((await svc.handle('probe',{...other,base:'https://test.invalid',secret:'',reuse:true})).error)
   assert.equal(received.length,1)
   show=false
   const asking=svc.handle('ask',blank)
   await new Promise(resolve=>setTimeout(resolve,40))
   assert.ok((await svc.handle('ask',blank)).error)
   svc.abort();assert.equal((await asking).cancelled,true)
   assert.match((await svc.handle('ask',blank)).error,/超时/)
   assert.equal((await makeMentor(data).handle('info')).active,false)
   await svc.handle('forget');await assert.rejects(()=>fs.stat(file))
 }finally{
   await fs.rm(path.join(profile,'tutor-api-v1.json'),{force:true});await fs.rmdir(profile)
 }
 console.log('PASS provider presets • request bounds • endpoint scopes • protocol flags • HTTP failures • split UTF-8 SSE • usage • malformed responses • no secret export • disabled without opt-in • timeout/cancel • strict task data')
}
check().catch(e=>{console.error(e);process.exitCode=1})

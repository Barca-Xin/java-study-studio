// Knowledge index and observable teacher demonstrations. Students can step through an immutable example
// without touching any of their editable programs or their task records.
const lexicon=course.flatMap((c,i)=>units[i].words.map(([name,meaning,example])=>({c,i,name,meaning,example})))
function vocabulary(i=idx,all=false,query=''){
 let global=all
 const unit=course[i]
 modal('知识词典','<div class="lex-head"><label>'+ic('search')+'<input id="lexFilter" placeholder="输入关键词，例如 赋值、null、事务" type="search" value="'+esc(query)+'" aria-label="查找知识词条"></label><div class="lex-modes"><button data-scope="unit">第 '+esc(unit.id)+' 节</button><button data-scope="all">全部 '+lexicon.length+' 条</button></div></div><div id="lexResults"></div>','lex-dialog')
 function draw(){
   const term=$('lexFilter').value.trim().toLowerCase()
   for(const b of document.querySelectorAll('[data-scope]'))b.classList.toggle('at',b.dataset.scope===(global?'all':'unit'))
   const rows=lexicon.filter(x=>(global||x.i===i)&&(!term||[x.c.id,x.name,x.meaning,x.example,x.c.title].join(' ').toLowerCase().includes(term)))
   $('lexResults').innerHTML=rows.map(x=>'<section class="define"><header><h3>'+esc(x.name)+'</h3><button data-course="'+x.i+'" class="link">'+esc(x.c.id+' · '+x.c.short)+ic('out')+'</button></header><p>'+rich(x.meaning)+'</p><pre>'+esc(x.example)+'</pre></section>').join('')||
      '<div class="quiet">'+ic('search')+'没有匹配的词条。'+(global?btn('courseSearch','去查课堂正文','book','link'):'请切换到全部词条试试。')+'</div>'
 }
 for(const b of document.querySelectorAll('[data-scope]'))b.onclick=()=>{global=b.dataset.scope==='all';draw()}
 $('lexFilter').oninput=()=>{if($('lexFilter').value.trim())global=true;draw()}
 draw()
 if(all)$('lexFilter').focus()
}
let demoRun=null
function experimentTools(s){
 if(!s?.live)return ''
 return '<div class="depth-demo"><div class="depth-actions"><div>'+ic('lab')+'先预测，再检验</div>'+fullLaunch()+btn('deepRun','用 JDK 验证','play','button pale','id="deepRun"')+'</div><div id="deepResult" aria-live="polite"></div></div>'
}
function demoStep(j=0){
 const box=$('deepResult'),p=demoRun
 if(!p||!box||p.step!==activeStep())return
 const {run,step}=p,n=run.steps?.length||0
 const pos=p.frame=Math.max(0,Math.min(j,n-1))
 const body=step.live.source
 const head='<div class="verified-io">'+sample(step.live.input,run.out||'（无输出）').replace('期望输出','程序实际输出')+'</div>'+actualArtifact(run,true)+(run.err&&step.live.source.includes('System.err')?'<div class="program-artifact"><figure><figcaption>标准错误流 · System.err</figcaption><pre>'+esc(run.err)+'</pre></figure></div>':'')
 if(!n){box.innerHTML=head;return}
 const d=describe(run,pos,body)
 const vars=Object.entries(d.vars).map(([k,v])=>'<div><b>'+esc(k)+'</b>　'+compact(v,95)+'</div>').join('')
 box.innerHTML=head+'<div class="depth-trace"><div class="depth-readout"><div>'+ic('trace')+'第 '+(pos+1)+' / '+n+' 步　·　第 '+d.s.line+' 行</div>'+btn('deepBack','上一步','back','plain',pos?'':'disabled')+btn('deepNext','下一步','forward','plain',pos<n-1?'':'disabled')+'</div>'+
  '<div class="guide-code numbered">'+body.split('\n').map((l,i)=>'<pre class="'+(i+1===d.s.line?'hl':'')+'"><i>'+(i+1)+'</i>'+paintCode(l)+'</pre>').join('')+'</div>'+
  '<div class="depth-notes"><h4>'+esc(d.label)+'　'+compact(d.expression,135)+'</h4><p>'+esc(d.note)+'</p>'+(vars?'<div class="depth-vars">'+vars+'</div>':'')+'<div class="depth-out">截至本步的输出 <code>'+esc(d.out?.trimEnd()||'尚未输出')+'</code></div></div></div>'
 const line=box.querySelector('.hl')
 if(line){const code=line.parentElement;code.scrollTop=Math.max(0,line.offsetTop-code.offsetTop-code.clientHeight/2)}
}
async function runDeep(){
 if(busy||!activeStep()?.live)return
 if(!ready)return $('environment').disabled?toast('正在准备 JDK。'):jdkDialog()
 const step=activeStep(),el=$('deepResult'),button=$('deepRun')
 if(demoRun?.step===step&&el.innerHTML){el.innerHTML='';button.innerHTML=ic('play')+'再运行一次';demoRun=null;return}
 const serial=++labSerial
 labRunning=busy=true;button.disabled=true
 el.innerHTML='<div class="running-mini">'+ic('busy')+'正在编译这段示例…'+btn('stopLab','停止','stop','link')+'</div>'
 try{
   const r=await studio.run('trace',step.live.source,[step.live.input])
   if(serial!==labSerial||step!==activeStep())return
   const run=r?.runs?.[0]
   const msg=r.error||r.diagnostics?.find(d=>d.kind==='ERROR')?.msg||failure(run)?.text
   if(msg||!run){el.textContent=msg||'本次没有运行结果。请确认所选 JDK。';return}
   demoRun={run,step,frame:0}
   demoStep()
   button.innerHTML=ic('up')+'收起验证'
   el.scrollIntoView({block:'nearest'})
 }catch{el.textContent='运行被中断，请重试。'}
 finally{if(serial===labSerial){labRunning=busy=false;button.disabled=false}}
}

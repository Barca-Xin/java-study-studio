const milestones=inClass?classPlan:[
 [1,4,'读懂第一条程序，算清一笔订单','A','从一张空白小票开始，自己处理输入、优惠边界和循环。','把优惠改成分档，先找出恰好落在两个门槛上的订单。'],
 [5,8,'把数据和规则安排到合适的位置','8.6','为多种商品设计购物车，解释为什么改价不应该改变旧小票。','增加第二种计价规则，证明同一件商品不会因为换规则丢失数量。'],
 [9,10,'遇到坏数据，仍能让程序继续工作','10.6','交付可保存与恢复的库存系统，核对失败操作是否留下了半笔交易。','保存后再售出一件，载入旧档并核对收入、库存与商品数。'],
 [11,12,'自己交付一份完整作品','12.7','独立写图书借还程序，用日期、金额和排序解决真实约束。','先写跨月与逾期封顶的用例，再为已经借出的书加一次续借。'],
 [13,14,'设计数据处理流程，比较不同实现','14.6','选择合适的容器与算法，把日志校验和统计拆成可逐个复测的方法。','提高慢请求阈值，核对其他统计字段没有跟着变化。'],
 [15,16,'从 SQL 事务走到可调用的接口','16.6','在本机运行预约服务，从真实请求跟踪到参数、数据库和 JSON 回复。','独立加一个时段，补足创建、查询、重复、取消和非法路径的测试。']
]
function studyMetrics(){
 const list=milestones.map(([from,to,title,id,goal,test])=>{
    const set=course.filter(c=>c.ch>=from&&c.ch<=to&&(!inClass||from===10||!c.ref.optional)),passed=set.filter(completed).length
    const done=challenges.filter(c=>c.ch>=from&&c.ch<=to&&db.done[c.id]).length
    return {from,to,title,id,goal,test,set,passed,done,total:set.length,minutes:set.reduce((a,v)=>a+v.time,0),target:course.findIndex(c=>c.id===id)}
 })
 const now=Date.now(),tries=dueItems()
 const mistakes=tries.filter(a=>a.memo.miss>0).sort((a,b)=>{
   const dueA=a.memo.next<=now,dueB=b.memo.next<=now
   return Number(dueB)-Number(dueA)||a.memo.wins-b.memo.wins||b.memo.miss-a.memo.miss||b.memo.last-a.memo.last
 })
 const next=core.find(c=>!completed(c))
 return {list,next,missed:mistakes,due:tries.filter(a=>a.memo.next<=now).length}
}
function studyDigest(){
 const data=studyMetrics()
 const rows=[label+'学习摘要（仅含内置课程的题名与统计）','已完成 '+doneNumber()+'/'+core.length+' 节，独立挑战通过 '+challenges.filter(c=>db.done[c.id]).length+'/'+challenges.length+'，当前待复习 '+data.due+' 项。']
 for(const item of data.list)rows.push(sectionName(item.from,item.to)+'，'+item.title+'，完成 '+item.passed+'/'+item.total+' 节，阶段练习 '+item.id+'。')
 if(data.next)rows.push('按课程顺序第一节尚未完成的课是 '+data.next.id+' '+data.next.title)
 if(Number.isInteger(db.visited)&&course[db.visited])rows.push('最近进入的课是 '+course[db.visited].id+' '+course[db.visited].title)
 if(data.missed.length)rows.push('曾经出错的内置练习（优先列出到期的部分，最多五项）',...data.missed.slice(0,5).map(t=>t.lesson.id+' '+t.title+'，曾误答 '+t.memo.miss+' 次，最近连续答对 '+t.memo.wins+' 次。'))
 else rows.push('没有记录到误答，请不要据此推断已经熟练。')
 return rows.join('\n')
}
function learningPath(){
 const {list,next,missed,due}=studyMetrics(),all=core.length
 const first=missed.find(x=>x.memo.next<=Date.now())
 const prepared=next?course.indexOf(next):0
 let prompt=first?first.lesson.id+'　'+first.title:next?next.id+'　'+next.title:'回到一份作品，独立增加一条规则'
 const action=first?'<button class="button royal" data-retry="'+esc(first.id)+'">重做这一步 '+ic('arrow')+'</button>':next?'<button class="button royal" data-course="'+prepared+'">进入课堂 '+ic('arrow')+'</button>':'<button class="button royal" data-hub="projects">查看作品 '+ic('arrow')+'</button>'
 const route=list.map((a,i)=>{
    const target=course[a.target];if(!target)return '';const lead=a.set.find(c=>!completed(c))||a.set[0]
    return '<section class="path-level"><b class="path-num">'+String(i+1).padStart(2,'0')+'</b><div><header><small>'+sectionName(a.from,a.to)+'　·　'+mins(a.minutes)+'</small><span>课程 '+a.passed+'/'+a.total+'　挑战 '+a.done+'/'+(a.to-a.from+1)+'</span></header><h3>'+esc(a.title)+'</h3><p>'+esc(a.goal)+'</p><details><summary>如何确认自己已经掌握</summary><p>'+esc(a.test)+'</p><p>独立通过本阶段的独立挑战，再用自己的话解释一处失败为何会发生。</p></details>'+
    '<div class="path-links"><button class="link" data-course="'+course.indexOf(lead)+'">'+ic('book')+(a.passed===a.total?'回顾':'从 '+esc(lead.id)+' 学起')+'</button><button class="link" data-work="'+a.target+'">'+ic('braces')+esc(a.id+' '+target.short)+'</button></div></div></section>'
 }).join('')
 modal('学习路线','<div class="path-focus"><small>'+ic('pin')+(first?'优先复习':'建议下一步')+'</small><h3>'+esc(prompt)+'</h3><p>课程完成 '+doneNumber()+' / '+all+'　·　到期复习 '+due+' 项　·　曾误答 '+missed.length+' 项</p><div>'+action+askBtn('plan','请助教安排复习','spark','button pale')+'</div></div>'+
  '<p class="route-note">从上到下学习，或直接从当前需要的阶段进入。独立挑战另计，阅读时间供排课参考。</p><div class="path-levels">'+route+'</div>','revision journey')
}
function askReview(){
 close()
 if(!mentorUI.open)toggleMentor(true)
 const t=getThread()
 t.mode='ask';t.error=''
 t.draft='请根据我勾选的学习摘要和当前课程，为我安排接下来三次各 30 分钟的学习。优先处理仍在出错的地方，把每次要回看的课号、要手算的例子、要独立写的代码和验收方法说具体。没有历史时从第 1.1 节开始，不要猜测我的基础。'
 renderMentor(true)
 if($('sendAIProgress'))$('sendAIProgress').checked=true
 for(const k of ['Mine','Result','Select','History'])if($('sendAI'+k))$('sendAI'+k).checked=false
}
function askSimilar(){
 close()
 if(!mentorUI.open)toggleMentor(true)
 const t=getThread()
 t.mode='task';t.level=1;t.error=''
 t.request='请针对我当前卡住的知识点，换一个新场景出一道难度相近的独立 Java 题。第一组用例用来理解题意，其余用例要能区分常见误解和正确做法，特别检查边界。不要把解法写在题面中。'
 renderMentor(true)
 if($('sendAILesson'))$('sendAILesson').checked=true
 if($('sendAIHistory'))$('sendAIHistory').checked=false
 for(const k of ['Mine','Result','Select','Progress'])if($('sendAI'+k))$('sendAI'+k).checked=false
}

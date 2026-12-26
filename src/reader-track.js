function trackDialog(){
 const students=inClass?['9 讲核心课程与 Swing 专题','87 节中文互动课。练习语法、面向对象、泛型与数据存取。']:['16 章 · 86 节','从订单与报表学到数据结构、JDBC 事务和 HTTP 服务。']
 const alt=inClass?['16 章 · 86 节','用库存系统、图书借还和预约服务练习独立开发。']:['87 节 · 零基础起步','从第一条语句开始，练习对象、异常处理、泛型与 Swing。']
 modal('选择学习路线','<div class="track-choice"><section class="active"><small>'+ic('pass')+'当前课程</small><h3>'+label+'</h3><p>'+students.join('　')+'</p>'+btn('close','留在这里','','button pale')+'</section><section><small>切换后自动保存选择</small><h3>'+otherLabel+'</h3><p>'+alt.join('　')+'</p>'+btn('switchCourse','切换到'+otherLabel+ic('arrow'),'','button royal')+'</section></div><p class="smallprint">两套课程的成绩、草稿、笔记和加练分别保存。JDK 与模型设置共用。切换会结束本次临时对话，请先保存重要讲解与新题。</p>','revision')
}
function changeTrack(){
 if(busy||mentorUI.busy)return toast('请等当前运行或助教请求结束再切换。')
 persist();swap()
}

function chapterButton(c=course[idx]){
 if(!inClass||!c?.ref)return ''
 return '<button class="slide-ref" data-syllabus="'+(c.ch-1)+'" title="查看本讲全部课程">'+ic('book')+sectionName(c.ch)+ic('down')+'</button>'
}
function topicIndex(selected=0){
 if(!inClass)return
 const book=readings[selected]||readings[0]
 const list=course.filter(c=>c.ch===selected+1)
 modal('按主题找课','<div class="page-index"><aside>'+readings.map((b,i)=>'<button class="'+(i===selected?'here':'')+'" data-syllabus="'+i+'"><em>'+(i===9?'附':i+1)+'</em>'+esc(b.title.replace('配套课 · ',''))+'</button>').join('')+'</aside><article><small>'+sectionName(selected+1)+'　·　'+list.length+' 节</small><h3>'+esc(book.title)+'</h3><p>'+esc(book.description)+'</p><div class="goto-slide"><label for="lessonWanted">快速定位</label><input type="search" id="lessonWanted" placeholder="课号、知识点或术语" autocomplete="off">'+btn('lessonLocate','进入课堂','goto','button royal','id="lessonLocate"')+'</div><div id="lessonPreview" aria-live="polite"></div><div class="sheet-rows"></div></article></div>','page-modal')
 const input=$('lessonWanted')
 const lookup=course.map(c=>[c.id,c.title,c.goal,c.short,c.ref.cn,...c.words.flat(),...c.guide.steps.flatMap(t=>[t.title,t.body]),c.example.src].join(' ').toLowerCase())
 const rows=$('modal').querySelector('.sheet-rows')
 function filter(){
   const word=input.value.toLowerCase().trim()
   const matches=!word?list:/^\d+(?:\.\d*)?$/.test(word)?course.filter(c=>c.id.startsWith(word)):course.filter((_,i)=>lookup[i].includes(word))
   const found=matches.find(c=>c.id===word)||matches.find(c=>!word&&c===course[idx])||matches[0]
   $('lessonLocate').disabled=!found
   $('lessonPreview').textContent=word?(found?'全课程匹配 '+matches.length+' 节　·　'+found.id+' '+found.title:'没有匹配的课程。可以试试更短的关键词。'):'选择一节开始，或输入关键词跨章节查找。'
   rows.innerHTML=matches.map(c=>'<button data-course="'+course.indexOf(c)+'" class="sheet-item'+(found===c?' sel':'')+'"><b>'+c.id+'</b><span>'+esc(c.title)+(c.ref.optional&&!c.title.startsWith('选学')?' <small>选学</small>':'')+'</span><em>'+c.time+' 分钟</em>'+ic('right')+'</button>').join('')
   rows.querySelector('.sel')?.scrollIntoView({block:'nearest'})
 }
 input.oninput=filter
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('lessonLocate').click()}}
 filter()
}
function activityBadge(i){
 if(!inClass)return ''
 const c=course[i]
 return '<small class="entry-sheet">'+(c.project?'综合练习':c.ref.optional?'选学':'')+'</small>'
}

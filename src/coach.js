export const norm=s=>String(s).replace(/\r\n?/g,'\n').split('\n').map(x=>x.trimEnd()).join('\n').trimEnd()
export function advise(d,src){
  const m=d.msg,c=d.code,line=src.split('\n')[d.line-1]||''
  if(/';' expected/.test(m))return '少了一个英文分号（;）。先看这一行末尾，再检查上一条语句。'
  if(/unclosed string/.test(m))return '字符串缺少配对的英文双引号。请在文字结束后、右括号之前检查。'
  if(/illegal character/.test(m))return 'Java 语法符号要用半角字符。检查引号、分号和括号，中文文字可以放在双引号里。'
  if(/unclosed character|empty character|too many characters/.test(m))return '单引号只能包住一个字符，表示一段文字请改用英文双引号。'
  if(/expected/.test(m)&&/[\(\)]/.test(m))return '括号没有配对。检查方法调用或条件两侧的圆括号。'
  if(/reached end of file/.test(m))return '代码提前结束。先从最里面的语句块向外检查，看看是否漏了右花括号 }。'
  if(/cannot find symbol/.test(m)){
    const name=m.match(/symbol:\s+(?:variable|class|method)\s+([^\s(]+)/)?.[1]||''
    if(name==='Scanner')return '找不到 Scanner。在文件最上面加入 import java.util.Scanner; 再试一次。'
    if(/print/i.test(name)||/\.pri/.test(line))return '检查输出方法的拼写。println 的末尾是小写字母 l 和 n，Java 区分大小写。'
    return '找不到'+(name?'“'+name+'”':'这个名称')+'。检查是否先声明再使用、大小写是否一致，以及它是否只在另一个花括号内有效。'
  }
  if(/cannot inherit from final/.test(m))return '这个类被 final 限制，不能继续 extends 它。确认要限制的是整个类，还是其中的一个方法。'
  if(/overridden method is final|overridden method does not throw|cannot implement|cannot override/.test(m)){
    if(/final/.test(m))return '父类在该方法上写了 final，子类可以调用已有实现，但不能再提供同签名的重写。'
    if(/throws|throw /.test(m))return '子类或接口实现扩大了受检异常范围。对照上层方法头，检查新增加的受检类型是否都被原声明涵盖。'
    if(/weaker access/.test(m))return '重写不能缩小可见范围。实现公开接口的方法时，要在方法头保留 public。'
    if(/return type/.test(m))return '重写的返回类型不符合原方法约定。核对父类或接口的返回类型，改变结果类型不能单独形成重载。'
  }
  if(/abstract.*cannot be instantiated|cannot be instantiated.*abstract/.test(m))return 'new 后面需要能实际创建的具体类。抽象类型可以留在等号左侧，右侧用已经实现全部所需操作的子类。'
  if(/is not abstract and does not override/.test(m))return '具体类还缺少抽象方法的实现。先核对方法名、参数和返回类型，再确认接口方法已写成 public。'
  if(/recursive constructor invocation/.test(m))return '构造之间发生循环委托。顺着 this(...) 的实参找到下一份构造，让整条路线最终进入可用的父类构造。'
  if(/first statement in constructor|before supertype constructor/.test(m))return '为兼容不同版本，把 this(...) 或 super(...) 放在当前构造的开始。核对所选 JDK 与构造调用次序。'
  if(/constructor .* cannot be applied/.test(m))return '没有找到匹配的构造。核对参数数量、类型和顺序。若子类没有显式写 super(...)，还要看父类是否提供可访问的无参入口。'
  if(/reference to .* is ambiguous/.test(m))return '编译器找到了多个可能的重载。明确写出实参类型，看看能否让其中一个签名成为最匹配的选择。'
  if(/type argument .*not within bounds/.test(m))return '给出的类型没有满足泛型上界。检查它是否提供了上界要求的父类型或接口，例如 Comparable<T>。'
  if(/has protected access|cannot be accessed from outside package/.test(m))return '当前代码位置不允许这样访问。核对类和成员属于哪个包，再检查继承关系与点号左边的声明类型。'
  if(/unclosed character literal|[‘’“”]/.test(line)&&/illegal/.test(m))return 'Java 语句使用半角引号。请先改动程序标点，字符串内容里原有的中文仍可保留。'
  if(/incompatible types/.test(m)&&/boolean/.test(m))return '判断条件需要 true 或 false。比较相等用 ==，单个 = 表示把右边的值存入变量。'
  if(/incompatible types|lossy conversion/.test(m))return '左右两边的类型不匹配。检查整数、小数和带双引号的文字是否混用。'
  if(/already defined/.test(m))return '这个名字已经声明过了。给现有变量赋新值时，去掉前面的类型名。'
  if(/not have been initialized/.test(m))return '变量可能还没有初始值。确保每条可能执行的分支都在使用前为它赋值。'
  if(/should be declared in a file named/.test(m))return '公开类型名需要和它所在的源文件名一致。当前这份是 '+(d.file||'Main.java')+'，请检查类名与文件分界，入口保留 Main。'
  if(/missing return statement/.test(m))return '方法承诺返回一个值，但某条执行路线可能走到末尾仍未 return。检查 if 条件不成立时的返回路径。'
  if(/unexpected return value/.test(m))return 'void 方法可以直接 return 退出，但不能把一个值带回调用者。请检查方法声明里的返回类型。'
  if(/illegal start|not a statement/.test(m))return '这条语句不完整或放错了位置。检查前一行的括号、等号后面的值和这里的运算符。'
  if(/non-static/.test(m))return 'main 是静态方法。调用实例方法或实例字段前，需要先创建相应对象。'
  if(/unreachable/.test(m))return '这一行永远不会执行。查看前面是否有无条件的 return、break 或一直为真的循环。'
  if(/package .*does not exist/.test(m))return '没有找到对应的包或类。检查导入路径，以及 System、String 等类名的首字母大小写。'
  if(/unreported exception/.test(m))return '这个调用可能抛出受检异常。请在方法体里用 try 与 catch 处理，或在方法声明的圆括号后写 throws 和相应异常类型。'
  if(/never thrown/.test(m))return '当前 try 中没有声明会抛出这类受检异常的操作。检查被调用方法是否缺少 throws 声明，以及 catch 的类型是否正确。'
  if(/has already been caught/.test(m))return '前面的 catch 已经接收了这种异常，请把具体的子类型放到更宽泛的父类型之前。'
  if(/weaker access/.test(m))return '实现接口或重写父类方法时，不能降低原方法的可见性。检查是否遗漏 public。'
  if(/does not override/.test(m))return '找不到要重写的声明。比较方法名、形参类型与返回类型，确认当前类确实继承或实现了相应类型。'
  if(/has private access/.test(m))return '这个成员被 private 保护。请通过所属对象提供的公开方法完成操作，或核对访问发生的位置。'
  if(/cannot assign a value to final/.test(m))return 'final 变量在初始化以后不能再指向别的值。区分重新给引用赋值和修改对象内部状态。'
  if(/cannot be applied/.test(m))return '调用时传入的参数与方法声明不匹配。对照下面的原始消息检查个数和类型。'
  if(c.includes('warn'))return '这是编译器警告。程序可能可以运行，请查看下面的原始消息。'
  return '请从这一条编译信息开始排查。修复后重新编译，有时后续问题也会一起消失。'
}
export function failure(r){
  if(!r)return null
  const msg=r.err||'',line=r.errorLine||Number(msg.match(/\(Main.java:(\d+)\)/)?.[1]||0)
  const err=(title,text)=>({title,text,line,raw:msg})
  if(r.timed)return err('运行超时','程序已停止。检查循环条件是否一直成立，索引或计数器是否有更新。')
  if(r.limit)return err('输出超过限制','输出超过 16 KiB，已停止程序。看看输出语句是否在不停重复的循环内。')
  if(!r.exit)return null
  if(/AssertionError/.test(msg))return err('检查没有通过','断言发现实际状态不符合预期。定位第一个失败的条件，比较该步输入、期望与实际结果。')
  if(/NoSuchFileException|FileNotFoundException/.test(msg))return err('找不到练习文件','检查路径与文件名是否一致，是否需要先创建文件或在没有存档时按空数据启动。')
  if(/DateTimeParseException/.test(msg))return err('日期无法解析','检查输入和格式是否对应，并确认日期真实存在。尤其留意月份、闰日和前导零。')
  if(/IllegalArgumentException/.test(msg))return err('参数不符合要求','回看调用时交给方法的各个值。先检查范围和格式，再读原始消息里说明的限制。')
  if(/ClassCastException/.test(msg))return err('实际对象与转型目标不符','引用转换不会给对象换身份。检查原对象是怎样创建的，在使用专门方法前先判断 instanceof。')
  if(/NegativeArraySizeException/.test(msg))return err('数组长度为负数','请在执行 new 之前核对本次长度。允许零个位置，但不能使用负数创建数组。')
  if(/ConcurrentModificationException/.test(msg))return err('遍历中的集合发生了结构修改','检查增强循环里是否给正在遍历的列表直接增删元素。可以先把目标项放进另一份列表。')
  if(/NotSerializableException/.test(msg))return err('某个关联对象不能写入对象流','从要写入的对象沿字段继续检查。圆与其圆心等普通关联对象都要满足序列化要求。')
  if(/SQLException|SQLSyntaxErrorException|SQLIntegrityConstraintViolationException/.test(msg))return err('数据库操作未完成','从原始错误里核对建表顺序、主键、语句与参数编号。每次运行都使用单独的临时数据库。')
  if(/ArithmeticException/.test(msg))return err('算术异常',msg.includes('/ by zero')?'整数除法或取余的除数为 0。检查除数来自哪个变量，在运算前处理零值。':'数值运算失败，请核对操作数。')
  if(/InputMismatch/.test(msg))return err('输入类型不符','读取整数时遇到了无法解析的内容。切换到“输入数据”，用空格或换行隔开整数。')
  if(/NoSuchElement|EOFException/.test(msg))return err('没有更多输入','代码尝试继续读取，但输入已经用完。核对读取次数以及输入的第一项是否代表数量。')
  if(/IndexOutOfBounds/.test(msg))return err('下标越界','下标从 0 开始，长度为 n 时最后一个有效下标是 n − 1。检查循环上限。')
  if(/NumberFormatException/.test(msg))return err('数字转换失败','检查输入是否包含文字、额外空格，或超过目标类型的范围。')
  if(/NullPointerException/.test(msg))return err('使用了空引用','某个对象当前为 null。检查它在使用前是否已创建，或方法是否返回了 null。')
  if(/StackOverflow/.test(msg))return err('调用层数过多','检查递归有没有终止条件，以及每次调用是否越来越接近终点。')
  if(/OutOfMemory/.test(msg))return err('内存不足','请缩小数组或集合，检查循环里是否不断创建对象。')
  if(/Main method|main method|Could not find or load/.test(msg))return err('找不到入口','请保留 Main 类和 public static void main(String[] args) 方法，并去掉 package 声明。')
  if(/AccessControlException|access denied/.test(msg))return err('操作受限','这次操作超出了当前练习的权限。文件练习请使用提供的 lab.dir 路径，不要访问外部文件、网络或启动其他程序。')
  return err('程序异常退出','请查看原始异常信息和最近执行的一行代码。')
}
export function mark(r,t){
 if(!r||failure(r)||norm(r.out)!==norm(t.out))return false
 if(t.binaryFile&&!(r.binaryBytes>0)||t.previewFile&&!r.preview||t.rectangle&&r.pictureIssue!=='')return false
 const saved=t.textFile?r.lessonText:r.file
 return t.file==null||typeof saved==='string'&&norm(saved)===norm(t.file)
}
export function difference(actual,expected){
  const a=Array.from(norm(actual)),b=Array.from(norm(expected))
  let j=0
  while(j<a.length&&a[j]===b[j])j++
  const part=b.slice(0,j).join('').split('\n')
  const show=v=>v===undefined?'结束':v==='\n'?'换行':v===' '?'空格':v==='\t'?'制表符':'“'+v+'”'
  return '输出第 '+part.length+' 行第 '+(Array.from(part.at(-1)).length+1)+' 列，期望'+show(b[j])+'，实际'+show(a[j])+'。'
}
export function clue(q,r,t,src){
  const f=failure(r)
  if(f)return f
  if(!r||!t)return null
  if(mark(r,t))return {title:'这组输入通过',text:'结果与预期一致。试着换一个临界值，观察程序是否仍然正确。'}
  if(t.rectangle&&r.pictureIssue)return {title:'画布与要求还有差别',text:r.pictureIssue}
  if(norm(r.out)===norm(t.out)){
    if(t.previewFile&&!r.preview)return {title:'还没有取得绘图结果',text:'请让提供的预览代码把画布写到本次练习目录的 preview.png，确认画布大小与格式。'}
    if(t.binaryFile&&!(r.binaryBytes>0))return {title:'还没有写出对象文件',text:'用对象输出流写入练习目录中的 mydata.bin，再从这个文件读回自己创建的对象。'}
    if(t.textFile&&t.file!=null)return {title:'控制台正确，文本文件仍需检查',text:typeof r.lessonText==='string'?difference(r.lessonText,t.file):'在练习目录中没有读到 mydata.txt。确认文件名、写入位置和输出流是否关闭。'}
  }
  if(t.file!=null&&norm(r.out)===norm(t.out))return {title:'控制台输出正确，存档内容不同',text:typeof r.file==='string'?difference(r.file,t.file):'找不到 inventory.txt。请检查是否写入了指定文件，并在结束前关闭写入器。'}
  const lines=src.split('\n'),pin=rx=>lines.findIndex(s=>rx.test(s)) + 1
  const at=(line,title,text)=>({line,title,text})
  if(q.oop&&q.id==='1.16'&&t.input.trim()==='60'){
    const line=pin(/^\s*(?:}\s*)?else\s+if\s*\(\s*score\s*>\s*60\s*\)/)
    const step=r.steps?.findIndex(s=>s.line===line&&s.vars?.score==='60')
    if(line&&step>=0)return {...at(line,'60 分为什么落到 RETRY？','当前 score 是 60。判断 60 > 60 得到 false，因此走到了下一条分支。题目把 60 算作及格，请检查这里是否要接纳相等。'),step}
  }
  if(!q.oop&&q.id==='4.2'){
    const line=pin(/while\s*\(\s*i\s*<\s*n\s*\)/)
    const idx=r.steps?.findIndex(s=>s.line===line&&s.vars.i===s.vars.n)
    const s=r.steps?.[idx],next=r.steps?.[idx+1]
    if(line&&s&&next&&Number(s.vars.n)>0&&Number(r.out)===Number(t.out)-Number(t.input)&&next.line>line+1&&/println/.test(lines[next.line-1])){
      return {...at(line,'最后一项没有加入总和','当 i = '+s.vars.i+' 时，'+s.vars.i+' < '+s.vars.n+' 不成立，程序从循环跳到了第 '+next.line+' 行。想一想，等于 n 的这一轮该不该执行？'),step:idx}
    }
  }
  if(!q.oop&&q.id==='3.1'&&t.input==='30'&&pin(/price\s*>\s*30/))return at(pin(/price\s*>\s*30/),'检查免运费的门槛','30 > 30 为假。题目里的“满 30”包含 30 本身。')
  if(!q.oop&&q.id==='3.2'&&pin(/member.*\|\|.*amount/))return at(pin(/member.*\|\|.*amount/),'检查条件之间的关系','|| 允许只满足一项。题目要求两项同时满足，试试把这组输入拆成两个判断。')
  if(!q.oop&&q.id==='4.1'&&pin(/while\s*\(\s*n\s*>\s*1\s*\)/))return at(pin(/while\s*\(\s*n\s*>\s*1\s*\)/),'倒计时停得太早','当 n 为 1 时条件已经不成立，但题目要求打印 1。')
  if(!q.oop&&q.id==='2.2'&&pin(/count\s*\*\s*8\s*\+\s*2/))return at(pin(/count\s*\*\s*8\s*\+\s*2/),'哪一项需要乘份数？','当前先乘 8，最后才加一次 2。检查每份是否都包含了配料费。')
  // A concrete equal-boundary branch before the first mismatching line is worth replaying.
  // This identifies an observation, not a proof that changing the operator is the only repair.
  const actual=norm(r.out).split('\n'),wanted=norm(t.out).split('\n')
  const firstDiff=actual.findIndex((s,k)=>s!==wanted[k])
  if(r.steps?.length&&firstDiff>=0&&!r.steps.some(s=>s.thread&&s.thread!=='main')){
    for(let i=r.steps.length-1;i>=0;i--){
      const frame=r.steps[i],line=frame.line
      const m=lines[line-1]?.trim().match(/^(?:}\s*)?(?:else\s+)?if\s*\(\s*([a-zA-Z_$][\w$]*)\s*(<=|>=|<|>)\s*(-?\d+|[a-zA-Z_$][\w$]*)\s*\)\s*\{?\s*(?:\/\/.*)?$/)
      if(!m||(frame.out||'').split('\n').length-1>firstDiff)continue
      const left=frame.vars[m[1]],right=frame.vars[m[3]]??m[3]
      if(!/^-?\d+$/.test(left)||!/^-?\d+$/.test(right)||BigInt(left)!==BigInt(right))continue
      const truth=m[2].includes('=')?'true':'false'
      return {title:'核对相等时的分支',line,step:i,text:'这一步 '+m[1]+' 为 '+left+'，判断 '+left+' '+m[2]+' '+right+' 得到 '+truth+'。核对题意是否应当包含相等的情况。'+(t.tip?' '+t.tip:'')}
    }
  }
  if(q.oop&&q.edits?.length){
    const original=q.starter.split('\n')
    const unchanged=q.edits.filter(i=>lines[i-1]!=null&&lines[i-1].trim()===original[i-1]?.trim()&&
      (lines[i-1].trim()||i>1&&lines[i-2]?.trim()===original[i-2]?.trim()&&lines[i]?.trim()===original[i]?.trim()))
    if(unchanged.length){
      const found=unchanged.find(i=>r.steps?.some(f=>f.line===i))
      const line=found||unchanged[0],step=r.steps?.findIndex(f=>f.line===line)
      const comment=!lines[line-1].trim()||lines[line-1].trim().startsWith('//')
      const hint=t.tip||q.hints[Math.min(q.edits.indexOf(line),q.hints.length-1)]||q.hints[0]
      return {title:'核对「'+t.what+'」',line,...(step>=0?{step}:{}),text:(norm(r.out)?difference(r.out,t.out):'程序还没有打印本题要求的内容。')+
        (comment?'第 '+line+' 行附近的步骤还未补全。':'这里还保留着起步代码的写法。')+hint}
    }
  }
  if(q.oop&&firstDiff>=0&&norm(r.out)&&r.steps?.length){
    const step=r.steps.findIndex((f,i)=>/System\.out\.print/.test(lines[f.line-1])&&
        (f.out||'').split('\n').length-1<=firstDiff&&((r.steps[i+1]?.out??r.out).split('\n').length-1>firstDiff))
    if(step>=0)return {title:'从这次输出向前检查',line:r.steps[step].line,step,text:difference(r.out,t.out)+'这是打印相应内容的位置。可回到前几步核对取值。'+(t.tip||q.hints[0])}
  }
  if(!norm(r.out))return at(0,'还没有输出','程序执行结束，但没有打印内容。确认输出语句存在，并且在这组输入下会执行。')
  return at(0,'检查「'+t.what+'」',difference(r.out,t.out)+' '+(t.tip||q.hints[0]))
}

const comparisons={'<':(a,b)=>a<b,'<=':(a,b)=>a<=b,'>':(a,b)=>a>b,'>=':(a,b)=>a>=b,'==':(a,b)=>a===b,'!=':(a,b)=>a!==b}
export function describe(trace,j,src){
  const s=trace.steps[j],next=trace.steps[j+1],row=src.split('\n')[s.line-1]?.trim()||''
  const before=s.vars,after=next&&next.thread===s.thread&&next.stack.join()===s.stack.join()?next.vars:before
  let vars={...after}
  for(const k in vars)if(/^Scanner #/.test(vars[k]))delete vars[k]
  const delta=Object.keys(vars).find(k=>vars[k]!==before[k]),val=k=>before[k]??k
  const out=next?next.out:trace.cut?s.out:trace.out
  let label='执行语句',expression=row,note=next?'接下来执行第 '+next.line+' 行。':'本次执行已结束。'
  const entered=next&&next.stack.length>s.stack.length,leaving=next&&next.stack.length<s.stack.length
  const condition=row.match(/^(?:}\s*)?(?:else\s+)?(?:if|while)\s*\(\s*([A-Za-z_$][\w$]*)\s*(<=|>=|==|!=|>|<)\s*(-?\w+)\s*\)/)
  if(next&&next.thread!==s.thread){
    label='切换线程';expression=row;note='当前记录属于 '+s.thread+'。下一个可见位置在 '+next.thread+'，这次顺序不代表每次都相同。'
  }else if(entered){
    label='进入调用';expression=next.stack[0]
    note='暂停当前表达式，进入 '+next.stack[0]+'。调用结束后再回到 '+(s.stack[0]||'上层')+'。'
  }else if(leaving){
    label='返回上层';expression=s.stack[0]
    note='这次调用即将结束。下一步回到 '+(next.stack[0]||'调用者')+'，继续第 '+next.line+' 行。'
  }else if(condition&&[val(condition[1]),val(condition[3])].every(v=>/^-?(?:0|[1-9]\d*)$/.test(v))){
    const [,x,op,y]=condition,a=val(x),b=val(y),pass=comparisons[op](BigInt(a),BigInt(b))
    const loop=condition[0].includes('while')
    label=loop?'循环判断':'分支判断'
    expression=a+' '+op+' '+b+'  →  '+pass
    note=(pass?'条件成立':'条件不成立')+(loop?(pass?'，进入循环体。':'，退出循环。'):(pass?'，进入这个分支。':'，跳过这个分支。'))+(next?'下一步到第 '+next.line+' 行。':'')
  }else if(/^catch\s*\(|^}\s*catch\s*\(/.test(row)){
    label='捕获异常';expression=row.replace(/^}\s*/,'')
    note='这里是异常处理的位置。核对参数类型与下一步的执行行，看程序是否进入处理分支。'
  }else if(/^throw\s+/.test(row)){
    label='抛出异常';expression=row
    note='这条路线不会继续执行后面的普通语句。查看相应的捕获和清理动作。'+(next?'下一处运行记录在第 '+next.line+' 行。':'')
  }else if(row.includes('new Scanner')){
    label='准备输入';expression='Scanner';note='准备好输入读取器，执行 next、nextInt 或 nextLine 时才会读取相应数据。'
  }else if(/^System\.err\.print/.test(row)){
    label='标准错误流';expression=row;note='这一次写向 System.err。下方的标准输出保持独立，完整诊断可在运行结果区查看。'
  }else if(/^System\.out\.print/.test(row)){
    label='程序输出';expression='输出 '+(out?.slice(s.out.length).replace(/\n/g,'↵')||'');note='↵ 表示换行。下方保留截至这一步的标准输出。'
  }else if(row.startsWith('for')){
    label='循环控制';expression=delta?delta+' = '+vars[delta]:row;note=(next&&next.line===s.line+1?'进入下一轮。':'')+(next?'接下来执行第 '+next.line+' 行。':'')
  }else if(delta){
    const m=row.match(/^(\w+)\s*\+=\s*(\w+)\s*;/)
    label=row.includes('nextInt')?'读取数据':before[delta]===undefined?'创建变量':'更新变量'
    expression=delta+' = '+vars[delta]
    note=before[delta]===undefined?'变量 '+delta+' 的初始值为 '+vars[delta]+'。':delta+' 从 '+before[delta]+' 变为 '+vars[delta]+'。'
    if(m&&m[1]===delta&&/^-?\d+$/.test(before[delta])&&/^-?\d+$/.test(val(m[2])))expression=before[delta]+' + '+val(m[2])+' = '+vars[delta]
  }else if(row==='}'||row.startsWith('return')){
    label='返回';expression=s.stack[0]||'main()'
    note=next?'从当前方法返回。':'当前方法执行结束。'
  }
  if(!next&&trace.cut){label='回放截断';note='只记录前 160 步。完整运行结果见下方。'}
  if(!next&&failure(trace)){label='执行中断';note=failure(trace).text}
  return {s,next,row,vars,before,delta,out,label,expression,note}
}

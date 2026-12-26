import {parser} from '@lezer/java'

// These checks are coaching signals for the specified tasks, never evidence of thread safety.
function inspect(src) {
  const tree=parser.parse(src)
  const calls=new Map(),locks=new Set(),recur=new Set(),methods=[]
  const nameOf=n=>n?src.slice(n.from,n.to):''
  function containing(n){
    for(let a=n.parent;a;a=a.parent)if(a.name==='MethodDeclaration')return a
  }
  tree.iterate({enter(ref){
    const n=ref.node
    if(n.name==='MethodDeclaration'){
      const name=nameOf(n.getChild('Definition'))
      methods.push(name)
      if(n.getChild('Modifiers')?.getChild('synchronized'))locks.add(name)
    }
    if(n.name==='SynchronizedStatement'){
      const m=containing(n)
      if(m)locks.add(nameOf(m.getChild('Definition')))
    }
    if(n.name==='MethodInvocation'){
      const call=nameOf(n.getChild('MethodName')).trim()
      const m=containing(n)
      if(!call)return
      calls.set(call,(calls.get(call)||0)+1)
      if(m&&call===nameOf(m.getChild('Definition')))recur.add(call)
    }
  }})
  return {uses:(fn,n=1)=>(calls.get(fn)||0)>=n,locks,recur,methods}
}
export function technique(id,src,lab=''){
  if(!['12.2','12.3','12.4','12.5'].includes(id))return ''
  const {uses,locks,recur}=inspect(src)
  if(id==='12.2'&&!recur.size)return '结果正确。这个练习要求用递归求解。请保留能直接返回的基础情况，再让方法调用自身处理规模更小的输入。'
  if(id==='12.3'){
    const n=lab.includes('改一个方法名')?1:2
    if(!uses('start',n)||!uses('join',n))return '这次输出正确。按本题提供的框架，还需要通过 start() 启动'+(n===2?'两条线程，并分别':'工作线程并通过')+' join() 等待结果。直接调用 run() 仍在当前线程上执行。'
  }
  if(id==='12.4'){
    if(lab.includes('计数器')){
      if(!uses('incrementAndGet')&&!uses('getAndIncrement')&&!uses('addAndGet')&&!uses('getAndAdd')&&!uses('updateAndGet')&&!uses('compareAndSet')&&!locks.size)return '这次总数恰好正确。get 和 set 分开时，两条线程仍可能读到相同旧值。本步请用 incrementAndGet() 或等价的原子更新。'
    }else{
      const fn=lab?'sellOne':'sell'
      if(!locks.has(fn)&&!(uses('lock')&&uses('unlock')))return '这次库存结果正确，但在 '+fn+' 方法里还没有找到同步保护。请按本步要求用 synchronized 把检查与更新共同保护起来，再核对两个线程使用同一个对象。'
    }
  }
  if(id==='12.5'&&(!uses('submit')||!uses('get')||!uses('shutdown')))return '输出已匹配。请再确认本题要求的三个动作。用 submit 提交、用 Future.get 收取结果，最后让线程池 shutdown。'
  return ''
}

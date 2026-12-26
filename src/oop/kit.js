import {byId} from './map.js'
import {unit,variants,C,W,L,P,T,D,J as base} from '../next/shared.js'
export {C,W,L,P,T,D,variants}
const libs={
 'java.io':'File FileInputStream FileOutputStream FileReader FileWriter Serializable ObjectInputStream ObjectOutputStream NotSerializableException ObjectStreamException InvalidClassException PrintStream',
 'java.util':'InputMismatchException',
 'javax.swing':'SwingUtilities JPanel JLabel JFrame JDialog JButton JTextField JTextArea JOptionPane JCheckBox JComponent JFileChooser JMenuBar JMenu JMenuItem BorderFactory SwingConstants JRootPane UIManager JTextPane',
 'java.awt':'Graphics Font Color Dimension GridBagLayout Insets FlowLayout GridLayout BorderLayout EventQueue',
 'java.awt.image':'BufferedImage',
 'javax.imageio':'ImageIO'
}
export function J(body,members='',peers='',extra=''){
 const code=base(body,members,peers,extra)
 const pieces=code.split(/(?=^\/\/ file: )/m)
 return pieces.map(raw=>{
   const marker=raw.match(/^\/\/ file: .*\n/)?.[0]||''
   const part=raw.slice(marker.length),imports=[]
   for(const [pkg,list] of Object.entries(libs)){
     for(const key of list.split(' ')){
       if(new RegExp('(?:^|[^\\w.])'+key+'\\b').test(part)&&!part.includes('import '+pkg+'.'+key+';'))imports.push('import '+pkg+'.'+key+';')
     }
   }
   return marker+(imports.length?imports.join('\n')+(part.startsWith('import ')?'\n':'\n\n'):'')+part
 }).join('')
}
export function R(title,body,code,want,why,miss,help,input='',full){
 const s=W(title,body,code,'请写出程序的标准输出。'+(input?' 本次输入为 ~'+input+'~。':'')+(want.includes('\n')?' 按程序实际换行。':''),want,why,miss,help)
 s.live={input,source:full||(/public class Main\b/.test(code)?code:J(code))}
 if(code.includes('// 课堂支架，将组件实际绘制'))s.show=code.replace(/    \/\/ 课堂支架，将组件实际绘制[\s\S]*?\n\}/,'    // 预览辅助方法省略。运行验证中可查看完整代码。\n}')
 return s
}
export function B(title,body,template,cases,help,why,extra=''){
 const [a,b]=variants(template)
 const scanner=/\bin\s*\./.test(a+'\n'+b)&&!/\bScanner\s+in\b/.test(a+b)?'Scanner in = new Scanner(System.in);\n':''
 const frame=J(scanner+'// BEGIN\n'+b+'\n// END','','',extra).replace(/\/\/ BEGIN[\s\S]+?\/\/ END/,'__EDIT__')
 return L(title,body,template,cases,help,why,frame,scanner?'补全 main 内的语句，已准备 Scanner in':'补全 main 内的语句')
}
// Insert only the editable region into a complete source. Derive the import list from the working code.
export function F(title,body,part,cases,help,why,frameMaker,label){
 const [a,b]=variants(part)
 const whole=frameMaker('// EDITBEGIN\n'+b+'\n// EDITEND')
 const frame=whole.replace(/\/\/ EDITBEGIN[\s\S]+?\/\/ EDITEND/,'__EDIT__')
 if(!frame.split('\n').some(x=>x.trim()==='__EDIT__'))throw Error('可编辑区域需要独占一行 '+title)
 return L(title,body,[a,b],cases,help,why,frame,label||'只写指定的方法或类型，展开完整程序可看调用处')
}
// Restrictions of the starter, not a demand that learners follow a single solution.
// Keep the initial line numbers only as hints if a student has left that prompt in place.
function editLines(template){
 if(typeof template!=='string')return []
 const lines=[]
 let j=0,draft=''
 for(const m of template.matchAll(/⟦([\s\S]*?)¦([\s\S]*?)⟧/g)){
    draft+=template.slice(j,m.index)
    const number=draft.split('\n').length
    lines.push(number)
    draft+=m[1];j=m.index+m[0].length
 }
 return [...new Set(lines)]
}
export function teach(id,mins,goal,words,steps,example,exercise,wrap,opts={}){
 const ref=byId[id]
 if(!ref)throw Error('没有目录 '+id)
 const q=unit([id,ref.title,ref.short,mins,goal],steps,wrap,example,exercise,{ref,words,oop:true,...opts})
 q.guide.words=words
 q.edits=editLines(exercise[2])
 if(q.textFile)for(const t of q.cases)t.textFile=true
 if(q.binaryFile)for(const t of q.cases)t.binaryFile=true
 if(q.previewFile)for(const t of q.cases)t.previewFile=true
 if(q.id==='10.4')for(const t of q.cases)t.rectangle=true
 return q
}
export function challenge(ch,link,title,brief,format,template,tests,hints,insight,opts={}){
 const [starter,answer]=variants(template)
 return {id:'R'+ch,ch,title,link,short:'综合挑战',time:ch===1?25:35,goal:brief,brief,format,starter,answer,tests,
  hints,insight,cases:tests.map(([input,out,what,tip])=>({input,out,what,tip})),challenge:true,oop:true,edits:editLines(template),...opts}
}

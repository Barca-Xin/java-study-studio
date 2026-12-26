import {unit,C,W,L,P,T,D,J,variants} from './shared.js'
export {C,W,L,P,T,D,J}
export function U(meta,words,steps,wrap,example,exercise,options={}){
 const original=unit(meta,steps,wrap,example,exercise,{words,...options})
 return original
}
// Build a prediction with a program that can be inspected without leaving the reading page.
export function R(title,body,code,want,why,miss,help,input='',program=null){
 const s=W(title,body,code,'写出标准输出。'+(input?' 输入为 ~'+input+'~。':'')+(want.includes('\n')?' 一行对应一行。':''),want,why,miss,help)
 s.live={input,source:program||(/public class Main\b/.test(code)?code:J(code))}
 return s
}
// Show only the editable part until the student asks for the full Java source.
export function B(title,body,template,cases,help,why,flags=''){
 const [start,done]=variants(template)
 const scan=/\bin\s*\./.test(start+'\n'+done)?'Scanner in = new Scanner(System.in);\n':''
 const wrapped=J(scan+'// START\n'+done+'\n// FINISH','','',flags)
 const frame=wrapped.replace(/\/\/ START[\s\S]+?\/\/ FINISH/,'__EDIT__')
 return L(title,body,template,cases,help,why,frame,scan?'补全 main 内的代码，已准备 Scanner in':'在 main 中补全语句')
}

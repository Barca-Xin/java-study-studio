// The three alternatives of a reasoning check each have their own response.
// "help" is a second, simpler example or a different way to work out the idea.
export function choose(title,body,show,prompt,a,fa,b,fb,c,fc,help){
  const answers=[{value:a,why:fa,ok:true},{value:b,why:fb},{value:c,why:fc}]
  const k=Array.from(title+prompt).reduce((h,s)=>((h*31+s.codePointAt(0))>>>0),5)%3
  return {type:'choose',title,body,show,prompt,answers:answers.slice(k).concat(answers.slice(0,k)),help}
}
export const write=(title,body,show,prompt,want,why,miss,help)=>({type:'write',title,body,show,prompt,want,why,miss,help})
export const lab=(title,body,initial,solution,cases,help,why)=>({type:'lab',title,body,initial,solution,cases,help,why})
export const table=(heads,...rows)=>({heads,rows})
export const pair=(left,right,labels=['第一种写法','第二种写法'])=>({left,right,labels})
export const topic=(steps,reflect,model,checks,faq)=>({steps,reflect,model,checks,faq})
export function scaffold(src,step){
  if(step?.frame){
    const lines=step.frame.split('\n'),i=lines.findIndex(line=>line.trim()==='__EDIT__')
    if(i<0)throw Error('随堂代码位置缺失')
    const pad=lines[i].match(/^\s*/)[0]
    lines.splice(i,1,...src.split('\n').map(line=>line?pad+line:''))
    return {source:lines.join('\n'),offset:i,usesInput:/\bin\./.test(step.frame+src)}
  }
  const useScanner=/\bin\s*\.\s*next/.test(src)&&!/\bScanner\s+in\b/.test(src)
  const first=(useScanner?'import java.util.Scanner;\n':'')+'public class Main {\n    public static void main(String[] args) {\n'+(useScanner?'        Scanner in = new Scanner(System.in);\n':'')
  return {source:first+src.split('\n').map(t=>'        '+t).join('\n')+'\n    }\n}',offset:first.split('\n').length-1,usesInput:useScanner}
}

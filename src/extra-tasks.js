// All content from the provider and imported backups is data. Only this file supplies a starter.
function field(x,what,n,blank=false,lines=false){
 if(typeof x==='number'&&Number.isFinite(x))x=String(x)
 if(typeof x!=='string'||(!blank&&!x.trim())||x.length>n||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202A-\u202E\u2066-\u2069]/.test(x))throw Error(what+'需要'+(blank?'':'非空')+'文本，限 '+n+' 字。')
 return lines?x.replace(/\r\n?/g,'\n').replace(/\n+$/,''):x.trim()
}
export function readExercise(raw){
 let x=raw
 if(typeof x==='string'){
    const s=x.trim().replace(/^```(?:json)?\s*/i,'').replace(/```\s*$/,'')
    try{x=JSON.parse(s)}catch{throw Error('出题结果不是完整的 JSON。可以换一个更具体的要求，或在模型设置中检查 JSON 模式。')}
 }
 if(!x||typeof x!=='object'||!Array.isArray(x.cases)||!x.cases.length||x.cases.length>8)throw Error('题目必须有 1 到 8 组用例。')
 const seen=new Set()
 const cases=x.cases.map((c,i)=>{
    const pre='用例 '+(i+1)+' 的'
    const input=field(c?.input,pre+'输入',1200,true,true),out=field(c?.out??c?.output,pre+'期望输出',1200,false,true)
    if(seen.has(input))throw Error('有两组完全相同的输入。请检查第 '+(i+1)+' 组。')
    seen.add(input)
    return {input,out,what:field(c?.what||'数据 '+(i+1),pre+'说明',85),tip:field(c?.why??c?.tip,pre+'手算依据',410)}
 })
 if(cases.length<3&&(cases.length!==1||cases[0].input!==''))throw Error('有输入的程序至少要有三组不同用例，请再补一组边界数据。')
 if(!Array.isArray(x.hints)||x.hints.length<2||x.hints.length>5)throw Error('题目需要 2 到 5 条递进的提示。')
 return {title:field(x.title,'标题',54).replace(/\s+/g,' '),brief:field(x.brief,'题目',1350),format:field(x.format,'输入输出格式',1050),cases,hints:x.hints.map(s=>field(s,'提示',360)),insight:field(x.insight,'总结',460)}
}
export const newId=()=>('ai'+crypto.randomUUID().replaceAll('-','').slice(0,18))
export function extraExercise(info,linked){
 const task=readExercise(info)
 const scan=task.cases.some(c=>c.input!=='')
 const starter=(scan?'import java.util.Scanner;\n\n':'')+'public class Main {\n    public static void main(String[] args) {\n'+(scan?'        Scanner in = new Scanner(System.in);\n':'')+'        // 请按题意编写自己的代码\n        \n    }\n}'
 return {...task,id:info.id,link:linked.id,ch:linked.ch,starter,time:[12,22,35][info.level]||20,short:'AI 加练',challenge:true,extra:true,
   note:'这道题的预期结果来自模型，可在“核对题目”中检查手算依据和修订用例。提交检测使用当前 JDK。'}
}
export function cleanExtras(extras,lessons){
 if(!Array.isArray(extras))return []
 if(extras.length>100)throw Error('追加题超过题库上限。')
 const result=[],ids=new Set()
 for(const x of extras){
   if(!x||typeof x.id!=='string'||!/^ai[a-f0-9]{18}$/.test(x.id)||ids.has(x.id)||!lessons.some(c=>c.id===x.link))throw Error('附加练习没有对应的课堂或题号重复。')
   ids.add(x.id)
   result.push({...readExercise(x),id:x.id,link:x.link,level:[0,1,2].includes(x.level)?x.level:1,source:field(x.source||'兼容模型','模型名',160),created:Number.isSafeInteger(x.created)?x.created:0,edited:!!x.edited})
 }
 return result
}

import {J,W,L,variants} from '../next/shared.js'
export {J}
// Each added step comes after all existing indexed steps to keep older attempts addressable.
// A live example is an actual Java program. The values in its walk-through are checked in tests.
export function depth(id,words,worked,activity){
 const [title,body,code,want,why,miss,help,input='',src]=worked
 const whole=/public class Main\b/.test(code)
 const step=W(title,body,code,'写出这段程序的标准输出。'+(input?' 本次输入为 ~'+input+'~。':'')+(want.includes('\n')?' 每行对应一行结果。':''),want,why,miss,help)
 step.live={source:src||(whole?code:J(code)),input}
 step.deeper=true
 const lab=L(...activity)
 lab.deeper=true
 if(!lab.frame){
   const [a,b]=variants(activity[2])
   const scanner=/\bin\s*\./.test(a+'\n'+b)?'Scanner in = new Scanner(System.in);\n':''
   const wrapped=J(scanner+'// BEGIN\n'+b+'\n// END')
   lab.frame=wrapped.replace(/\/\/ BEGIN[\s\S]+?\/\/ END/,'__EDIT__')
 }
 if(lab.frame.includes('Scanner in =')&&!lab.label)lab.label='只写 main 内语句，已准备 Scanner in'
 return [id,{words,steps:[step,lab]}]
}

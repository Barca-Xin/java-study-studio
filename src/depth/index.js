import {basics} from './basics.js'
import {data} from './data.js'
import {objects} from './objects.js'
import {engineering} from './engineering.js'
import {advanced} from './advanced.js'
const extras=new Map([...basics,...data,...objects,...engineering,...advanced])
export function booksFor(lessons,original){
 return original.map((t,index)=>{
   const lesson=lessons[index]
   const extra=extras.get(lesson.id)
   return {...t,steps:t.steps.concat(extra?.steps||[]),words:extra?.words||lesson.words||[],oldSize:t.steps.length}
 })
}
export const minutesFor=id=>extras.has(id)?(Number(id.split('.')[0])<5?10:15):0

import {first} from './guide-1.js'
import {second} from './guide-2.js'
import {third} from './guide-3.js'
import {fourth} from './guide-4.js'
import {extension} from './next/index.js'
import {course} from './course.js'
import {booksFor} from './depth/index.js'
export const units=booksFor(course,[...first,...second,...third,...fourth,...extension.map(item=>item.guide)])
export {scaffold} from './guide-model.js'

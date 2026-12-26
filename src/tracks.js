import {course as studio,chapters as standard} from './course.js'
import {units as current} from './guide.js'
import {challenges as problems} from './challenge.js'
import {classVersions} from './oop/versions.js'
import {versionPairs as pairs} from './versions.js'
import {course as oop,units as guided,chapters as titles,books,overviews as intro} from './oop/index.js'
import {challenges as finals} from './oop/challenges.js'
const option='java-studio-selected-track'
const legacy=localStorage.getItem(option)==='extended'
export const inClass=!legacy
export const track=legacy?'extended':'oop'
export const course=legacy?studio:oop
export const chapters=legacy?standard:titles
export const units=legacy?current:guided
export const challenges=legacy?problems:finals
export const core=course.filter(c=>!c.ref?.optional)
export const readings=books
export const textbookIntro=intro
export const label=inClass?'基础精讲':'项目实战'
export const otherLabel=inClass?'项目实战':'基础精讲'
export const keyForTrack=legacy?'java-course-v1':'java-class-oop-1'
export const swap=()=>{localStorage.setItem(option,legacy?'oop':'extended');window.studio.refreshCourse()}
export const demoIndex=legacy?10:Math.max(0,course.findIndex(c=>c.id==='1.16'))
export const projectIndex=legacy?12:Math.max(0,course.findIndex(c=>c.id==='1.22'))
export const versionPairs=legacy?pairs:classVersions
export const versionExercises=versionPairs.flatMap(p=>[p.classic,p.modern])
export const classPlan=[
 [1,1,'让一段指令按自己的规则运行','1.22','从标点和名字写到循环，完成课堂的乘法表。','改变表格上限，列出每行边界和第一项、最后一项。'],
 [2,3,'把对象画出来，再写成相互调用的类','3.7','用十个时刻解释灯光参数，组装相框与信标。','改动一个共享的信标位置，再换掉一个引用，分别预测其他对象能观察到什么。'],
 [4,5,'理解子类能使用什么、实际执行哪一段','5.8','从 Member 和 Creator 的构造顺序，走到重写、多态与向下转换。','用三种声明类型的变量指向同一个创作者，解释能调用哪些方法和真实的运行结果。'],
 [6,7,'约定共同能力，也约定怎样报告失败','7.8','让图形实现面积约定，用接口统一操作，再为异常选择合适的责任边界。','比较不同实际对象，再加入一个不合法输入，解释会由谁捕获并处理。'],
 [8,9,'处理一组对象，写出并重新读回它们','9.4','先用数组和泛型管理数据，再用文件和对象流核对还原前后的内容。最后两节数据库选学。','增加一个嵌套对象，验证保存后共享引用、数值和对象身份分别发生了什么变化。'],
 [10,10,'配套选学 · 将对象呈现在图形界面里','10.6','用 Swing 安排内容、绘制图形，区分窗口、组件和事件线程。','让一次有效输入更新主窗口。再试空文本和取消，核对原状态不被误改。']
]
export const classProjects=[
 ['1.22','双层循环、行列边界和乘法表排版。'],['2.8','跟踪整数副本、引用副本与对象内部状态。'],['2.9','用 Pixel 与 FrameBox 定位并移动矩形。'],['3.7','将重载构造、封装和几何判断合在同一个 Beacon 中。'],['4.7','串起 Creator 的多个构造入口和父类初始化。'],['5.8','用合法的类型检查保护向下转型。'],['6.6','让不同的实现服从同一套行为约定。'],['7.8','检查父类或接口允许抛出的异常。'],['8.8','用泛型接口找出多种类型中的较大值。'],['9.4','保存并重建覆盖区域与中心位置的引用关系。'],['9.6','选学。用 JDBC 查询并更新计数表。'],['10.6','配套课。用事件线程协调窗口与面板。']
]

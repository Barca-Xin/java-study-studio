// This is the order used by the classroom, search, mentor and handbook.
// Keep existing ids stable when editing text. Append new lessons at the end of a chapter.
export const books = [
  {
    title: "Java 编程基础",
    description: "从标点到变量、输入输出、类型与流程，自己编排一张乘法表。",
    lessons: [
      {"title":"读懂第一段程序里的标点","short":"程序与标点","group":"从第一条指令开始"},
      {"title":"给变量、方法和类起清楚的名字","short":"标识符与关键字"},
      {"title":"声明、初始化和再次赋值","short":"声明与赋值"},
      {"title":"同一个年龄，为什么有时会接着增加","short":"三类变量"},
      {"title":"输出以后，下一次从哪里开始写","short":"标准输出"},
      {"title":"用 Scanner 读名字和两个整数","short":"标准输入"},
      {"title":"一个值可以做什么，先看它的类型","short":"基本类型与引用类型","group":"类型与数据表示"},
      {"title":"一个字符、一段文字和一个判断","short":"布尔值、字符与转义"},
      {"title":"同一个数的不同写法","short":"整数进制与浮点字面量"},
      {"title":"值从一种类型走到另一种类型","short":"赋值兼容与强制转换"},
      {"title":"先算哪种数，才知道会不会丢掉小数","short":"运算、提升与拼接","group":"表达式与类库"},
      {"title":"写回变量和交出结果是两件事","short":"复合赋值、自增与条件表达式"},
      {"title":"把几个判断接在一起","short":"关系与逻辑运算"},
      {"title":"从右数第四位，怎样单独取出来","short":"按位运算与移位"},
      {"title":"算式的括号与 Math 方法从哪里来","short":"优先级、数学方法与导入"},
      {"title":"把多种结果分到正确的区间","short":"条件分支","group":"分支、循环与综合练习"},
      {"title":"找到入口以后，执行到哪个位置停","short":"多路分支与贯穿"},
      {"title":"比较小数和连续不等式的陷阱","short":"布尔表达式与容差"},
      {"title":"先判断，还是先执行一次","short":"两种条件循环"},
      {"title":"边求阶乘边求和，检查每次更新","short":"计数循环与终止"},
      {"title":"退出整段循环，还是跳过这一轮","short":"跳出与继续"},
      {"title":"写出按行展开的乘法表","short":"综合练习 · 乘法表"}
    ]
  },
  {
    title: "创建 Java 类",
    description: "读懂类图，沿着 Profile、Lamp、Pixel 和 FrameBox 追踪对象与引用。",
    lessons: [
      {"title":"从一组操作转向有状态的对象","short":"结构化与面向对象"},
      {"title":"从两份职员记录读懂一张类图","short":"类、对象与 UML"},
      {"title":"new 以后，变量和字段在哪里","short":"实例化与字段"},
      {"title":"对象怎样接收参数并交回结果","short":"方法、形参与实参"},
      {"title":"两个 age 同名时，谁被修改了","short":"this、局部变量与作用域"},
      {"title":"在创建时确定一个人的初始状态","short":"构造方法"},
      {"title":"沿着两个引用读懂初始化顺序","short":"对象内存与默认构造"},
      {"title":"调光台里哪些改动会留到最后","short":"按值传递与引用变化"},
      {"title":"海报与图注怎样分别移动","short":"综合练习 · 移动矩形"}
    ]
  },
  {
    title: "类的进阶用法",
    description: "比较重载与访问范围，用封装、静态成员和包组织几何程序。",
    lessons: [
      {"title":"同一个名字怎样找到合适的参数","short":"方法与构造重载"},
      {"title":"四种访问范围分别挡住谁","short":"访问修饰符"},
      {"title":"把读取和修改的权力分开","short":"信息隐藏与封装"},
      {"title":"为什么调用 Math 不必先创建对象","short":"静态方法"},
      {"title":"让每张入场券拿到独立编号","short":"静态字段与实例字段"},
      {"title":"让不同文件通过包名互相找到","short":"包、导入与 Java 类库"},
      {"title":"移动信标后，哪些点仍在覆盖范围内","short":"综合练习 · 信标覆盖"}
    ]
  },
  {
    title: "继承",
    description: "用 Member 与 Creator 区分继承、方法重写和构造调用的顺序。",
    lessons: [
      {"title":"从共同信息推导父类和子类","short":"继承关系"},
      {"title":"Creator 中看不见的姓名还在吗","short":"父类私有状态与类图"},
      {"title":"沿着父子关系追到共同祖先","short":"单继承与成员可见性"},
      {"title":"在子类中重新定义个人介绍","short":"方法重写"},
      {"title":"保留父类的介绍，再补上团队","short":"调用父类方法"},
      {"title":"先初始化父类负责的部分","short":"父类构造与隐式调用"},
      {"title":"把两个创作者构造入口接到同一条路上","short":"同类构造委托"}
    ]
  },
  {
    title: "继承与多态",
    description: "理解 final、Object、相等关系、动态绑定和安全的引用转换。",
    lessons: [
      {"title":"一处 final 到底限制了谁","short":"变量、方法与类的限制"},
      {"title":"为什么 println 也能接收一个人","short":"共同父类 Object"},
      {"title":"这个引用现在指向哪类对象","short":"运行时类型检查"},
      {"title":"为对象写出有意义的文字表示","short":"对象的字符串表示"},
      {"title":"同一个对象与内容相同的两个对象","short":"相等性与对象身份"},
      {"title":"先选调用签名，再找实际方法体","short":"动态绑定、重写与重载"},
      {"title":"用同一个父类入口接收不同对象","short":"子类型多态"},
      {"title":"转型会不会把 Member 变成 Creator","short":"向上与向下转型"}
    ]
  },
  {
    title: "抽象类与接口",
    description: "从图形面积走到可移动、可处理的对象，决定哪些行为应当共享。",
    lessons: [
      {"title":"不知道图形是什么，面积方法怎样写","short":"抽象方法与抽象类"},
      {"title":"把相同步骤放在父类，让子类补细节","short":"共享实现与固定流程"},
      {"title":"快递车与机器人能否接受同一个停止指令","short":"接口与多种能力"},
      {"title":"谁可以提供接口方法的实现","short":"抽象、默认、静态与私有方法"},
      {"title":"使用方只依赖一份行为约定","short":"接口类型与替换"},
      {"title":"给同一组对象挑选合适的抽象方式","short":"接口、抽象类与多态处理"}
    ]
  },
  {
    title: "异常处理",
    description: "从除零与输入错误读懂异常传播，自定义正整数异常并检验重写规则。",
    lessons: [
      {"title":"编译报错、运行中断与结果错误","short":"问题发生在哪个阶段"},
      {"title":"沿异常类型树看懂编译器的要求","short":"异常层次与受检异常"},
      {"title":"沿着正常与中断两条路线读程序","short":"捕获与清理"},
      {"title":"输入 1.5 后，怎样继续处理下一行","short":"数字解析与恢复"},
      {"title":"从除零现场读到真正的出错位置","short":"捕获顺序、消息与调用栈"},
      {"title":"声明可能失败和现在抛出错误","short":"主动抛出与异常声明"},
      {"title":"把非正整数变成可辨认的异常","short":"自定义异常"},
      {"title":"重写方法还能增加新的受检异常吗","short":"父类与接口的异常约定"}
    ]
  },
  {
    title: "数组与泛型",
    description: "依次学习基本类型数组、对象数组、增强循环、动态列表和泛型接口。",
    lessons: [
      {"title":"让多个整数拥有连续的下标","short":"基本类型数组"},
      {"title":"有了访客数组，为什么还没有访客","short":"对象数组与字面量"},
      {"title":"只读每一项时怎样简化循环","short":"增强 for 循环"},
      {"title":"给循环变量赋值和修改对象有何不同","short":"元素副本与对象状态"},
      {"title":"可以增长的列表怎样存放对象和整数","short":"原始列表、转型与装箱"},
      {"title":"把元素类型提前告诉编译器","short":"泛型列表与参数多态"},
      {"title":"用一个 Box 保存不同类型的数据","short":"泛型类与多类型参数"},
      {"title":"比较不同类型的一组值","short":"泛型接口、可迭代与类型上界"}
    ]
  },
  {
    title: "输入输出与数据库",
    description: "从标准流和文本文件走到对象还原、序列化。最后两节数据库为选学。",
    lessons: [
      {"title":"同一段程序有哪三条标准流","short":"格式化输出、输入与结束"},
      {"title":"让文字写得出去，也能完整读回来","short":"文本文件与资源关闭"},
      {"title":"怎样把覆盖范围从文字还原成对象","short":"对象的文本表示与还原"},
      {"title":"一起保存覆盖区域和中心位置","short":"对象序列化"},
      {"title":"选学 · 让 Java 连接到关系数据库","short":"数据库准备与连接","group":"数据库选学","optional":true},
      {"title":"选学 · 读取计数器，再可靠地更新它","short":"查询、更新与资源管理","optional":true}
    ]
  },
  {
    title: "配套课 · 图形用户界面",
    description: "单独练习 Swing 窗口、布局、绘制、对话框和事件派发线程。",
    lessons: [
      {"title":"从控制台走进组件与容器","short":"图形界面与 Swing 层次","optional":true},
      {"title":"让窗口拥有标题和一个真实按钮","short":"主窗口与按钮","optional":true},
      {"title":"把排布交给布局管理器","short":"流式布局、网格与面板","optional":true},
      {"title":"让画布把一个矩形画在正确位置","short":"绘制回调与坐标","optional":true},
      {"title":"对话框里的取消、空白与确认","short":"标准对话框","optional":true},
      {"title":"在事件派发线程上组织一扇主窗口","short":"事件派发线程与界面设计","optional":true}
    ]
  }
]
export const chapters = books.map(b => b.title)
export const overviews = books.map(b => b.description)
export const catalog = books.flatMap((b,i) => b.lessons.map((lesson,j) => ({
  id: (i+1)+'.'+(j+1),
  chapter: i+1, cn: b.title, optional: false, ...lesson
})))
export const byId = Object.fromEntries(catalog.map(c => [c.id, c]))

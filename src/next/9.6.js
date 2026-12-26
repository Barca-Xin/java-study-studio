import {unit,C,W,L,P,T,D,J} from './shared.js'

export default unit(
['9.6','把一个长文件拆成几个短文件','源文件与包',48,'按职责拆分源文件，理解类名、文件名、导入与可见范围，定位跨文件编译错误并能在命令行复现。'],
[
C('把经常一起变化的代码放在一起',
'到目前为止，Main.java 里可能出现主程序、商品、订单、优惠规则和测试。改一个价格函数要在很长的文件里找。现在我们把商品原价和报价规则分开，让文件名本身就能提示你该去哪儿读。|Java 中一个源文件可以定义多个非公开顶层类。在我们使用的 javac 工具里，每个公开顶层类需要放在同名的 .java 文件中。一个文件不可能同时和两个不同的公开类同名，所以通常一份文件放一个公开顶层类型。|先看下方。左边保留程序入口，右边是只负责算价的另一个文件。它们现在位于同一目录的未命名包内。',
P('public class Main {\n    public static void main(String[] args) {\n        System.out.println(Price.due(120));\n    }\n}','public class Price {\n    public static int due(int x) {\n        return x - 10;\n    }\n}',['Main.java','Price.java']),
'准备单独保存 public class Price，应该使用哪个文件名？','Price.java','公开顶层类名和文件名对应，大小写也应保持一致。','Pricing.java','即使含义接近，公开类名是 Price，编译器不会按同义词匹配文件名。','Price.class','这是编译后生成的字节码文件扩展名。你正在保存的是可以继续编辑的源代码。','把文件名分成两部分。左边照抄 public class 后的名字，右边用表示 Java 源文件的后缀。'),
C('在练习室里查看多个真实文件',
'为了能在一页里对照多个文件，编辑区把它们连续显示。开头默认属于 Main.java。另起一行，在第一个字符位置写 ~// file: Price.java~，表示从下一行开始属于 Price.java。|这是练习室识别文件边界的约定。提交时会按标记真正拆成独立文件，再交给同一次编译。Java 自己只会把双斜线后面的内容看成注释。如果在普通编辑器里继续开发，请把它们保存为对应的独立文件。|在上方文件导航中可以到达不同文件的位置。回放仍会高亮组合编辑区的行，同时给出源文件名和文件内部的行号。',
D('当前的源码文件',['开头','public class Main {\n    // 入口\n}','Main.java','第一份文件默认叫 Main.java。'],['分界','// file: Price.java\npublic class Price {\n    // 算价\n}','Price.java','文件标记需要单独占一行，前面不加空格。'],['再加文件','// file: Offer.java\npublic interface Offer {\n    int due(int x);\n}','Offer.java','公开接口也使用匹配的源文件名。']),
'复制全部组合代码到普通 Main.java 中，只有标记但没有手动拆文件，javac 会帮忙拆吗？','不会，标记只对练习室有意义','普通 Java 把这一行当成注释。离开课堂时要使用项目导出功能，或者按文件名手动拆开保存。','会，双斜线是 Java 的分文件指令','Java 编译器通常忽略注释里的说明。这里是练习室先读取这段文字并创建多个文件。','只要写了 import 就会自动拆','import 帮助代码找到类型名称，与保存文件是两个不同的动作。','想想之前的 // 这是一条备注。哪些文字由编译器处理，哪些约定需要编辑工具先做一步？'),
W('编译的一次输入可以有多份源文件',
'同一目录下有 Main.java 和 Price.java 时，可以在这个目录运行 ~javac -encoding UTF-8 Main.java Price.java~。-encoding 后面指定源文件采用的文字编码。编译器会分析它们之间的类型依赖。|编译成功后执行 ~java -cp . Main~。这里 -cp 表示去哪里寻找已编译的类，点号代表当前目录。最后写的是入口类名 Main。两条命令做不同的事情，先有编译结果，运行工具才能执行刚改过的版本。|下方的 Main 调用 Price 的静态方法。请按实际调用顺序推演。你现在看到的两列会被保存为两份代码。',
P('public class Main {\n    public static void main(String[] args) {\n        int a = Price.due(30);\n        System.out.println(a + 2);\n    }\n}','public class Price {\n    public static int due(int n) {\n        return n - 5;\n    }\n}',['Main.java','Price.java']),
'按顺序写两行数字，第一行是 Price.due 返回值，第二行是最终输出。','25\n27','文件边界没有改变方法的调用规则。Price 先算 30 − 5，Main 再使用返回的 25。','先在 Price 里找到 return，再回到 Main 等待的那条赋值语句。加 2 是什么时候执行的？','把两个文件分别印在纸上。读 Main 遇到 Price.due，暂时翻到第二张纸，拿到结果再翻回来。'),
L('补出另一份源文件中的方法',
'这次 Main 已经写好。它读取一个整数，调用 ~Tax.addFee~ 后打印。你将编辑另一个名为 Tax.java 的源文件，它负责将金额增加固定的 3 元。|展开“完整程序”，找到文件分界和调用位置。保持类名和方法名一致。这里用静态方法，因此 Main 可以直接通过类名调用，无需创建对象。|先试一次正确版本，再把类名改成 Taxes，观察编译信息，最后改回来。',
`public class Tax {
    public static int addFee(int amount) {
        return ⟦amount¦amount + 3⟧;
    }
}`,[['7','10'],['0','3'],['100','103']],'文件名是 Tax.java，因此公开类必须是 Tax。调用方传入 int，并期待收到一个 int。','你已经让单独的源文件参与了一次编译和运行。以后读别人项目时，可以从 Main 的方法调用逐步找到具体实现。',J('System.out.println(Tax.addFee(in.nextInt()));','','// file: Tax.java\n__EDIT__'),'编辑 Tax.java 的完整内容'),
C('包解决名字冲突，导入解决书写问题',
'现在考虑脱离练习室后的真实项目。~package shop;~ 在源文件开头声明类型属于 shop 这个包。类的完整名字会是 shop.Price。常见目录布局让 shop/Price.java 对应这个名字。另一个包 cafe 也可以定义它自己的 cafe.Price。|~import shop.Price;~ 让当前文件能用简短的 Price 指代它，不会复制代码，也不代表别的源文件自动拥有同样的导入。不同包访问一个类型及它的方法，还需要满足访问权限。|课程内的多文件练习先使用同一未命名包，便于把注意力放在文件之间的合作。下面展示独立目录中的具名包写法，后面的工程交付章节还会带你实际运行。',
P('package shop;\npublic class Price {\n    public static int fee() { return 3; }\n}','package app;\nimport shop.Price;\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(Price.fee());\n    }\n}',['shop/Price.java','app/Main.java']),
'在 app.Main 里省去 import shop.Price 后，又想明确使用这个类型，可以怎样写？','shop.Price.fee()','写出完整类型名后就不必再借助 import 缩写。前提是它确实可见且已经在编译路径中。','直接写 fee()','当前 Main 没有声明这个方法，也没有静态导入它。你需要先指明负责它的类型。','把 Price.java 当成变量名来调用','源文件名属于文件系统。Java 表达式里使用的是类型名和成员名。','书架上的两套丛书都可能有同名章节。写出“丛书名加章节名”就能消除歧义。'),
W('第一处错误，可能引出后面好几条',
'把一个类名改了却没有改文件名，编译器可能先指出 public 类型应当位于同名文件，随后报告其他文件找不到原来的类。先解决最早能确认的结构错误，再重新编译，常常比一次同时改很多行更清楚。|另一种情况是类找得到，具体方法却无法访问。跨包公开 API 需要相关类型和成员都能被访问。无修饰符通常意味着包内可见，private 则进一步收紧。放到同一个文件不等于能随意访问私有成员。|本例假设文件都在同一未命名包中，只有一个源文件命名错误。请依据公开类型声明推断文件名。',
'// 当前误存为 Helper.java\npublic class Calculator {\n    public static int plus(int a, int b) {\n        return a + b;\n    }\n}',
'如果保留公开类名不变，写出正确的源文件名，包含后缀。','Calculator.java','文件名和公开类名可以逐字对应。现在 Main 里的 Calculator.plus 调用也不需要改名。','看清 public class 右边的拼写，包括大写 C。源文件以 .java 结束。','先写 Calculator，再加一个点和小写的 java。'),
L('接口、实现、入口分成三份文件',
'把上一章的 Pricing 改成单独的公开接口，Main 从输入得到原价，通过接口变量调用实现。你要编写第三份文件 Coupon.java，规则为满 50 减 5。|练习室会把三个文件同时交给编译器。请在实现类中保持方法名、参数类型和 public 可见性。若出现“不能从静态上下文访问实例方法”，先看调用方手里是不是已经有具体对象。|完成后，回到完整例程用单步回放查看执行怎样从 Main 跳到 Coupon，再带着结果返回。',
`public class Coupon implements Pricing {
    @Override
    public int pay(int price) {
        ⟦return price;¦if (price >= 50) return price - 5;
        return price;⟧
    }
}`,[['50','45'],['49','49'],['90','85']],
'接口约定方法交回实付。满足门槛时减 5，其余时候直接返回原价。','文件数量增多以后，每个文件的职责反而更容易说清楚。接口声明约定，具体类计算，入口组织输入输出。',J('Pricing rule = new Coupon();\nSystem.out.println(rule.pay(in.nextInt()));','','// file: Pricing.java\npublic interface Pricing {\n    int pay(int price);\n}\n\n// file: Coupon.java\n__EDIT__'),'编辑第三份文件 Coupon.java')
],
['为什么把一段带文件标记的课堂代码粘到普通 Main.java 中，可能出现多个公开类名错误？','标记是练习室用于拆分源文件的说明。普通 Java 把它当作注释，仍把所有类型看成来自 Main.java。应先保存为独立文件，再一起编译。',['能把公开类型和文件名配对','理解同一次编译与调用入口','能区别 package、import 和访问权限'],
[['一个文件只能有一个类吗？','不必。可以有多个不公开的顶层类型，也可以有嵌套类型。这里把公开顶层类型各放在同名文件中，方便标准编译工具和读者找到它们。'],['刚改了文件，运行结果却像旧程序，怎么办？','检查最近一次 javac 是否成功，以及 java -cp 指向的是哪一份类文件。编译失败后仍然手动运行旧的 .class，可能看到上次成功的结果。练习室每份新源码会使用新的编译目录。']]],
[J('Pricing rule = new Coupon();\nint cost = rule.pay(in.nextInt());\nSystem.out.println("实付=" + cost);','',`// file: Pricing.java
public interface Pricing {
    int pay(int price);
}

// file: Coupon.java
public class Coupon implements Pricing {
    @Override
    public int pay(int price) {
        if (price >= 50) return price - 5;
        return price;
    }
}`),'62','实付=57',
[['Pricing rule','从 Main.java 找到对象','声明引用时按 Pricing 的承诺，创建时选择 Coupon。'],['public interface','接口自己有源文件','声明只负责描述方法，不会在这里执行计算。'],['if (price','运行去向','回放进入 Coupon.java，再回到主程序打印。']],
['输入 49，实际执行扣减判断的代码在哪个文件？',['Main.java','Pricing.java','Coupon.java'],2,'入口负责调用，接口规定方法签名，实际的判断写在实现类中。'],'故意把 Coupon.java 中 pay 的名称改错。点开第一条诊断查看跳转，改回后用 50 验证。'],
['把一个订单拆成三份源文件。Main 先读单价与件数，Line 负责小计，Fee 负责配送。商品小计达到 80 元免配送费，否则加 4 元。依次打印商品小计与最终实付。','输入单价和件数，都是 0 至 1000 的整数。保留公开类名和 // file: 分界。两行输出均为整数。',
J(`int sum = Line.subtotal(in.nextInt(), in.nextInt());
System.out.println(sum);
System.out.println(sum + Fee.delivery(sum));`,'',`// file: Line.java
public class Line {
    public static int subtotal(int price, int count) {
        return ⟦0¦price * count⟧;
    }
}

// file: Fee.java
public class Fee {
    public static int delivery(int sum) {
        ⟦return 0;¦if (sum >= 80) return 0;
        return 4;⟧
    }
}`),
[['7 3','21\n25','普通订单'],['10 8','80\n80','刚好免运'],['79 1','79\n83','差一元'],['100 2','200\n200','超过门槛'],['0 3','0\n4','零元商品仍有配送费']],
['先补 Line.subtotal，检查第一行输出是否正确。','Fee.delivery 只返回运费，不能把小计再加一遍。','在 Fee.java 中判断 sum >= 80，符合时返回 0，否则返回 4。'],
['某个文件写了 import java.util.List;，另一个文件也需要使用简短的 List 名字时怎么办？',['默认所有文件共享导入','在新文件中也导入，或写完整类型名','复制 JDK 的类实现'],1,'普通 import 只在当前编译单元中提供名称解析，并不会把内容复制到相邻文件。'] ],{files:true}
)

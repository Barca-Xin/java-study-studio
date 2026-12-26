import {course} from '../src/course.js'
import exp from '../shell/export.cjs'
import fs from 'node:fs'
import path from 'node:path'
const root=path.resolve(process.argv[2]||'dist/JavaLab','工程实验')
function save(f,body){
 const dest=path.join(root,f)
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 fs.writeFileSync(dest,f.endsWith('.cmd')?body.replace(/\r?\n/g,'\r\n'):body)
}
const projects=[['10.6','02-库存与销售'],['12.7','03-图书借还'],['13.6','06-包装方案'],['14.6','07-日志汇总'],['15.6','08-选课系统'],['16.6','09-本机预约接口']]
for(const [id,name] of projects){
 const c=course.find(q=>q.id===id)
 for(const [folder,source] of [['起步工程',c.starter],['参考实现',c.answer]]){
  const content=exp.material({source,id,title:c.title+' · '+folder,brief:c.brief+'\n\n'+c.format,cases:c.cases,disk:c.disk})
  for(const [f,body] of content)save(name+'/'+folder+'/'+f,body)
 }
}
const quote='01-分包与报价/'
save(quote+'src/app/Main.java',`package app;

import java.util.Scanner;
import shop.Price;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        if (input.hasNextLine()) {
            System.out.println(Price.quote(input.nextLine()));
        }
    }
}
`)
save(quote+'src/shop/Price.java',`package shop;

public final class Price {
    public static String quote(String text) {
        try {
            int km = Integer.parseInt(text.trim());
            if (km < 0 || km > 1000) return "RANGE";
            return String.valueOf(5 + 2 * km);
        } catch (NumberFormatException bad) {
            return "FORMAT";
        }
    }
}
`)
const head='@echo off\nsetlocal\ncd /d "%~dp0"\n"%SystemRoot%\\System32\\chcp.com" 65001 >nul\n'
save(quote+'build.cmd',head+`if not exist out mkdir out
javac -encoding UTF-8 -d out src/shop/Price.java src/app/Main.java
if errorlevel 1 exit /b 1
jar cfe Quote.jar app.Main -C out .
if errorlevel 1 exit /b 1
jar tf Quote.jar
`)
save(quote+'run.cmd',head+'call build.cmd >nul\nif errorlevel 1 exit /b 1\njava -ea -Dfile.encoding=UTF-8 -jar Quote.jar\n')
save(quote+'check.cmd',head+`call build.cmd >nul
if errorlevel 1 exit /b 1
if not exist checks mkdir checks
javac -encoding UTF-8 -d checks tests/VerifyExamples.java
if errorlevel 1 exit /b 1
java -Dfile.encoding=UTF-8 -cp checks VerifyExamples
`)
const check=fs.readFileSync('shell/VerifyExamples.java','utf8')
save(quote+'tests/VerifyExamples.java',check.replace(',"Main")',',"app.Main")'))
for(const [i,input,expected] of [['01','3','11'],['02','0','5'],['03','1001','RANGE'],['04','abc','FORMAT'],['05','1000','2005']]){
 save(quote+'cases/'+i+'.in',input+'\n')
 save(quote+'cases/'+i+'.out',expected+'\n')
}
save(quote+'README.md',`# 分包与报价实验

这份工程供第 12.6 节使用。它和动手练习的改价任务分开。这里的初始定价是 5 元加每千米 2 元，距离只接受 0 至 1000 的整数。每次运行读一行，非法文字回复 FORMAT，超出范围回复 RANGE。

## 先验证再修改

在这个文件夹打开 Windows 命令提示符。确保 JDK 的 bin 已在终端的 PATH 中。PowerShell 下运行同目录脚本时在前面加 .\\。读取 cases/01.in 的内容后，先自己算一遍期望，随后运行以下命令。

~~~text
java -version
javac -version
check.cmd
build.cmd
java -cp out app.Main
java -jar Quote.jar
~~~

最后两条每次都会等你输入一行。输入 3 后按回车。两次都应显示 11。注意 Java 类名包含 app，归档名称却只有 Quote.jar。build.cmd 还会列出实际打包进去的文件，相对路径应当是 app/Main.class 和 shop/Price.class。

## 在一份副本里做改价实验

1. 修改 src/shop/Price.java，把每千米从 2 元调至 3 元，其他规则不变。此时未重新构建，直接运行旧 JAR 仍会得到旧价格。
2. 运行 check.cmd。预期 01 和 05 失败，手算新结果分别为 14 与 3005。02 仍然只收起步费，03 与 04 不会进入正常计价。
3. 在确认新需求后，修改对应 .out 文件。新增一个自己设计的边界用例，再运行 check.cmd，最后单独运行新 JAR。
4. 用自己的话解释为什么 package、import、-cp 和 JAR 清单承担的是四个不同的任务。

## 如果遇到问题

先检查 javac 与 java 是否属于同一 JDK。命令必须在能看见 src 文件夹的项目根目录执行。若提示找不到 app.Main，请先确认 out/app/Main.class 已生成。若只有打包后出错，重新执行 jar tf Quote.jar 并核对文件路径。
`)
const versions='04-现代语法对照/'
const classic=`import java.util.Scanner;

public class Main {
    static final class Parcel {
        private final String speed;
        private final int weight;
        Parcel(String speed, int weight) {
            this.speed = speed;
            this.weight = weight;
        }
        String speed() { return speed; }
        int weight() { return weight; }
    }

    static int fee(Parcel p) {
        switch (p.speed()) {
            case "FAST": return 8 + 3 * p.weight();
            case "SLOW": return 4 + 2 * p.weight();
            default: return -1;
        }
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Parcel p = new Parcel(in.next(), in.nextInt());
        System.out.println(fee(p));
    }
}
`
const newer=`import java.util.Scanner;

public class Main {
    record Parcel(String speed, int weight) {}

    static int fee(Parcel p) {
        return switch (p.speed()) {
            case "FAST" -> 8 + 3 * p.weight();
            case "SLOW" -> 4 + 2 * p.weight();
            default -> -1;
        };
    }

    public static void main(String[] args) {
        var in = new Scanner(System.in);
        var p = new Parcel(in.next(), in.nextInt());
        System.out.println(fee(p));
    }
}
`
const virtual=newer.replace('main(String[] args) {','main(String[] args) throws InterruptedException {')
 .replace('System.out.println(fee(p));','int[] result = new int[1];\n        Thread t = Thread.startVirtualThread(() -> result[0] = fee(p));\n        t.join();\n        System.out.println(result[0]);')
const folders=[['JDK8',classic],['JDK17',newer],['JDK21',virtual]]
for(const [name,content] of folders){
 save(versions+name+'/Main.java',content)
 save(versions+name+'/check.cmd',head+'if not exist out mkdir out\njavac -encoding UTF-8 -d out Main.java\nif errorlevel 1 exit /b 1\nif not exist checks mkdir checks\njavac -encoding UTF-8 -d checks tests/VerifyExamples.java\nif errorlevel 1 exit /b 1\njava -Dfile.encoding=UTF-8 -cp checks VerifyExamples\n')
 save(versions+name+'/tests/VerifyExamples.java',check)
 for(const [i,input,out] of [['01','FAST 3','17'],['02','SLOW 3','10'],['03','OTHER 1','-1'],['04','SLOW 0','4']]){
    save(versions+name+'/cases/'+i+'.in',input+'\n')
    save(versions+name+'/cases/'+i+'.out',out+'\n')
 }
}
save(versions+'README.md',`# 同一件包裹，三种写法

先完成第 11 和第 12 章。三个子文件夹分别演示基础版、使用 JDK 17 可以使用的语法、使用 JDK 21 可以使用的虚拟线程。目录名表示本实验选择的运行基线，并不表示其中每一种语言功能都首次出现在该版本。只运行自己环境支持的示例，基础课程不依赖这些新语法。

## 共同的验收规则

程序只接收两个字段，运输方式与非负整数重量。FAST 收 8 加每单位 3，SLOW 收 4 加每单位 2，其他方式回复 −1。样例只使用 0 至 1000 的重量。打开所选目录的命令提示符，运行 check.cmd，然后运行 java -cp out Main，输入 FAST 3。应当显示 17。比较每份文件夹里的 cases，刻意让三份实现接受同样的检查。

## 实验一 · 先认出没有改变的业务

打开 JDK8/Main.java。从 main 进入，跟踪输入怎样变成 Parcel。构造方法保存 speed 和 weight，fee 根据 speed 选一种公式。提问：SLOW 0 为什么仍要付 4？因为起步价与重量无关。现在把重量改为 2，在纸上写出两种方式的收费。FAST 应为 14，SLOW 应为 8。

## 实验二 · record 与局部变量类型推断

对照 JDK17/Main.java。record Parcel(String speed, int weight) 声明了一种以数据为核心的类型。每个组件对应一个私有 final 字段、同名访问方法和规范构造过程，还能获得基于组件的 equals、hashCode 与 toString。这里可通过 p.speed() 访问数据。基础版只手写了本题需要的构造与访问，所以虽有相同报价结果，比较两份相同数据的对象时，两版并不完全等价。

记录组件为 final 只固定字段本身。若保存的是一个可修改列表，该列表仍可能被改动。回看第 7.4 节，试着解释为什么需要独立副本。本题里的 String 和 int 没有这种可变列表的问题。

var 是局部变量的类型推断。编译器根据右边的表达式确定类型。它不会让一个原本保存 Scanner 的变量随后任意保存整数。试着把 var p 改回 Parcel p，检查结果应保持不变。再故意将 p 赋值为 3，观察编译器为什么拒绝，之后恢复源代码。

## 实验三 · 从选择语句到选择表达式

基础版每个 case 自己 return。JDK 17 示例让 switch 整体提供一个值，再由方法统一交回。箭头形式的分支不会因为漏写 break 自动进入下一项。default 负责其余名字。请在两份代码中增加 PICKUP 自取方式，固定输出 0。先保留旧用例，新增 05.in 为 PICKUP 9，05.out 为 0。先确认未修改版本会失败，随后再改实现。

## 实验四 · 虚拟线程与等待

JDK21/Main.java 使用 Thread.startVirtualThread 提交一个 Runnable。主线程通过 join 等待它结束，随后读取 result[0]。观察第 12.3 节的约定仍然存在。一个任务结束后的结果可见性仍需协调，不能靠睡一会儿来保证。

虚拟线程适合大量经常等待的阻塞任务。这里的报价计算非常短，换成虚拟线程只为演示语法与生命周期，不表示会比直接算更快。练习：在任务内部临时打印 Thread.currentThread().isVirtual()，应该看到 true。额外输出会使原有检查失败。核对后移除调试文字，保证对外约定恢复。

## 自己做一遍迁移

给三份实现加上重量越界返回 −2 的规则。先分别确定阈值两侧和阈值本身的输入，例如 −1、0、1000、1001。把新用例放入所有你能运行的版本里，再改代码。给自己留下两句话说明：哪些变化只是语法，哪些改变了可以观察的结果？

延伸阅读可以在联网时打开 [Oracle 的记录类说明](https://docs.oracle.com/en/java/javase/17/language/records.html)、[局部变量推断](https://docs.oracle.com/en/java/javase/17/language/local-variable-type-inference.html)、[switch 表达式](https://docs.oracle.com/en/java/javase/17/language/switch-expressions.html) 和 [虚拟线程](https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html)。
`.replaceAll('提问：','先问自己，').replaceAll('说明：','说明，'))

const optional='05-可选-Maven单元测试/'
save(optional+'pom.xml',`<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
  <modelVersion>4.0.0</modelVersion>
  <groupId>study.java</groupId>
  <artifactId>seat-booking</artifactId>
  <version>1.0.0</version>
  <properties>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    <maven.compiler.release>17</maven.compiler.release>
  </properties>
  <dependencies>
    <dependency>
      <groupId>org.junit.jupiter</groupId>
      <artifactId>junit-jupiter</artifactId>
      <version>5.11.4</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
  <build><plugins>
    <plugin>
      <groupId>org.apache.maven.plugins</groupId>
      <artifactId>maven-compiler-plugin</artifactId>
      <version>3.13.0</version>
    </plugin>
    <plugin>
      <groupId>org.apache.maven.plugins</groupId>
      <artifactId>maven-surefire-plugin</artifactId>
      <version>3.5.2</version>
    </plugin>
  </plugins></build>
</project>
`)
save(optional+'src/main/java/booking/Seats.java',`package booking;

public final class Seats {
    private int free;

    public Seats(int capacity) {
        if (capacity < 0) throw new IllegalArgumentException("negative capacity");
        free = capacity;
    }

    public boolean reserve(int amount) {
        if (amount < 1 || amount > free) return false;
        free -= amount;
        return true;
    }

    public int free() {
        return free;
    }
}
`)
save(optional+'src/test/java/booking/SeatsTest.java',`package booking;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import static org.junit.jupiter.api.Assertions.*;

class SeatsTest {
    @Test
    void exactCapacityCanBeReserved() {
        Seats seats = new Seats(3);
        assertTrue(seats.reserve(3));
        assertEquals(0, seats.free());
    }

    @ParameterizedTest
    @ValueSource(ints = {-2, 0, 4})
    void rejectedRequestsLeaveStateUnchanged(int amount) {
        Seats seats = new Seats(3);
        assertFalse(seats.reserve(amount));
        assertEquals(3, seats.free());
    }

    @Test
    void twoRoomsAreIndependent() {
        Seats a = new Seats(5);
        Seats b = new Seats(5);
        assertTrue(a.reserve(2));
        assertEquals(3, a.free());
        assertEquals(5, b.free());
    }

    @Test
    void negativeCapacityIsRejected() {
        assertThrows(IllegalArgumentException.class, () -> new Seats(-1));
    }
}
`)
save(optional+'README.md',`# 选学实验 · 把座位预约规则做成自动测试

这份扩展适合完成第 9.5、12.6 节后学习。使用 JDK 17 与 Maven 3.9。它不参与研习室的离线判题。首次执行 Maven 可能需要联网下载插件和 JUnit，未准备 Maven 时可以先看代码，使用主线中的 check.cmd 完成同类测试。

## 一、为什么要单独建一个测试工程

先读业务类 src/main/java/booking/Seats.java。构造时需要非负容量。一次 reserve 只有在数量为正且座位足够时才整笔生效。失败必须保留之前的余座。在命令行项目中，输入和输出通常会把这些细节包在分词、打印里。这里直接对 Seats 对象提出问题，出错时更容易确认是哪项业务约束没有被维护。

不要先看测试。拿三个座位，分别尝试预订 3 个、4 个和 0 个。每个例子都从全新的 3 个座位出发。给每次请求写出布尔结果，以及之后余下多少座。再和测试类对照，检查是否遗漏了状态。

## 二、先认识三个位置

- pom.xml 是这份工程的构建描述。groupId、artifactId 与 version 共同说明这是什么组件。JUnit 的 scope 为 test，业务程序不需要依赖测试框架运行。
- src/main/java 保存业务源码。目录 booking 对应 package booking。
- src/test/java 保存测试源码。测试工程能看到业务代码，业务代码没有理由反过来依赖测试。

在项目根目录打开终端，先运行 mvn -v 查看 Maven 实际使用的 JDK，再运行 mvn test。第一次建议慢慢观察 compile、testCompile、test 几个阶段。完成后可以在 target/surefire-reports 中找到测试报告。不要将整个 target 当作源码交付。

## 三、从一个普通方法读到一份可重复的检查

@Test 让测试工具识别一条测试。exactCapacityCanBeReserved 先创建容量为 3 的新对象，再尝试一次订完。assertTrue 检查动作，assertEquals(0, seats.free()) 对比期望和实际状态。这里第一个参数是你根据需求手算的答案。

@ParameterizedTest 允许相同逻辑分别用多组参数执行。这里的 −2、0、4 都不允许，测试方法内部每次都重新创建 Seats，所以三组不会无意间共享库存。assertThrows 则收到一个暂未执行的 Lambda，由断言调用它并核对异常类型。

## 四、做一次看得见的回归实验

1. 原样运行，应该有 6 次测试通过。先说清为什么源文件只有四个测试方法，却能看到六次检查。
2. 在一份副本里，故意将 amount > free 改成 amount >= free。重新运行 mvn test。哪一种情况先出错？请留住失败消息。
3. 恢复比较。自己补一条“先预订 2 个，再尝试预订 2 个”的测试。初值为 3 时，第二次应该失败，余座仍为 1。
4. 把这条准则迁移到图书项目。尝试重复归还一本书，断言费用没有累计两次。

对照答案：第一个、第三个、第四个测试方法各执行一次，第二个方法由三组参数驱动，所以共六次。故意改坏边界后，刚好全部订完的合法请求会被拒绝。修复时要恢复业务定义，不要为了让检查变绿而把期望改错。

可以进一步阅读 [Maven 构建生命周期](https://maven.apache.org/guides/introduction/introduction-to-the-lifecycle.html)、[JUnit 5.11.4 指南](https://docs.junit.org/5.11.4/user-guide/index.html) 和 [Surefire 运行 JUnit 的说明](https://maven.apache.org/surefire/maven-surefire-plugin/examples/junit-platform.html)。
`.replace('对照答案：','核对一下。'))

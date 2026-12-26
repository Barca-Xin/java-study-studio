import fs from 'node:fs'
import path from 'node:path'
import {course} from '../../src/oop/index.js'
import {challenges} from '../../src/oop/challenges.js'
import exp from '../../shell/export.cjs'
const root=path.resolve(process.argv[2]||'dist/JavaLab','工程实验')
function save(f,body){
 const dest=path.join(root,f)
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 fs.writeFileSync(dest,f.endsWith('.cmd')?body.replace(/\r?\n/g,'\r\n'):body)
}
const projects=[
 ['3.6','10-分包几何'],
 ['R8','11-泛型比较'],
 ['9.3','12-文件与对象/01-覆盖范围的文本表示'],
 ['9.4','12-文件与对象/02-共享位置的对象流'],
 ['9.6','13-数据库/01-内存计数器'],
 ['10.4','14-绘图与窗口/01-画布像素']
]
for(const [id,name] of projects){
 const q=[...course,...challenges].find(c=>c.id===id)
 for(const [dir,source] of [['起步工程',q.starter],['参考实现',q.answer]]){
   const samples=exp.material({source,id:q.id,title:q.title+' · '+dir,brief:q.brief+'\n\n'+q.format,cases:q.cases})
   for(const [item,body] of samples)save(name+'/'+dir+'/'+item,body)
 }
}
const head='@echo off\nsetlocal\ncd /d "%~dp0"\n"%SystemRoot%\\System32\\chcp.com" 65001 >nul\n'
const gui='14-绘图与窗口/02-Swing交互实验/'
save(gui+'src/ClassroomSwing.java',fs.readFileSync('backend/ClassroomSwing.java','utf8'))
save(gui+'build.cmd',head+`if not exist out mkdir out
javac -encoding UTF-8 -d out src\\ClassroomSwing.java
if errorlevel 1 exit /b 1
jar cfe SwingLab.jar ClassroomSwing -C out .
if errorlevel 1 exit /b 1
`)
save(gui+'run.cmd',head+`call build.cmd
if errorlevel 1 exit /b 1
java -Dfile.encoding=UTF-8 -jar SwingLab.jar
`)
save(gui+'check.cmd',head+`call build.cmd
if errorlevel 1 exit /b 1
java -Dfile.encoding=UTF-8 -jar SwingLab.jar --check
`)
save(gui+'README.md',`# Swing 交互实验

对应配套课 10.1 至 10.6。可以在课堂开头点击“打开 Swing 交互实验”，直接使用研习室选中的 JDK 运行内置版本。也可以把这个目录复制到个人练习位置，在副本内修改源码。课堂里的按钮始终运行随包示范，副本里的改动请用副本的 run.cmd 验证。

在本目录下打开终端。请先确认 java、javac、jar 来自同一套完整的桌面 JDK 8 或更高版本。PowerShell 可以依次运行 .\\check.cmd、.\\run.cmd。第一个脚本在不显示窗口时运行检查，第二个打开窗口。窗口关闭后，本次实验的姓名与位置不再保留。

## 先做这四次观察

1. 打开“观察任务”，读完后点“返回画布”。检查临时 JDialog 是否结束，原窗口是否仍然可用。
2. 点击“改名”。分别试取消、只填普通空格、输入 Lin 后选择否和再次输入后明确同意。只有最后一次应该修改姓名。请用虚构的练习称呼。
3. 把图形向右移动两次，再向上一次。左上角从 (20, 50) 变为 (40, 40)，移动计数为 3，左下角的 fillRect 参数随位置变化。拉大窗口时图形不应因重绘而继续移动。
4. 点“复位图形”，再向左点击三次。到达边界后第三次不应增加移动计数。姓名不受影响。

## 对照源码

- 从 main 开始，找到 invokeLater 提交的 Runnable。跟到 ClassroomSwing 的构造，再观察外层 BorderLayout 与右边的 GridLayout。
- moveBlock 根据 Board.moveBy 是否接受这次改动来更新统计。paintComponent 先处理面板背景，再根据 x、y 绘制。坐标相对于网格左上角，网格随窗口居中。
- rename 负责请求输入，applyName 只处理返回值。关闭临时任务与关闭整个程序是不同层次的操作。
- 请试着将步长从 10 改为 5。预测原来的自动检查为什么会失败，并添加一条新的边界验证。若要改矩形大小，找 W 与 H 以及显示源码的文字，避免出现两份不同的说明。

当前示范没有后台联网、账户保存或真实文件写入。--snapshot 是工程验收时写出窗口图像的可选启动参数，会在该运行目录创建 window-check.png。
`)
const db='13-数据库/02-MariaDB对照/'
save(db+'src/JdbcCounter.java',fs.readFileSync('backend/JdbcCounter.java','utf8'))
save(db+'lib/把自行下载的驱动放在这里.txt','仅外部 MariaDB 对照实验使用。研习室内置的练习使用 HSQLDB，不需要另外下载。')
save(db+'build.cmd',head+`if not exist out mkdir out
javac -encoding UTF-8 -d out src\\JdbcCounter.java
if errorlevel 1 exit /b 1
`)
save(db+'run.cmd',head+`call build.cmd
if errorlevel 1 exit /b 1
java -Dfile.encoding=UTF-8 -Dstdout.encoding=UTF-8 -cp "out;lib/*" JdbcCounter
`)
save(db+'check.cmd',head+`call build.cmd
if errorlevel 1 exit /b 1
java -Dfile.encoding=UTF-8 -Dstdout.encoding=UTF-8 -cp "out;..\\01-内存计数器\\参考实现\\lib\\*" JdbcCounter --check
`)
save(db+'prepare.sql',`-- 先确认自己处于独立的课程练习环境。不会删除已有的表或记录。
CREATE DATABASE IF NOT EXISTS java;
USE java;
CREATE TABLE IF NOT EXISTS data (
    ID INT PRIMARY KEY,
    COUNTER INT NOT NULL
);
-- 如果这是刚创建的空白练习表，可手动执行下面的插入。已有记录时先看编号是否占用。
-- INSERT INTO data (ID, COUNTER) VALUES (1, 7), (2, 11);
SELECT ID, COUNTER FROM data ORDER BY ID;
`)
save(db+'README.md',`# MariaDB 对照实验

对应基础精讲的 9.5 和 9.6。请先完成课内的内存计数器。本目录的独立操作是选学，研习室默认不会连接机器上的服务器。这里只演示查询，不会通过 Java 修改你的服务器。请只在自己有权使用的独立练习环境中操作。

## 先在离线环境确认 Java 代码

保持 01-内存计数器 与本目录的相对位置。在终端进入本目录并运行 .\\check.cmd。它使用相邻参考实现中已附带的 HSQLDB，在新建的内存练习库里检查查到 7、查到 0 和没有记录三种情形。它不会请求数据库账号，也不会连接 MariaDB。编译及执行脚本需要终端可找到同一套 JDK 的 java 与 javac。

## 准备自己的本机服务

1. 若使用 XAMPP，可在 [XAMPP 的 Windows 说明](https://www.apachefriends.org/faq_windows.html) 核对版本与控制面板。为本机练习准备数据库服务。使用随附 phpMyAdmin 管理页面时，还要启动对应的 Apache。部分界面将 MariaDB 对应模块标为 MySQL。
2. 在你自己的本地 phpMyAdmin 或数据库客户端，检查目标环境。查看 prepare.sql，再逐句在可用的独立练习环境里创建 java 库、data 表和两条初始记录。若环境里已有同名库或表，不要覆盖或清空已有数据，先确认它们就是你的课堂练习资料。
3. 参照 [MariaDB Connector/J 官方说明](https://mariadb.com/docs/connectors/mariadb-connector-j/about-mariadb-connector-j) 为你的 JDK 选择兼容的驱动。将官方的 .jar 复制到本目录的 lib 中。它不随研习室分发。如果在 Eclipse 做同样的工程，建 lib 文件夹、复制文件，再使用 Build Path 中的 Add to Build Path 将驱动加入该工程的构建路径。
4. JdbcCounter.java 使用 jdbc:mariadb://localhost:3306/java。若你的练习库名或端口不同，先在个人副本调整。请使用已有的、仅具备本练习所需权限的个人练习账号。不要使用空口令，也不要将口令写入源码或仓库。
5. 在命令提示符或 PowerShell 的交互终端运行 .\\run.cmd，按提示输入账号、口令和编号。口令在终端不会回显。若 IDE 不提供 Console，可在工程目录的独立 Windows 终端执行。输入 1 对应第一次写入的 7，输入不存在的编号得到 MISSING。

## 沿代码核对

实际执行查询的方法 query 接受一份 Connection，不关心连接是从 HSQLDB 还是 MariaDB 取得的。第一个问号是 ID 条件，查询列号 1 是 COUNTER。rs.next 为 false 时没有对应资料。关闭时按结果集、语句、连接的相反声明顺序进行。

没有合适的驱动时，先检查 jar 文件和 JDBC 地址。连接被拒绝时，核对本机服务和端口。连接存在但查询报错，再对照库名、表名和账号权限。数据库服务器有自己的持久状态，和课内每次从头建立的内存库不同。
`)
save('先读我.md',`# 工程实验索引

在研习室内可以直接完成练习。这里放的是适合带到独立编辑器继续改写的源码。先复制到自己的练习目录；用 Windows 终端时，确保 java、javac 和 jar 来自同一套完整 JDK。PowerShell 执行本目录脚本要写 .\\check.cmd 或 .\\run.cmd。

## 基础精讲

- 10-分包几何对应 3.6。对照 src/graphics 的文件结构，先从 Main.java 的两条 import 看起。
- 11-泛型比较对应第八讲挑战。对整数和字符串复用一份带类型上界的算法。
- 12-文件与对象对应 9.3、9.4。依次比较文字往返与共享引用恢复。只使用这份工程自己创建的资料。
- 13-数据库对应 9.5、9.6。先运行内存计数器。独立的 MariaDB 对照实验可选，详情见它自己的 README.md。
- 14-绘图与窗口对应 10.4 至 10.6。第一份检查 PNG 画布，第二份 run.cmd 打开能亲手操作的窗口。

有起步工程与参考实现的目录，起步版本故意留有待完成的代码，第一次运行测试未全通过属于预期。先读题意和 cases 目录的样例，在自己的副本里实现，再用参考版本比较。

## 项目实战

01 至 09 沿用实战路线的项目，包括报价、库存、借还、现代语法、可选 Maven 和 JUnit、包装方案、日志、数据库选课及本机预约接口。按相应项目中的 README 执行，另见随包的项目实战手册。
`.replace('；','，'))
console.log('OOP project folders ready',projects.length,'exercise pairs plus Swing and MariaDB')

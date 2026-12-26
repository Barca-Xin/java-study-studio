# Java 研习室 · Java Study Studio

一个面向中文学习者的 Windows 桌面应用。从第一行 Java 到数据库和 HTTP 接口，在同一节课里读讲解、写代码、用本机 JDK 运行，再沿执行过程找出错误。

**[下载 Windows x64 版](https://github.com/Barca-Xin/java-study-studio/releases/latest)**　·　[查看 173 节课的完整地图](docs/curriculum.md)　·　[使用手册](使用说明.txt)　·　[参与开发](CONTRIBUTING.md)　·　[MIT 许可](LICENSE)

![Java 研习室基础精讲首页，展示课程大纲、学习进度和复习入口](docs/images/home.png)

## 第一次使用

1. 在 [Releases](https://github.com/Barca-Xin/java-study-studio/releases) 下载文件名以 `-win-x64.zip` 结尾的压缩包。GitHub 自动提供的 `Source code` 仅含源码。
2. 把整个 ZIP 解压到一个普通文件夹，双击 **Java 研习室.exe**。保留旁边的 `app`、`工程实验` 和两份离线手册。
3. 看右上角显示的 JDK 版本。需要完整的 **JDK 8 或更高版本**，包含 `java`、`javac` 和调试组件。机器上有多个版本时可以在这里切换，也能手动选择 JDK 根目录或 `bin` 文件夹。
4. 点击 **开始学习** 进入第一课。如果你已经会写几行代码，可以先试首页的 **体验分支回放**。

课程、编译、判题、回放、复习和内置项目都可以在本机使用。压缩包不带 JDK，无需注册。云端 AI 和部分选学工程需要另外准备服务或依赖。

<details>
<summary>校验下载文件</summary>

把压缩包和同名的 `.sha256` 文件下载到同一目录。用 PowerShell 进入这个目录后运行下面的命令，结果为 `True` 代表校验一致。

```powershell
$zip = 'JavaStudyStudio-v3.0.0-win-x64.zip'
$expected = ((Get-Content -Raw -LiteralPath "$zip.sha256") -split '\s+')[0]
(Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -eq $expected
```

如果校验失败，请重新从本仓库的发布页下载，先不要运行。首版启动器未做代码签名。

</details>

## 用一道题认识这间课堂

给定分数，60 分就应当及格。代码写成了 `score > 60`，输入 61 和 59 都能给出正确结果，恰好 60 分时却输出了 `RETRY`。

在 **基础精讲 1.16** 中点击提交，选择没有通过的用例。结果区显示实际输出、期望输出和提示。往回走到第 9 行，左侧会显示这一刻的 `score` 和判断结果。自己修改比较条件，再提交一次，看看 7 组用例能否全部通过。

![分支回放，编辑器高亮第九行，变量显示 60，期望 PASS 而程序输出 RETRY](docs/images/branch-error.png)

在 **2.8**，问题换成了“方法结束以后，哪盏灯会变亮”。先看十个时刻的对象图，再写一段方法，分别试试修改对象和给形参重新赋值。这幅交互图用来解释概念，编辑器里的执行回放来自自己运行的 Java 程序。

![舞台调光课堂中的调用栈、引用和对象亮度示意图](docs/images/lamp.png)

## 两条学习路线

| 路线 | 适合从哪里开始 | 学习内容 | 练习 |
| --- | --- | --- | --- |
| [基础精讲](docs/curriculum.md#基础精讲) | 第一次编程，或想补齐对象与引用基础 | 79 节主线，另有 JDBC 2 节、Swing 6 节选学。从输入输出、条件和循环到对象、继承、多态、异常、泛型与文件读写 | 609 个引导步骤，174 次随堂编程，87 道独立练习，10 道挑战 |
| [项目实战](docs/curriculum.md#项目实战) | 希望从具体问题出发练习独立开发 | 16 章 86 节，逐步完成收银台、库存、借还、选课和预约接口，涉及集合、并发、测试、算法、事务和 HTTP | 774 个引导步骤，247 次随堂编程，86 道独立练习，16 道挑战 |

两条路线都可以直接开始。切换课程时分别保留草稿、进度、笔记和加练。配套的 14 组工程实验从分包和报价延伸到 JDBC、图形绘制与 Swing。解压后先读 `工程实验/先读我.md`，按各项目的 README 操作。

**建议的学习节奏**　先读一小段，自己预测输出，再用 JDK 验证。完成随堂片段后，切到完整编辑器从头做一道题。隔一天从“复习与挑战”里再试一次，尤其留意等于边界、空输入和最后一个元素。

## 编写与调试

| 操作 | 快捷键 |
| --- | --- |
| 编译检查 / 运行 / 提交检测 | `F9` / `Ctrl + Enter` / `Ctrl + Shift + Enter` |
| 回放上一步 / 下一步 | `Shift + F8` / `F8` |
| 补全 / 单文件格式化 | `Alt + /` / `Alt + Shift + F` |
| 搜索课程 / 询问助教 | `Ctrl + K` / `Alt + I` |
| 打开 / 保存 Java 文件 | `Ctrl + O` / `Ctrl + S` |

编辑器支持多文件标记、包、导出项目和额外的 `javac` 参数。编译诊断来自所选 JDK。提交时按题目核对测试用例，部分题目还会检查文件内容、对象文件或绘图像素。通过内置用例只代表这些输入符合预期，建议继续尝试边界输入。

回放来自 Java Debug Interface，一次最多记录 160 个不同的行与状态。多线程程序只呈现本次运行的调度。应用会限制运行时间和输出量，**执行的 Java 程序仍拥有当前用户的权限**。请只运行自己编写或确认可信的代码和工程。

## 可选 AI 助教

按 `Alt + I` 打开助教，选择“接入模型”。提供 [DeepSeek](https://api-docs.deepseek.com/zh-cn/)、通义千问、Ollama 本机服务和兼容 Chat Completions 的自定义服务。使用自己的服务地址、模型 ID 与密钥，先测试连接。

- 带着当前课的问题提问。可以在发送前预览要附带的代码、运行结果和学习摘要。
- 请求一题同主题的加练。先核对题意、样例和期望结果，再保存并自己作答。模型给出的文字不会自动作为程序运行。
- 默认只在本次会话使用密钥。勾选记住后，应用通过 Windows 当前用户的加密存储保存。云端服务可能收费，发送前请检查内容，勿提交密钥和隐私信息。

应用数据保存在 `%APPDATA%\JavaStudyStudioOSS\learner`。在设置里按路线分别导出学习记录。备份不含连接密钥，可能包含你的笔记和源码，请妥善保管。详见[运行边界与问题报告](SECURITY.md)。

## 从源码构建

桌面版使用 Windows x64、Node.js 22.14+、npm、PowerShell 7、MinGW-w64（`gcc.exe` 和 `windres.exe`）、`curl.exe` 和 `tar.exe`。下面的命令在仓库根目录执行。PowerShell 如果限制运行 `npm.ps1`，可用 `npm.cmd`。

```powershell
git clone https://github.com/Barca-Xin/java-study-studio.git
Set-Location java-study-studio
npm ci
npm test
npm run build
npm start
```

首次构建会获取固定版本的 Electron、HSQLDB、Gson 和构建所用 JDK 8，并校验 SHA-256。开发者可用 `BUILD_JDK8` 指定现成的完整 JDK 8。缓存就绪后可设置 `STUDIO_OFFLINE=1` 禁止构建脚本联网。日常学习时可选用其他完整 JDK。

- `npm test` 检查课程、课表、模型协议与评测逻辑。只做这些检查时可以在其他系统上运行。
- `npm run test:java` 编译运行两条路线的代表性题目，`npm run test:ui` 检查桌面交互。两者都需要先构建桌面版。
- `npm run test:all` 运行两条路线的全量 Java 用例和桌面冒烟测试。更多可选测试见[开发指南](CONTRIBUTING.md)。
- `npm run package` 重新构建，在 `release/` 生成 Windows ZIP 及 SHA-256 文件。

开发时可查阅[架构说明](docs/ARCHITECTURE.md)、[贡献指南](CONTRIBUTING.md)与[版本记录](CHANGELOG.md)。在 Windows 11 x64 上用 JDK 8、11、17、21、25、26、27 做过版本对照测试。其他系统与各厂商定制镜像的兼容情况可能不同。

## 开源许可

自有源码、课程、题目、示例、文档与界面素材采用 [MIT](LICENSE) 许可。再分发时请保留许可和版权声明，并查看[第三方组件说明](THIRD_PARTY.md)。

Java Study Studio is a Chinese-language, offline-first Java learning app for Windows x64. Learners use their own JDK to write code, run tests, and step through program state. AI assistance is optional.

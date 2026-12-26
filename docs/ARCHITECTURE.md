# Java 研习室的运行过程

可以从一次提交入手读代码。以“基础精讲 1.16”为例，学习者的程序在 60 分时走错了分支。题目提供一组包含 60 的用例，JDK 运行程序，界面把结果与用例对比，再根据本次回放提示是哪一行的条件出了问题。

```mermaid
flowchart TD
    Course["课程与练习定义"] --> Page["课堂、CodeMirror 与本地进度"]
    Page -->|"限于允许的 IPC 操作"| Main["Electron 主进程"]
    Main -->|"自动扫描或手动选择"| JDK["用户安装的完整 JDK"]
    Main -->|"编译、运行、检测、跟踪"| Engine["Java 引擎"]
    JDK --> Engine
    Engine -->|"编译诊断、输出、文件与 JDI 状态"| Main
    Main --> Page
    Page --> Feedback["差异提示、回放与复习"]
    Main -.->|"用户测试连接或发送问题"| Model["配置的模型服务"]
```

## 从哪里改

| 想改的内容 | 入口 |
| --- | --- |
| 学习路线、进度隔离 | [tracks.js](../src/tracks.js)、[reader-track.js](../src/reader-track.js)、[revision.js](../src/revision.js) |
| 基础精讲顺序、章节和题目 | [map.js](../src/oop/map.js)、[kit.js](../src/oop/kit.js)、[1.16.js](../src/oop/1.16.js)、[challenges.js](../src/oop/challenges.js) |
| 项目实战的前四章、其余章节和挑战 | [course.js](../src/course.js)、[guide.js](../src/guide.js)、[next/](../src/next/)、[challenge.js](../src/challenge.js) |
| 阅读、术语和概念图 | [classroom.js](../src/classroom.js)、[deep-reader.js](../src/deep-reader.js)、[visual-oop.js](../src/visual-oop.js) |
| 随堂片段与完整编辑器同步 | [guide-model.js](../src/guide-model.js)、[lab-studio.js](../src/lab-studio.js)、[editor.js](../src/editor.js) |
| 回放解释、提交对照与绘图题 | [coach.js](../src/coach.js)、[practice-check.js](../src/practice-check.js)、[pixel-check.js](../src/oop/pixel-check.js) |
| JDK 探测与用户选择 | [discovery.cjs](../shell/discovery.cjs)、[main.cjs](../shell/main.cjs) |
| 运行、断点、输出收集和类型索引 | [IslandEngine.java](../backend/IslandEngine.java)、[ApiIndex.java](../backend/ApiIndex.java) |
| 模型配置、问答、加练校验 | [mentor.cjs](../shell/mentor.cjs)、[mentor.js](../src/mentor.js)、[extra-tasks.js](../src/extra-tasks.js) |
| 构建、离线资料与 ZIP | [bootstrap.cjs](../scripts/bootstrap.cjs)、[build.cjs](../scripts/build.cjs)、[materials.mjs](../scripts/materials.mjs)、[package.ps1](../scripts/package.ps1) |

## 启动与选用 JDK

1. [Windows 启动器](../shell/launch.c) 从自己的位置找到 `app/ui/electron.exe`。Electron 加载 `app/ui/resources/app.asar`。Java 引擎和练习用库位于包外的 `app/engine`，供不同版本的 JDK 启动。
2. 主进程按上次选择、环境变量、PATH、注册表和常用目录收集候选项。检查 `java.exe`、`javac.exe` 和 `release` 文件。JDK 8 另需 `lib/tools.jar`。用户选择的 `bin` 目录会被换算成 JDK 根目录。
3. 每个候选项都要启动引擎并通过 `ping`。首次检查失败时继续试下一个候选项。手动切换失败会恢复上一次通过验证的环境。程序只修改子进程的环境，不改系统环境变量。

## 一道题的生命周期

- 课程定义把目标、术语、分步讲解、例程、初稿、参考修改、用例和复习题放在一起。`src/oop/index.js` 和 `src/next/index.js` 由构建脚本生成。`id` 只在当前路线内唯一。
- 随堂片段通过 `scaffold` 放进完整 Java 程序。学习者可以在完整编辑器里修改其他行。如果两个版本各有更改，应用保留各自草稿。讲解用的示例副本也不会覆盖练习。
- 页面通过 [preload.cjs](../shell/preload.cjs) 暴露的受限接口调用主进程。主进程把请求编号、命令和编码后的源码与输入交给 Java 引擎。返回的 JSON 按编号与请求匹配。
- 引擎通过 Java 编译器 API 获取诊断，给练习代码创建临时工作目录。调试时通过 JDI 记录行、局部变量、对象摘要、调用栈和输出。数组、对象展开和步数有上限。回放只能说明这一次具体运行的行为。
- 判定结果主要取决于编译是否成功、运行是否正常及各组实际输出。标准输出会规范换行、忽略行尾空白和末尾空行。特定题目还会检查文件文本、对象文件或绘图像素。解释器结合本课提示、差异和轨迹指出可疑位置。
- 运行超时、停止按钮和输出上限主要用于避免学习时长时间卡住。Java 进程与工程脚本会在用户账户下运行，不能承担不可信程序的隔离任务。

## 记录与数据流

学习进度、笔记、草稿、错题与加练按路线保存。导入时先校验数据类型与路线。测试和学习会话使用不同的用户目录。`selected-jdk.txt` 与助教配置由桌面主进程管理，不属于学习记录 JSON。

接入模型时，渲染进程组织用户选择的课堂上下文，主进程校验服务地址和请求大小、管理可选密钥存储、读取流式回复。模型返回的加练只接受题面、用例、提示等受支持的字段。题目需要使用者确认，代码骨架由应用提供。详见 [SECURITY.md](../SECURITY.md)。

## 开发与打包

`npm run build` 准备校验过的依赖，重新索引课程，构建 Windows 启动器和兼容 JDK 8 的引擎，再打包网页与主进程文件。前端由 esbuild 从多个入口片段组合，顺序见 `scripts/build.cjs`。改动共享变量时请留意引用次序。

`npm run package` 在独立临时目录重新生成工程、说明与两份手册，再按明确的文件列表复制引擎、应用和 Electron 运行文件。ZIP 校验通过后才写入 `release/` 和对应的 SHA-256 文件。源码树不跟踪运行时、开发缓存、用户配置或压缩包。

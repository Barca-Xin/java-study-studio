# 第三方组件与素材

[MIT 许可](LICENSE)适用于 Java 研习室项目组有权授权的代码、课程讲解、题目、示例、文档与自制界面素材。封面插图由项目使用生成式工具制作，界面截图来自本项目的测试课程。第三方组件、商标与外部网站内容保留各自的权利与许可。

## 随 Windows 压缩包分发的组件

| 组件 | 用途 | 许可与随包文件 |
| --- | --- | --- |
| [Electron 45.8.2](https://github.com/electron/electron/releases/tag/v45.8.2) | 桌面窗口与网页运行环境 | Electron MIT 许可及 Chromium 等上游许可在 `app/ui/LICENSE` 和 `app/ui/LICENSES.chromium.html` |
| [CodeMirror 6](https://codemirror.net/) 与 [Lezer](https://lezer.codemirror.net/) | 编辑、补全、语法高亮、查找、撤销 | MIT |
| [Prettier](https://prettier.io/) 与 [prettier-plugin-java](https://github.com/jhipster/prettier-java) | 单文件格式化 | MIT、Apache-2.0 |
| [java-parser](https://www.npmjs.com/package/java-parser) 与 [Chevrotain](https://chevrotain.io/) | Java 语法解析 | Apache-2.0，附属模块以各自许可为准 |
| [Lucide](https://lucide.dev/license) | 界面图标 | ISC，含源自 Feather 的 MIT 部分 |
| [Lodash](https://lodash.com/) 及其他前端依赖 | 编辑器与格式化辅助 | 详见随包的逐项许可 |
| [HSQLDB 2.7.4](https://hsqldb.org/web/hsqlLicense.html) | JDBC 练习的内存数据库 | HSQLDB 及原 Hypersonic SQL 许可，见 `app/engine/lib/HSQLDB-LICENSE.txt` |
| [Gson 2.13.2](https://github.com/google/gson/tree/gson-parent-2.13.2) | 项目实战的 JSON 解析 | Apache-2.0，见 `app/engine/lib/GSON-LICENSE.txt` |

桌面应用所打包的前端模块及版本由 `scripts/build.cjs` 根据打包清单提取。其许可文本和上游 NOTICE 收录在 `app/engine/THIRD-PARTY.txt`。课堂工程的 `lib` 目录另附对应库的许可。再分发时请保留这些文件。

## 构建与可选工具

- 开发依赖与确切版本见 [package-lock.json](https://github.com/Barca-Xin/java-study-studio/blob/main/package-lock.json)。esbuild、@electron/asar、@resvg/resvg-js、png-to-ico、pngjs 和 Playwright Core 用于构建或测试。
- [Amazon Corretto 8](https://aws.amazon.com/corretto/) 仅用来编译兼容 JDK 8 的引擎。压缩包不附带任何 JDK、JRE、模型权重、API 密钥或联网服务额度。运行时使用学习者自行安装的 JDK。
- Windows 启动器用 MinGW-w64 和 GCC 构建。参见 [MinGW-w64 的许可说明](https://www.mingw-w64.org/license/) 和 [GCC Runtime Library Exception](https://www.gnu.org/licenses/gcc-exception-3.1.html)。
- 可选 Maven 工程由学习者自行获取所需依赖。外部数据库、在线文档、模型与 API 服务的使用条件由各提供方决定。

Java 是 Oracle 和/或其关联公司的商标。本项目为独立制作的学习工具，与列出的厂商和开源项目没有隶属或背书关系。

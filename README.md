# 家里蹲大学 · Homebody University

> **0.1.0 早期预览版**：目前适合本地试用和持续开发，数据格式与插件接口仍可能调整，不建议作为生产系统依赖。

一个 [DeepSeek Harness](https://github.com/deepseek-ai)（DSH）插件，用一条闭环管理长期学习。当前开放 **英语、数学、编程** 三个板块。

**水平测评 → 生成大纲 → 排进日历 → 学习内容 + 当堂作业 → 即时评估 → 薄弱点强化 → 学习档案**

安装后入口在 DSH 左侧栏的插件区（“家里蹲大学”）。

![家里蹲大学 Today](docs/screenshots/home.png)

## 功能

- **学生档案与记忆**：多个学生独立档案；掌握度、作业记录、学习事件、课程和答案都保存在本机数据库中。
- **开课水平测评**：英语按 CEFR，覆盖听力、阅读、语法、写作、口语五个部分；数学/编程按所选方向出题。
- **网络大纲参考**：优先走 Host 的搜索；Host 网络不可用时，由浏览器直接请求 Wikipedia 作为回退。也支持粘贴公开网页链接作为拓展参考。
- **方向分类**：英语可选日常/职场/旅游/考试（多选），编程可选 Python/C/C++，数学可选代数/函数/几何/概率。
- **课程目录**：按学科筛选、搜索课程 / 模块 / 课时，展开学习路径并看到每节状态。
- **左右分栏学习**：左侧是讲解、例子、关键词汇、听力 / 口语练习；右侧是作业、提交、得分、逐题解析。
- **即时评估与强化**：80 分通过、单知识点 60 分通过线；未通过时自动识别薄弱概念，生成一节强化课，再测直到掌握。
- **大纲可读**：生成后直接展开每个模块的课时、目标和知识点。
- **难度校准对话**：大纲页可反馈“太难/有点难/刚好/简单”，选择原因并和教练对话，按建议重新生成大纲。
- **学习日历**：按月查看每节课；已完成、待学习、待重测、待解锁有不同状态。
- **书籍导入**：TXT、Markdown、HTML、DOCX、EPUB；按章节生成精读课。PDF 暂不支持自动提取。
- **英语听说**：听力默认使用本地 **Kokoro-82M** 神经语音（Apache 2.0，ONNX int8，CPU 推理），可切换音色和语速；服务不可用时自动回退系统语音。
- **可迁移数据**：设置页一键导出 / 导入 JSON，包含学习状态、全部课时、答案、评估和书籍正文。

更多截图：

| 大纲与测评分数 | 难度校准 |
| --- | --- |
| ![](docs/screenshots/outline.png) | ![](docs/screenshots/difficulty-coach.png) |

| 英语方向 | Kokoro 听力 |
| --- | --- |
| ![](docs/screenshots/english-tracks.png) | ![](docs/screenshots/listening-kokoro.png) |

| 学生切换 | 设置 |
| --- | --- |
| ![](docs/screenshots/student-menu.png) | ![](docs/screenshots/settings.png) |

## 开发

要求 Node.js 20+。

```bash
git clone https://github.com/<your-name>/dsh-homebody-university.git
cd dsh-homebody-university
npm ci
npm test
npm run build
```

常用命令：

- `npm run dev`：启动浏览器预览（`tests/preview-server.mjs`）
- `npm run dev:host`：带 Host API 和本地 TTS 的预览
- `npm test`：纯引擎与 Host 测试
- `npm run build`：生成 DSH 浏览器入口 `client.js`
- `npm pack`：生成可安装的插件包（会先自动构建）

`client.js` 是构建产物，不提交到 Git；GitHub Release 会自动附带打包好的 `.tgz`。

## 安装到 DSH

1. 在 DSH 插件页选择 **添加插件**。
2. 优先选择 GitHub Release 里的 `.tgz` 包，或本仓库执行 `npm pack` 后的产物。
3. 启用 **家里蹲大学**。
4. 刷新 DSH 或重新打开会话，在左侧栏找到 **家里蹲大学**。

不同 DSH 版本的插件安装入口可能略有差异；如果当前版本只允许从本地 profile 安装，可把打包目录放到 profile 的 `node_modules` 下，并在 profile 的 bundle 列表中加入对应包。

## Kokoro 本地语音（可选）

默认会使用系统语音；按 [docs/tts-kokoro.md](docs/tts-kokoro.md) 安装本地 Kokoro 后，听力页会显示“Kokoro 神经语音”。模型、虚拟环境和启动脚本都不进入 Git 仓库。

## 数据与隐私

- 学习数据默认写入 `%DSH_HOME%/homebody-university`；没有 Host 时退化为浏览器 IndexedDB。
- Kokoro 助手只监听 `127.0.0.1`，不上传朗读文字。
- 插件不要求任何第三方 API Key。
- 导出的 JSON 可能包含个人学习记录，提交 issue 或公开仓库前请先脱敏。

## 目录结构

```text
index.js              DSH Host 入口（数据库、HTTP API、TTS 路由）
tts.js                Host 侧 Kokoro 服务管理
tts_server.py         本地 Kokoro HTTP 助手
src/engine.js         纯学习引擎（测评、排课、评分、强化）
src/data/             学科课程与题库
src/client/           React 界面
scripts/build.mjs     esbuild 构建脚本
tests/                引擎、Host 测试与开发预览
docs/                 截图与 Kokoro 说明
locale/               插件界面文案
```

## 托管到 GitHub

本地 Git 仓库已经初始化，默认分支为 `main`，并打好了 `v0.1.0` 标签。第一次推送到 GitHub：

1. 在 GitHub 新建一个空仓库（不要勾选 README / .gitignore / License）。
2. 在仓库目录执行（如果已经在本地仓库目录，跳过 `cd`）：

```powershell
cd dsh-homebody-university
git remote add origin https://github.com/<your-name>/dsh-homebody-university.git
git push -u origin main
git push origin v0.1.0
```

也可以使用现成脚本：

```powershell
.\scripts\publish-github.ps1 -RepoUrl https://github.com/<your-name>/dsh-homebody-university.git
```

推送 `v0.1.0` 后，`.github/workflows/release.yml` 会自动运行测试、打包并创建 GitHub Release；CI 会在每次 push / PR 时运行。

## 升级与发布

本项目使用 SemVer：

```bash
# 修改代码后
npm test
npm run build
git add .
git commit -m "feat: describe the change"
git push

# 发布新版本
npm version patch   # 或 minor / major
git push --follow-tags
```

推送 `v*` 标签后，GitHub Actions 会运行测试、打包并创建 Release。日常升级也可以直接 `git pull`，重新 `npm ci`，然后运行：

```powershell
.\scripts\sync-to-dsh.ps1
```

脚本会构建并同步到当前 DSH Desktop 的已安装插件目录，之后按 Ctrl+R 刷新。

## 已知边界

- **PDF 文本提取**：当前不内置 PDF 版式解析。
- **实时语音对话**：未实现双向语音对话；听力是 TTS，口语依赖系统语音识别或录音自评。
- **网络大纲**：Host 搜索与浏览器 Wikipedia 回退都失败时，自动使用内置大纲并说明。
- **内容生成**：内置课程按学科概念图生成，不是在线大模型即时生成；离线可用、可复现。
- **样式**：使用 DSH 主题 token，自动适配亮 / 暗色，不需要额外 CDN。

## License

MIT。Kokoro 模型与语音包遵循其各自的 Apache 2.0 许可；模型文件不随本仓库分发。

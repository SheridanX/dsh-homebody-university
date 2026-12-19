# 家里蹲大学 · Homebody University

> **0.10.0**：先了解学生本人（身份、兴趣/想做的项目、目标、学习方式），再由教练通过对话和少量小尝试校准水平；每个模块围绕一个动手项目，最后一个模块是 capstone。英语、数学、编程都支持；选择题都有“我不知道 / 还没学过”。另有本机神经语音（Supertonic 3 / Kokoro）、口语麦克风作答、代码高亮、「学习计划」「课程大纲」页面。仍属本地预览版本。

一个 [DeepSeek Harness](https://github.com/deepseek-ai)（DSH）插件，用一条闭环管理长期学习。当前开放 **英语、数学、编程** 三个板块。

**了解你 → 对话与小尝试校准 → 项目式大纲 → 排进日历 → 学习内容 + 当堂作业 → 即时评估 → 薄弱点强化 → 学习档案**

安装后入口在 DSH 左侧栏的插件区（“家里蹲大学”）。

![家里蹲大学 Today](docs/screenshots/home.png)

## 功能

- **学生档案与记忆**：多个学生独立档案，可在「学习档案」或「设置」里删除学生及其全部学习记录；掌握度、作业记录、学习事件、课程和答案都保存在本机数据库中。
- **先了解你，再开始**：生成学习计划前必须填写当前身份、兴趣/想做的项目、学习目标和偏好方式；信息保存到档案，下次自动带入。摸底是教练对话 + 少量小尝试，不是考试；选择题都有“我不知道 / 还没学过”，不会时教练会解释并换更小的尝试。
- **AI 摸底（英语 / 数学 / 编程）**：先填身份、兴趣、目标和学习方式，再和教练聊几句；然后用几个小尝试校准起点。零基础从字母发音、数与运算、第一行代码学起；有基础按主题轮换（C++：语法函数、指针内存、类与权限、STL、模板、并发、IO + 按背景推断的领域主题如 Qt / 游戏 / 服务端 / 嵌入式）。不会的可以选“我不知道”，教练会解释并给更小的尝试；报告按主题给出起点和依据。
- **项目式大纲**：每个模块都有一个结合你兴趣的动手项目，最后一个模块是 capstone；课程大纲页会显示模块项目。
- **评分可复核**：每道已评分的题都可以「我认为这题判错了」，写下理由让 AI 独立复核重判（每题最多 2 次），分数和等级随之更新。
- **网络大纲参考**：优先走 Host 的搜索；Host 网络不可用时，由浏览器直接请求 Wikipedia 作为回退。也支持粘贴公开网页链接作为拓展参考。
- **方向分类**：英语可选日常/职场/旅游/考试（多选），编程可选 Python/C/C++，数学可选代数/函数/几何/概率。
- **课程目录**：按学科筛选、搜索课程 / 模块 / 课时，展开学习路径并看到每节状态。
- **每课先讲“为什么学”**：微课开头明确说明这个知识点为什么存在、不学会在哪踩坑、学完能做什么、在项目和真实场景里用在哪；每个术语先用大白话解释，再给例子和动手块。
- **导师课堂 + 练习**：进入课时先看到左侧 AI 导师课堂——根据大纲、你的画像和网络资料现场生成的互动微课（可拖动函数图、代码执行步骤、对话、小检查）；右侧练习默认隐藏，点“我学完了，开始练习”后才打开。可以随时追问导师，或点“换一种讲法”重新生成。
- **即时评估与强化**：80 分通过、单知识点 60 分通过线；未通过时自动识别薄弱概念，生成一节强化课，再测直到掌握。
- **大纲可读**：生成后直接展开每个模块的课时、目标和知识点；AI 大纲按测评短板生成，每节课带讲解、例句和练习。
- **难度校准对话**：大纲页可反馈“太难/有点难/刚好/简单”，选择原因并和教练对话，按建议重新生成大纲。
- **学习计划 / 课程大纲**：左侧导航独立页面，前者按本周 / 下周 / 之后列出课表，后者逐课程展示模块、课时、知识点与练习数量。
- **代码高亮**：编程题里的 C++ / C / Python 代码用 VS Code Dark+ 配色高亮显示。
- **学习日历**：按月查看每节课；已完成、待学习、待重测、待解锁有不同状态。
- **书籍导入**：TXT、Markdown、HTML、DOCX、EPUB；按章节生成精读课。PDF 暂不支持自动提取。
- **英语听说**：听力默认使用本机神经语音，推荐 **Supertonic 3**（99M，44.1kHz，CPU 实时，2026 年最新一代端侧模型），也支持 Kokoro-82M；在「设置 → 听力语音」里可下载、切换模型和音色，首次进入会询问是否下载，未安装时回退系统语音。口语题支持麦克风朗读：优先用 DSH「语音输入」插件的本地 SenseVoice 识别，不可用时退回浏览器识别或录音回放转写，也可以直接输入。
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
git clone https://github.com/SheridanX/dsh-homebody-university.git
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

## 本地神经语音

默认推荐 **Supertonic 3**（99M，44.1kHz，CPU 实时，代码 MIT / 权重 OpenRAIL-M），也支持 Kokoro-82M（Apache 2.0）与系统语音兜底。在「设置 → 听力语音」里一键下载、切换模型和音色、试听；首次进入若未安装会询问是否下载。模型与虚拟环境都在 `~/.dsh/homebody-university/tts/`（权重缓存另在 `~/.cache/supertonic3/`），不进入 Git 仓库。详见 [docs/tts-kokoro.md](docs/tts-kokoro.md)。

## 数据与隐私

- 学习数据默认写入 `%DSH_HOME%/homebody-university`；没有 Host 时退化为浏览器 IndexedDB。
- 本机语音与语音识别助手只监听 `127.0.0.1`，不上传朗读文字或录音。
- 插件不要求任何第三方 API Key。
- 导出的 JSON 可能包含个人学习记录，提交 issue 或公开仓库前请先脱敏。

## 目录结构

```text
index.js              DSH Host 入口（数据库、HTTP API、TTS / 测评 / 语音识别路由）
tts.js                Host 侧语音模型管理（Supertonic 3 / Kokoro 安装与合成）
tts_server.py         本地 Kokoro HTTP 助手
src/host/             AI 测评服务、提示词、模型适配（llm.js）
src/engine.js         纯学习引擎（排课、评分、强化、AI 大纲建课）
src/data/             学科课程、题库与等级标准（rubrics.js）
src/client/           React 界面
scripts/build.mjs     esbuild 构建脚本
tests/                引擎、Host 测试与开发预览
docs/                 截图与 Kokoro 说明
locale/               插件界面文案
```

## 托管到 GitHub

本地 Git 仓库已经初始化，默认分支为 `main`，并打好了 `v0.7.0` 标签。第一次推送到 GitHub：

1. 在 GitHub 新建一个空仓库（不要勾选 README / .gitignore / License）。
2. 在仓库目录执行（如果已经在本地仓库目录，跳过 `cd`）：

```powershell
cd dsh-homebody-university
git remote add origin https://github.com/SheridanX/dsh-homebody-university.git
git push -u origin main
git push origin v0.7.0
```

也可以使用现成脚本：

```powershell
.\scripts\publish-github.ps1 -RepoUrl https://github.com/SheridanX/dsh-homebody-university.git
```

推送 `v0.7.0` 后，`.github/workflows/release.yml` 会自动运行测试、打包并创建 GitHub Release；CI 会在每次 push / PR 时运行。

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

- **测评题量**：单次最多 8 题、对话最多 12 轮；主题多的时候每个主题只测 1 题，报告里证据不足的主题会如实标注。需要深挖某一主题时可后续加「专项测评」。
- **测评结论**：等级是模型按标准判断的参考值，不等同于正式考试；可在报告里手动调整水平。
- **PDF 文本提取**：当前不内置 PDF 版式解析。
- **实时语音对话**：未实现双向语音对话；听力是 TTS，口语由麦克风 + 本地/浏览器识别转文字或录音回放，不是实时对话。
- **网络大纲**：AI 大纲生成失败时（如超时）可一键退回内置大纲继续。
- **模型依赖**：测评与大纲需要 DSH 已登录的模型；本地语音模型需下载约 300–500 MB。
- **样式**：界面使用 DSH 主题 token，代码块固定为深色编辑器配色。

## License

MIT。Supertonic 代码 MIT / 权重 OpenRAIL-M，Kokoro 模型与语音包遵循 Apache 2.0；模型文件不随本仓库分发。

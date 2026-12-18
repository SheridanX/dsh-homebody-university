/**
 * Level standards and tested topics per subject.
 *
 * One source of truth shared by the Host prompts (what an item at a level must
 * ask, what a verdict means) and the browser (the "查看等级标准" panel and the
 * report's level definition).
 */

export const SUBJECT_RUBRICS = {
  english: {
    scale: 'CEFR',
    levels: [
      { id: 'A0', name: '零基础', can: ['认出 26 个字母', '用 yes / no 或单词回答简单问题'], cannot: ['说完整句子', '听懂正常语速的对话'] },
      { id: 'A1', name: '入门 A1', can: ['用 I am / I like 说 3–5 词的短句', '听懂并说出常见单词'], cannot: ['连续对话', '描述过去发生的事'] },
      { id: 'A2', name: '基础 A2', can: ['进行简单日常交流', '用一般时态说清一件事'], cannot: ['讨论抽象话题', '写有结构的段落'] },
      { id: 'B1', name: '进阶 B1', can: ['讨论熟悉话题并表达观点', '听懂要点并抓关键细节'], cannot: ['流畅讨论抽象议题', '写出论证严密的文章'] },
      { id: 'B2', name: '中高级 B2', can: ['较流利地讨论抽象话题', '写出结构清晰的文章'], cannot: ['在专业领域灵活运用语言'] },
      { id: 'C1', name: '高级 C1', can: ['灵活准确地使用语言', '处理复杂学术或工作场景'], cannot: ['母语级的文化语感'] },
    ],
    topics: [
      { id: 'reading', label: '阅读' },
      { id: 'listening', label: '听力' },
      { id: 'grammar', label: '语法' },
      { id: 'vocab', label: '词汇' },
      { id: 'writing', label: '写作' },
      { id: 'speaking', label: '口语' },
    ],
  },
  math: {
    scale: 'LEVEL',
    levels: [
      { id: 'L1', name: '零基础', can: ['整数四则运算', '解 3 + □ = 7 这类填空'], cannot: ['分数与负数运算', '一元一次方程'] },
      { id: 'L2', name: '入门', can: ['分数、比例、百分比的换算', '解一元一次方程', '基本图形的周长与面积'], cannot: ['一元二次方程', '函数图像与建模'] },
      { id: 'L3', name: '基础', can: ['解一元二次方程', '读函数图像、判断单调性', '简单几何证明'], cannot: ['多步综合建模', '严谨的推理论证'] },
      { id: 'L4', name: '进阶', can: ['多步综合题与建模', '用严谨推理证明结论'], cannot: ['竞赛级构造与抽象代数'] },
    ],
    topics: [
      { id: 'number', label: '数与运算' },
      { id: 'algebra', label: '代数与方程' },
      { id: 'function', label: '函数与图像' },
      { id: 'geometry', label: '几何' },
      { id: 'application', label: '应用题' },
      { id: 'reasoning', label: '推理与检验' },
    ],
  },
  programming: {
    scale: 'LEVEL',
    levels: [
      {
        id: 'L1',
        name: '零基础',
        can: ['写 main 函数和变量', '用 if / for 写简单控制流', '用 cout / print 输出结果'],
        cannot: ['指针与内存管理', '类与访问权限', 'STL 容器、模板、并发'],
      },
      {
        id: 'L2',
        name: '入门',
        can: ['写函数，区分传值与传引用', '使用数组/string/vector 基本操作', '读懂常见编译错误'],
        cannot: ['设计类与访问权限', '模板与泛型', '线程与同步', '系统调用与 IO 复用'],
      },
      {
        id: 'L3',
        name: '基础',
        can: ['定义类、构造函数、public/private/protected', '组合使用 STL 容器与算法', '写模板函数/类并多文件编译'],
        cannot: ['RAII 与移动语义的深入运用', '线程、锁与条件变量', 'IO 多路复用与系统调用'],
      },
      {
        id: 'L4',
        name: '进阶',
        can: ['智能指针与 RAII、移动语义', '模板元编程基础', '线程/锁/条件变量解决并发问题', 'IO 与系统调用、模块划分'],
        cannot: ['大型项目的架构权衡与性能调优'],
      },
    ],
    topics: {
      cpp: [
        { id: 'syntax', label: '基础语法与函数' },
        { id: 'memory', label: '指针与内存' },
        { id: 'class', label: '类与访问权限' },
        { id: 'stl', label: 'STL 容器与算法' },
        { id: 'template', label: '模板与泛型' },
        { id: 'concurrency', label: '并发与线程' },
        { id: 'io', label: 'IO 与系统调用' },
      ],
      c: [
        { id: 'syntax', label: '语法与编译' },
        { id: 'pointer', label: '指针与内存' },
        { id: 'array', label: '数组与字符串' },
        { id: 'struct', label: '结构体与函数' },
        { id: 'fileio', label: '文件与 IO' },
        { id: 'preprocess', label: '预处理与链接' },
      ],
      python: [
        { id: 'syntax', label: '语法与类型' },
        { id: 'containers', label: '容器与推导式' },
        { id: 'functions', label: '函数与作用域' },
        { id: 'class', label: '类与继承' },
        { id: 'exceptions', label: '异常与文件' },
        { id: 'concurrency', label: '并发与线程' },
      ],
    },
  },
}

/** Topics tested for one subject and track selection. */
export function topicsFor(subject, tracks = []) {
  const rubric = SUBJECT_RUBRICS[subject] || SUBJECT_RUBRICS.english
  if (subject === 'programming') {
    const track = (tracks || []).find(id => rubric.topics[id])
    return rubric.topics[track] || rubric.topics.cpp
  }
  return rubric.topics
}

/** Level definitions for one subject. */
export function levelsFor(subject) {
  const rubric = SUBJECT_RUBRICS[subject] || SUBJECT_RUBRICS.english
  return rubric.levels
}

/** Label of one level index (0-based) for a subject. */
export function levelNameOf(subject, index) {
  const levels = levelsFor(subject)
  const level = levels[Math.max(0, Math.min(levels.length - 1, Number(index) || 0))]
  return level ? level.name : ''
}


/**
 * Domain-specific practice topic chosen from the learner's own description,
 * so a game developer is not tested on Qt and a Qt developer is not tested on
 * embedded register maps.
 */
const DOMAIN_RULES = [
  { re: /\bqt\b|qml|qt\s*creator|界面|客户端|gui/i, label: 'Qt 与界面开发', hint: 'Qt 信号槽、对象树、模型/视图、事件循环、跨线程信号' },
  { re: /游戏|unity|unreal|\bue[45]?\b|引擎|渲染|graphics|game|shader|opengl|vulkan/i, label: '游戏开发与引擎', hint: '游戏循环、对象生命周期与内存池、渲染资源管理、帧同步、实体组件系统' },
  { re: /后端|服务端|服务器|网络|高并发|backend|server|network|microservice|grpc/i, label: '服务端与网络', hint: 'socket 与 IO 多路复用、线程池、连接管理、序列化、锁与原子' },
  { re: /嵌入式|单片机|mcu|rtos|驱动|firmware|embedded|stm32/i, label: '嵌入式与硬件', hint: '寄存器/内存映射、中断与并发、内存受限环境、volatile' },
  { re: /音视频|图像|视觉|算法|opencv|ffmpeg|audio|video|media|cv/i, label: '音视频与算法', hint: '缓冲区与生命周期、并行处理、SIMD/性能、流式 IO' },
  { re: /数据库|存储|storage|database|sql|缓存/i, label: '存储与数据库', hint: '内存管理、序列化、缓冲池、文件 IO' },
  { re: /测试|工具|自动化|cli|构建|test|tooling|ci/i, label: '工具与测试', hint: '命令行/文件处理、错误处理、可测试性、构建与依赖' },
]

/** The extra domain topic for programming sessions. */
export function domainTopicFor(subject, background) {
  if (subject !== 'programming') return null
  const text = String(background || '')
  const match = DOMAIN_RULES.find(rule => rule.re.test(text))
  return match
    ? { id: 'domain', label: match.label, hint: match.hint }
    : { id: 'domain', label: '工程实践', hint: '按学生项目背景出题；没有具体领域时考通用工程实践（多文件、错误处理、构建）' }
}

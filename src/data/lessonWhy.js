/**
 * Human "why should I learn this?" copy used when the model is unavailable and
 * as a fallback when a model omits the why card. Keep it concrete: a real
 * scenario, where it is used, and what the learner can do afterwards.
 */

function clip(value, max) {
  return String(value == null ? '' : value).replace(/\s+/g, ' ').trim().slice(0, max)
}

const TOPIC_WHY = [
  {
    test: /名称改写|双下划线|name\s*mangl|魔术方法|__\w+/i,
    title: '为什么类里的 __x 在类外读不到？',
    plain: '在 Python 里，属性名前面的双下划线会被悄悄改写成「_类名__属性名」。所以类外写 a.__x 找不到它，但 a._A__x 能读到。它不是加密，只是防止误用的约定。',
    background: 'Python 没有真正的“私有属性”。写类的时候，你常常希望某些内部状态只给类自己用，不想被外部代码或子类随手改掉；这一课讲的就是 Python 用来处理这件事的约定和机制。不弄明白，你在类外访问时会莫名其妙碰到 AttributeError，或者给子类留下属性重名的坑。',
    use: '写游戏角色、后端模型或任何类时，把血量、连接、缓存这类内部状态藏起来，只暴露方法；读别人的库源码时，也能一眼看懂为什么有的属性写成 _x、有的写成 __x。',
    outcome: '能判断 a.__x 与 a._A__x 在类外能不能访问、为什么会这样；知道单下划线 _ 和双下划线 __ 各自适合什么场景，不再靠死记。',
    blocks: [
      { type: 'text', markdown: '**前因**：写一个类时，你常想让 `x` 只给类内部用，不想被外部代码随手改。Python 没有真正的 private 关键字，于是设计了一套约定：**单下划线 `_x`** 表示“内部使用，请别乱动”；**双下划线 `__x`** 则会在类定义时被悄悄改写成 `_类名__x`，让类外不能按原名访问。' },
      { type: 'code', language: 'python', code: 'class A:\n    def __init__(self):\n        self.__x = 1\n\na = A()\nprint(a.__x)   # 直觉上想读内部属性', caption: '先写一段会踩坑的代码：在类外按原名访问 __x' },
      { type: 'error', kind: 'runtime', message: "AttributeError: 'A' object has no attribute '__x'", explain: "Python 是解释执行，不会在编译阶段报这个错；运行到 print(a.__x) 时才抛出。因为类内的 self.__x 已经被改写成 self._A__x，类外却仍按 __x 去找，自然找不到。" },
      { type: 'text', markdown: '**后果**：报错不是“权限不够”，而是**名字已经被改掉了**。Python 并没有把 __x 锁起来，只是换了一个名字。知道规则后，你可以用改写后的名字访问：' },
      { type: 'code', language: 'python', code: 'print(a._A__x)   # 1\nprint(a.__dict__)  # {\'_A__x\': 1}', caption: '按改写后的名字 _A__x 访问，就能读到 1' },
      { type: 'callout', tone: 'key', title: '那为什么还要用 __x？', text: '1）防止子类不小心覆盖父类的内部属性；2）表达“这是类内部实现，外部别依赖”；3）很多库源码和报错里都会出现 _类名__属性 这种名字，看懂它才能查问题。代价是：调试时不能直接 a.__x，要按改写后的名字看。' },
      { type: 'code', language: 'python', code: 'class B:\n    def __init__(self):\n        self._y = 2      # 单下划线：只是约定\n        self.__z = 3     # 双下划线：会改成 _B__z\n\nb = B()\nprint(b._y)          # 2\nprint(b.__z)         # AttributeError\nprint(b._B__z)       # 3\nprint(B.__init__)    # 首尾都是双下划线：不改写', caption: '一张表看懂 _x / __x / __init__ 的区别' },
      { type: 'callout', tone: 'warn', title: '常见误解', text: '__x 不是“加密”，也不是“绝对不能访问”；它只是换名。真正要禁止外部访问，需要自己写只读属性或明确的方法边界；需要给子类用但又不想公开的，通常用单下划线 _x。' },
    ],
  },
  {
    test: /异常|try|except|错误处理|exception|报错|崩溃/i,
    title: '程序出错了，怎么让它别整个崩掉？',
    plain: '把可能出错的代码放进 try，出错时跳到 except 处理；程序会继续往下走，而不是直接退出。',
    background: '程序不可能永远不出错：文件不存在、网络断开、用户输入格式不对、除数为 0…… 不处理这些情况，整个程序就会直接崩掉。这一课讲怎么把“会出错的地方”圈出来，让程序给出清楚的提示，或者继续做下一件事。',
    use: '读文件、调用接口、解析用户输入、做命令行工具时，把可能失败的步骤包起来；做项目时，也能给用户看得懂的报错，而不是一长串红色堆栈。',
    outcome: '能看懂 try/except 的结构，知道什么时候该捕获、什么时候该让错误暴露；能写出不会因为一个小错误就整个崩掉的小程序。',
  },
  {
    test: /线程|并发|异步|async|thread|锁|竞态/i,
    title: '为什么 start() 了，结果却没按顺序出来？',
    plain: 'start() 只是“可以开始跑了”，不代表它已经跑完；线程什么时候执行由系统调度。join() 才是等它结束。',
    background: '当程序要同时做几件事——比如一边下载图片、一边更新界面——就会用到并发。很多人误以为调用 start() 就代表线程已经跑完，结果顺序和变量值全对不上。这一课先帮你把“同时开始”和“同时结束”的区别弄清楚。',
    use: '做下载器、聊天室、轮询任务、后台处理时；也能帮你读懂为什么有些结果时快时慢、为什么需要 join() 或锁。',
    outcome: '能说出 start()、join() 和调度顺序各自在做什么；能预测一个简单多线程程序的大致输出顺序。',
  },
  {
    test: /文件|读写|open\(|\bIO\b/i,
    title: '程序关掉后，数据怎么留下来？',
    plain: '程序运行时变量在内存里，退出就没了；写进文件才能下次再读出来。with open(...) 会在结束时自动关文件。',
    background: '程序一退出，内存里的变量就没了。想把结果留下来，就要写进文件；想处理现成的数据，就要从文件读进来。这一课解决的就是“数据怎么从程序里出去、再回来”。',
    use: '把用户的设置、学习记录、抓取结果保存下来；读取 CSV、日志、配置文件；给项目做导出/备份功能。',
    outcome: '能打开文件读写内容，知道 with 为什么能自动关闭文件，以及文本编码出问题时该往哪查。',
  },
  {
    test: /指针|内存|引用|地址|nullptr|深拷贝|浅拷贝/i,
    title: '为什么改了一个变量，另一个也跟着变？',
    plain: '变量可能存的不是值本身，而是“值住在哪”的地址；两个变量指向同一块内存时，改一处，另一处也会看到变化。',
    background: '变量里的值到底存在哪？为什么改了一个变量，另一个也跟着变？为什么函数传参有时能改到原值、有时不能？这些看似奇怪的现象，根源都在“内存地址”和“引用”上。',
    use: '写 C/C++ 程序、处理大对象、设计数据结构或排查崩溃时；理解它之后，很多“玄学 bug”会一下子说得通。',
    outcome: '能画出变量和内存地址的关系，判断一次赋值或传参是复制还是共享；知道什么时候需要指针、什么时候用引用更合适。',
  },
]

function haystackFor(lesson) {
  const title = clip(lesson?.title, 120)
  const concepts = Array.isArray(lesson?.concepts) ? lesson.concepts : []
  return [title, clip(lesson?.goal, 300), ...concepts.map(concept => clip(concept?.name, 80) + ' ' + clip(concept?.summary, 220))].join(' ')
}

export function topicExtrasFor(lesson) {
  const topic = TOPIC_WHY.find(rule => rule.test.test(haystackFor(lesson)))
  return { title: topic?.title || '', plain: topic?.plain || '', blocks: Array.isArray(topic?.blocks) ? topic.blocks : [] }
}

/** A human, question-shaped scene title when the topic has a known plain framing. */
export function humanTitleFor(lesson) {
  return topicExtrasFor(lesson).title
}

export function deriveWhy({ lesson, course, student, module, project, interests, goal } = {}) {
  const title = clip(lesson?.title, 120)
  const concepts = Array.isArray(lesson?.concepts) ? lesson.concepts : []
  const topic = TOPIC_WHY.find(rule => rule.test.test(haystackFor(lesson)))
  const moduleTitle = clip(module?.title, 100)
  const projectText = clip(project, 220)
  const interestText = clip(interests, 180)
  const goalText = clip(goal, 180) || clip(course?.goal, 180)
  const genericBackground = [
    '这一课不是凭空来的。',
    projectText ? '它是你要做的项目「' + projectText + '」里会用到的一块。' : moduleTitle ? '它属于「' + moduleTitle + '」这个模块，后面会反复用到。' : '',
    interestText ? '和你想做的「' + interestText + '」直接相关。' : '',
    '不把它弄明白，读到相关代码或场景时很容易卡住。',
  ].filter(Boolean).join('')
  const genericUse = [
    projectText ? '学完以后，你会把它用在「' + projectText + '」里。' : '学完以后，你会在真实项目或下一节课里用到它。',
    goalText ? '它服务于你的目标：' + goalText + '。' : '它不是考试知识点，而是解决问题时会反复用到的工具。',
  ].join('')
  return {
    background: topic ? topic.background : genericBackground,
    use: topic
      ? [topic.use, projectText ? '在你要做的「' + projectText + '」里也会直接用到。' : '', interestText ? '正好接上你想做的「' + interestText + '」。' : ''].filter(Boolean).join('')
      : genericUse,
    outcome: topic ? topic.outcome : ('学完这一课，你能用自己的话解释「' + (clip(concepts[0]?.name, 60) || title || '本课概念') + '」，知道它在什么场景下会用到，并能动手试一次。'),
    plain: topic?.plain || '',
  }
}

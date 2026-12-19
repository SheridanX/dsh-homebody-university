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
    background: 'Python 没有真正的“私有属性”。写类的时候，你常常希望某些内部状态只给类自己用，不想被外部代码或子类随手改掉；这一课讲的就是 Python 用来处理这件事的约定和机制。不弄明白，你在类外访问时会莫名其妙碰到 AttributeError，或者给子类留下属性重名的坑。',
    use: '写游戏角色、后端模型或任何类时，把血量、连接、缓存这类内部状态藏起来，只暴露方法；读别人的库源码时，也能一眼看懂为什么有的属性写成 _x、有的写成 __x。',
    outcome: '能判断 a.__x 与 a._A__x 在类外能不能访问、为什么会这样；知道单下划线 _ 和双下划线 __ 各自适合什么场景，不再靠死记。',
  },
  {
    test: /异常|try|except|错误处理|exception|报错|崩溃/i,
    background: '程序不可能永远不出错：文件不存在、网络断开、用户输入格式不对、除数为 0…… 不处理这些情况，整个程序就会直接崩掉。这一课讲怎么把“会出错的地方”圈出来，让程序给出清楚的提示，或者继续做下一件事。',
    use: '读文件、调用接口、解析用户输入、做命令行工具时，把可能失败的步骤包起来；做项目时，也能给用户看得懂的报错，而不是一长串红色堆栈。',
    outcome: '能看懂 try/except 的结构，知道什么时候该捕获、什么时候该让错误暴露；能写出不会因为一个小错误就整个崩掉的小程序。',
  },
  {
    test: /线程|并发|异步|async|thread|锁|竞态/i,
    background: '当程序要同时做几件事——比如一边下载图片、一边更新界面——就会用到并发。很多人误以为调用 start() 就代表线程已经跑完，结果顺序和变量值全对不上。这一课先帮你把“同时开始”和“同时结束”的区别弄清楚。',
    use: '做下载器、聊天室、轮询任务、后台处理时；也能帮你读懂为什么有些结果时快时慢、为什么需要 join() 或锁。',
    outcome: '能说出 start()、join() 和调度顺序各自在做什么；能预测一个简单多线程程序的大致输出顺序。',
  },
  {
    test: /文件|读写|open\(|IO|输入输出/i,
    background: '程序一退出，内存里的变量就没了。想把结果留下来，就要写进文件；想处理现成的数据，就要从文件读进来。这一课解决的就是“数据怎么从程序里出去、再回来”。',
    use: '把用户的设置、学习记录、抓取结果保存下来；读取 CSV、日志、配置文件；给项目做导出/备份功能。',
    outcome: '能打开文件读写内容，知道 with 为什么能自动关闭文件，以及文本编码出问题时该往哪查。',
  },
  {
    test: /指针|内存|引用|地址|nullptr|深拷贝|浅拷贝/i,
    background: '变量里的值到底存在哪？为什么改了一个变量，另一个也跟着变？为什么函数传参有时能改到原值、有时不能？这些看似奇怪的现象，根源都在“内存地址”和“引用”上。',
    use: '写 C/C++ 程序、处理大对象、设计数据结构或排查崩溃时；理解它之后，很多“玄学 bug”会一下子说得通。',
    outcome: '能画出变量和内存地址的关系，判断一次赋值或传参是复制还是共享；知道什么时候需要指针、什么时候用引用更合适。',
  },
]

export function deriveWhy({ lesson, course, student, module, project, interests, goal } = {}) {
  const title = clip(lesson?.title, 120)
  const concepts = Array.isArray(lesson?.concepts) ? lesson.concepts : []
  const haystack = [title, clip(lesson?.goal, 300), ...concepts.map(concept => clip(concept?.name, 80) + ' ' + clip(concept?.summary, 220))].join(' ')
  const topic = TOPIC_WHY.find(rule => rule.test.test(haystack))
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
  }
}

/** Programming curriculum: Python foundations, data structures, OOP, and a project. */

const c = (id, name, summary, example, check) => ({ id, name, summary, example, check })

export const programming = {
  id: 'programming',
  name: '编程',
  en: 'Programming',
  color: 'green',
  glyph: 'code',
  tagline: '把想法拆成可运行的步骤',
  description: '以 Python 为载体，从语法、数据结构到面向对象和项目实践，训练可迁移的编程思维。',
  levels: [
    { id: 'L1', name: '入门', short: 'L1' },
    { id: 'L2', name: '基础', short: 'L2' },
    { id: 'L3', name: '进阶', short: 'L3' },
    { id: 'L4', name: '项目级', short: 'L4' },
  ],
  placement: [
    { id: 'pr-p1', concept: '变量与类型', difficulty: 1, prompt: 'Python 中 type(3 / 2) 的结果是？', options: ["<class 'int'>", "<class 'float'>", "<class 'str'>", "<class 'bool'>"], answer: 1, explanation: 'Python 3 的除法 / 总是返回 float。' },
    { id: 'pr-p2', concept: '条件与循环', difficulty: 1, prompt: 'range(1, 5) 会生成哪些数？', options: ['1,2,3,4,5', '1,2,3,4', '0,1,2,3,4', '2,3,4,5'], answer: 1, explanation: 'range 的结束值不包含在内。' },
    { id: 'pr-p3', concept: '函数', difficulty: 2, prompt: 'def f(x=2): return x * 3; f() 的结果是？', options: ['2', '3', '6', '报错'], answer: 2, explanation: '没有传参时使用默认值 2，返回 6。' },
    { id: 'pr-p4', concept: '列表', difficulty: 2, prompt: "[1, 2, 3][-1] 的结果是？", options: ['1', '2', '3', '报错'], answer: 2, explanation: '负索引从末尾开始，-1 表示最后一个元素。' },
    { id: 'pr-p5', concept: '字典', difficulty: 2, prompt: "d = {'a': 1}; d.get('b', 0) 的结果是？", options: ['None', '0', '报错', "'b'"], answer: 1, explanation: 'get 的第二个参数是找不到键时的默认值。' },
    { id: 'pr-p6', concept: '复杂度', difficulty: 3, prompt: '在长度为 n 的列表中用 in 查找元素，平均时间复杂度是？', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'], answer: 2, explanation: '列表的成员检查需要线性扫描。' },
  ],
  modules: [
    {
      id: 'prog-basic', title: 'Python 基础', range: [0, 2],
      blurb: '变量、控制流和函数，是后面一切的地基。',
      lessons: [
        {
          id: 'prog-basic-1', title: '变量与类型', goal: '理解变量是名字而不是盒子，掌握常见类型与类型转换。', minutes: 35,
          concepts: [
            c('prog.variable', '变量与赋值', '变量名指向一个对象；赋值改变的是名字指向的对象，不是“把值装进盒子”。', 'a = [1, 2]; b = a; b.append(3) 后 a 也会变成 [1, 2, 3]。',
              { prompt: '执行 a = [1]; b = a; b.append(2) 后，a 的值是？', options: ['[1]', '[1, 2]', '[2]', '报错'], answer: 1, explanation: 'a 和 b 指向同一个列表对象。' }),
            c('prog.types', '类型与转换', 'int、float、str、bool 是最常见的基础类型；input() 总是返回字符串。', 'age = int(input("年龄：")) 才能做数学运算。',
              { prompt: 'input() 的返回值类型是？', options: ['int', 'float', 'str', 'bool'], answer: 2, explanation: '输入永远先以字符串返回。' }),
          ],
          short: { prompt: '写出把字符串 "42" 转成整数并加 8 的 Python 表达式。', answer: 'int("42") + 8', keywords: ['int', '42', '8'] },
        },
        {
          id: 'prog-basic-2', title: '条件与循环', goal: '用 if/elif/else 和 for/while 把判断与重复表达清楚。', minutes: 40,
          concepts: [
            c('prog.condition', '条件分支', 'if 从上到下判断，第一个为真的分支执行；elif 避免重复判断。', 'if score >= 90: grade = "A"\nelif score >= 80: grade = "B"\nelse: grade = "C"',
              { prompt: 'score = 85 时，下面代码输出什么？if score >= 90: print("A") elif score >= 80: print("B") else: print("C")', options: ['A', 'B', 'C', '什么都不输出'], answer: 1, explanation: '85 不满足 >= 90，满足 >= 80，所以输出 B。' }),
            c('prog.loop', '循环与累加器', 'for 适合已知次数或可迭代对象；while 适合“条件满足就继续”。累加器要在循环外初始化。', 'total = 0\nfor n in range(1, 6): total += n',
              { prompt: '循环结束后 total 是多少？total = 0; for n in range(1, 5): total += n', options: ['4', '10', '15', '5'], answer: 1, explanation: '1 + 2 + 3 + 4 = 10。' }),
          ],
        },
        {
          id: 'prog-basic-3', title: '函数', goal: '用参数、返回值和作用域拆分问题。', minutes: 40,
          concepts: [
            c('prog.function', '参数与返回值', '函数把输入变成输出；return 结束函数并返回值，没有 return 时返回 None。', 'def area(w, h):\n    return w * h',
              { prompt: 'def f(x): print(x); 调用 f(3) 的返回值是？', options: ['3', 'None', '报错', '0'], answer: 1, explanation: '只打印没有 return，函数返回 None。' }),
            c('prog.scope', '作用域', '函数内部赋值的变量默认是局部变量；读取外部变量可以，修改可变对象要小心。', 'count = 0\ndef add(): global count; count += 1',
              { prompt: '函数内部直接给变量赋值，默认会创建？', options: ['全局变量', '局部变量', '常量', '类属性'], answer: 1, explanation: '没有 global 声明时，赋值创建局部变量。' }),
          ],
        },
      ],
    },
    {
      id: 'prog-data', title: '数据结构', range: [1, 3],
      blurb: '选对容器，代码会更短也更快。',
      lessons: [
        {
          id: 'prog-data-1', title: '列表与字典', goal: '用列表保序、用字典按键查找，并掌握常见操作。', minutes: 35,
          concepts: [
            c('prog.list', '列表', '列表有序、可变、允许重复；索引、切片、append、sort 是高频操作。', 'nums = [3, 1, 2]; nums.sort(); nums[0]  # 1',
              { prompt: '[10, 20, 30][1:3] 的结果是？', options: ['[10, 20]', '[20, 30]', '[10, 20, 30]', '[20]'], answer: 1, explanation: '切片包含起点、不包含终点。' }),
            c('prog.dict', '字典', '字典以键值对存储，按键查找平均 O(1)；键必须可哈希。', 'user = {"name": "Lin", "level": "B1"}; user["level"]',
              { prompt: '字典中查找不存在的键，哪种方式不会报错？', options: ['d[key]', 'd.get(key)', 'd[key] += 1', 'd.pop(key)'], answer: 1, explanation: 'get 在键不存在时返回 None 或默认值。' }),
          ],
        },
        {
          id: 'prog-data-2', title: '集合与元组', goal: '用集合去重与集合运算，用元组表达不可变记录。', minutes: 35,
          concepts: [
            c('prog.set', '集合', '集合无序、元素唯一，适合去重和交并差运算。', 'set([1, 2, 2, 3]) == {1, 2, 3}',
              { prompt: 'len({1, 2, 2, 3, 3}) 的结果是？', options: ['2', '3', '5', '报错'], answer: 1, explanation: '集合自动去重，只剩 1、2、3。' }),
            c('prog.tuple', '元组', '元组不可变，适合表示不应该被修改的记录；可以解包。', 'point = (3, 5); x, y = point',
              { prompt: '元组和列表最关键的区别是？', options: ['元组更短', '元组不可变', '元组只能存数字', '元组不能索引'], answer: 1, explanation: '元组创建后不能修改元素。' }),
          ],
        },
        {
          id: 'prog-data-3', title: '复杂度与选择', goal: '用大 O 估算常见操作，按访问模式选择容器。', minutes: 40,
          concepts: [
            c('prog.complexity', '时间复杂度', '关注输入规模增大时操作次数的增长趋势；常数和低阶项在大 O 中省略。', '列表 append 平均 O(1)，in 查找 O(n)，字典按键查找平均 O(1)。',
              { prompt: '在字典中按键查找，平均时间复杂度是？', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'], answer: 0, explanation: '哈希表平均常数时间。' }),
            c('prog.tradeoff', '空间换时间', '缓存、索引、集合去重都是用额外空间换更快的查询；要结合数据规模判断是否值得。', '需要频繁判断“见过没有”时，用 set 比 list 更快。',
              { prompt: '频繁判断元素是否出现过，优先使用？', options: ['list', 'set', 'str', 'tuple'], answer: 1, explanation: '集合的成员检查平均 O(1)。' }),
          ],
        },
      ],
    },
    {
      id: 'prog-oop', title: '面向对象', range: [2, 3],
      blurb: '用对象组织状态和行为。',
      lessons: [
        {
          id: 'prog-oop-1', title: '类与对象', goal: '用类封装状态和行为，理解 self 与初始化。', minutes: 40,
          concepts: [
            c('prog.class', '类与实例', '类是模板，实例是具体对象；__init__ 初始化实例属性，self 指向当前实例。', 'class Dog:\n    def __init__(self, name): self.name = name\n    def bark(self): return self.name + "!"',
              { prompt: '类方法定义中的 self 代表？', options: ['类本身', '当前实例', '父类', '模块'], answer: 1, explanation: 'self 是调用该方法的实例。' }),
            c('prog.state', '属性与方法', '属性保存状态，方法定义行为；不要让外部随意改坏内部不变量。', '账户余额应由 deposit/withdraw 方法维护，而不是任意赋值。',
              { prompt: '封装的主要目的是？', options: ['让代码更长', '保护内部状态并提供清晰接口', '避免使用函数', '提高运行速度'], answer: 1, explanation: '封装把实现细节藏起来，暴露稳定接口。' }),
          ],
        },
        {
          id: 'prog-oop-2', title: '继承与组合', goal: '在“是一个”和“有一个”之间做出设计选择。', minutes: 40,
          concepts: [
            c('prog.inherit', '继承', '子类复用父类行为并可重写方法；继承表达“是一个”的关系。', 'class Cat(Animal): def speak(self): return "meow"',
              { prompt: '继承最适合表达哪种关系？', options: ['有一个', '是一个', '先后顺序', '没有关系'], answer: 1, explanation: 'is-a 关系适合继承。' }),
            c('prog.compose', '组合', '组合把其他对象作为属性，表达“有一个”；通常比深层继承更灵活。', 'class Car:\n    def __init__(self): self.engine = Engine()',
              { prompt: '汽车和发动机更适合用？', options: ['继承', '组合', '全局变量', '递归'], answer: 1, explanation: '汽车“有一个”发动机，适合组合。' }),
          ],
        },
        {
          id: 'prog-oop-3', title: '魔法方法', goal: '用 __str__、__len__ 等让自定义对象融入 Python 习惯。', minutes: 35,
          concepts: [
            c('prog.dunder', '常见魔法方法', '__str__ 控制打印，__len__ 支持 len()，__eq__ 定义相等比较。', 'def __str__(self): return f"User({self.name})"',
              { prompt: '想让 print(obj) 显示自定义文本，应实现？', options: ['__init__', '__str__', '__len__', '__eq__'], answer: 1, explanation: '__str__ 返回面向用户的字符串。' }),
            c('prog.protocol', '鸭子类型', 'Python 更关注对象“能不能做这件事”，而不是它属于哪个类；实现相同方法即可协作。', '任何有 read() 方法的对象都可以被当作文件类对象使用。',
              { prompt: '鸭子类型的核心是？', options: ['必须继承同一个基类', '关注对象支持的方法', '只能使用内置类型', '所有类型必须相同'], answer: 1, explanation: '行为兼容比类型继承更重要。' }),
          ],
        },
      ],
    },
    {
      id: 'prog-project', title: '项目实战', range: [2, 4],
      blurb: '把代码放进真实的数据与网络环境。',
      lessons: [
        {
          id: 'prog-project-1', title: '文件与 JSON', goal: '安全地读写文件，并用 JSON 持久化结构化数据。', minutes: 40,
          concepts: [
            c('prog.file', '文件读写', '用 with open(...) 自动关闭文件；文本模式要指定 encoding="utf-8"。', 'with open("notes.txt", "w", encoding="utf-8") as f:\n    f.write("hello")',
              { prompt: '使用 with open(...) 的主要好处是？', options: ['运行更快', '自动关闭文件', '自动加密', '只能读不能写'], answer: 1, explanation: '上下文管理器在离开代码块时关闭文件。' }),
            c('prog.json', 'JSON 序列化', 'json.dumps 把对象转成字符串，json.loads 把字符串转回对象；不是所有 Python 对象都可序列化。', 'json.dumps({"ok": True})  # "{"ok": true}"',
              { prompt: '把 Python 字典写入 JSON 字符串用？', options: ['json.loads', 'json.dumps', 'str()', 'open()'], answer: 1, explanation: 'dumps = dump string。' }),
          ],
        },
        {
          id: 'prog-project-2', title: 'HTTP 与 API', goal: '理解请求、响应、状态码，并用 requests 调用接口。', minutes: 40,
          concepts: [
            c('prog.http', 'HTTP 请求', 'GET 读取资源，POST 提交数据；状态码 2xx 成功，4xx 客户端错误，5xx 服务端错误。', 'requests.get(url, timeout=10).json()',
              { prompt: 'HTTP 404 通常表示？', options: ['成功', '资源不存在', '服务器崩溃', '需要登录'], answer: 1, explanation: '404 Not Found。' }),
            c('prog.api', 'API 与错误处理', '调用外部 API 要设置超时、检查状态码、处理 JSON 解析失败，并把错误转成用户能理解的信息。', 'response.raise_for_status() 在 4xx/5xx 时抛异常。',
              { prompt: '调用外部 API 时，为什么必须设置 timeout？', options: ['让代码更短', '避免请求永久挂起', '提高 JSON 精度', '自动重试'], answer: 1, explanation: '网络可能不稳定，超时能防止程序卡死。' }),
          ],
        },
        {
          id: 'prog-project-3', title: '测试与调试', goal: '用断言和单元测试固定行为，用最小复现定位错误。', minutes: 40,
          concepts: [
            c('prog.test', '单元测试', '测试一个小的行为，给定输入断言输出；先写失败用例，再修代码。', 'assert add(2, 3) == 5',
              { prompt: '单元测试最适合验证？', options: ['整个系统性能', '一个函数或小模块的行为', 'UI 颜色', '网络带宽'], answer: 1, explanation: '单元测试聚焦小范围行为。' }),
            c('prog.debug', '调试策略', '先稳定复现，再缩小范围；打印中间值、二分注释代码、检查边界条件。', '对空列表、0、负数、超大输入分别测试。',
              { prompt: '遇到 bug 时，第一步更合适的是？', options: ['随机改代码', '稳定复现问题', '删除测试', '重装系统'], answer: 1, explanation: '不能稳定复现就无法确认修复。' }),
          ],
        },
      ],
    },
  ],
  resources: [{ title: 'Python Tutorial', url: 'https://docs.python.org/3/tutorial/' }],
}

export default programming

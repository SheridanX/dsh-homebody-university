/** C and C++ tracks, with their own placement questions and lesson modules. */

const c = (id, name, summary, example, check) => ({ id, name, summary, example, check })

export const cPlacement = [
  { id: 'c-p1', concept: 'C 程序结构', difficulty: 1, prompt: 'C 程序的入口函数是？', options: ['start()', 'main()', 'init()', 'run()'], answer: 1, explanation: 'C 程序从 main 函数开始执行。' },
  { id: 'c-p2', concept: '指针', difficulty: 2, prompt: '若 int x = 7; int *p = &x; 则 *p 的值是？', options: ['x 的地址', '7', '0', '未定义'], answer: 1, explanation: '*p 解引用指针，得到 x 的值 7。' },
  { id: 'c-p3', concept: '数组', difficulty: 2, prompt: 'int a[5]; 合法下标范围是？', options: ['1 到 5', '0 到 4', '0 到 5', '1 到 4'], answer: 1, explanation: 'C 数组下标从 0 开始，5 个元素是 0..4。' },
  { id: 'c-p4', concept: '动态内存', difficulty: 3, prompt: 'malloc 分配的内存最终应通过什么释放？', options: ['delete', 'free', 'clear', 'remove'], answer: 1, explanation: 'malloc/free 配对，new/delete 是 C++ 的配对。' },
  { id: 'c-p5', concept: '字符串', difficulty: 2, prompt: 'C 字符串以什么结尾？', options: ['空格', '换行', '空字符 \\0', 'EOF'], answer: 2, explanation: 'C 字符串以 null terminator 结尾。' },
]

export const cppPlacement = [
  { id: 'cpp-p1', concept: '输入输出', difficulty: 1, prompt: 'C++ 中向控制台输出通常使用？', options: ['printf', 'std::cout', 'Console.Write', 'echo'], answer: 1, explanation: 'std::cout 是 C++ 标准输出流。' },
  { id: 'cpp-p2', concept: '引用', difficulty: 2, prompt: 'int x = 3; int& r = x; r = 8; 此时 x 是？', options: ['3', '8', '未定义', '编译错误'], answer: 1, explanation: '引用是 x 的别名，修改 r 就是修改 x。' },
  { id: 'cpp-p3', concept: '类', difficulty: 2, prompt: '创建对象时自动调用的成员函数是？', options: ['析构函数', '构造函数', '拷贝赋值', '静态函数'], answer: 1, explanation: '构造函数在对象创建时调用。' },
  { id: 'cpp-p4', concept: 'STL', difficulty: 3, prompt: 'std::vector 的 push_back 平均时间复杂度是？', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'], answer: 0, explanation: '均摊 O(1)，扩容时单次可能 O(n)。' },
  { id: 'cpp-p5', concept: '智能指针', difficulty: 4, prompt: '独占所有权应优先使用？', options: ['std::shared_ptr', 'std::unique_ptr', '裸指针', 'std::weak_ptr'], answer: 1, explanation: 'unique_ptr 表达独占所有权。' },
]

export const cModules = [
  {
    id: 'c-basic', title: 'C 语言基础', track: 'c', range: [0, 2],
    blurb: '从编译、类型到控制流，写第一个可运行程序。',
    lessons: [
      {
        id: 'c-basic-1', title: '程序结构与变量', goal: '理解 main、编译单元、基本类型和格式化输入输出。', minutes: 35,
        concepts: [
          c('c.main', 'main 与编译', 'C 程序从 main 开始；预处理、编译、链接把源文件变成可执行文件。', '#include <stdio.h>\nint main(void) { printf("hi\\n"); return 0; }',
            { prompt: 'C 程序执行入口是？', options: ['start', 'main', 'init', 'WinMain'], answer: 1, explanation: '标准 C 入口是 main。' }),
          c('c.types', '基本类型与 printf', 'int、float、double、char 需要匹配格式符；printf 的 %d、%f、%c 分别对应常见类型。', 'int age = 18; printf("%d\\n", age);',
            { prompt: '输出 int 变量应使用？', options: ['%f', '%d', '%c', '%s'], answer: 1, explanation: '%d 用于 int。' }),
        ],
      },
      {
        id: 'c-basic-2', title: '条件与循环', goal: '用 if/switch/for/while 表达判断与重复。', minutes: 35,
        concepts: [
          c('c.branch', '分支', 'if 判断真假，switch 适合离散整数分支；break 防止贯穿。', 'switch (op) { case '+': return a + b; default: return 0; }',
            { prompt: 'switch 中防止贯穿的关键字是？', options: ['continue', 'break', 'return', 'goto'], answer: 1, explanation: 'break 结束当前 case。' }),
          c('c.loop', '循环', 'for 适合计数循环，while 适合条件循环；注意循环变量边界。', 'for (int i = 0; i < 5; i++) sum += i;',
            { prompt: 'for (int i=0; i<3; i++) 循环体执行几次？', options: ['2', '3', '4', '无限'], answer: 1, explanation: 'i=0,1,2，共 3 次。' }),
        ],
      },
      {
        id: 'c-basic-3', title: '函数与作用域', goal: '拆分函数、理解值传递和局部变量生命周期。', minutes: 35,
        concepts: [
          c('c.function', '函数', '函数声明告诉编译器签名，定义提供实现；C 的参数默认按值传递。', 'int add(int a, int b) { return a + b; }',
            { prompt: 'C 函数参数默认如何传递？', options: ['按引用', '按值', '按指针自动', '按名称'], answer: 1, explanation: 'C 默认按值传递。' }),
          c('c.scope', '作用域与生命周期', '局部变量在块结束时销毁；返回局部数组指针是未定义行为。', 'int *bad(void) { int a[3]; return a; } /* 错误 */',
            { prompt: '返回局部数组地址会怎样？', options: ['自动复制', '未定义行为', '自动延长生命周期', '编译一定失败'], answer: 1, explanation: '局部数组在函数返回后销毁。' }),
        ],
      },
    ],
  },
  {
    id: 'c-memory', title: '指针与内存', track: 'c', range: [1, 3],
    blurb: '理解地址、数组和动态内存，写出可控的 C 代码。',
    lessons: [
      {
        id: 'c-memory-1', title: '指针基础', goal: '理解地址、解引用和指针运算。', minutes: 40,
        concepts: [
          c('c.pointer', '地址与解引用', '指针保存地址，* 解引用，& 取地址；指针类型决定解引用时读多少字节。', 'int x = 7; int *p = &x; printf("%d", *p);',
            { prompt: '&x 得到的是？', options: ['x 的值', 'x 的地址', 'x 的类型', 'x 的副本'], answer: 1, explanation: '& 是取地址运算符。' }),
          c('c.pointer-arith', '指针运算', '指针加减以元素大小为单位；只有指向同一数组的指针相减才有定义。', 'int a[3]; int *p = a; p + 1 指向 a[1]。',
            { prompt: 'int *p 指向 a[0]，p+1 指向？', options: ['a[0] 后一个字节', 'a[1]', 'a[2]', '随机位置'], answer: 1, explanation: '指针加法按元素大小移动。' }),
        ],
      },
      {
        id: 'c-memory-2', title: '数组与字符串', goal: '用数组和字符数组处理批量数据与文本。', minutes: 40,
        concepts: [
          c('c.array', '数组', '数组名在多数表达式里退化为首元素指针；越界不会自动检查。', 'int a[5]; a[0] = 1;',
            { prompt: 'int a[5] 的最后一个合法元素是？', options: ['a[5]', 'a[4]', 'a[1]', 'a[0]'], answer: 1, explanation: '下标 0..4。' }),
          c('c.string', 'C 字符串', '字符数组以 \\0 结尾；strlen 不计结尾，strcpy 要保证目标空间足够。', 'char name[8] = "Lin"; printf("%zu", strlen(name));',
            { prompt: 'strlen("Lin") 的结果是？', options: ['2', '3', '4', '8'], answer: 1, explanation: 'strlen 不计结尾空字符，返回 3。' }),
        ],
      },
      {
        id: 'c-memory-3', title: '动态内存', goal: '正确使用 malloc/free，避免泄漏和悬空指针。', minutes: 40,
        concepts: [
          c('c.malloc', 'malloc 与 free', 'malloc 返回 void*，失败返回 NULL；使用后必须 free，释放后指针置 NULL。', 'int *p = malloc(10 * sizeof(int)); if (!p) return 1; free(p); p = NULL;',
            { prompt: 'malloc 失败时返回？', options: ['0 地址', 'NULL', '-1', '随机指针'], answer: 1, explanation: 'malloc 失败返回 NULL。' }),
          c('c.leak', '泄漏与悬空', '忘记 free 造成泄漏；free 后继续解引用造成悬空指针。', 'free(p); *p = 3; /* 未定义行为 */',
            { prompt: 'free 后继续使用指针会？', options: ['自动重新分配', '未定义行为', '总是返回 0', '编译器修复'], answer: 1, explanation: '释放后对象生命周期结束。' }),
        ],
      },
    ],
  },
]

export const cppModules = [
  {
    id: 'cpp-basic', title: 'C++ 基础', track: 'cpp', range: [0, 2],
    blurb: '从 iostream 到类，建立现代 C++ 的第一层。',
    lessons: [
      {
        id: 'cpp-basic-1', title: '输入输出与引用', goal: '使用 iostream、引用和 const 表达意图。', minutes: 35,
        concepts: [
          c('cpp.io', 'iostream', 'std::cin / std::cout 提供类型安全的输入输出；std::endl 会刷新缓冲区。', '#include <iostream>\nint main(){ int x; std::cin >> x; std::cout << x << std::endl; }',
            { prompt: 'C++ 标准输出流是？', options: ['std::cout', 'printf', 'Console', 'stdout.write'], answer: 0, explanation: 'std::cout。' }),
          c('cpp.reference', '引用', '引用是已有对象的别名，不能重新绑定；const 引用可绑定临时对象。', 'int x = 1; int& r = x; const int& cr = 42;',
            { prompt: '引用最准确的说法是？', options: ['对象的副本', '对象的别名', '空指针', '一种数组'], answer: 1, explanation: '引用绑定到已有对象。' }),
        ],
      },
      {
        id: 'cpp-basic-2', title: '类与对象', goal: '用构造函数、成员函数和封装组织状态。', minutes: 40,
        concepts: [
          c('cpp.class', '类与构造函数', '构造函数初始化对象；成员函数可以访问私有状态；析构函数负责清理。', 'class User { public: explicit User(std::string n): name(std::move(n)) {} private: std::string name; };',
            { prompt: '对象创建时自动调用？', options: ['析构函数', '构造函数', '拷贝赋值', '静态函数'], answer: 1, explanation: '构造函数。' }),
          c('cpp.encapsulation', '封装', '把数据放在 private，通过公开接口维护不变量。', 'class Account { public: void deposit(int n){ balance += n; } private: int balance = 0; };',
            { prompt: '封装的主要目的是？', options: ['让代码更长', '保护不变量并提供接口', '避免构造函数', '提高编译速度'], answer: 1, explanation: '封装保护内部状态。' }),
        ],
      },
      {
        id: 'cpp-basic-3', title: '继承与多态', goal: '理解虚函数、重写和基类指针的运行时行为。', minutes: 40,
        concepts: [
          c('cpp.inherit', '继承', 'public 继承表达 is-a；基类析构函数应为 virtual。', 'class Cat : public Animal { public: void speak() override; };',
            { prompt: '通过基类指针删除派生对象时，基类析构函数应为？', options: ['private', 'virtual', 'static', 'const'], answer: 1, explanation: 'virtual 析构保证正确清理。' }),
          c('cpp.polymorphism', '多态', '虚函数让调用在运行时按动态类型分派；override 帮助编译器检查。', 'Animal* a = new Cat(); a->speak();',
            { prompt: '运行时多态依赖？', options: ['模板', '虚函数', '宏', '命名空间'], answer: 1, explanation: '虚函数表支持动态分派。' }),
        ],
      },
    ],
  },
  {
    id: 'cpp-stl', title: 'STL 与资源管理', track: 'cpp', range: [1, 3],
    blurb: '用容器、算法和智能指针写出更安全的 C++。',
    lessons: [
      {
        id: 'cpp-stl-1', title: '顺序容器', goal: '选择 vector/string/deque 并理解容量与迭代器失效。', minutes: 40,
        concepts: [
          c('cpp.vector', 'vector', 'vector 连续存储、随机访问 O(1)，push_back 均摊 O(1)；扩容可能使迭代器失效。', 'std::vector<int> v{1,2,3}; v.push_back(4);',
            { prompt: 'vector 扩容后旧迭代器？', options: ['仍然有效', '可能失效', '自动更新', '变成指针'], answer: 1, explanation: '重新分配会使旧迭代器失效。' }),
          c('cpp.string', 'std::string', 'std::string 管理字符缓冲区，支持长度、拼接和子串，不需要手动 free。', 'std::string s = "hello"; s += " world";',
            { prompt: 'std::string 的主要优势是？', options: ['必须手动释放', '自动管理内存', '只能存数字', '不能拼接'], answer: 1, explanation: 'RAII 自动管理。' }),
        ],
      },
      {
        id: 'cpp-stl-2', title: '算法与迭代器', goal: '用 sort/find/accumulate 和 lambda 组合数据处理。', minutes: 40,
        concepts: [
          c('cpp.algorithm', '算法', 'STL 算法接收迭代器区间，半开区间 [first, last)；lambda 可提供比较或变换。', 'std::sort(v.begin(), v.end(), [](int a,int b){ return a > b; });',
            { prompt: 'STL 算法区间的右端点是？', options: ['包含', '不包含', '总是 end()+1', '随机'], answer: 1, explanation: '半开区间不包含 last。' }),
          c('cpp.iterator', '迭代器', '迭代器像通用指针；不同容器的迭代器能力不同，失效规则也不同。', 'for (auto it = v.begin(); it != v.end(); ++it) std::cout << *it;',
            { prompt: '遍历 vector 时常用哪个区间？', options: ['begin() 到 end()', 'front() 到 back()', '0 到 size', 'first 到 last+1'], answer: 0, explanation: 'begin/end 是标准区间。' }),
        ],
      },
      {
        id: 'cpp-stl-3', title: '智能指针与 RAII', goal: '用 unique_ptr/shared_ptr 表达所有权，避免泄漏。', minutes: 40,
        concepts: [
          c('cpp.unique', 'unique_ptr', 'unique_ptr 独占所有权，不能拷贝只能移动；离开作用域自动释放。', 'auto p = std::make_unique<User>("Lin");',
            { prompt: '独占所有权应使用？', options: ['shared_ptr', 'unique_ptr', '裸指针', 'weak_ptr'], answer: 1, explanation: 'unique_ptr。' }),
          c('cpp.shared', 'shared_ptr 与 weak_ptr', 'shared_ptr 共享所有权并引用计数；weak_ptr 观察但不延长生命周期。', 'auto s = std::make_shared<User>(); std::weak_ptr<User> w = s;',
            { prompt: 'weak_ptr 会延长对象生命周期吗？', options: ['会', '不会', '只在多线程时', '取决于编译器'], answer: 1, explanation: 'weak_ptr 不增加引用计数。' }),
        ],
      },
    ],
  },
]

/** Mathematics curriculum: number, functions, geometry, and data. */

const c = (id, name, summary, example, check) => ({ id, name, summary, example, check })

export const math = {
  id: 'math',
  name: '数学',
  en: 'Mathematics',
  color: 'violet',
  glyph: 'sigma',
  tagline: '把抽象变成可推演的结构',
  description: '以概念理解和解题迁移为主线，覆盖代数、函数、几何与概率统计。',
  levels: [
    { id: 'L1', name: '入门', short: 'L1' },
    { id: 'L2', name: '基础', short: 'L2' },
    { id: 'L3', name: '进阶', short: 'L3' },
    { id: 'L4', name: '精通', short: 'L4' },
  ],
  placement: [
    { id: 'ma-p1', concept: '有理数', difficulty: 1, prompt: '计算：-3 + 7 - (-2) = ?', options: ['2', '6', '12', '-8'], answer: 1, explanation: '-3 + 7 = 4，再减 -2 等于加 2，结果是 6。' },
    { id: 'ma-p2', concept: '幂运算', difficulty: 2, prompt: '化简：2^3 × 2^4 = ?', options: ['2^7', '2^12', '4^7', '2^1'], answer: 0, explanation: '同底数幂相乘，指数相加：3 + 4 = 7。' },
    { id: 'ma-p3', concept: '一次方程', difficulty: 2, prompt: '解方程：3x - 5 = 16', options: ['x = 3', 'x = 7', 'x = 21', 'x = 11'], answer: 1, explanation: '两边加 5 得 3x = 21，再除以 3 得 x = 7。' },
    { id: 'ma-p4', concept: '一次函数', difficulty: 3, prompt: '直线 y = -2x + 3 的斜率是？', options: ['3', '-2', '2', '-3'], answer: 1, explanation: 'y = kx + b 中 k 是斜率，因此是 -2。' },
    { id: 'ma-p5', concept: '二次函数', difficulty: 3, prompt: '抛物线 y = x^2 - 4x + 1 的对称轴是？', options: ['x = -2', 'x = 2', 'x = 4', 'x = 1'], answer: 1, explanation: '对称轴 x = -b / (2a) = 4 / 2 = 2。' },
    { id: 'ma-p6', concept: '概率', difficulty: 3, prompt: '掷一枚公平骰子，得到偶数的概率是？', options: ['1/6', '1/3', '1/2', '2/3'], answer: 2, explanation: '偶数有 2、4、6 三个结果，共 6 个等可能结果，所以是 1/2。' },
  ],
  modules: [
    {
      id: 'math-number', title: '数与式', range: [0, 2],
      blurb: '先把数的规则和式的变形练稳。',
      lessons: [
        {
          id: 'math-number-1', title: '有理数与数轴', goal: '用数轴理解相反数、绝对值与有理数大小比较。', minutes: 30,
          concepts: [
            c('math.rational', '有理数与数轴', '有理数可以写成两个整数之比，在数轴上对应唯一位置；数轴把大小关系变成左右位置。', '-3/4 在 -1 与 0 之间，距离 0 为 0.75。',
              { prompt: '下列哪个数在数轴上最靠右？', options: ['-2.5', '-0.4', '-3', '-1.2'], answer: 1, explanation: '负数中绝对值越小越靠右，-0.4 最接近 0。' }),
            c('math.absolute', '相反数与绝对值', '相反数关于 0 对称；绝对值表示到 0 的距离，永远非负。', '|-7| = 7，|3 - 8| = 5。',
              { prompt: '计算：|-9| - |4| = ?', options: ['-13', '5', '13', '-5'], answer: 1, explanation: '|-9| = 9，|4| = 4，所以差为 5。' }),
          ],
          short: { prompt: '用数轴解释为什么 -2 > -5。', answer: '-2 在 -5 的右边，数轴上右边的数更大。', keywords: ['右边', '数轴', '大'] },
        },
        {
          id: 'math-number-2', title: '幂与根', goal: '掌握同底数幂的运算法则与平方根的基本性质。', minutes: 30,
          concepts: [
            c('math.power', '指数法则', '同底数幂相乘指数相加，相除指数相减，幂的幂指数相乘。', 'a^m · a^n = a^(m+n)，(a^m)^n = a^(mn)。',
              { prompt: '化简：(x^2)^3 · x = ?', options: ['x^5', 'x^6', 'x^7', 'x^8'], answer: 2, explanation: '(x^2)^3 = x^6，再乘 x 得 x^7。' }),
            c('math.root', '平方根', '若 a^2 = b 且 a ≥ 0，则 a 是 b 的算术平方根；负数在实数范围内没有平方根。', '√49 = 7，√2 ≈ 1.414。',
              { prompt: '√81 的值是？', options: ['8', '9', '-9', '±9'], answer: 1, explanation: '算术平方根取非负值，所以是 9。' }),
          ],
        },
        {
          id: 'math-number-3', title: '一元一次方程', goal: '用等式性质解方程，并把文字题翻译成方程。', minutes: 35,
          concepts: [
            c('math.equation', '等式与移项', '等式两边同时加、减、乘、除同一个非零数，等式仍成立；移项本质是两边同加或同减。', '3x - 5 = 16 → 3x = 21 → x = 7。',
              { prompt: '解方程：2x + 7 = 19', options: ['x = 6', 'x = 12', 'x = 13', 'x = 5'], answer: 0, explanation: '两边减 7 得 2x = 12，再除以 2 得 x = 6。' }),
            c('math.model', '列方程解应用题', '先设未知数，再找“总量”“差”“倍数”等相等关系，最后检验答案是否符合情境。', '一件商品打八折后为 64 元，原价 x 满足 0.8x = 64。',
              { prompt: '某数的 3 倍减 4 等于 20，这个数是？', options: ['6', '8', '10', '12'], answer: 1, explanation: '3x - 4 = 20，3x = 24，x = 8。' }),
          ],
          short: { prompt: '一件商品打七折后是 84 元，原价是多少？', answer: '120', numeric: true, keywords: ['120'] },
        },
      ],
    },
    {
      id: 'math-function', title: '函数与图像', range: [1, 3],
      blurb: '用图像看见变量之间的关系。',
      lessons: [
        {
          id: 'math-function-1', title: '一次函数', goal: '理解斜率与截距的意义，并用一次函数建模。', minutes: 35,
          concepts: [
            c('math.linear', '一次函数 y = kx + b', 'k 决定变化快慢和方向，b 是图像与 y 轴交点的纵坐标。', 'y = 2x + 1 过点 (0, 1)，每向右 1 格向上 2 格。',
              { prompt: '函数 y = -3x + 2 的图像经过哪个点？', options: ['(0, 3)', '(1, -1)', '(1, 5)', '(-1, 2)'], answer: 1, explanation: '代入 x = 1，y = -3 + 2 = -1。' }),
            c('math.slope', '斜率与变化率', '斜率等于纵坐标变化量除以横坐标变化量，表示单位变化带来的平均变化。', '两点 (1, 2) 与 (4, 11) 的斜率为 (11 - 2) / (4 - 1) = 3。',
              { prompt: '过点 (2, 5) 和 (6, 13) 的直线斜率是？', options: ['1', '2', '3', '4'], answer: 1, explanation: '(13 - 5) / (6 - 2) = 8 / 4 = 2。' }),
          ],
          short: { prompt: '某打车软件起步价 8 元，每公里 2 元。写出费用 y 与里程 x 的关系式。', answer: 'y = 2x + 8', keywords: ['y', '2x', '8'] },
        },
        {
          id: 'math-function-2', title: '二次函数', goal: '从顶点式与一般式读取抛物线的关键特征。', minutes: 40,
          concepts: [
            c('math.quadratic', '抛物线与顶点', 'y = a(x - h)^2 + k 的顶点是 (h, k)；a 的符号决定开口方向。', 'y = (x - 2)^2 - 3 的顶点是 (2, -3)，开口向上。',
              { prompt: 'y = -(x + 1)^2 + 4 的顶点是？', options: ['(1, 4)', '(-1, 4)', '(-1, -4)', '(1, -4)'], answer: 1, explanation: '括号内 x + 1 对应 h = -1，常数项是 4。' }),
            c('math.discriminant', '判别式', 'Δ = b^2 - 4ac 决定方程 ax^2 + bx + c = 0 的实数根个数。', 'Δ > 0 两个不等实根；Δ = 0 一个重根；Δ < 0 无实根。',
              { prompt: '方程 x^2 - 4x + 4 = 0 的实数根个数是？', options: ['0', '1', '2', '无法判断'], answer: 1, explanation: 'Δ = 16 - 16 = 0，所以有一个重根。' }),
          ],
        },
        {
          id: 'math-function-3', title: '图像变换', goal: '区分平移、伸缩与对称对函数图像的影响。', minutes: 35,
          concepts: [
            c('math.translate', '平移', 'f(x - h) 向右平移 h，f(x) + k 向上平移 k；注意“左加右减”的对象是 x。', 'y = x^2 向右 2 格再向上 1 格得到 y = (x - 2)^2 + 1。',
              { prompt: '把 y = |x| 向左平移 3 格，得到？', options: ['y = |x| + 3', 'y = |x + 3|', 'y = |x - 3|', 'y = 3|x|'], answer: 1, explanation: '向左平移 3，用 x + 3 替换 x。' }),
            c('math.transform', '伸缩与对称', 'f(ax) 横向伸缩，a f(x) 纵向伸缩；-f(x) 关于 x 轴对称。', 'y = 2(x - 1)^2 比 y = (x - 1)^2 更窄。',
              { prompt: 'y = -x^2 与 y = x^2 的图像关系是？', options: ['向上平移', '关于 x 轴对称', '关于 y 轴对称', '完全相同'], answer: 1, explanation: '函数值取相反数，图像关于 x 轴对称。' }),
          ],
        },
      ],
    },
    {
      id: 'math-geometry', title: '几何', range: [1, 3],
      blurb: '从图形关系中寻找可证明的结构。',
      lessons: [
        {
          id: 'math-geometry-1', title: '三角形', goal: '用全等与勾股定理解决长度和角度问题。', minutes: 35,
          concepts: [
            c('math.congruent', '全等三角形', 'SSS、SAS、ASA、AAS 是常用判定；全等对应边、对应角相等。', '若 AB = DE，∠B = ∠E，BC = EF，则 △ABC ≌ △DEF（SAS）。',
              { prompt: '下列哪组条件不能判定两个三角形全等？', options: ['SSS', 'SAS', 'AAA', 'ASA'], answer: 2, explanation: 'AAA 只能说明形状相似，不能保证大小相同。' }),
            c('math.pythagorean', '勾股定理', '直角三角形两直角边平方和等于斜边平方：a^2 + b^2 = c^2。', '直角边 3、4，斜边为 5。',
              { prompt: '直角边为 6 和 8，斜边是？', options: ['9', '10', '12', '14'], answer: 1, explanation: '6^2 + 8^2 = 100，斜边为 10。' }),
          ],
          short: { prompt: '一个直角三角形斜边 13，一条直角边 5，求另一条直角边。', answer: '12', numeric: true, keywords: ['12'] },
        },
        {
          id: 'math-geometry-2', title: '圆', goal: '理解圆心角、圆周角与切线的核心定理。', minutes: 35,
          concepts: [
            c('math.circle-angle', '圆心角与圆周角', '同弧所对的圆周角等于圆心角的一半；直径所对的圆周角是直角。', '若圆心角为 80°，同弧圆周角为 40°。',
              { prompt: '同弧所对圆心角为 120°，圆周角为？', options: ['30°', '60°', '120°', '240°'], answer: 1, explanation: '圆周角是圆心角的一半。' }),
            c('math.tangent', '切线与半径', '圆的切线垂直于过切点的半径；从圆外一点引两条切线，切线长相等。', 'PA、PB 切圆于 A、B，则 PA = PB。',
              { prompt: '圆的切线在切点处与半径的关系是？', options: ['平行', '垂直', '重合', '成 45°'], answer: 1, explanation: '切线垂直于过切点的半径。' }),
          ],
        },
        {
          id: 'math-geometry-3', title: '相似', goal: '用相似比处理长度、面积与实际测量。', minutes: 35,
          concepts: [
            c('math.similar', '相似三角形', '两角对应相等即可判定相似；对应边成比例。', '若 △ABC ∽ △DEF，则 AB/DE = BC/EF = AC/DF。',
              { prompt: '两个相似三角形的相似比为 2:3，对应边之比为？', options: ['2:3', '4:9', '3:2', '1:1'], answer: 0, explanation: '相似比就是对应边之比。' }),
            c('math.area-ratio', '面积比', '相似图形的面积比等于相似比的平方。', '相似比 2:3，面积比为 4:9。',
              { prompt: '相似比为 1:4，面积比为？', options: ['1:4', '1:8', '1:16', '4:1'], answer: 2, explanation: '面积比是相似比的平方。' }),
          ],
        },
      ],
    },
    {
      id: 'math-data', title: '概率与统计', range: [2, 4],
      blurb: '在不确定中做出更好的判断。',
      lessons: [
        {
          id: 'math-data-1', title: '统计量', goal: '用平均数、中位数和方差描述数据的中心与离散程度。', minutes: 35,
          concepts: [
            c('math.center', '平均数与中位数', '平均数受极端值影响较大；中位数对极端值更稳健。', '数据 1, 2, 3, 100 的平均数是 26.5，中位数是 2.5。',
              { prompt: '数据 2, 4, 4, 10 的中位数是？', options: ['4', '5', '4.5', '10'], answer: 0, explanation: '排序后中间两个数都是 4，中位数为 4。' }),
            c('math.variance', '方差与标准差', '方差衡量数据偏离平均数的程度；标准差是方差的算术平方根。', '数据越集中，方差越小。',
              { prompt: '哪组数据的方差通常更小？', options: ['5, 5, 5, 5', '0, 5, 10, 15', '1, 100, 2, 99', '0, 0, 100, 100'], answer: 0, explanation: '所有值相同，没有离散，方差为 0。' }),
          ],
        },
        {
          id: 'math-data-2', title: '概率', goal: '用样本空间与乘法原理计算复合事件概率。', minutes: 40,
          concepts: [
            c('math.samplespace', '样本空间', '先列出所有等可能结果，再数目标结果；概率 = 目标结果数 / 总结果数。', '掷两枚硬币，样本空间为 HH、HT、TH、TT。',
              { prompt: '掷两枚公平硬币，恰好一正一反的概率是？', options: ['1/4', '1/2', '3/4', '1'], answer: 1, explanation: 'HT 和 TH 两种结果，共 4 种，概率为 1/2。' }),
            c('math.independent', '独立事件的乘法', '独立事件同时发生的概率等于各自概率的乘积。', '两次都掷出 6 的概率是 1/6 × 1/6 = 1/36。',
              { prompt: '连续两次掷骰子都得到 6 的概率是？', options: ['1/6', '1/12', '1/36', '1/3'], answer: 2, explanation: '两次独立，概率相乘：1/6 × 1/6 = 1/36。' }),
          ],
        },
        {
          id: 'math-data-3', title: '期望与决策', goal: '用期望值比较不同选择的长期平均收益。', minutes: 35,
          concepts: [
            c('math.expectation', '数学期望', '期望是每个结果乘以其概率后的和，表示长期平均结果。', '抽奖：中奖 100 元概率 0.1，否则 0，期望为 10 元。',
              { prompt: '中奖 200 元概率 0.05，否则 0，期望收益是？', options: ['5 元', '10 元', '20 元', '200 元'], answer: 1, explanation: '200 × 0.05 = 10。' }),
            c('math.decision', '期望与风险', '期望相同不代表风险相同；还要看结果的波动范围和最坏情况。', '两个方案期望都为 10，但一个稳定，一个可能巨亏。',
              { prompt: '比较两个期望相同的方案时，还应关注？', options: ['只选期望大的', '结果的波动与最坏情况', '名字长度', '选项数量'], answer: 1, explanation: '风险偏好要考虑波动和最坏情况。' }),
          ],
        },
      ],
    },
  ],
  resources: [{ title: 'Khan Academy · Math', url: 'https://www.khanacademy.org/math' }],
}

export default math

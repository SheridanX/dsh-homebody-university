/** Science curricula: physics, chemistry, and biology. */

const c = (id, name, summary, example, check) => ({ id, name, summary, example, check })

export const physics = {
  id: 'physics',
  name: '物理',
  en: 'Physics',
  color: 'amber',
  glyph: 'atom',
  tagline: '用少数规律解释大量现象',
  description: '从运动、力、能量到电与磁，建立模型、单位和守恒的物理思维。',
  levels: [
    { id: 'L1', name: '入门', short: 'L1' },
    { id: 'L2', name: '基础', short: 'L2' },
    { id: 'L3', name: '进阶', short: 'L3' },
    { id: 'L4', name: '精通', short: 'L4' },
  ],
  placement: [
    { id: 'ph-p1', concept: '速度', difficulty: 1, prompt: '一辆车 2 小时行驶 120 km，平均速度是？', options: ['40 km/h', '60 km/h', '120 km/h', '240 km/h'], answer: 1, explanation: 'v = s/t = 120/2 = 60 km/h。' },
    { id: 'ph-p2', concept: '牛顿第二定律', difficulty: 2, prompt: '质量 2 kg 的物体受 6 N 合力，加速度是？', options: ['1 m/s²', '3 m/s²', '6 m/s²', '12 m/s²'], answer: 1, explanation: 'a = F/m = 6/2 = 3 m/s²。' },
    { id: 'ph-p3', concept: '功', difficulty: 2, prompt: '用 10 N 的力沿力的方向移动 3 m，做功为？', options: ['3 J', '10 J', '30 J', '0 J'], answer: 2, explanation: 'W = Fs = 10 × 3 = 30 J。' },
    { id: 'ph-p4', concept: '欧姆定律', difficulty: 3, prompt: '电阻 10 Ω，电压 5 V，电流是？', options: ['0.5 A', '2 A', '5 A', '50 A'], answer: 0, explanation: 'I = U/R = 5/10 = 0.5 A。' },
    { id: 'ph-p5', concept: '动量守恒', difficulty: 3, prompt: '系统不受外力时，下列哪个量守恒？', options: ['速度', '加速度', '总动量', '位移'], answer: 2, explanation: '合外力为零时系统总动量守恒。' },
    { id: 'ph-p6', concept: '电磁感应', difficulty: 4, prompt: '闭合回路中产生感应电流的条件是？', options: ['回路有电阻', '穿过回路的磁通量变化', '回路静止', '磁通量恒定'], answer: 1, explanation: '磁通量变化才会产生感应电动势。' },
  ],
  modules: [
    {
      id: 'phy-mechanics', title: '运动与力', range: [0, 2],
      blurb: '先描述运动，再解释运动状态为什么改变。',
      lessons: [
        {
          id: 'phy-mech-1', title: '描述运动', goal: '区分位移与路程、速度与速率，并读懂运动图像。', minutes: 35,
          concepts: [
            c('phy.displacement', '位移与路程', '位移是从起点指向终点的有向线段，路程是实际轨迹长度；只有单向直线运动时两者大小才相等。', '绕操场跑一圈回到起点：路程 400 m，位移 0。',
              { prompt: '运动员绕 400 m 跑道跑一圈回到起点，位移大小是？', options: ['400 m', '200 m', '0', '无法确定'], answer: 2, explanation: '起点和终点相同，位移为 0。' }),
            c('phy.velocity', '平均速度与瞬时速度', '平均速度是位移除以时间；瞬时速度描述某一时刻的运动快慢和方向。', '汽车仪表盘显示的是瞬时速率。',
              { prompt: '平均速度的定义是？', options: ['路程 / 时间', '位移 / 时间', '速度变化 / 时间', '力 / 质量'], answer: 1, explanation: '平均速度 = 位移 / 时间。' }),
          ],
          short: { prompt: '一辆车向东行驶 6 km，再向西行驶 2 km，总用时 0.2 h。求平均速度大小。', answer: '20 km/h', numeric: true, keywords: ['20'] },
        },
        {
          id: 'phy-mech-2', title: '牛顿运动定律', goal: '用受力分析解释物体为什么静止或加速。', minutes: 40,
          concepts: [
            c('phy.newton1', '惯性', '不受外力或合外力为零时，物体保持静止或匀速直线运动；质量是惯性大小的量度。', '公交车突然刹车，乘客身体前倾。',
              { prompt: '惯性大小由什么决定？', options: ['速度', '质量', '受力', '位置'], answer: 1, explanation: '质量越大，惯性越大。' }),
            c('phy.newton2', '牛顿第二定律', '合外力等于质量乘加速度：F = ma；加速度方向与合外力方向相同。', '2 kg 物体受 6 N 合力，a = 3 m/s²。',
              { prompt: '质量 4 kg，合力 12 N，加速度为？', options: ['1 m/s²', '2 m/s²', '3 m/s²', '48 m/s²'], answer: 2, explanation: 'a = 12/4 = 3 m/s²。' }),
          ],
        },
        {
          id: 'phy-mech-3', title: '摩擦力', goal: '区分静摩擦与滑动摩擦，判断摩擦力的方向。', minutes: 35,
          concepts: [
            c('phy.friction-static', '静摩擦力', '静摩擦力阻碍相对运动趋势，大小随外力变化，有最大值。', '推箱子没推动时，静摩擦力与推力等大反向。',
              { prompt: '物体静止在粗糙水平面上，用 5 N 水平力推但没推动，静摩擦力为？', options: ['0', '5 N', '大于 5 N', '无法确定'], answer: 1, explanation: '静止时静摩擦力与推力平衡。' }),
            c('phy.friction-kinetic', '滑动摩擦力', '滑动摩擦力 f = μN，方向与相对运动方向相反，与接触面积无关。', '同一物体在更粗糙表面 μ 更大，滑动摩擦力更大。',
              { prompt: '滑动摩擦力的大小与什么有关？', options: ['接触面积', '相对运动速度', '动摩擦因数和正压力', '物体颜色'], answer: 2, explanation: 'f = μN。' }),
          ],
        },
      ],
    },
    {
      id: 'phy-energy', title: '能量与动量', range: [1, 3],
      blurb: '用守恒量跳过复杂的中间过程。',
      lessons: [
        {
          id: 'phy-energy-1', title: '功与能', goal: '计算功，理解动能定理与机械能守恒的条件。', minutes: 40,
          concepts: [
            c('phy.work', '功', 'W = Fs cosθ；力与位移垂直时不做功，做负功表示消耗能量。', '提着箱子水平走，竖直方向的提力不做功。',
              { prompt: '力与位移垂直时，做功为？', options: ['最大', '零', '负功', '无法判断'], answer: 1, explanation: 'cos90° = 0。' }),
            c('phy.energy-conservation', '机械能守恒', '只有重力或弹力做功时，动能与势能之和保持不变。', '自由落体：mgh = 1/2 mv²。',
              { prompt: '下列哪种情况机械能守恒？', options: ['有摩擦力做功', '只有重力做功', '有外力推物体加速', '绳子突然拉停物体'], answer: 1, explanation: '只有保守力做功时机械能守恒。' }),
          ],
        },
        {
          id: 'phy-energy-2', title: '动量与碰撞', goal: '用动量守恒分析碰撞，区分弹性与非弹性碰撞。', minutes: 40,
          concepts: [
            c('phy.momentum', '动量', 'p = mv，是矢量；合外力为零时系统总动量守恒。', '两球碰撞前后总动量保持不变。',
              { prompt: '动量守恒的条件是？', options: ['系统不受外力', '系统合外力为零', '只有重力', '速度不变'], answer: 1, explanation: '合外力为零时动量守恒。' }),
            c('phy.collision', '弹性与非弹性碰撞', '弹性碰撞动能守恒；完全非弹性碰撞后两物体共速，动能损失最大。', '子弹嵌入木块属于完全非弹性碰撞。',
              { prompt: '完全非弹性碰撞后，两物体？', options: ['速度相反', '共同速度', '静止', '速度不变'], answer: 1, explanation: '碰后粘在一起共速。' }),
          ],
        },
        {
          id: 'phy-energy-3', title: '振动与波', goal: '理解周期、频率、振幅，以及波传播的是振动形式和能量。', minutes: 35,
          concepts: [
            c('phy.oscillation', '简谐振动', '回复力与位移成正比且方向相反；周期由系统本身决定。', '弹簧振子的周期与振幅无关。',
              { prompt: '简谐振动的回复力方向？', options: ['与位移同向', '始终指向平衡位置', '始终向上', '恒定'], answer: 1, explanation: '回复力总指向平衡位置。' }),
            c('phy.wave', '波', '波传播振动形式和能量，介质质点本身不随波迁移；v = λf。', '声波在空气中传播，空气分子只在原位振动。',
              { prompt: '波速、波长、频率的关系是？', options: ['v = λ/f', 'v = λf', 'v = f/λ', 'v = λ + f'], answer: 1, explanation: 'v = λf。' }),
          ],
        },
      ],
    },
    {
      id: 'phy-electro', title: '电与磁', range: [1, 4],
      blurb: '从电路到电磁感应，理解现代技术的底层规律。',
      lessons: [
        {
          id: 'phy-electro-1', title: '电路', goal: '用欧姆定律和串并联规律分析电路。', minutes: 40,
          concepts: [
            c('phy.ohm', '欧姆定律', 'I = U/R；电阻由材料、长度、横截面积和温度决定。', '10 Ω 电阻两端 5 V，电流 0.5 A。',
              { prompt: '电阻 20 Ω，电流 0.2 A，电压是？', options: ['1 V', '4 V', '10 V', '100 V'], answer: 1, explanation: 'U = IR = 0.2 × 20 = 4 V。' }),
            c('phy.series', '串联与并联', '串联电流相同、电压分配；并联电压相同、电流分配。', '两个 10 Ω 电阻串联总电阻 20 Ω，并联总电阻 5 Ω。',
              { prompt: '两个 6 Ω 电阻并联，总电阻是？', options: ['12 Ω', '6 Ω', '3 Ω', '1.5 Ω'], answer: 2, explanation: '并联总电阻 1/(1/6 + 1/6) = 3 Ω。' }),
          ],
        },
        {
          id: 'phy-electro-2', title: '电场与磁场', goal: '用场线和方向描述电、磁相互作用。', minutes: 40,
          concepts: [
            c('phy.field', '电场', '电荷周围存在电场，场强方向是正电荷受力方向；场线越密场越强。', '同种电荷场线相斥，异种电荷场线相接。',
              { prompt: '电场强度的方向是？', options: ['负电荷受力方向', '正电荷受力方向', '总是向上', '与场线垂直'], answer: 1, explanation: '正电荷受力方向定义为场强方向。' }),
            c('phy.magnetic', '磁场与安培力', '通电导线在磁场中受安培力，方向由左手定则判断；力垂直于电流和磁场。', 'F = BIL（电流与磁场垂直时）。',
              { prompt: '通电导线所受安培力方向？', options: ['与电流平行', '与磁场平行', '同时垂直于电流和磁场', '任意方向'], answer: 2, explanation: '安培力垂直于电流与磁场构成的平面。' }),
          ],
        },
        {
          id: 'phy-electro-3', title: '电磁感应', goal: '理解磁通量变化产生感应电动势，以及楞次定律的方向判断。', minutes: 40,
          concepts: [
            c('phy.induction', '电磁感应', '穿过闭合回路的磁通量变化时产生感应电动势；变化越快，电动势越大。', '导体棒切割磁感线、磁铁插入线圈都能产生感应电流。',
              { prompt: '产生感应电流的根本原因是？', options: ['回路有电阻', '磁通量变化', '导体静止', '磁场很强'], answer: 1, explanation: '磁通量变化产生感应电动势。' }),
            c('phy.lenz', '楞次定律', '感应电流的磁场总是阻碍引起它的磁通量变化。', '磁铁快速插入线圈时，线圈靠近磁铁的一端出现同名磁极。',
              { prompt: '楞次定律中“阻碍”的含义是？', options: ['阻止磁通量变化', '阻碍变化趋势', '让电流消失', '让磁场反向'], answer: 1, explanation: '阻碍变化，而不是阻止变化。' }),
          ],
        },
      ],
    },
  ],
  resources: [{ title: 'Khan Academy · Physics', url: 'https://www.khanacademy.org/science/physics' }],
}

export const chemistry = {
  id: 'chemistry',
  name: '化学',
  en: 'Chemistry',
  color: 'red',
  glyph: 'flask',
  tagline: '看见微观粒子的宏观结果',
  description: '从原子、化学键到反应速率、酸碱与电化学，建立“结构决定性质”的化学视角。',
  levels: [
    { id: 'L1', name: '入门', short: 'L1' },
    { id: 'L2', name: '基础', short: 'L2' },
    { id: 'L3', name: '进阶', short: 'L3' },
    { id: 'L4', name: '精通', short: 'L4' },
  ],
  placement: [
    { id: 'ch-p1', concept: '原子结构', difficulty: 1, prompt: '原子中决定元素种类的是？', options: ['中子数', '质子数', '电子数', '质量数'], answer: 1, explanation: '质子数决定元素种类。' },
    { id: 'ch-p2', concept: '化学式', difficulty: 2, prompt: 'H2O 中氢、氧原子的个数比是？', options: ['1:1', '2:1', '1:2', '2:2'], answer: 1, explanation: '下标表示原子个数，H 为 2，O 为 1。' },
    { id: 'ch-p3', concept: '物质的量', difficulty: 3, prompt: '1 mol 任何物质约含多少个粒子？', options: ['6.02×10^23', '3.01×10^23', '1.0×10^23', '6.02×10^24'], answer: 0, explanation: '阿伏加德罗常数约为 6.02×10^23 mol^-1。' },
    { id: 'ch-p4', concept: '酸碱', difficulty: 2, prompt: 'pH = 3 的溶液呈？', options: ['酸性', '中性', '碱性', '无法判断'], answer: 0, explanation: 'pH < 7 为酸性。' },
    { id: 'ch-p5', concept: '氧化还原', difficulty: 3, prompt: '氧化还原反应的本质是？', options: ['质子转移', '电子转移', '分子运动', '沉淀生成'], answer: 1, explanation: '氧化还原的本质是电子转移。' },
    { id: 'ch-p6', concept: '化学平衡', difficulty: 4, prompt: '达到化学平衡时，正逆反应速率？', options: ['都为零', '相等', '正反应更快', '逆反应更快'], answer: 1, explanation: '平衡是动态平衡，正逆反应速率相等。' },
  ],
  modules: [
    {
      id: 'chem-structure', title: '物质结构', range: [0, 2],
      blurb: '从原子和化学键解释物质的性质。',
      lessons: [
        {
          id: 'chem-struct-1', title: '原子结构', goal: '理解质子、中子、电子的作用，以及同位素与离子。', minutes: 35,
          concepts: [
            c('chem.atom', '原子与元素', '质子数决定元素种类，中子数不同形成同位素，电子得失形成离子。', 'Na 失去 1 个电子成为 Na+。',
              { prompt: '决定元素种类的是？', options: ['中子数', '质子数', '电子数', '质量数'], answer: 1, explanation: '质子数即原子序数，决定元素种类。' }),
            c('chem.isotope', '同位素', '质子数相同、中子数不同的原子互称同位素，化学性质几乎相同。', '碳-12 与碳-14 都是碳的同位素。',
              { prompt: '同位素的区别在于？', options: ['质子数', '中子数', '电子数', '化学性质'], answer: 1, explanation: '同位素质子数相同，中子数不同。' }),
          ],
        },
        {
          id: 'chem-struct-2', title: '元素周期律', goal: '用周期表位置预测原子半径、金属性和电负性趋势。', minutes: 35,
          concepts: [
            c('chem.periodic', '周期与族', '周期数等于电子层数，主族序数等于最外层电子数。', '第三周期第 IA 族是 Na。',
              { prompt: '第三周期第 IA 族的元素是？', options: ['Li', 'Na', 'K', 'Mg'], answer: 1, explanation: '第三周期 IA 族为钠。' }),
            c('chem.trend', '周期律趋势', '同周期从左到右原子半径减小、电负性增大；同主族从上到下金属性增强。', 'F 的非金属性强于 Cl。',
              { prompt: '同周期从左到右，原子半径通常？', options: ['增大', '减小', '不变', '先增后减'], answer: 1, explanation: '核电荷增加，半径减小。' }),
          ],
        },
        {
          id: 'chem-struct-3', title: '化学键', goal: '区分离子键、共价键和金属键，并解释熔点、导电性差异。', minutes: 35,
          concepts: [
            c('chem.bond', '离子键与共价键', '离子键是阴阳离子间的静电作用；共价键是原子间共用电子对。', 'NaCl 含离子键，H2O 含共价键。',
              { prompt: 'NaCl 中主要存在？', options: ['共价键', '离子键', '金属键', '氢键'], answer: 1, explanation: 'Na+ 与 Cl- 通过离子键结合。' }),
            c('chem.intermolecular', '分子间作用力', '分子间作用力影响熔沸点，氢键是较强的一种，但通常不属于化学键。', '水的沸点高于同族其他氢化物，与氢键有关。',
              { prompt: '水沸点较高的重要原因是？', options: ['离子键', '氢键', '金属键', '共价键很强'], answer: 1, explanation: '水分子间形成氢键。' }),
          ],
        },
      ],
    },
    {
      id: 'chem-reaction', title: '化学反应', range: [1, 3],
      blurb: '配平、速率与平衡，是理解反应的三把钥匙。',
      lessons: [
        {
          id: 'chem-react-1', title: '方程式与计量', goal: '配平方程式，并用物质的量进行简单计算。', minutes: 40,
          concepts: [
            c('chem.balance', '化学方程式配平', '配平依据是反应前后原子种类和数目守恒，系数应为最简整数比。', '2H2 + O2 → 2H2O。',
              { prompt: '配平：__ H2 + O2 → __ H2O，系数依次是？', options: ['1,1,1', '2,1,2', '2,2,2', '1,2,1'], answer: 1, explanation: '氢原子 4 个、氧原子 2 个，系数为 2,1,2。' }),
            c('chem.mole', '物质的量', 'n = m/M，1 mol 含 6.02×10^23 个粒子；方程式系数比等于物质的量之比。', '2 mol H2 与 1 mol O2 完全反应生成 2 mol H2O。',
              { prompt: '18 g 水（M = 18 g/mol）的物质的量是？', options: ['0.5 mol', '1 mol', '18 mol', '2 mol'], answer: 1, explanation: 'n = 18/18 = 1 mol。' }),
          ],
          short: { prompt: '4 mol H2 完全燃烧，理论上生成多少 mol H2O？', answer: '4', numeric: true, keywords: ['4'] },
        },
        {
          id: 'chem-react-2', title: '反应速率', goal: '用浓度、温度、催化剂解释反应快慢。', minutes: 35,
          concepts: [
            c('chem.rate', '影响速率的因素', '增大浓度、升高温度、增大接触面积、使用催化剂通常加快反应。', '把固体研碎可增大接触面积，加快反应。',
              { prompt: '下列哪种操作通常会加快反应？', options: ['降低温度', '减小接触面积', '加入合适催化剂', '稀释反应物'], answer: 2, explanation: '催化剂降低活化能，加快反应。' }),
            c('chem.catalyst', '催化剂', '催化剂改变反应路径、降低活化能，但不改变平衡位置和反应热。', 'MnO2 催化 H2O2 分解。',
              { prompt: '催化剂对化学平衡的影响是？', options: ['使平衡右移', '使平衡左移', '不改变平衡位置', '使反应停止'], answer: 2, explanation: '催化剂只加快达到平衡，不改变平衡常数。' }),
          ],
        },
        {
          id: 'chem-react-3', title: '化学平衡', goal: '用勒夏特列原理判断浓度、压强、温度变化对平衡的影响。', minutes: 40,
          concepts: [
            c('chem.equilibrium', '动态平衡', '正逆反应速率相等、各物质浓度不再变化，但反应仍在进行。', '密闭容器中合成氨达到平衡后，正逆反应仍在发生。',
              { prompt: '化学平衡时，正逆反应速率？', options: ['都为零', '相等', '正反应更大', '逆反应更大'], answer: 1, explanation: '动态平衡，速率相等但不为零。' }),
            c('chem.lechatelier', '勒夏特列原理', '改变条件时，平衡向减弱这种改变的方向移动。', '增大压强，平衡向气体分子数较少的一侧移动。',
              { prompt: '对气体分子数减少的反应，增大压强平衡向？', options: ['左移', '右移', '不移动', '先左后右'], answer: 1, explanation: '向气体分子数较少的一侧移动。' }),
          ],
        },
      ],
    },
    {
      id: 'chem-electro', title: '酸碱与电化学', range: [2, 4],
      blurb: '从溶液中的离子到可以发电的电池。',
      lessons: [
        {
          id: 'chem-electro-1', title: '酸碱与中和', goal: '理解 pH、强弱酸和中和反应。', minutes: 35,
          concepts: [
            c('chem.ph', 'pH 与酸碱性', 'pH = -lg[H+]，pH < 7 酸性，= 7 中性，> 7 碱性（常温）。', '[H+] = 10^-3 mol/L 时 pH = 3。',
              { prompt: 'pH = 2 的溶液，[H+] 为？', options: ['10^-2 mol/L', '10^2 mol/L', '2 mol/L', '0.2 mol/L'], answer: 0, explanation: 'pH = -lg[H+]，所以 [H+] = 10^-2。' }),
            c('chem.neutralization', '中和反应', '酸与碱反应生成盐和水；强酸强碱中和的实质是 H+ + OH- → H2O。', 'HCl + NaOH → NaCl + H2O。',
              { prompt: '强酸强碱中和反应的实质是？', options: ['生成气体', 'H+ + OH- → H2O', '生成沉淀', '电子转移'], answer: 1, explanation: '中和的实质是氢离子与氢氧根结合成水。' }),
          ],
        },
        {
          id: 'chem-electro-2', title: '氧化还原', goal: '用化合价升降判断氧化剂、还原剂和电子转移。', minutes: 40,
          concepts: [
            c('chem.redox', '氧化还原反应', '元素化合价升高被氧化，降低被还原；本质是电子转移。', 'Fe + CuSO4 → FeSO4 + Cu，Fe 被氧化，Cu2+ 被还原。',
              { prompt: '氧化还原反应的本质是？', options: ['质子转移', '电子转移', '分子运动', '沉淀生成'], answer: 1, explanation: '电子转移是本质。' }),
            c('chem.agent', '氧化剂与还原剂', '氧化剂得电子、被还原；还原剂失电子、被氧化。', '在 Fe + Cu2+ 中，Fe 是还原剂，Cu2+ 是氧化剂。',
              { prompt: '氧化剂在反应中？', options: ['失电子，被氧化', '得电子，被还原', '不得失电子', '只作催化剂'], answer: 1, explanation: '氧化剂得电子，自身被还原。' }),
          ],
        },
        {
          id: 'chem-electro-3', title: '原电池', goal: '理解原电池将化学能转化为电能，并判断正负极。', minutes: 40,
          concepts: [
            c('chem.battery', '原电池原理', '较活泼金属作负极，发生氧化反应；正极发生还原反应；电子经外电路从负极流向正极。', '锌铜原电池中，锌为负极，铜为正极。',
              { prompt: '锌铜原电池中，负极是？', options: ['锌', '铜', '溶液', '导线'], answer: 0, explanation: '锌更活泼，失电子作负极。' }),
            c('chem.electrolysis', '电解', '电解池把电能转化为化学能；与外电源负极相连的阴极发生还原反应。', '电解水时阴极生成氢气。',
              { prompt: '电解池中阴极发生？', options: ['氧化反应', '还原反应', '中和反应', '物理变化'], answer: 1, explanation: '阴极得电子，发生还原反应。' }),
          ],
        },
      ],
    },
  ],
  resources: [{ title: 'Khan Academy · Chemistry', url: 'https://www.khanacademy.org/science/chemistry' }],
}

export const biology = {
  id: 'biology',
  name: '生物',
  en: 'Biology',
  color: 'green',
  glyph: 'leaf',
  tagline: '从细胞到生态系统，理解生命的层次',
  description: '覆盖细胞、遗传、生态与稳态，训练从结构到功能、从个体到系统的解释能力。',
  levels: [
    { id: 'L1', name: '入门', short: 'L1' },
    { id: 'L2', name: '基础', short: 'L2' },
    { id: 'L3', name: '进阶', short: 'L3' },
    { id: 'L4', name: '精通', short: 'L4' },
  ],
  placement: [
    { id: 'bi-p1', concept: '细胞结构', difficulty: 1, prompt: '植物细胞特有而动物细胞没有的结构是？', options: ['细胞膜', '细胞壁', '细胞核', '线粒体'], answer: 1, explanation: '植物细胞有细胞壁。' },
    { id: 'bi-p2', concept: '遗传', difficulty: 2, prompt: 'DNA 的基本单位是？', options: ['氨基酸', '核苷酸', '葡萄糖', '脂肪酸'], answer: 1, explanation: 'DNA 由脱氧核苷酸组成。' },
    { id: 'bi-p3', concept: '有丝分裂', difficulty: 2, prompt: '有丝分裂中染色体数目加倍发生在？', options: ['间期', '前期', '后期', '末期'], answer: 2, explanation: '后期着丝粒分裂，染色体数目暂时加倍。' },
    { id: 'bi-p4', concept: '生态', difficulty: 3, prompt: '生态系统中能量流动的特点是？', options: ['循环流动', '单向流动、逐级递减', '双向流动', '不流动'], answer: 1, explanation: '能量单向流动并逐级递减。' },
    { id: 'bi-p5', concept: '稳态', difficulty: 3, prompt: '人体调节血糖的主要激素是？', options: ['胰岛素和胰高血糖素', '肾上腺素和甲状腺素', '生长激素', '性激素'], answer: 0, explanation: '胰岛素降血糖，胰高血糖素升血糖。' },
    { id: 'bi-p6', concept: '免疫', difficulty: 4, prompt: '接种疫苗获得免疫属于？', options: ['非特异性免疫', '特异性免疫', '先天免疫', '被动免疫'], answer: 1, explanation: '疫苗诱导特异性免疫。' },
  ],
  modules: [
    {
      id: 'bio-cell', title: '细胞与遗传', range: [0, 3],
      blurb: '从细胞结构到基因传递，理解生命的基本单位。',
      lessons: [
        {
          id: 'bio-cell-1', title: '细胞结构', goal: '比较动植物细胞结构，并说明各结构的功能。', minutes: 35,
          concepts: [
            c('bio.organelle', '细胞器分工', '线粒体供能，叶绿体光合作用，核糖体合成蛋白质，内质网和高尔基体加工运输。', '分泌蛋白的合成和运输需要核糖体、内质网、高尔基体协作。',
              { prompt: '蛋白质合成的场所是？', options: ['线粒体', '核糖体', '高尔基体', '溶酶体'], answer: 1, explanation: '核糖体是蛋白质合成机器。' }),
            c('bio.membrane', '细胞膜', '磷脂双分子层构成基本骨架，蛋白质承担运输、识别和信号功能，具有选择透过性。', '主动运输需要载体蛋白和能量。',
              { prompt: '细胞膜的基本骨架是？', options: ['蛋白质', '磷脂双分子层', '纤维素', 'DNA'], answer: 1, explanation: '磷脂双分子层构成膜的基本骨架。' }),
          ],
        },
        {
          id: 'bio-cell-2', title: '细胞分裂', goal: '区分有丝分裂各时期，理解染色体和 DNA 数目变化。', minutes: 40,
          concepts: [
            c('bio.mitosis', '有丝分裂', '间期复制 DNA，后期着丝粒分裂、姐妹染色单体分开，末期形成两个子细胞。', '体细胞增殖主要依靠有丝分裂。',
              { prompt: '染色体数目暂时加倍的时期是？', options: ['间期', '前期', '后期', '末期'], answer: 2, explanation: '后期着丝粒分裂，染色体数目加倍。' }),
            c('bio.meiosis', '减数分裂', '减数分裂产生配子，染色体数目减半，并通过交叉互换和自由组合产生多样性。', '人类配子有 23 条染色体。',
              { prompt: '减数分裂产生的配子染色体数目？', options: ['与体细胞相同', '是体细胞的一半', '是体细胞的两倍', '不确定'], answer: 1, explanation: '减数分裂后染色体数目减半。' }),
          ],
        },
        {
          id: 'bio-cell-3', title: '孟德尔遗传', goal: '用分离定律和自由组合定律预测杂交结果。', minutes: 40,
          concepts: [
            c('bio.mendel', '分离定律', '一对等位基因在形成配子时彼此分离，分别进入不同配子。', 'Aa × Aa 后代基因型比为 1 AA : 2 Aa : 1 aa。',
              { prompt: 'Aa × Aa 后代中出现 aa 的概率是？', options: ['1/4', '1/2', '3/4', '0'], answer: 0, explanation: '配子各 1/2，1/2 × 1/2 = 1/4。' }),
            c('bio.assortment', '自由组合定律', '位于非同源染色体上的非等位基因自由组合。', 'AaBb × AaBb 后代有 4 种表现型，比例 9:3:3:1。',
              { prompt: 'AaBb 自交（独立遗传）后代表现型比例是？', options: ['1:1', '3:1', '9:3:3:1', '1:2:1'], answer: 2, explanation: '两对独立基因自由组合。' }),
          ],
        },
      ],
    },
    {
      id: 'bio-eco', title: '生态与稳态', range: [1, 4],
      blurb: '理解个体如何维持稳定，群体如何相互依存。',
      lessons: [
        {
          id: 'bio-eco-1', title: '生态系统', goal: '分析食物链、能量流动和物质循环。', minutes: 35,
          concepts: [
            c('bio.energy-flow', '能量流动', '能量沿食物链单向流动、逐级递减，传递效率通常为 10%–20%。', '第一营养级 10000 kJ，第二营养级最多约 2000 kJ。',
              { prompt: '能量在食物链中传递的特点是？', options: ['循环', '单向递减', '双向', '不变'], answer: 1, explanation: '能量单向流动并逐级递减。' }),
            c('bio.cycle', '物质循环', '碳、氮等元素在生物群落与无机环境之间循环，具有全球性。', '碳在生物与大气之间主要以 CO2 形式循环。',
              { prompt: '碳循环中，碳从大气进入生物群落的主要途径是？', options: ['呼吸作用', '光合作用', '分解作用', '燃烧'], answer: 1, explanation: '光合作用固定 CO2。' }),
          ],
        },
        {
          id: 'bio-eco-2', title: '稳态调节', goal: '用负反馈解释体温、血糖和渗透压的稳定。', minutes: 35,
          concepts: [
            c('bio.homeostasis', '稳态与负反馈', '负反馈使偏离平衡的变量回到设定范围，是维持内环境稳定的基本方式。', '血糖升高时胰岛素分泌增加，促进血糖下降。',
              { prompt: '负反馈调节的结果是？', options: ['放大偏离', '维持相对稳定', '让系统失控', '停止所有反应'], answer: 1, explanation: '负反馈抵消偏离，维持稳定。' }),
            c('bio.blood-sugar', '血糖调节', '胰岛素降低血糖，胰高血糖素升高血糖，二者拮抗维持血糖平衡。', '饭后血糖升高，胰岛素分泌增加。',
              { prompt: '降低血糖的激素是？', options: ['胰高血糖素', '胰岛素', '肾上腺素', '甲状腺素'], answer: 1, explanation: '胰岛素促进组织摄取和利用葡萄糖。' }),
          ],
        },
        {
          id: 'bio-eco-3', title: '免疫', goal: '区分非特异性免疫与特异性免疫，理解疫苗原理。', minutes: 35,
          concepts: [
            c('bio.immunity', '免疫防线', '皮肤黏膜是第一道防线，吞噬细胞和炎症反应是第二道，淋巴细胞介导特异性免疫。', '疫苗刺激机体产生记忆细胞和抗体。',
              { prompt: '接种疫苗主要利用？', options: ['非特异性免疫', '特异性免疫的记忆', '抗生素', '物理屏障'], answer: 1, explanation: '疫苗诱导特异性免疫并形成记忆。' }),
            c('bio.antibody', '抗体与抗原', '抗原是能引发免疫反应的物质，抗体由浆细胞产生并特异性结合抗原。', '新冠病毒刺突蛋白可作为抗原。',
              { prompt: '抗体主要由哪种细胞产生？', options: ['红细胞', '浆细胞', '血小板', '神经细胞'], answer: 1, explanation: '浆细胞分泌抗体。' }),
          ],
        },
      ],
    },
  ],
  resources: [{ title: 'Khan Academy · Biology', url: 'https://www.khanacademy.org/science/biology' }],
}

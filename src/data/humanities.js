/** Humanities curricula: Chinese, history, and geography. */

const c = (id, name, summary, example, check) => ({ id, name, summary, example, check })

export const chinese = {
  id: 'chinese',
  name: '语文',
  en: 'Chinese',
  color: 'amber',
  glyph: 'pen',
  tagline: '读懂文字，也读懂文字背后的人',
  description: '围绕现代文阅读、古诗文和写作，训练信息提取、结构分析与有依据的表达。',
  levels: [
    { id: 'L1', name: '入门', short: 'L1' },
    { id: 'L2', name: '基础', short: 'L2' },
    { id: 'L3', name: '进阶', short: 'L3' },
    { id: 'L4', name: '精通', short: 'L4' },
  ],
  placement: [
    { id: 'cn-p1', concept: '信息筛选', difficulty: 1, prompt: '阅读说明文时，判断关键信息最可靠的方法是？', options: ['凭印象', '回到原文定位', '只看标题', '猜测作者意图'], answer: 1, explanation: '信息题要回到原文定位并比对。' },
    { id: 'cn-p2', concept: '修辞', difficulty: 2, prompt: '“月光像流水一样泻在叶子上”使用了？', options: ['拟人', '比喻', '排比', '夸张'], answer: 1, explanation: '把月光比作流水，是比喻。' },
    { id: 'cn-p3', concept: '文言实词', difficulty: 2, prompt: '“学而时习之”中“时”的意思是？', options: ['时间', '按时', '当时', '时常'], answer: 1, explanation: '“时”意为按时。' },
    { id: 'cn-p4', concept: '结构', difficulty: 3, prompt: '议论文中，用来证明论点的材料叫？', options: ['论题', '论据', '结论', '过渡'], answer: 1, explanation: '论据用来证明论点。' },
    { id: 'cn-p5', concept: '主旨', difficulty: 3, prompt: '概括文章主旨时，最应避免？', options: ['结合标题', '抓住议论抒情句', '只复述情节', '联系写作背景'], answer: 2, explanation: '主旨需要概括，不只是复述情节。' },
    { id: 'cn-p6', concept: '文言翻译', difficulty: 4, prompt: '翻译“不以物喜，不以己悲”最准确的是？', options: ['不因外物和自己而悲伤', '不因外物好坏和自己得失而或喜或悲', '不喜欢物品也不喜欢自己', '不拿东西也不悲伤'], answer: 1, explanation: '互文见义，指不因外物得失而或喜或悲。' },
  ],
  modules: [
    {
      id: 'chn-reading', title: '现代文阅读', range: [0, 3],
      blurb: '从读懂一段话，到读懂一篇文章。',
      lessons: [
        {
          id: 'chn-read-1', title: '信息筛选', goal: '准确定位、比对和整合文中的关键信息。', minutes: 35,
          concepts: [
            c('chn.locate', '定位与比对', '先看题干关键词，再回原文找同义替换，最后逐项比对选项与原文的差异。', '选项把“部分”改成“全部”，通常是偷换范围。',
              { prompt: '信息筛选题最常见的错误选项类型是？', options: ['原文照抄', '偷换范围或程度', '标点正确', '引用原句'], answer: 1, explanation: '偷换范围、程度、因果是常见设错方式。' }),
            c('chn.integrate', '整合信息', '把分散在几段的相关信息合并，用同一维度归纳，避免简单摘抄。', '把不同段落中关于“原因”的句子归到一起。',
              { prompt: '整合信息时最有效的是？', options: ['按段落顺序抄写', '按同一维度归类', '只抄第一段', '加入自己的想象'], answer: 1, explanation: '按维度归类才能形成概括。' }),
          ],
        },
        {
          id: 'chn-read-2', title: '结构分析', goal: '识别文章的开头、过渡、照应和线索。', minutes: 35,
          concepts: [
            c('chn.structure', '文章结构', '常见结构有总分总、并列、递进、对照；过渡句连接内容，照应使结构完整。', '开头设问、中间分层回答、结尾回扣，是常见的总分总。',
              { prompt: '“总—分—总”结构的特点是？', options: ['只有分述', '先总说，再分述，最后总结', '按时间顺序', '没有中心'], answer: 1, explanation: '首尾总说，中间分述。' }),
            c('chn.clue', '线索', '线索可以是物件、人物、情感或时间，把分散材料串成整体。', '以“一把旧钥匙”贯穿全文，是物件线索。',
              { prompt: '贯穿全文、串联材料的事物通常称为？', options: ['论点', '线索', '论据', '修辞'], answer: 1, explanation: '线索起串联作用。' }),
          ],
        },
        {
          id: 'chn-read-3', title: '主旨与情感', goal: '从标题、议论抒情句和细节中概括主旨。', minutes: 40,
          concepts: [
            c('chn.theme', '主旨概括', '主旨 = 写了什么 + 表达了什么 + 为什么写；要避免只复述情节。', '通过写母亲灯下缝衣，表达对母爱的感激与怀念。',
              { prompt: '概括主旨时，必须包含？', options: ['所有细节', '主要内容与作者情感/态度', '字数统计', '修辞名称'], answer: 1, explanation: '主旨要概括内容与情感态度。' }),
            c('chn.tone', '情感基调', '抓反复出现的词、景物色调和句式长短，判断作品的情感基调。', '反复写“冷”“灰”“空”，基调偏压抑。',
              { prompt: '判断情感基调，最应关注？', options: ['纸张颜色', '反复出现的意象与词语', '作者年龄', '文章长度'], answer: 1, explanation: '意象和反复词语是重要线索。' }),
          ],
        },
      ],
    },
    {
      id: 'chn-classic', title: '古诗文', range: [1, 4],
      blurb: '在字词、翻译和鉴赏之间建立联系。',
      lessons: [
        {
          id: 'chn-classic-1', title: '文言实词与虚词', goal: '积累高频实词，理解常见虚词的语法作用。', minutes: 40,
          concepts: [
            c('chn.content-word', '实词推断', '结合语境、词性和成语保留义推断实词，避免用现代汉语硬套。', '“走”在古文中常指“跑”，如“弃甲曳兵而走”。',
              { prompt: '“弃甲曳兵而走”中“走”的意思是？', options: ['行走', '逃跑', '离开', '散步'], answer: 1, explanation: '古文“走”常指跑、逃跑。' }),
            c('chn.function-word', '虚词', '之、其、而、以、于等虚词要结合句法位置判断，如“之”可作助词、代词或动词。', '“学而时习之”中“之”是代词，指所学内容。',
              { prompt: '“学而时习之”中“之”的用法是？', options: ['助词“的”', '代词', '动词“到”', '语气词'], answer: 1, explanation: '“之”代指所学的内容。' }),
          ],
        },
        {
          id: 'chn-classic-2', title: '文言翻译', goal: '用“留、删、换、调、补”完成准确通顺的翻译。', minutes: 40,
          concepts: [
            c('chn.translate', '翻译五字法', '人名地名保留，虚词删去，古今异义替换，倒装调整语序，省略成分补出。', '“何陋之有”调整为“有何陋”，译为“有什么简陋的呢”。',
              { prompt: '翻译文言倒装句时，首先应？', options: ['逐字直译', '调整语序', '删除主语', '增加形容词'], answer: 1, explanation: '倒装句要先调整成现代汉语语序。' }),
            c('chn.context', '语境补全', '翻译不能孤立看词，要结合上下文补出省略的主语、宾语和逻辑关系。', '“见渔人，乃大惊”省略了主语“村中人”。',
              { prompt: '文言翻译中“补”的意思是？', options: ['补充省略成分', '补充字数', '补充修辞', '补充标点'], answer: 0, explanation: '补出省略的主语、宾语等。' }),
          ],
        },
        {
          id: 'chn-classic-3', title: '古诗鉴赏', goal: '从意象、手法和情感三个层次鉴赏诗歌。', minutes: 40,
          concepts: [
            c('chn.imagery', '意象', '意象是承载情感的具体物象，如月、柳、雁、舟；要结合文化含义和上下文。', '“杨柳岸，晓风残月”中杨柳常与离别相关。',
              { prompt: '古诗中“柳”常与什么情感相关？', options: ['战争', '离别', '丰收', '隐居'], answer: 1, explanation: '“柳”谐音“留”，常表离别。' }),
            c('chn.technique', '表现手法', '常见手法有借景抒情、托物言志、对比衬托、虚实结合；答题要说明效果。', '“以乐景写哀情”通过反衬强化悲伤。',
              { prompt: '“以乐景写哀情”属于？', options: ['直接抒情', '反衬', '排比', '夸张'], answer: 1, explanation: '用乐景反衬哀情。' }),
          ],
        },
      ],
    },
    {
      id: 'chn-writing', title: '写作', range: [1, 4],
      blurb: '让观点站得住，让结构读得顺。',
      lessons: [
        {
          id: 'chn-write-1', title: '审题与立意', goal: '抓住题目的限制与开放空间，形成可论证的中心论点。', minutes: 35,
          concepts: [
            c('chn.prompt', '审题', '圈出题目中的对象、范围、关系和限制词，避免偏题或偷换概念。', '题目“在快与慢之间”要求讨论二者关系，不能只写“慢生活”。',
              { prompt: '审题时最应圈出的内容是？', options: ['所有形容词', '对象、范围和限制词', '标点', '字数'], answer: 1, explanation: '对象、范围、限制决定写作边界。' }),
            c('chn.thesis', '中心论点', '中心论点要明确、可论证、有针对性，最好能回答“为什么”或“怎么做”。', '“真正的效率不是更快，而是把时间用在值得的事上。”',
              { prompt: '好的中心论点通常？', options: ['越模糊越好', '明确且可论证', '只喊口号', '不需要理由'], answer: 1, explanation: '明确可论证才有展开空间。' }),
          ],
        },
        {
          id: 'chn-write-2', title: '结构与论证', goal: '用分论点、论据和过渡搭建清晰的论证结构。', minutes: 40,
          concepts: [
            c('chn.argument', '论证结构', '中心论点统摄分论点，分论点之间可以并列、递进或对照；每段围绕一个分论点展开。', '分论点：快是能力；慢是判断；快慢结合才是节奏。',
              { prompt: '分论点之间最常见的关系不包括？', options: ['并列', '递进', '对照', '随意堆叠'], answer: 3, explanation: '分论点要有逻辑关系，不能随意堆叠。' }),
            c('chn.evidence', '论据使用', '论据要准确、典型、扣题；引用后必须分析，说明它如何支持论点。', '举例子后写“这说明……”而不是例后直接结束。',
              { prompt: '使用论据后最重要的一步是？', options: ['再举一个例子', '分析论据与论点的关系', '换一个话题', '增加字数'], answer: 1, explanation: '分析才能把材料与观点连接起来。' }),
          ],
        },
        {
          id: 'chn-write-3', title: '语言与修改', goal: '用具体、克制的语言表达，并通过修改提升清晰度。', minutes: 35,
          concepts: [
            c('chn.language', '具体表达', '少用“很好”“非常”，多写可感的动作、细节和结果；但具体不等于堆砌形容词。', '“他很紧张”改为“他把准考证攥出了褶”。',
              { prompt: '让表达更具体，最有效的是？', options: ['增加抽象口号', '写动作和细节', '使用更多成语', '加长句子'], answer: 1, explanation: '动作和细节让读者可感。' }),
            c('chn.revise', '修改', '修改先看结构与论点，再看段落衔接，最后处理病句和用词；不要只改错别字。', '删掉与中心无关的段落，补上段落间的过渡句。',
              { prompt: '修改文章时，首先应关注？', options: ['错别字', '结构与论点', '字体', '标点数量'], answer: 1, explanation: '先大后小，结构与论点优先。' }),
          ],
        },
      ],
    },
  ],
  resources: [{ title: '中国大学 MOOC · 文学', url: 'https://www.icourse163.org/' }],
}

export const history = {
  id: 'history',
  name: '历史',
  en: 'History',
  color: 'amber',
  glyph: 'landmark',
  tagline: '在时间里理解因果与选择',
  description: '以时序为骨架、以因果为线索，覆盖中国古代史与世界近现代史的核心议题。',
  levels: [
    { id: 'L1', name: '入门', short: 'L1' },
    { id: 'L2', name: '基础', short: 'L2' },
    { id: 'L3', name: '进阶', short: 'L3' },
    { id: 'L4', name: '精通', short: 'L4' },
  ],
  placement: [
    { id: 'hi-p1', concept: '时序', difficulty: 1, prompt: '秦朝统一中国的时间是？', options: ['公元前 221 年', '公元 221 年', '公元前 206 年', '公元 618 年'], answer: 0, explanation: '秦始皇于公元前 221 年统一六国。' },
    { id: 'hi-p2', concept: '制度', difficulty: 2, prompt: '科举制正式创立于？', options: ['汉朝', '隋朝', '唐朝', '宋朝'], answer: 1, explanation: '隋朝创立科举制。' },
    { id: 'hi-p3', concept: '工业革命', difficulty: 2, prompt: '第一次工业革命首先发生在？', options: ['法国', '英国', '德国', '美国'], answer: 1, explanation: '18 世纪从英国开始。' },
    { id: 'hi-p4', concept: '因果', difficulty: 3, prompt: '鸦片战争后签订的第一个不平等条约是？', options: ['《马关条约》', '《南京条约》', '《辛丑条约》', '《北京条约》'], answer: 1, explanation: '1842 年《南京条约》。' },
    { id: 'hi-p5', concept: '冷战', difficulty: 3, prompt: '冷战开始的标志通常被认为是？', options: ['铁幕演说', '诺曼底登陆', '凡尔赛条约', '柏林墙倒塌'], answer: 0, explanation: '1946 年丘吉尔铁幕演说常被视为冷战开端的重要标志。' },
    { id: 'hi-p6', concept: '史料', difficulty: 4, prompt: '研究历史时，最应优先使用的是？', options: ['网络传言', '一手史料', '小说情节', '影视剧'], answer: 1, explanation: '一手史料更接近历史现场。' },
  ],
  modules: [
    {
      id: 'his-ancient', title: '中国古代史', range: [0, 3],
      blurb: '从先秦到明清，看制度、经济与思想的互动。',
      lessons: [
        {
          id: 'his-ancient-1', title: '先秦与秦统一', goal: '理解分封制、宗法制与中央集权制度的确立。', minutes: 35,
          concepts: [
            c('his.fengjian', '分封制与宗法制', '西周分封同姓和功臣，以血缘宗法维系秩序；春秋战国时期礼崩乐坏，逐步走向集权。', '秦统一后废分封、行郡县，加强中央集权。',
              { prompt: '秦朝在地方推行？', options: ['分封制', '郡县制', '行省制', '内阁制'], answer: 1, explanation: '秦朝推行郡县制。' }),
            c('his.qin', '秦的统一', '公元前 221 年秦灭六国，统一文字、度量衡和货币，建立中国历史上第一个统一多民族封建国家。', '书同文、车同轨、统一货币。',
              { prompt: '秦统一六国的时间是？', options: ['公元前 221 年', '公元前 202 年', '公元 220 年', '公元前 1046 年'], answer: 0, explanation: '公元前 221 年。' }),
          ],
        },
        {
          id: 'his-ancient-2', title: '秦汉唐宋的制度', goal: '比较不同朝代的中央与地方制度，理解制度演变的原因。', minutes: 40,
          concepts: [
            c('his.central', '中央集权', '秦汉建立三公九卿、郡县制；隋唐完善三省六部制和科举制；宋朝分割相权、加强中央集权。', '三省六部制把决策、审议和执行分开。',
              { prompt: '隋唐中央制度的核心是？', options: ['三省六部制', '内阁制', '行省制', '军机处'], answer: 0, explanation: '三省六部制。' }),
            c('his.exam', '科举制', '科举以考试选拔官员，打破门阀垄断，加强社会流动，也强化了中央集权。', '隋朝创立，唐朝完善，宋朝扩大录取规模。',
              { prompt: '科举制正式创立于？', options: ['汉', '隋', '唐', '明'], answer: 1, explanation: '隋朝创立科举制。' }),
          ],
        },
        {
          id: 'his-ancient-3', title: '明清转型', goal: '理解明清君主专制强化、商品经济发展与对外政策的变化。', minutes: 40,
          concepts: [
            c('his.mingqing', '君主专制强化', '明废丞相设内阁，清设军机处，皇权空前强化；同时商品经济和市镇发展。', '军机处的设立标志着君主专制达到顶峰。',
              { prompt: '清朝君主专制达到顶峰的标志是？', options: ['设内阁', '设军机处', '废丞相', '行科举'], answer: 1, explanation: '军机处。' }),
            c('his.closed', '海禁与闭关', '明清实行海禁和闭关锁国，限制海外贸易，使中国逐渐落后于世界潮流。', '清朝仅留广州一处通商。',
              { prompt: '清朝闭关锁国政策的主要影响是？', options: ['促进工业革命', '阻碍中外交流', '扩大海外市场', '加强民主'], answer: 1, explanation: '限制交流，拉大与世界的差距。' }),
          ],
        },
      ],
    },
    {
      id: 'his-modern', title: '世界近现代史', range: [1, 4],
      blurb: '用现代化、全球化和战争与和平三条线理解世界。',
      lessons: [
        {
          id: 'his-modern-1', title: '工业革命', goal: '理解工业革命的起因、进程与社会影响。', minutes: 40,
          concepts: [
            c('his.industry', '工业革命', '18 世纪英国率先工业化，蒸汽机、工厂制度和铁路改变生产与生活；随后扩散到欧美。', '工厂制度把生产集中到机器和资本周围。',
              { prompt: '第一次工业革命首先发生在？', options: ['英国', '法国', '德国', '美国'], answer: 0, explanation: '英国。' }),
            c('his.social', '社会结构变化', '工业革命催生工业资产阶级和无产阶级，城市化加速，也带来童工、贫富差距等社会问题。', '城市化与工人运动是工业化的重要后果。',
              { prompt: '工业革命带来的社会变化不包括？', options: ['城市化', '工人阶级壮大', '贫富差距扩大', '封建制度加强'], answer: 3, explanation: '工业革命削弱封建制度。' }),
          ],
        },
        {
          id: 'his-modern-2', title: '世界大战', goal: '分析两次世界大战的背景、进程与战后秩序。', minutes: 40,
          concepts: [
            c('his.ww1', '第一次世界大战', '帝国主义争夺、联盟体系与民族主义导致 1914 年战争爆发；凡尔赛—华盛顿体系未能带来持久和平。', '凡尔赛条约对德国的严苛处置埋下隐患。',
              { prompt: '凡尔赛—华盛顿体系的主要问题是？', options: ['带来永久和平', '未能解决根本矛盾', '消除民族主义', '建立联合国'], answer: 1, explanation: '体系内部矛盾重重。' }),
            c('his.ww2', '第二次世界大战', '经济危机、法西斯扩张与绥靖政策推动战争扩大；反法西斯同盟最终取胜，联合国成立。', '1945 年联合国成立。',
              { prompt: '二战后期成立的国际组织是？', options: ['国联', '联合国', '欧盟', '北约'], answer: 1, explanation: '1945 年成立联合国。' }),
          ],
        },
        {
          id: 'his-modern-3', title: '冷战与全球化', goal: '理解冷战格局、第三世界兴起和全球化趋势。', minutes: 40,
          concepts: [
            c('his.coldwar', '冷战', '二战后美苏两极对峙，表现为意识形态、军备、代理战争和空间竞争，1991 年苏联解体后结束。', '马歇尔计划与华约是冷战的重要标志。',
              { prompt: '冷战开始的标志性演说是？', options: ['铁幕演说', ' Gettysburg Address', '独立宣言', '人权宣言'], answer: 0, explanation: '1946 年丘吉尔铁幕演说。' }),
            c('his.global', '全球化', '交通、通信和贸易规则推动全球联系加深，也带来发展不平衡、文化冲突和环境问题。', '跨国公司全球布局供应链。',
              { prompt: '全球化的一体两面是？', options: ['只有好处', '联系加深与风险共担', '完全隔绝', '只影响发达国家'], answer: 1, explanation: '联系加深的同时风险也全球化。' }),
          ],
        },
      ],
    },
  ],
  resources: [{ title: 'Khan Academy · World history', url: 'https://www.khanacademy.org/humanities/world-history' }],
}

export const geography = {
  id: 'geography',
  name: '地理',
  en: 'Geography',
  color: 'green',
  glyph: 'globe',
  tagline: '把地方放进系统里理解',
  description: '从地球运动、气候地貌到人口城市与区域发展，训练空间想象和综合分析。',
  levels: [
    { id: 'L1', name: '入门', short: 'L1' },
    { id: 'L2', name: '基础', short: 'L2' },
    { id: 'L3', name: '进阶', short: 'L3' },
    { id: 'L4', name: '精通', short: 'L4' },
  ],
  placement: [
    { id: 'ge-p1', concept: '地球运动', difficulty: 1, prompt: '地球自转产生的主要现象是？', options: ['四季变化', '昼夜交替', '五带划分', '极昼极夜'], answer: 1, explanation: '自转产生昼夜交替。' },
    { id: 'ge-p2', concept: '气候', difficulty: 2, prompt: '地中海气候的典型特征是？', options: ['全年多雨', '夏季炎热干燥，冬季温和多雨', '全年寒冷', '全年高温多雨'], answer: 1, explanation: '地中海气候夏干冬雨。' },
    { id: 'ge-p3', concept: '板块', difficulty: 2, prompt: '喜马拉雅山脉形成的原因是？', options: ['板块张裂', '板块碰撞挤压', '流水侵蚀', '火山喷发'], answer: 1, explanation: '印度洋板块与亚欧板块碰撞。' },
    { id: 'ge-p4', concept: '人口', difficulty: 3, prompt: '人口自然增长率等于？', options: ['出生率 + 死亡率', '出生率 - 死亡率', '出生人数 / 总面积', '迁入 - 迁出'], answer: 1, explanation: '自然增长率 = 出生率 - 死亡率。' },
    { id: 'ge-p5', concept: '城市化', difficulty: 3, prompt: '城市化后期常出现的现象是？', options: ['逆城市化', '人口全部回流农村', '城市完全消失', '没有交通问题'], answer: 0, explanation: '大城市出现逆城市化趋势。' },
    { id: 'ge-p6', concept: '区域发展', difficulty: 4, prompt: '区域可持续发展首先要考虑？', options: ['只追求 GDP', '资源环境承载力', '无限扩张', '忽略本地条件'], answer: 1, explanation: '发展要与资源环境承载力协调。' },
  ],
  modules: [
    {
      id: 'geo-natural', title: '自然地理', range: [0, 3],
      blurb: '理解地球运动、气候和地貌如何塑造地表。',
      lessons: [
        {
          id: 'geo-natural-1', title: '地球运动', goal: '区分自转与公转的地理意义，理解黄赤交角的影响。', minutes: 35,
          concepts: [
            c('geo.rotation', '自转与公转', '自转产生昼夜交替和时差，公转产生四季和五带；黄赤交角是四季形成的根本原因。', '东边地点先看到日出。',
              { prompt: '四季变化主要由什么产生？', options: ['自转', '公转与黄赤交角', '月相', '潮汐'], answer: 1, explanation: '公转与黄赤交角导致太阳直射点移动。' }),
            c('geo.timezone', '时区与日界线', '全球分 24 个时区，每差 1 个时区差 1 小时；国际日界线大致沿 180° 经线。', '北京在东八区，比 UTC 早 8 小时。',
              { prompt: '北京时间的时区是？', options: ['东七区', '东八区', '东九区', '中时区'], answer: 1, explanation: '东八区。' }),
          ],
        },
        {
          id: 'geo-natural-2', title: '气候', goal: '用纬度、海陆、地形和洋流解释气候差异。', minutes: 40,
          concepts: [
            c('geo.climate', '气候成因', '气候受纬度、大气环流、海陆位置、地形和洋流共同影响；不同因素在不同地区作用不同。', '西欧温带海洋性气候受西风和北大西洋暖流影响。',
              { prompt: '西欧温带海洋性气候的重要成因是？', options: ['西风与暖流', '季风', '寒流', '地形封闭'], answer: 0, explanation: '西风带来湿润气流，暖流增温增湿。' }),
            c('geo.monsoon', '季风气候', '海陆热力性质差异导致风向随季节变化，形成季风；东亚季风最为典型。', '中国东部夏季吹东南风，冬季吹西北风。',
              { prompt: '东亚夏季风主要来自？', options: ['内陆', '海洋', '极地', '沙漠'], answer: 1, explanation: '夏季风从海洋吹向陆地。' }),
          ],
        },
        {
          id: 'geo-natural-3', title: '地貌', goal: '区分内力与外力作用，识别常见地貌类型。', minutes: 35,
          concepts: [
            c('geo.internal', '内力作用', '板块运动、岩浆活动和地壳运动塑造大的地表格局，板块交界处多地震和火山。', '喜马拉雅山由板块碰撞形成。',
              { prompt: '喜马拉雅山脉的形成原因是？', options: ['板块张裂', '板块碰撞', '流水侵蚀', '风力沉积'], answer: 1, explanation: '板块碰撞挤压。' }),
            c('geo.external', '外力作用', '风化、侵蚀、搬运和沉积塑造河流、风成、喀斯特等地貌，外力趋于削平地表。', '河流上游下切形成峡谷，下游沉积形成三角洲。',
              { prompt: '河流下游常见的沉积地貌是？', options: ['峡谷', '三角洲', '角峰', '沙丘'], answer: 1, explanation: '三角洲是河流沉积地貌。' }),
          ],
        },
      ],
    },
    {
      id: 'geo-human', title: '人文地理', range: [1, 4],
      blurb: '理解人口、城市、产业与区域之间的关系。',
      lessons: [
        {
          id: 'geo-human-1', title: '人口与城市', goal: '分析人口增长模式、迁移和城市化过程。', minutes: 40,
          concepts: [
            c('geo.population', '人口增长与迁移', '自然增长率 = 出生率 - 死亡率；迁移受经济、政策、环境等因素影响。', '大城市就业机会多，吸引人口迁入。',
              { prompt: '人口自然增长率等于？', options: ['出生率 + 死亡率', '出生率 - 死亡率', '迁入 - 迁出', '总人口 / 面积'], answer: 1, explanation: '出生率减死亡率。' }),
            c('geo.urbanization', '城市化', '城市化表现为人口向城市集中、城市用地扩张和生活方式转变；后期可能出现逆城市化和城市问题。', '交通拥堵、住房紧张、环境污染是常见城市问题。',
              { prompt: '城市化后期可能出现的现象是？', options: ['逆城市化', '人口全部返乡', '城市消失', '农业完全消失'], answer: 0, explanation: '大城市人口向郊区或中小城市迁移。' }),
          ],
        },
        {
          id: 'geo-human-2', title: '农业与工业', goal: '用区位因素分析农业和工业布局。', minutes: 40,
          concepts: [
            c('geo.agriculture', '农业区位', '农业受气候、地形、土壤、水源、市场和交通影响；城郊农业更靠近市场。', '蔬菜、花卉等易腐作物多布局在城市周边。',
              { prompt: '城郊发展蔬菜花卉种植的主要区位优势是？', options: ['靠近市场', '气候寒冷', '劳动力少', '交通不便'], answer: 0, explanation: '靠近城市市场，运输成本低。' }),
            c('geo.industry', '工业区位', '工业选址考虑原料、市场、劳动力、技术、交通和环境；不同工业类型主导因素不同。', '芯片制造更看重技术与人才。',
              { prompt: '芯片制造的主导区位因素通常是？', options: ['原料', '技术与人才', '廉价劳动力', '靠近铁矿'], answer: 1, explanation: '高技术产业依赖技术与人才。' }),
          ],
        },
        {
          id: 'geo-human-3', title: '区域发展', goal: '综合考虑资源、环境、交通和产业，提出可持续的区域发展思路。', minutes: 40,
          concepts: [
            c('geo.region', '区域差异', '不同区域在资源禀赋、发展阶段和生态环境上存在差异，发展策略应因地制宜。', '山区适合生态旅游和特色农业，不宜盲目复制平原工业模式。',
              { prompt: '区域发展首先要考虑？', options: ['照搬其他地区', '本地资源环境条件', '只追求规模', '忽略生态'], answer: 1, explanation: '因地制宜。' }),
            c('geo.sustainable', '可持续发展', '在满足当代需求的同时不损害后代发展能力，强调经济、社会、生态协调。', '发展清洁能源、保护湿地、循环利用资源。',
              { prompt: '可持续发展的核心是？', options: ['只发展经济', '经济、社会、生态协调', '停止发展', '只保护环境'], answer: 1, explanation: '三者协调。' }),
          ],
        },
      ],
    },
  ],
  resources: [{ title: 'Khan Academy · Geography', url: 'https://www.khanacademy.org/humanities/geography' }],
}

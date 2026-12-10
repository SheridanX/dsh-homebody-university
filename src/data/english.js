/**
 * English curriculum. Every lesson is built from two or three teachable
 * concepts plus one speaking or listening task, so the practice panel can
 * grade understanding concept by concept instead of only counting right
 * answers.
 */

const c = (id, name, summary, example) => ({ id, name, summary, example })

const v = (term, meaning, phonetic) => ({ term, meaning, phonetic })

export const english = {
  id: 'english',
  name: '英语',
  en: 'English',
  color: 'blue',
  glyph: 'languages',
  tagline: '从能开口，到能表达',
  description: '按 CEFR 水平组织的综合英语课程，覆盖语法、词汇、听力、口语、写作与学术表达。',
  levels: [
    { id: 'A1', name: '入门 A1', short: 'A1' },
    { id: 'A2', name: '基础 A2', short: 'A2' },
    { id: 'B1', name: '进阶 B1', short: 'B1' },
    { id: 'B2', name: '中高级 B2', short: 'B2' },
    { id: 'C1', name: '高级 C1', short: 'C1' },
  ],
  placement: [
    {
      id: 'en-p1', concept: '一般现在时', difficulty: 1,
      prompt: 'She ___ to school every day.',
      options: ['go', 'goes', 'going', 'gone'], answer: 1,
      explanation: '主语 She 是第三人称单数，一般现在时动词加 -es。',
    },
    {
      id: 'en-p2', concept: '过去进行时', difficulty: 2,
      prompt: 'I ___ dinner when you called.',
      options: ['have', 'was having', 'had', 'have had'], answer: 1,
      explanation: '过去某一时刻正在发生的动作使用过去进行时 was having。',
    },
    {
      id: 'en-p3', concept: '虚拟语气', difficulty: 3,
      prompt: 'If I ___ more time, I would travel around the world.',
      options: ['have', 'had', 'will have', 'am having'], answer: 1,
      explanation: '与现在事实相反的假设使用 If + 过去式，主句用 would + 动词原形。',
    },
    {
      id: 'en-p4', concept: '被动语态', difficulty: 3,
      prompt: 'The report ___ by the team yesterday.',
      options: ['completed', 'was completed', 'has completed', 'is completing'], answer: 1,
      explanation: '报告是被完成的，且时间是 yesterday，所以用一般过去时的被动语态。',
    },
    {
      id: 'en-p5', concept: '词汇辨析', difficulty: 3,
      prompt: 'Which word is closest in meaning to "meticulous"?',
      options: ['careful', 'messy', 'quick', 'rare'], answer: 0,
      explanation: 'meticulous 表示“一丝不苟的、非常仔细的”。',
    },
    {
      id: 'en-p6', concept: '动名词作宾语', difficulty: 2,
      prompt: 'He suggested ___ earlier to avoid the traffic.',
      options: ['to leave', 'leaving', 'leave', 'left'], answer: 1,
      explanation: 'suggest 后接动名词作宾语：suggest doing something。',
    },
    {
      id: 'en-p7', concept: '让步连接', difficulty: 4,
      prompt: '___ the heavy rain, the match continued.',
      options: ['Although', 'Despite', 'Because', 'Unless'], answer: 1,
      explanation: 'Despite 是介词，后接名词短语；Although 后需要接句子。',
    },
    {
      id: 'en-p8', concept: '推断语气', difficulty: 4,
      prompt: 'The lights are off. They ___ have gone out.',
      options: ['must', 'can', 'should', 'would'], answer: 0,
      explanation: 'must have done 表示对过去事情的肯定推断。',
    },
  ],
  modules: [
    {
      id: 'eng-daily', title: '日常沟通', range: [0, 2],
      blurb: '把最常见的场景说清楚：见面、作息、请求。',
      lessons: [
        {
          id: 'eng-daily-1', title: '第一次见面', goal: '能用 be 动词完成自我介绍，并自然地问候对方。', minutes: 30,
          concepts: [
            c('eng.be', 'be 动词的现在时', 'am / is / are 根据主语变化，用来介绍身份、状态和位置。', 'I am a designer. She is from Chengdu. They are ready.'),
            c('eng.intro', '自我介绍的 three-step', '一个自然的自我介绍通常包含名字、身份或来源、以及一个开放话题。', "Hi, I'm Lin. I work in product design. How do you know the host?"),
          ],
          vocab: [v('introduce', '介绍', '/ˌɪntrəˈduːs/'), v('origin', '来源；出身', '/ˈɔːrɪdʒɪn/'), v('host', '主人；主持人', '/hoʊst/'), v('pleased', '高兴的', '/pliːzd/')],
          listening: {
            script: "Hi, I'm Maya. I'm a graphic designer from Lisbon. I've been in Shanghai for two years. I usually work from a small studio near the river. On weekends I like taking photos and trying new coffee shops.",
            tip: '第一遍只听名字、职业和城市；第二遍再补细节。',
            questions: [
              { prompt: 'What is Maya?', options: ['A teacher', 'A graphic designer', 'A photographer', 'A cafe owner'], answer: 1, explanation: '她说 I am a graphic designer。' },
              { prompt: 'How long has she been in Shanghai?', options: ['Two months', 'Two years', 'Ten years', 'Since childhood'], answer: 1, explanation: '她说 I have been in Shanghai for two years。' },
            ],
          },
          speaking: {
            prompt: '用 30 秒介绍自己：名字、你正在做什么、一个你喜欢的周末活动。',
            target: "Hi, I'm ... I'm currently ... On weekends, I enjoy ...",
            tips: ['先给信息，再补一个细节', '句尾降调，听起来更确定', '说完停半秒，不要急着补充'],
          },
        },
        {
          id: 'eng-daily-2', title: '日常节奏', goal: '用一般现在时描述习惯，并准确表达频率与时间。', minutes: 30,
          concepts: [
            c('eng.present', '一般现在时与第三人称单数', '习惯和事实用一般现在时；主语为 he / she / it 时动词加 -s 或 -es。', 'I cycle to work. She catches the 8:10 train. He studies before breakfast.'),
            c('eng.frequency', '频率与时间位置', '频率副词放在实义动词前、be 动词后；具体时间通常放在句末。', 'I usually review vocabulary at 7 a.m. She is never late for class.'),
          ],
          vocab: [v('routine', '日常安排', '/ruːˈtiːn/'), v('commute', '通勤', '/kəˈmjuːt/'), v('rarely', '很少', '/ˈrerli/'), v('schedule', '日程', '/ˈskedʒuːl/')],
          listening: {
            script: "My weekdays are pretty regular. I get up at six thirty, make coffee, and review ten new words while breakfast is cooking. I start work at nine. Most evenings I go to the pool, but on Fridays I meet friends for dinner.",
            tip: '注意 usually、most evenings、on Fridays 这些频率与时间信号。',
            questions: [
              { prompt: 'What does the speaker do while breakfast is cooking?', options: ['Checks email', 'Reviews new words', 'Runs', 'Calls a friend'], answer: 1, explanation: '他说 review ten new words while breakfast is cooking。' },
              { prompt: 'What happens on Fridays?', options: ['Swimming', 'Working late', 'Dinner with friends', 'A language class'], answer: 2, explanation: 'on Fridays I meet friends for dinner。' },
            ],
          },
        },
        {
          id: 'eng-daily-3', title: '礼貌请求', goal: '用 can / could / would you mind 提出请求，并得体地回应。', minutes: 30,
          concepts: [
            c('eng.request', '从直接到礼貌', 'Can you... 较直接；Could you... 更礼貌；Would you mind + doing 更委婉。', 'Could you open the window? Would you mind speaking a little louder?'),
            c('eng.response', '回应请求', '答应时可以给一个明确的 yes 加行动；拒绝时先感谢或说明原因，再给替代方案。', "Of course, I'll do it now. I'm afraid I can't right now, but I can help after lunch."),
          ],
          vocab: [v('favor', '帮忙', '/ˈfeɪvər/'), v('mind', '介意', '/maɪnd/'), v('available', '有空的', '/əˈveɪləbl/'), v('appreciate', '感激', '/əˈpriːʃieɪt/')],
          speaking: {
            prompt: '向同学借一支笔，再请对方把语速放慢一点。各用一句礼貌请求。',
            target: 'Could I borrow ...? Would you mind ...? I appreciate it.',
            tips: ['Could 比 Can 更柔和', 'Would you mind 后接动词 -ing', '拒绝时给出替代方案'],
          },
        },
      ],
    },
    {
      id: 'eng-past', title: '讲述过去', range: [1, 3],
      blurb: '把经历讲成有开头、有细节、有变化的故事。',
      lessons: [
        {
          id: 'eng-past-1', title: '上周末', goal: '用一般过去时叙述已经结束的事件，并正确使用常见不规则动词。', minutes: 30,
          concepts: [
            c('eng.past', '一般过去时', '规则动词加 -ed；不规则动词需要记忆。过去的时间标记包括 yesterday、last week、two days ago。', 'We visited the museum last Saturday. She went home early. I bought a new notebook.'),
            c('eng.irregular', '不规则动词的三种形式', '按“原形—过去式—过去分词”成组记忆，比孤立背诵更有效。', 'go-went-gone, see-saw-seen, take-took-taken, write-wrote-written.'),
          ],
          vocab: [v('museum', '博物馆', '/mjuˈziːəm/'), v('exhibition', '展览', '/ˌeksɪˈbɪʃn/'), v('queue', '排队', '/kjuː/'), v('memorable', '难忘的', '/ˈmemərəbl/')],
          speaking: {
            prompt: '用 45 秒讲上周末做过的一件事：时间、地点、发生了什么、你的感受。',
            target: 'Last weekend I ... We went to ... It was ... because ...',
            tips: ['先给时间框架', '至少用一个不规则动词', '结尾说感受，而不是突然停住'],
          },
        },
        {
          id: 'eng-past-2', title: '旅行中的故事', goal: '用过去进行时设置背景，用一般过去时推进事件。', minutes: 30,
          concepts: [
            c('eng.continuous', '过去进行时', 'was / were + doing 表示过去某个时刻正在发生的事，常用来铺背景。', 'We were walking along the river when it started to rain.'),
            c('eng.time-link', '时间连接词', 'while 连接持续动作，when 常引出打断动作；after / before 表示顺序。', 'While I was checking in, the phone rang. After we landed, we took a taxi.'),
          ],
          vocab: [v('landscape', '风景', '/ˈlændskeɪp/'), v('delay', '延误', '/dɪˈleɪ/'), v('luggage', '行李', '/ˈlʌɡɪdʒ/'), v('unexpected', '意外的', '/ˌʌnɪkˈspektɪd/')],
          listening: {
            script: "We were waiting for the ferry when the sky turned grey. At first nobody moved, but then the wind picked up and the captain announced a delay. We spent the next hour in a small cafe, sharing a plate of noodles and watching the rain.",
            tip: '听出哪一个是背景动作，哪一个是突然发生的事件。',
            questions: [
              { prompt: 'What were they doing when the weather changed?', options: ['Boarding a plane', 'Waiting for a ferry', 'Driving home', 'Cooking dinner'], answer: 1, explanation: 'We were waiting for the ferry...' },
              { prompt: 'What did they do during the delay?', options: ['Went shopping', 'Stayed in a cafe', 'Took a train', 'Returned home'], answer: 1, explanation: 'They spent the next hour in a small cafe。' },
            ],
          },
        },
        {
          id: 'eng-past-3', title: '经历与变化', goal: '用现在完成时谈论经历和持续到现在的变化。', minutes: 35,
          concepts: [
            c('eng.perfect', '现在完成时', 'have / has + 过去分词，关注过去经历对现在的影响，或从过去持续到现在。', 'I have visited Kyoto twice. She has lived here since 2021.'),
            c('eng.ever', 'ever / never / already / yet', 'ever 常用于疑问句，never 表示从未，already 表示已经完成，yet 多用于否定和疑问。', 'Have you ever tried surfing? I have never eaten durian. We have already finished.'),
          ],
          vocab: [v('experience', '经历', '/ɪkˈspɪriəns/'), v('achievement', '成就', '/əˈtʃiːvmənt/'), v('recently', '最近', '/ˈriːsntli/'), v('opportunity', '机会', '/ˌɑːpərˈtuːnəti/')],
          speaking: {
            prompt: '说一件“你一直想尝试但还没做”的事，并解释原因。',
            target: "I've always wanted to ... but I haven't ... yet because ...",
            tips: ['现在完成时强调“到现在为止”', '用 yet 表达尚未完成', '补充一个具体原因'],
          },
        },
      ],
    },
    {
      id: 'eng-listening', title: '听力突破', range: [1, 3], required: true,
      blurb: '从抓主旨到听细节，建立可靠的听力策略。',
      lessons: [
        {
          id: 'eng-listening-1', title: '抓住主旨', goal: '在第一遍听力中忽略生词，抓住说话人、场景和核心态度。', minutes: 25,
          concepts: [
            c('eng.gist', '主旨听力', '先问三个问题：谁在说？在什么场景？最重要的一句是什么？不要停在听不懂的词上。', 'A speaker mentions prices, opening hours and a discount. The gist is a shop promotion, not a complaint.'),
            c('eng.keyword', '关键词与场景词', '场景词能快速建立预期，例如 menu、reservation、platform、boarding。', 'reservation、table for two、tonight 指向餐厅预订。'),
          ],
          vocab: [v('gist', '主旨', '/dʒɪst/'), v('context', '语境', '/ˈkɑːntekst/'), v('distract', '分散注意', '/dɪˈstrækt/'), v('signal', '信号', '/ˈsɪɡnl/')],
          listening: {
            script: "Good morning. I'm calling about the flat on King Street. I saw the listing online and I'd like to arrange a viewing. I'm free on Thursday afternoon, ideally after three. Could you also tell me whether the rent includes heating?",
            tip: '第一遍只判断：这是租房、买房还是投诉？',
            questions: [
              { prompt: 'Why is the speaker calling?', options: ['To report a repair', 'To arrange a flat viewing', 'To ask about a job', 'To cancel a booking'], answer: 1, explanation: "I'd like to arrange a viewing 表明目的是看房。" },
              { prompt: 'What extra information does the speaker ask for?', options: ['Parking', 'Whether heating is included', 'The landlord name', 'Furniture color'], answer: 1, explanation: 'whether the rent includes heating。' },
            ],
          },
        },
        {
          id: 'eng-listening-2', title: '数字、时间与同义替换', goal: '准确记录数字、日期和价格，并识别同义替换。', minutes: 30,
          concepts: [
            c('eng.numbers', '数字与时间', '注意 -teen 与 -ty 的重音差异；价格中的 fifteen / fifty 也靠重音区分。', 'fifteen /ˌfɪfˈtiːn/ 重音在后；fifty /ˈfɪfti/ 重音在前。'),
            c('eng.paraphrase-listen', '同义替换', '听力答案很少照搬原文，常见替换如 book → reserve、cheap → affordable。', "The speaker says 'not too expensive'; the option says 'affordable'."),
          ],
          vocab: [v('deposit', '押金', '/dɪˈpɑːzɪt/'), v('refund', '退款', '/ˈriːfʌnd/'), v('departure', '出发', '/dɪˈpɑːrtʃər/'), v('approximately', '大约', '/əˈprɑːksɪmətli/')],
          listening: {
            script: "The workshop starts at half past nine and finishes at ten to twelve. It costs fifty-five pounds, which includes materials but not lunch. If you cancel more than forty-eight hours before, you get a full refund.",
            tip: '边听边写数字，不要等整句结束。',
            questions: [
              { prompt: 'When does the workshop finish?', options: ['9:30', '11:50', '12:10', '10:00'], answer: 1, explanation: 'ten to twelve 就是 11:50。' },
              { prompt: 'What is included in the price?', options: ['Lunch', 'Materials', 'Transport', 'A certificate'], answer: 1, explanation: 'includes materials but not lunch。' },
            ],
          },
        },
        {
          id: 'eng-listening-3', title: '信号词与态度', goal: '用转折、因果和语气词判断说话人的真实态度。', minutes: 30,
          concepts: [
            c('eng.signpost', '话语信号词', 'however、although、the problem is 预示信息转向；because、so 引出因果。', 'The hotel is beautiful. However, the rooms are noisy.'),
            c('eng.attitude', '语气与态度', '降调通常表示确定，升调可能表示不确定或礼貌；actually、to be honest 常引出保留意见。', "To be honest, it's not quite what I expected."),
          ],
          vocab: [v('hesitate', '犹豫', '/ˈhezɪteɪt/'), v('concern', '担忧', '/kənˈsɜːrn/'), v('positive', '积极的', '/ˈpɑːzətɪv/'), v('reservation', '保留意见', '/ˌrezərˈveɪʃn/')],
          listening: {
            script: "The course is well organized and the tutor is patient. That said, I'm not sure the pace suits beginners. A few of us felt a bit lost in the second week, although the extra materials helped.",
            tip: '听到 That said 就要准备接收转折。',
            questions: [
              { prompt: 'What is the speaker positive about?', options: ['The pace', 'The organization and tutor', 'The price', 'The location'], answer: 1, explanation: 'well organized and the tutor is patient。' },
              { prompt: 'What concern does the speaker raise?', options: ['The course is too short', 'The pace may not suit beginners', 'The materials are missing', 'The tutor is impatient'], answer: 1, explanation: "I'm not sure the pace suits beginners。" },
            ],
          },
        },
      ],
    },
    {
      id: 'eng-speaking', title: '口语表达', range: [1, 4], required: true,
      blurb: '让表达更自然、更有观点，也更像真实对话。',
      lessons: [
        {
          id: 'eng-speaking-1', title: '说得更自然', goal: '掌握连读、重音和停顿，让句子不再逐词蹦出。', minutes: 25,
          concepts: [
            c('eng.linking', '连读与弱读', '辅音结尾遇到元音开头时常连读；功能词常弱读，实词重读。', 'an_apple 连读；I want to go 中 to 弱读为 /tə/。'),
            c('eng.stress', '句子重音', '把重音放在关键信息上，听者才能快速抓住重点。', "I didn't say he stole the money.（重音位置不同，含义不同）"),
          ],
          vocab: [v('rhythm', '节奏', '/ˈrɪðəm/'), v('intonation', '语调', '/ˌɪntəˈneɪʃn/'), v('fluency', '流利度', '/ˈfluːənsi/'), v('pause', '停顿', '/pɔːz/')],
          speaking: {
            prompt: '朗读并录下：I would like to order a coffee and a piece of cake, please. 注意连读与停顿。',
            target: 'I would like to order a coffee | and a piece of cake, please.',
            tips: ['在 | 处停顿', '重读 order、coffee、cake', '不要每个词都同样用力'],
          },
        },
        {
          id: 'eng-speaking-2', title: '表达观点', goal: '用分层表达给出观点、理由和让步，而不是只说 I think。', minutes: 30,
          concepts: [
            c('eng.opinion', '观点表达的三层', '观点 + 理由 + 例子/让步，能让表达更完整。', "I think remote work is effective, mainly because it saves commuting time. That said, it can blur work-life boundaries."),
            c('eng.agree', '同意与反对', '先回应对方，再给理由；强烈反对时也要保留对话空间。', "I see your point, but I'd argue that... / That's a fair point. I'd add that..."),
          ],
          vocab: [v('argue', '主张', '/ˈɑːrɡjuː/'), v('perspective', '视角', '/pərˈspektɪv/'), v('concede', '让步', '/kənˈsiːd/'), v('evidence', '证据', '/ˈevɪdəns/')],
          speaking: {
            prompt: '回答：Should students be allowed to use AI for homework? 给出观点、一个理由和一个让步。',
            target: 'I believe ... because ... Admittedly, ... but ...',
            tips: ['先给结论', '用 because 连接理由', '用 admittedly 或 that said 让步'],
          },
        },
        {
          id: 'eng-speaking-3', title: '真实对话', goal: '用追问、回应和话题延伸维持一段自然对话。', minutes: 30,
          concepts: [
            c('eng.smalltalk', '开启话题', '从共同场景、最近经历或轻量问题开始，避免一上来问过于私人的内容。', "How's your week going? Did you catch the match last night?"),
            c('eng.followup', '追问与回应', '用 Really? What happened next? That sounds... 表示在听，并让对话继续。', "Really? How did you manage that? That sounds frustrating."),
          ],
          vocab: [v('catch up', '叙旧', '/kætʃ ʌp/'), v('mention', '提到', '/ˈmenʃn/'), v('relate', '产生共鸣', '/rɪˈleɪt/'), v('awkward', '尴尬的', '/ˈɔːkwərd/')],
          speaking: {
            prompt: '和朋友聊“最近一次出门旅行”。你来说开场、追问和回应各一句。',
            target: 'How was your trip? | Really? What was the best part? | That sounds amazing.',
            tips: ['用升调表示兴趣', '每轮至少追问一次', '不要连续问三个问题'],
          },
        },
      ],
    },
    {
      id: 'eng-writing', title: '写作表达', range: [2, 4],
      blurb: '从一段清楚的文字，到一封得体的邮件。',
      lessons: [
        {
          id: 'eng-writing-1', title: '一段话的重心', goal: '写出明确的主题句，并用细节支撑。', minutes: 30,
          concepts: [
            c('eng.topic', '主题句', '主题句告诉读者这一段要证明什么，通常放在段首。', 'Learning a language in small daily sessions is more effective than one long weekly class.'),
            c('eng.support', '支撑细节', '用例子、数据、对比或原因支撑主题句，避免重复观点。', 'For example, ten minutes of review before breakfast adds up to over an hour each week.'),
          ],
          vocab: [v('paragraph', '段落', '/ˈpærəɡræf/'), v('focus', '重点', '/ˈfoʊkəs/'), v('coherent', '连贯的', '/koʊˈhɪrənt/'), v('specific', '具体的', '/spəˈsɪfɪk/')],
        },
        {
          id: 'eng-writing-2', title: '让逻辑更顺', goal: '用连接词和指代建立句间关系，让段落读起来连贯。', minutes: 30,
          concepts: [
            c('eng.cohesion', '连接词的功能', '并列、转折、因果、举例各有常用连接词；不要每句都用 moreover。', 'however / in contrast / as a result / for instance / in addition'),
            c('eng.reference', '指代与重复', '用 this、they、such 等指代前文，避免重复名词，但要确保指代清楚。', 'This habit, rather than the length of each session, explains the improvement.'),
          ],
          vocab: [v('transition', '过渡', '/trænˈzɪʃn/'), v('contrast', '对比', '/ˈkɑːntræst/'), v('consequence', '结果', '/ˈkɑːnsɪkwens/'), v('cohesion', '衔接', '/koʊˈhiːʒn/')],
        },
        {
          id: 'eng-writing-3', title: '写一封得体的邮件', goal: '根据对象调整称呼、语气和结尾，写清楚目的与下一步。', minutes: 35,
          concepts: [
            c('eng.register', '正式与非正式', '正式邮件避免缩写和俚语；熟悉同事之间可以更直接，但仍要清楚。', 'I am writing to inquire about... / Just checking in about...'),
            c('eng.closing', '结尾与行动项', '结尾要说明希望对方做什么，并给出时间范围。', 'Could you confirm by Friday? I look forward to hearing from you.'),
          ],
          vocab: [v('inquire', '询问', '/ɪnˈkwaɪər/'), v('attach', '附上', '/əˈtætʃ/'), v('confirm', '确认', '/kənˈfɜːrm/'), v('regards', '问候', '/rɪˈɡɑːrdz/')],
        },
      ],
    },
    {
      id: 'eng-academic', title: '学术英语', range: [3, 4],
      blurb: '用证据说话：论证、摘要与展示。',
      lessons: [
        {
          id: 'eng-academic-1', title: '论证的结构', goal: '区分主张与证据，并主动处理反方观点。', minutes: 35,
          concepts: [
            c('eng.claim', '主张与证据', '主张是可被质疑的判断；证据要能直接支持主张，而不是重复主张。', 'Claim: Remote work improves retention. Evidence: A 2024 survey found 23% lower turnover among remote-capable teams.'),
            c('eng.concession', '让步与反驳', '先承认对方合理之处，再说明为什么你的主张仍然成立。', 'While remote work can weaken informal learning, structured mentoring can offset much of that loss.'),
          ],
          vocab: [v('claim', '主张', '/kleɪm/'), v('retention', '留任', '/rɪˈtenʃn/'), v('counterargument', '反方论点', '/ˈkaʊntərɑːrɡjumənt/'), v('offset', '抵消', '/ˌɔːfˈset/')],
        },
        {
          id: 'eng-academic-2', title: '摘要与改写', goal: '用一句话抓住主旨，并在不改变含义的前提下改写。', minutes: 30,
          concepts: [
            c('eng.summary', '摘要的主旨句', '摘要先回答“这篇文字做了什么、结论是什么”，再补方法或范围。', 'This study examines how short review sessions affect long-term vocabulary retention among adult learners.'),
            c('eng.paraphrase-skill', '改写而非替换', '改写要改变句法和词性，同时保留原意；只换同义词容易造成拼接感。', 'Original: The results suggest a strong link. Paraphrase: The findings point to a close relationship.'),
          ],
          vocab: [v('abstract', '摘要', '/ˈæbstrækt/'), v('findings', '研究结果', '/ˈfaɪndɪŋz/'), v('implication', '含义', '/ˌɪmplɪˈkeɪʃn/'), v('scope', '范围', '/skoʊp/')],
        },
        {
          id: 'eng-academic-3', title: '展示与问答', goal: '用路标词组织展示，并从容应对提问。', minutes: 30,
          concepts: [
            c('eng.presentation', '展示路标词', '用 first、moving on、to sum up 等词告诉听众结构；每页只讲一个重点。', 'First, I will outline the problem. Then I will present two cases. Finally, I will discuss limitations.'),
            c('eng.qa', '问答应对', '没听清时先确认问题；不确定时说明边界，不要编造。', "Could you clarify whether you mean short-term or long-term effects? That's outside the scope of this study, but..."),
          ],
          vocab: [v('outline', '概述', '/ˈaʊtlaɪn/'), v('clarify', '澄清', '/ˈklærəfaɪ/'), v('limitation', '局限', '/ˌlɪmɪˈteɪʃn/'), v('takeaway', '要点', '/ˈteɪkəweɪ/')],
        },
      ],
    },
  ],
  resources: [
    { title: 'British Council · English levels', url: 'https://www.britishcouncil.org/english/levels' },
    { title: 'Cambridge English · CEFR', url: 'https://www.cambridgeenglish.org/exams-and-tests/cefr/' },
  ],
}


// High-value grammar checks turn the auto-generated concept matching into
// actual language use for the concepts students most often get wrong.
const extraChecks = {
  'eng.be': { prompt: 'She ___ from Chengdu.', options: ['am', 'is', 'are', 'be'], answer: 1, explanation: '主语 She 是第三人称单数，be 动词用 is。' },
  'eng.intro': { prompt: 'Which self-introduction sounds most natural?', options: ["I am Lin. I am a designer. I am from Chengdu.", "Hi, I'm Lin. I work in product design. How do you know the host?", 'My name Lin, designer, Chengdu.', 'I Lin, designer, from Chengdu.'], answer: 1, explanation: '自然介绍包含名字、身份和一个开放话题，句子也更连贯。' },
  'eng.present': { prompt: 'He ___ to work by bike every day.', options: ['go', 'goes', 'going', 'gone'], answer: 1, explanation: '主语 He 为第三人称单数，动词加 -es。' },
  'eng.frequency': { prompt: 'Which sentence places the frequency adverb correctly?', options: ['She is never late for class.', 'She never is late for class.', 'She late is never for class.', 'Never she is late for class.'], answer: 0, explanation: '频率副词放在 be 动词之后、实义动词之前。' },
  'eng.request': { prompt: '___ you open the window, please?', options: ['Could', 'Are', 'Do', 'Will be'], answer: 0, explanation: 'Could you... 是常见礼貌请求。' },
  'eng.response': { prompt: "A colleague asks for help, but you are busy. Which reply is best?", options: ["No.", "I'm afraid I can't right now, but I can help after lunch.", 'You should do it yourself.', 'Maybe.'], answer: 1, explanation: '拒绝时说明原因并给出替代时间，既清楚又礼貌。' },
  'eng.past': { prompt: 'We ___ the museum last Saturday.', options: ['visit', 'visited', 'have visited', 'visiting'], answer: 1, explanation: 'last Saturday 是明确的过去时间，用一般过去时。' },
  'eng.irregular': { prompt: "The past tense of 'take' is ___.", options: ['taked', 'took', 'taken', 'taking'], answer: 1, explanation: 'take - took - taken。' },
  'eng.continuous': { prompt: 'I ___ dinner when you called.', options: ['have', 'was having', 'had', 'have had'], answer: 1, explanation: '过去某一时刻正在发生的动作用过去进行时。' },
  'eng.time-link': { prompt: '___ I was walking home, it started to rain.', options: ['While', 'When', 'After', 'Before'], answer: 0, explanation: 'While 后接持续动作，表示背景。' },
  'eng.perfect': { prompt: 'She ___ here since 2021.', options: ['lived', 'has lived', 'lives', 'is living'], answer: 1, explanation: 'since 2021 表示从过去持续到现在，用现在完成时。' },
  'eng.ever': { prompt: 'Have you ___ tried surfing?', options: ['ever', 'never', 'yet', 'already'], answer: 0, explanation: 'ever 常用于现在完成时的疑问句，表示“曾经”。' },
  'eng.cohesion': { prompt: 'The weather was terrible. ___, we decided to stay home.', options: ['However', 'Therefore', 'For example', 'In addition'], answer: 1, explanation: '前后是因果关系，用 Therefore。' },
  'eng.opinion': { prompt: 'Which phrase introduces a concession?', options: ['Admittedly, ...', 'Firstly, ...', 'Because ...', 'Finally, ...'], answer: 0, explanation: 'Admittedly 表示承认对方观点，是让步。' },
}

Object.assign(extraChecks, {
  'eng.linking': { prompt: "Which phrase is most likely to be linked in natural speech?", options: ['an apple', 'a apple', 'the apple is', 'apple an'], answer: 0, explanation: '辅音结尾的 an 遇到元音开头的 apple，常连读为 /əˈnæpl/。' },
  'eng.stress': { prompt: "In “I didn't say HE stole the money”, what is being corrected?", options: ['who stole it', 'whether he said it', 'the amount of money', 'when it happened'], answer: 0, explanation: '重音落在 HE 上，强调“是他而不是别人”。' },
  'eng.gist': { prompt: 'You hear prices, opening hours and a discount. What is the gist?', options: ['A shop promotion', 'A job interview', 'A travel complaint', 'A cooking class'], answer: 0, explanation: '价格、营业时间和折扣共同指向商店促销。' },
  'eng.keyword': { prompt: "Which word best signals a restaurant booking?", options: ['reservation', 'platform', 'deadline', 'invoice'], answer: 0, explanation: 'reservation 是餐厅预订的典型场景词。' },
  'eng.numbers': { prompt: "Which pair differs mainly in stress?", options: ['fifteen / fifty', 'book / reserve', 'cheap / affordable', 'start / begin'], answer: 0, explanation: '-teen 重音在后，-ty 重音在前。' },
  'eng.paraphrase-listen': { prompt: "The speaker says “not too expensive”. Which option matches?", options: ['affordable', 'luxurious', 'unavailable', 'identical'], answer: 0, explanation: 'not too expensive 与 affordable 意思接近。' },
  'eng.signpost': { prompt: 'Which word signals a contrast?', options: ['However', 'Therefore', 'Because', 'Finally'], answer: 0, explanation: 'However 引出与前面相反的信息。' },
  'eng.attitude': { prompt: 'Which phrase most clearly signals a reservation?', options: ['To be honest, it is not quite what I expected.', 'I absolutely love it.', 'It is perfect.', 'I could not agree more.'], answer: 0, explanation: 'To be honest 常引出保留意见。' },
  'eng.smalltalk': { prompt: 'Which opener is most appropriate for small talk?', options: ["How's your week going?", 'What is your salary?', 'Why are you late?', 'Give me your address.'], answer: 0, explanation: '轻量、共同场景的问题更适合开启闲聊。' },
  'eng.followup': { prompt: 'Which reply keeps a conversation going?', options: ['Really? What happened next?', 'OK.', 'No comment.', 'Goodbye.'], answer: 0, explanation: '追问能表示在听，并让对方继续。' },
  'eng.support': { prompt: 'Which detail best supports “short daily review works”?', options: ['Ten minutes a day adds up to over an hour a week.', 'I like coffee.', 'The weather was cold.', 'My friend is a teacher.'], answer: 0, explanation: '具体数据直接支持观点。' },
  'eng.topic': { prompt: 'Which sentence works best as a topic sentence?', options: ['Short daily review beats one long weekly session.', 'For example, I reviewed ten words today.', 'I drank coffee at 7 a.m.', 'Finally, I went to bed.'], answer: 0, explanation: '主题句给出整段要证明的观点。' },
  'eng.cohesion': { prompt: 'The weather was terrible. ___, we stayed home.', options: ['Therefore', 'However', 'For example', 'In addition'], answer: 0, explanation: '因果关系用 Therefore。' },
  'eng.reference': { prompt: 'What does “This habit” refer to in “This habit explains the improvement”?', options: ['The habit mentioned just before', 'The reader', 'The teacher', 'The improvement itself'], answer: 0, explanation: 'This + 名词回指前文提到的习惯。' },
  'eng.register': { prompt: 'Which opening is most appropriate in a formal email?', options: ['I am writing to inquire about...', 'Hey, quick question!', 'Yo, what’s up?', 'Tell me now.'], answer: 0, explanation: '正式邮件避免俚语和过度口语化。' },
  'eng.closing': { prompt: 'Which closing includes a clear action and deadline?', options: ['Could you confirm by Friday?', 'Thanks.', 'Bye.', 'Maybe later.'], answer: 0, explanation: '明确行动和时间范围。' },
  'eng.claim': { prompt: 'Which sentence is a claim rather than a piece of evidence?', options: ['Remote work improves retention.', 'A 2024 survey found 23% lower turnover.', 'The sample included 400 employees.', 'The study was published in May.'], answer: 0, explanation: '主张是可被质疑的判断，其他选项是证据或事实。' },
  'eng.concession': { prompt: 'Which sentence concedes a point before arguing?', options: ['While remote work can weaken informal learning, structured mentoring can offset it.', 'Remote work is always perfect.', 'There is no downside.', 'Everyone agrees.'], answer: 0, explanation: 'While 从句先承认合理之处，再转折。' },
  'eng.summary': { prompt: 'What should a summary lead with?', options: ['The main finding or purpose', 'A long quotation', 'The author’s birthday', 'Every example'], answer: 0, explanation: '摘要先给主旨，再补方法或范围。' },
  'eng.paraphrase-skill': { prompt: 'Which is the best paraphrase of “The results suggest a strong link”?', options: ['The findings point to a close relationship.', 'The results suggest a strong link.', 'The link is strong.', 'Results, link, strong.'], answer: 0, explanation: '改写改变了句法和词性，同时保留原意。' },
  'eng.presentation': { prompt: 'Which phrase signposts the end of a presentation?', options: ['To sum up...', 'First...', 'Moving on...', 'For example...'], answer: 0, explanation: 'To sum up 用于总结。' },
  'eng.qa': { prompt: 'You did not hear a question clearly. What is the best response?', options: ['Could you clarify what you mean?', 'I have no idea.', 'That is not important.', 'Ask someone else.'], answer: 0, explanation: '先确认问题，再回答。' },
})

for (const module of english.modules) {
  for (const lesson of module.lessons) {
    for (const concept of lesson.concepts) {
      if (extraChecks[concept.id]) concept.check = extraChecks[concept.id]
    }
  }
}

export default english

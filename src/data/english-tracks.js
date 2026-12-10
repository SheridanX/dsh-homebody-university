/**
 * English track catalog and the comprehensive placement builder. A placement
 * spans listening, reading, grammar, writing, and speaking; the chosen track
 * supplies realistic reading/writing/speaking prompts.
 */
export const englishTracks = [
  { id: 'daily', name: '日常英语', blurb: '生活场景、闲聊、日常表达', tags: ['口语', '听力'] },
  { id: 'workplace', name: '职场英语', blurb: '会议、邮件、汇报与协作', tags: ['写作', '口语'] },
  { id: 'travel', name: '旅游英语', blurb: '机场、酒店、问路与应急', tags: ['听力', '口语'] },
  { id: 'exam', name: '考试英语', blurb: '阅读、听力、写作与应试策略', tags: ['阅读', '写作'] },
]

const prompts = {
  daily: {
    reading: {
      title: 'A slower morning',
      passage: 'Maya used to start every day by checking her phone. Last month she changed her routine. She now makes coffee, writes three things she is grateful for, and walks around the block before opening any messages. She says the first hour is calmer, and she makes fewer mistakes at work. She still checks her phone at breakfast, but only after her walk.',
      questions: [
        { prompt: 'What did Maya change?', options: ['Her job', 'Her morning routine', 'Her phone number', 'Her breakfast menu'], answer: 1, explanation: '第一段说她改变了 morning routine。' },
        { prompt: 'What is one result she notices?', options: ['She sleeps less', 'She makes fewer mistakes at work', 'She eats more breakfast', 'She walks to work'], answer: 1, explanation: '她说 makes fewer mistakes at work。' },
      ],
    },
    writing: { prompt: 'Write a short message to a friend inviting them to spend Saturday afternoon together. Say what you want to do and why. (40–60 words)', minWords: 40, keywords: ['Saturday', 'together', 'would', 'because'] },
    speaking: { prompt: 'Describe your ideal weekend in 30–40 seconds.', target: 'On my ideal weekend, I would ... because ...' },
  },
  workplace: {
    reading: {
      title: 'A clearer update',
      passage: 'Our team moved to a shorter weekly update this quarter. Instead of a long meeting, each person posts three lines: what they finished, what is blocked, and what they need from others. The change reduced meeting time by half and made blockers visible earlier. The main risk is that written updates can feel impersonal, so managers now add one short personal check-in each week.',
      questions: [
        { prompt: 'What are the three lines in the update?', options: ['Finished, blocked, needed', 'Plan, budget, risk', 'Name, role, holiday', 'Start, middle, end'], answer: 0, explanation: '第二句明确列出 finished, blocked, needed。' },
        { prompt: 'What risk does the passage mention?', options: ['Updates are too long', 'Written updates can feel impersonal', 'Meetings are too short', 'Managers forget to write'], answer: 1, explanation: 'The main risk is ... impersonal。' },
      ],
    },
    writing: { prompt: 'Write a short email to a colleague explaining that you need to move tomorrow\'s meeting to Friday afternoon. Give a reason and propose a time. (50–70 words)', minWords: 50, keywords: ['meeting', 'Friday', 'afternoon', 'reschedule', 'sorry'] },
    speaking: { prompt: 'Give a 40-second project update: what you finished, what is in progress, and one blocker.', target: 'So far I have finished ... I am currently ... The main blocker is ...' },
  },
  travel: {
    reading: {
      title: 'A city pass',
      passage: 'The city pass costs 30 euros and covers buses, trams, and the metro for 72 hours. It also gives a small discount at several museums, but not at the national gallery. You can buy it at the airport information desk or at the central station. Keep the card clean: inspectors charge a fixed fine if the magnetic strip cannot be read.',
      questions: [
        { prompt: 'What is NOT included in the city pass?', options: ['Buses', 'Trams', 'The national gallery entry', 'The metro'], answer: 2, explanation: '有博物馆折扣，但 national gallery 不包含。' },
        { prompt: 'Where can you buy the pass?', options: ['Only online', 'At the airport or central station', 'At the national gallery', 'On the tram'], answer: 1, explanation: 'At the airport information desk or at the central station。' },
      ],
    },
    writing: { prompt: 'Write a message to a hotel asking whether they can store your luggage after check-out and what time the airport shuttle leaves. (40–60 words)', minWords: 40, keywords: ['hotel', 'luggage', 'check-out', 'shuttle', 'time'] },
    speaking: { prompt: 'Ask a stranger for directions to the train station, then repeat the answer to confirm.', target: 'Excuse me, could you tell me how to get to ...? So, I should ... Is that right?' },
  },
  exam: {
    reading: {
      title: 'The value of retrieval',
      passage: 'Students often reread notes because it feels productive. However, research on retrieval practice suggests that trying to recall information without looking is more effective. In one experiment, students who tested themselves remembered about 30 percent more after a week than students who only reread. The effect is strongest when feedback follows the attempt, so learners can correct errors before they become habits.',
      questions: [
        { prompt: 'What does the passage recommend?', options: ['Rereading notes', 'Testing yourself', 'Studying longer', 'Avoiding feedback'], answer: 1, explanation: 'retrieval practice / testing yourself。' },
        { prompt: 'When is the effect strongest?', options: ['When feedback follows the attempt', 'When you never check answers', 'When you read aloud', 'When you study once'], answer: 0, explanation: 'The effect is strongest when feedback follows the attempt。' },
      ],
    },
    writing: { prompt: 'Summarise the passage in 2–3 sentences and state one implication for your own study. (50–70 words)', minWords: 50, keywords: ['retrieval', 'feedback', 'remember', 'study'] },
    speaking: { prompt: 'Describe a study habit that works for you and explain why. (40 seconds)', target: 'One habit that helps me is ... because ...' },
  },
}

export function buildEnglishPlacement(trackIds = []) {
  const primary = trackIds[0] && prompts[trackIds[0]] ? trackIds[0] : 'daily'
  const selected = trackIds.length ? trackIds : ['daily']
  const data = prompts[primary]
  return [
    {
      id: 'en-grammar-1', section: 'grammar', type: 'mcq', concept: '条件句', difficulty: 3,
      prompt: 'If I ___ more time, I would join the course.', options: ['have', 'had', 'will have', 'am having'], answer: 1,
      explanation: '与现在事实相反的假设使用 If + 过去式，主句 would + 动词原形。',
    },
    {
      id: 'en-grammar-2', section: 'grammar', type: 'mcq', concept: '现在完成时', difficulty: 2,
      prompt: 'She ___ in Shanghai since 2021.', options: ['lives', 'lived', 'has lived', 'is living'], answer: 2,
      explanation: 'since 2021 表示从过去持续到现在，用现在完成时。',
    },
    {
      id: 'en-listening-1', section: 'listening', type: 'listening', concept: '听力细节', difficulty: 2,
      prompt: 'Listen and choose the correct platform.',
      audioScript: 'Good morning. The 9:15 train to Bristol is delayed by twenty minutes. Passengers should wait on platform four. We apologise for the inconvenience.',
      options: ['Platform 2', 'Platform 4', 'Platform 9', 'Platform 15'], answer: 1,
      explanation: '广播说 platform four。',
    },
    {
      id: 'en-listening-2', section: 'listening', type: 'listening', concept: '听力推断', difficulty: 3,
      prompt: 'Why is the speaker calling?',
      audioScript: 'Hi, I have an appointment with Dr Lee on Thursday at three, but something has come up. Could I move it to Friday morning?',
      options: ['To cancel a course', 'To reschedule an appointment', 'To book a hotel', 'To ask for a refund'], answer: 1,
      explanation: 'Could I move it to Friday morning 表示改约。',
    },
    ...data.reading.questions.map((question, index) => ({
      id: 'en-reading-' + (index + 1), section: 'reading', type: 'reading', concept: '阅读理解', difficulty: 3,
      passageTitle: data.reading.title, passage: data.reading.passage, ...question,
    })),
    {
      id: 'en-writing-1', section: 'writing', type: 'writing', concept: '书面表达', difficulty: 3,
      prompt: data.writing.prompt, minWords: data.writing.minWords, keywords: data.writing.keywords,
      explanation: '评分关注：字数、任务要点、连接词和语法准确度。',
    },
    {
      id: 'en-speaking-1', section: 'speaking', type: 'speaking', concept: '口语表达', difficulty: 3,
      prompt: data.speaking.prompt, target: data.speaking.target,
      explanation: '朗读/表达后按流利度、发音和完成度自评。',
    },
    ...(selected.length > 1 ? [{
      id: 'en-track-note', section: 'reading', type: 'note', prompt: '本次选择：' + selected.map(id => englishTracks.find(track => track.id === id)?.name).filter(Boolean).join(' / ') + '。课程会混合这些方向；测评以第一方向 ' + (englishTracks.find(track => track.id === primary)?.name || '日常英语') + ' 的场景为主。',
    }] : []),
  ]
}

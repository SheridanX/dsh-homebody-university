const zh = {
  panel: '家里蹲大学', today: '今日学习', catalog: '课程目录', calendar: '学习日历', profile: '学习档案', books: '书籍资料', settings: '设置',
  newPlan: '新建学习计划', search: '搜索课程、知识点', searchHint: '搜索课程、知识点或书籍', student: '学生', switchStudent: '切换学生',
  streak: '连续学习', minutes: '累计时长', mastery: '平均掌握度', average: '测验均分', continue: '继续学习', start: '开始学习',
  noPlan: '还没有学习计划', noPlanBody: '先做一次简短的水平测评，我们会根据结果生成适合你的课程。', startAssessment: '开始水平测评',
  todayTask: '今日任务', week: '近 7 天', weak: '需要加强', recent: '最近学习', courses: '我的课程', addStudent: '添加学生',
  emptyCourse: '暂无课程', emptyCourseBody: '从课程目录或新建学习计划开始。', completed: '已完成', inProgress: '进行中', locked: '待解锁',
  save: '保存', cancel: '取消', close: '关闭', delete: '删除', confirm: '确定', next: '下一步', back: '上一步', finish: '生成课程',
  level: '水平', duration: '时长', questions: '题', submit: '提交作业', retry: '重新作答', nextLesson: '下一课', review: '查看解析',
  score: '得分', pass: '已掌握', fail: '还需加强', remediation: '强化练习', allDone: '全部完成', schedule: '学习安排',
  export: '导出备份', import: '导入备份', danger: '危险操作', reset: '清空数据', demo: '示例档案', demoBody: '这是一个示例学生，用来展示完整的学习流程。你可以直接体验，也可以创建自己的档案。',
  createMine: '创建我的档案', upload: '上传书籍', uploadHint: '支持 TXT、Markdown、DOCX、EPUB；PDF 暂不支持自动提取。',
  bookLibrary: '书籍资料', fromBook: '用这本书建课', chapters: '章节', chars: '字', removeDemo: '删除示例档案',
  minuteUnit: '分钟', todayEmpty: '今天没有安排课程', todayEmptyBody: '可以查看日历，或创建一个新的学习计划。', openCalendar: '查看日历',
  memory: '学习记忆', memoryBody: '每次课程、答案和评估都会保存在本地数据库中，复习时直接调取，不需要重新生成。',
  thisWeek: '本周', all: '全部', filter: '筛选', progress: '进度', viewAll: '查看全部', noResults: '没有找到相关内容',
  goal: '学习目标', notes: '学习备注', totalCourses: '课程', totalLessons: '课时', storage: '存储方式', hostMode: '本地数据库', localMode: '浏览器数据库',
  importHint: '选择之前导出的 JSON 备份文件。', confirmReset: '确定清空所有学习数据吗？此操作不可撤销。', confirmDelete: '确定删除吗？',
  assessment: '水平测评', assessmentBody: '用 8 道题了解当前水平，题目不会影响成绩。', chooseSubject: '选择学科', chooseLevel: '选择起始水平',
  webOutline: '网络大纲', webOutlineBody: '正在从公开网络资料中寻找适合本水平的参考大纲。', sources: '参考资料', noSources: '本次使用内置大纲。',
  scheduleDays: '每周学习日', startDate: '开始日期', sessionMinutes: '每次时长', generate: '生成学习计划', creating: '正在生成…',
  listening: '听力练习', speaking: '口语练习', play: '播放', stop: '停止', showScript: '显示原文', hideScript: '隐藏原文', record: '开始录音', stopRecord: '停止录音',
  transcript: '识别结果', unsupported: '当前环境不支持语音识别', unsupportedBody: '浏览器或桌面壳没有可用的语音识别服务。你仍然可以录音回放、对照目标句自评；自动评分暂不可用。',
  selfCheck: '自评检查', pronunciation: '发音清楚', fluency: '表达连贯', target: '目标表达', tips: '练习提示', vocabulary: '关键词汇', keyPoints: '本课要点'
}
const en = {
  panel: 'Homebody University', today: 'Today', catalog: 'Catalog', calendar: 'Calendar', profile: 'Profile', books: 'Library', settings: 'Settings',
  newPlan: 'New study plan', search: 'Search courses and concepts', searchHint: 'Search courses, concepts, or books', student: 'Student', switchStudent: 'Switch student',
  streak: 'Day streak', minutes: 'Total time', mastery: 'Mastery', average: 'Quiz average', continue: 'Continue', start: 'Start',
  noPlan: 'No study plan yet', noPlanBody: 'Take a short placement check and we will build a course that fits you.', startAssessment: 'Start placement',
  todayTask: 'Today', week: 'Last 7 days', weak: 'Needs work', recent: 'Recent', courses: 'My courses', addStudent: 'Add student',
  emptyCourse: 'No courses', emptyCourseBody: 'Start from the catalog or a new plan.', completed: 'Completed', inProgress: 'In progress', locked: 'Locked',
  save: 'Save', cancel: 'Cancel', close: 'Close', delete: 'Delete', confirm: 'Confirm', next: 'Next', back: 'Back', finish: 'Create course',
  level: 'Level', duration: 'Duration', questions: 'questions', submit: 'Submit', retry: 'Try again', nextLesson: 'Next lesson', review: 'Review',
  score: 'Score', pass: 'Mastered', fail: 'Needs work', remediation: 'Reinforcement', allDone: 'All done', schedule: 'Schedule',
  export: 'Export backup', import: 'Import backup', danger: 'Danger zone', reset: 'Erase data', demo: 'Sample profile', demoBody: 'This sample student shows the complete flow. Try it, or create your own profile.',
  createMine: 'Create my profile', upload: 'Upload a book', uploadHint: 'TXT, Markdown, DOCX, and EPUB are supported. PDF extraction is not available yet.',
  bookLibrary: 'Library', fromBook: 'Build a course from this book', chapters: 'chapters', chars: 'characters', removeDemo: 'Remove sample',
  minuteUnit: 'min', todayEmpty: 'Nothing scheduled today', todayEmptyBody: 'Open the calendar or create a new study plan.', openCalendar: 'Open calendar',
  memory: 'Learning memory', memoryBody: 'Every lesson, answer, and assessment is saved locally, so review reads the database instead of regenerating content.',
  thisWeek: 'This week', all: 'All', filter: 'Filter', progress: 'Progress', viewAll: 'View all', noResults: 'Nothing found',
  goal: 'Goal', notes: 'Notes', totalCourses: 'courses', totalLessons: 'lessons', storage: 'Storage', hostMode: 'Local database', localMode: 'Browser database',
  importHint: 'Choose a JSON backup exported earlier.', confirmReset: 'Erase all learning data? This cannot be undone.', confirmDelete: 'Delete this item?',
  assessment: 'Placement', assessmentBody: 'Eight questions help us estimate your level. They are not graded.', chooseSubject: 'Choose a subject', chooseLevel: 'Starting level',
  webOutline: 'Web outline', webOutlineBody: 'Looking for public reference material that fits this level.', sources: 'References', noSources: 'Using the built-in outline.',
  scheduleDays: 'Study days', startDate: 'Start date', sessionMinutes: 'Session length', generate: 'Create plan', creating: 'Creating…',
  listening: 'Listening', speaking: 'Speaking', play: 'Play', stop: 'Stop', showScript: 'Show transcript', hideScript: 'Hide transcript', record: 'Record', stopRecord: 'Stop recording',
  transcript: 'Transcript', unsupported: 'Speech recognition unavailable', unsupportedBody: 'This browser or desktop shell has no speech recognition service. You can still record, play back, and self-check; automatic scoring is unavailable.',
  selfCheck: 'Self-check', pronunciation: 'Clear pronunciation', fluency: 'Fluent delivery', target: 'Target', tips: 'Tips', vocabulary: 'Vocabulary', keyPoints: 'Key points'
}

export { zh, en }
export const dictionaries = { zh, en }
export function makeT(lang) {
  const dict = dictionaries[lang] || dictionaries.zh
  return (key) => dict[key] || dictionaries.zh[key] || key
}

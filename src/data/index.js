import { english } from './english.js'
import { math } from './math.js'
import { programming } from './programming.js'
import { physics, chemistry, biology } from './sciences.js'
import { chinese, history, geography } from './humanities.js'
import { englishTracks, buildEnglishPlacement } from './english-tracks.js'
import { cModules, cppModules, cPlacement, cppPlacement } from './programming-tracks.js'

// Only these three subjects are exposed in the current product surface. The
// others remain in the data package so saved courses still resolve, but the
// planner refuses to create new ones.
const ENABLED_IDS = new Set(['english', 'math', 'programming'])

english.tracks = englishTracks
english.buildPlacement = buildEnglishPlacement
english.modules = english.modules.map(module => ({
  ...module,
  tracks: module.id === 'eng-daily' ? ['daily', 'travel']
    : module.id === 'eng-past' ? ['daily', 'exam']
      : module.id === 'eng-writing' || module.id === 'eng-academic' ? ['workplace', 'exam']
        : undefined,
}))

programming.tracks = [
  { id: 'python', name: 'Python', blurb: '语法、数据结构和项目实战', tags: ['入门友好', '应用广'] },
  { id: 'c', name: 'C', blurb: '指针、内存和系统级基础', tags: ['底层', '严谨'] },
  { id: 'cpp', name: 'C++', blurb: '对象、STL 与资源管理', tags: ['高性能', '工程化'] },
]
programming.modules = [
  ...programming.modules.map(module => ({ ...module, track: 'python' })),
  ...cModules,
  ...cppModules,
]
programming.placementByTrack = { python: programming.placement, c: cPlacement, cpp: cppPlacement }

math.tracks = [
  { id: 'algebra', name: '代数与方程', blurb: '数与式、方程和运算', tags: ['基础'] },
  { id: 'functions', name: '函数与图像', blurb: '一次函数、二次函数和变换', tags: ['图像'] },
  { id: 'geometry', name: '几何', blurb: '三角形、圆和相似', tags: ['证明'] },
  { id: 'probability', name: '概率与统计', blurb: '数据、概率和期望', tags: ['应用'] },
]
math.modules = math.modules.map(module => ({
  ...module,
  track: module.id === 'math-number' ? 'algebra' : module.id === 'math-function' ? 'functions' : module.id === 'math-geometry' ? 'geometry' : 'probability',
}))
math.placementByTrack = {
  algebra: math.placement.slice(0, 4),
  functions: [math.placement[3], math.placement[4], math.placement[1], math.placement[2]],
  geometry: [math.placement[1], math.placement[2], math.placement[4], math.placement[0]],
  probability: [math.placement[5], math.placement[0], math.placement[1], math.placement[3]],
}

for (const subject of [english, programming, math]) subject.enabled = true
for (const subject of [physics, chemistry, chinese, biology, history, geography]) subject.enabled = false

export const SUBJECTS = [english, math, programming, physics, chemistry, chinese, biology, history, geography]
export const ENABLED_SUBJECTS = SUBJECTS.filter(subject => ENABLED_IDS.has(subject.id))
export const SUBJECT_MAP = Object.fromEntries(SUBJECTS.map(subject => [subject.id, subject]))

export default SUBJECTS

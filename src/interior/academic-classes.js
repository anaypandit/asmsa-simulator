// Public teaching spaces only. No personal names or timetable data.
// The room pairings here can be checked against the 2026 master schedule.
// Instructors' workspaces, labs and regular classrooms are not necessarily
// interchangeable. The schedule alone cannot assign individual desks.
const schedule = {
  'a1-ceramics-0': ['2104', 'ceramics 3d art design portfolio'],
  'a1-writing': ['2105A', 'creative writing philosophy literature world history humanities'],
  'a1-meeting-3': ['2105B', 'ceramics three dimensional art design sculpture portfolio'],
  'a2-class': ['2203', 'chemistry society chemical science engineering'],
  bay: ['2207', 'science biology ecology biostatistics'],
  'a3-language-0': ['2301', 'global languages spanish'],
  'a3-art': ['2302', 'drawing painting visual arts 2d art design studio former composition lab a'],
  'a3-french': ['2303', 'global languages french'],
  'a3-drawing': ['2306', 'drawing painting visual arts 2d art design studio former composition lab b'],
  'a3-japanese': ['2307', 'global languages japanese i ii iii 1 2 3 日本語'],
  'a3-classroom-3': ['2308', 'english humanities sophomore'],
  'a3-classroom-1': ['2309', 'american studies us history government politics economics world religions'],
  'a4-circuits': ['2401', 'physical concepts electrical engineering physics circuits'],
  'a4-classroom-7': ['2402', 'college physics'],
  'a4-physics-5': ['2403', 'physical science engineering physics steel ball projectile motion bench'],
  'a4-life': ['2407', 'biology microbiology physiology anatomy life science'],
  'a4-classroom-0': ['2408', 'chemistry society chemical engineering'],
  'a4-classroom-9': ['2411', 'oceanography chemistry'],
  'a5-math-5': ['2502', 'calculus trigonometry cauchy room'],
  'a5-math-9': ['2503', 'precalculus trigonometry college algebra fisher room'],
  'a5-stats': ['2504', 'statistics smartboard connor room'],
  'a5-math-7': [
    '2506',
    'bridge to college algebra calculus 3 sophie germain room paper skies folded birds origami',
  ],
  'a5-math-1': ['2521', 'calculus precalculus college algebra discrete math hilbert room'],
}

// Use these older numbers for lookup without implying that the
// teaching schedule still assigns a course to the room.
const diagram = {
  'a2-chemistry-6': ['2202', 'general chemistry'],
  'a2-chemistry-8': ['2204', 'chemistry lab'],
  'a2-chemistry-7': ['2205', 'advanced chemistry'],
  'a2-biology-0': ['2209', 'biology lab'],
  'a2-biology-1': ['2210', 'biology lab life sciences'],
  'a4-physics-6': ['2405', 'physics lab'],
  'a4-geology-1': ['2406', 'geology lab'],
  'a4-engineering-3': ['2409', 'engineering physics lab'],
  'a4-optics': ['2410', 'optics lab'],
  'a5-computer-8': ['2505', 'math computer lab boole'],
  'a5-meeting-6': ['2510', 'mathematics conference meeting roebuck'],
}

export function identifyClassrooms(floor) {
  for (const r of floor.rooms) {
    const row = schedule[r.id] || diagram[r.id]
    if (!row) continue
    const [code, subjects] = row
    const era = schedule[r.id] ? 'Fall 2026' : '2024 diagram'
    r.classCode = code
    r.classSource = era
    // Some science entries in the schedule use AA, others use AB.
    r.keywords =
      'room ' +
      code +
      ' ab ab' +
      code +
      (['2', '4'].includes(floor.label) ? ' aa aa' + code : '') +
      ' ' +
      subjects
  }
}

// Keep old bookmarks usable when a schematic room was superseded. An
// old link resolves to the current subject or to the nearest shared area.
export const previousRooms = new Map([
  ['a1-art-1', 'a3-art'],
  ['central-study2', 'a2-lounge-9'],
  ['a2-study-4', 'a2-lounge-9'],
  ['a2-biology-2', 'a2-biology-1'],
  ['a2-meeting-5', 'a2-class'],
  ['central-study3', 'lift3'],
  ['east-wash3', 'west-wash3'],
  ['east-office3', 'lift3'],
  ['a3-classroom-2', 'a3-classroom-1'],
  ['a3-language-5', 'a3-french'],
  ['a3-classroom-6', 'a3-classroom-3'],
  ['a3-classroom-7', 'a3-classroom-3'],
  ['a3-classroom-8', 'a3-drawing'],
  ['a3-drama-9', 'a3-french'],
  ['central-study4', 'lift4'],
  ['east-office4', 'a4-office-8'],
  ['a4-meeting-2', 'a4-classroom-7'],
  ['a4-study-4', 'lift4'],
  ['central-study5', 'lift5'],
  ['east-office5', 'a5-office-0'],
  ['a5-meeting-3', 'a5-meeting-6'],
  ['a5-lounge-4', 'lift5'],
])

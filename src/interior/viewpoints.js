import { buildingById } from './catalog.js'
import { photoPoint } from '../viewpoints.js'
import { visit } from './visit.js'

// Indoor frames use local floor coordinates. Focal length, station point
// and principal point are visual estimates. Dates marked Uploaded refer
// to publication. Two Selig references have a camera date.
const media = 'https://www.asmsa.org/wp-content/uploads/'
const student = (suffix) => ({
  building: 'student-center',
  credit: 'Timothy Hursley via ASMSA',
  date: 'Uploaded Feb 2019',
  url: media + '2019/02/TH140519_PSW_ASMSA_P' + suffix + '_EDIT.jpg',
})
const builder = 'https://eastharding.com/wp-content/uploads/2022/'

export const indoorViews = [
  {
    ...student('0662'),
    code: 'dining',
    afternoon: true,
    title: 'Dolphin Bay Café',
    room: 'cafe',
    text: 'The tall glass wall faces the residence court. Look up at the timber ceiling, steel beams and pendant lights.',
    pose: [-24.51, 1.596, -4.708, -1.256, -0.001, 0],
    lens: [600, 400, 353, 303, 243],
  },
  {
    ...student('0383'),
    code: 'cafe',
    afternoon: true,
    title: 'Above the dining tables',
    room: 'cafe',
    text: 'From the courtyard end of the café, the library windows frame a view of the second floor above the lobby.',
    pose: [-37.5, 1.425, 5.82, 2.049, -0.006, 0],
    lens: [960, 640, 813.244, 380.215, 406.001],
  },
  {
    ...student('0496'),
    code: 'lobby',
    title: 'Student Center lobby',
    room: 'atrium',
    text: 'The open staircase rises beside a bed of smooth stones. Follow the curve of the light above the seating toward the café.',
    pose: [-10.394, 1.584, -4.333, -1.0107, -0.0043, 0.0003],
    lens: [750, 500, 499.54, 486.716, 266.284],
  },
  {
    ...student('0113'),
    code: 'library',
    title: 'Sugg Library',
    room: 'reading',
    text: 'The low stacks leave the views across the reading room open. The windows on the left overlook the café.',
    pose: [-19.219, 1.73, 5.173, 3.148, 0.0017, 0.0039],
    lens: [1040, 768, 412.617, 511.61, 416.319],
  },
  {
    ...student('0685'),
    code: 'lounge',
    title: 'Residence lounge',
    room: 'n1lounge',
    text: 'An end lounge looks out across the court. The model repeats this arrangement in both wings.',
    pose: [-77.483, 1.552, -18.951, 0.092, 0.0013, 0.0005],
    lens: [600, 400, 269, 329, 197],
  },
  {
    code: 'morris',
    title: 'Morris Rehearsal Studio',
    building: 'cic',
    room: 'rehearsal',
    credit: 'Mike Kemp via ASMSA',
    date: 'Uploaded Sep 2020',
    url: media + '2020/09/50061306098_6c0084a7c4_k.jpg',
    text: 'In the Creativity & Innovation Complex, music stands face a low conducting platform. The seats are set for a rehearsal.',
    pose: [-6.52, 1.618, 12.311, 4.732, -0.233, -0.002],
    lens: [880, 587.39, 433, 443, 292],
  },
  {
    code: 'chapel',
    setup: 'luncheon',
    title: 'Selig Auditorium',
    building: 'auditorium',
    room: 'balcony',
    also: ['nave'],
    credit: 'East Harding Construction',
    date: 'Uploaded Oct 2022',
    url: builder + '10/3-scaled.jpg',
    text: 'The dedication luncheon used nine round tables. Choose Walk here to go downstairs among them. A regular visit shows the hall arranged for a lecture.',
    pose: [0.121, 1.618, -5.397, -0.00112, -0.13546, -0.00149],
    lens: [480, 640, 402.431, 242.076, 322.802],
  },
  {
    code: 'union',
    title: 'Student Union',
    building: 'selig-hall',
    room: 'union',
    credit: 'Mike Kemp via ASMSA',
    date: 'Oct 2022',
    url: media + '2023/02/Selig-Hall-Student-Union.jpg',
    text: 'The lounge on Selig Hall’s lower level has two viewing areas. The screen graphics and upholstery are illustrative.',
    pose: [1.041, 1.623, 2.805, 1.581, -0.181, -0.003],
    lens: [880, 585, 682, 441, 273],
  },
  {
    code: 'selig',
    title: 'Selig Hall corridor',
    building: 'selig-hall',
    room: 'selig-2',
    also: ['hall-2'],
    credit: 'East Harding Construction',
    date: 'Uploaded Aug 2022',
    url: builder + '08/3-2-scaled.jpeg',
    text: 'Dark borders trace the terrazzo floor between the gray door frames. Room spacing and labels are approximate.',
    pose: [14.537, 1.637, 0.168, -1.563, -0.036, -0.001],
    lens: [853, 640, 741, 428, 297],
  },
  {
    code: 'suite',
    title: 'Selig Hall single',
    building: 'selig-hall',
    room: 'h2n7',
    credit: 'Aaron Brewer via ASMSA',
    date: 'Aug 2022',
    url: media + '2023/02/Selig-Hall-Student-Room.jpg',
    text: 'A representative single room with a raised bed, storage and a desk. The furnishings and position are illustrative.',
    pose: [14.869, 1.404, -1.291, 2.728, -0.169, 0.002],
    lens: [880, 587, 503, 448, 287],
  },
  {
    code: 'life',
    title: 'Life sciences',
    building: 'academic-building',
    room: 'a2-biology-1',
    credit: 'ASMSA',
    date: 'Uploaded Mar 2022',
    url: 'https://www.asmsa.org/wp-content/uploads/2022/03/microbiology22.jpg',
    text: 'Microscopes sit on black worktops beside glass-fronted cabinets. The room location and arrangement are approximate.',
    pose: [-10.109, 1.564, -2.66, -1.936, -0.025, -0.005],
    lens: [880, 628.203, 645, 440, 314],
  },
  {
    code: 'elements',
    title: 'Advanced chemistry',
    building: 'academic-building',
    room: 'a2-chemistry-7',
    credit: 'ASMSA',
    date: 'Uploaded May 2024',
    url: 'https://www.asmsa.org/wp-content/uploads/2024/05/chemistry-olympiad.jpg',
    text: 'Look for the periodic table beside the wood cabinets. The chart was drawn for the simulator. The exact classroom is uncertain.',
    pose: [8.304, 1.668, 2.687, -1.954389, 0.011, 0.006],
    lens: [880, 628.633, 1276, 440, 314],
  },
  {
    code: 'landing',
    title: 'Oaklawn landing',
    building: 'cic',
    room: 'west-lobby',
    credit: 'ASMSA',
    date: 'Uploaded Dec 2022',
    url: 'https://www.asmsa.org/wp-content/uploads/2022/12/2022-robotics-team.jpg',
    text: 'The glass stair leads up to the Oaklawn Foundation Community Center. Look for the round ceiling accent above the screened railing.',
    pose: [-13.843, -0.064, -7.348, 1.563, 0.199, -0.004],
    lens: [694, 496, 584, 345, 247],
  },
  {
    code: 'serving',
    title: 'Café serving line',
    building: 'student-center',
    room: 'n1rear',
    credit: 'Timothy Hursley',
    date: 'Architect’s gallery',
    url: 'https://www.polkstanleywilcox.com/wp-content/uploads/2012/03/TH140519_PSW_ASMSA_P0540_edited.jpg',
    text: 'Blue and green bowls sit beside the salad bar. The metal hood and the serving counters face the island. The equipment layout is approximate.',
    pose: [-20.409, 1.612, -6.694, 2.608, -0.001, -0.002],
    lens: [900, 600, 703.445, 450, 260],
  },
  {
    code: 'twin',
    title: 'Student Center twin',
    building: 'student-center',
    room: 's3ei1a',
    credit: 'ASMSA',
    date: 'Uploaded Feb 2019',
    url: media + '2019/02/23682445468_ba1fed6ffc_k.jpg',
    text: 'A lofted bed, open shelves and a writing desk share the window wall. The furniture follows a school photo. The room location and décor are illustrative.',
    pose: [-41.165, 1.652, 15.143, 3.113, 0.001, -0.008],
    lens: [900, 600.73, 602, 455, 321],
  },
].map((shot) => ({ light: 'Day', ...shot }))

// The bid set shows the design, not a record of the completed building.
// The two sheets follow reading order, left to right and top to bottom.
export const designViews = [
  {
    code: 'wellness-entry',
    title: 'Wellness lobby',
    room: 'welcome',
    text: 'Look past the curved seating toward the gym. ASMSA broke ground in December 2026. The view follows the proposed design.',
    lens: [794, 446, 295, 397, 223],
    pose: [25.35691, 1.595, 27.0903, 2.68833, 0, 0],
  },
  {
    code: 'wellness-studios',
    title: 'Facing the studios',
    room: 'welcome',
    text: 'High windows light the lobby above the studio entrance. The seating arrangement follows the furniture plan.',
    lens: [793, 446, 326, 397, 228],
    pose: [23.44193, 1.61, 13.83133, -0.35067, 0, 0],
  },
  {
    code: 'wellness-esports',
    title: 'Esports lab',
    room: 'esports',
    text: 'The design shows rows of stations and a shared table. The wall graphics are original illustrations.',
    lens: [792, 446, 345, 396, 223],
    pose: [30.9858, 1.576, 24.54958, 2.02633, 0.012, 0],
  },
  {
    code: 'wellness-gym',
    title: 'Cardio and strength',
    room: 'gym',
    text: 'Look across the equipment to the mirror wall. The stations follow the exercise plan, with approximate machine shapes.',
    lens: [792, 446, 269, 396, 224],
    pose: [28.57871, 1.567, 0.72677, 0.6181, 0, 0],
  },
  {
    code: 'wellness-west',
    title: 'West studio',
    room: 'studio-2',
    text: 'The mirror faces the overhead door. Above it, eight panes bring daylight in from the other side of the room.',
    lens: [792, 446, 264, 396, 223],
    pose: [3.24308, 1.555, 15.42291, 0.516, 0, 0],
  },
  {
    code: 'wellness-east',
    title: 'Through both studios',
    room: 'studio-2',
    also: ['studio-1'],
    text: 'Look across the open partition from the west studio. The yellow wall and three mirror panels are in the east studio.',
    lens: [792, 446, 287, 396, 223],
    pose: [1.45999, 1.559, 25.62184, 2.3001, 0, 0],
  },
  {
    code: 'wellness-green',
    title: 'Green mosaic',
    room: 'wash-north',
    text: 'The mirror wall uses a band of green hexagons. The tile pattern is illustrative.',
    lens: [794, 446, 289, 397, 223],
    pose: [36.83515, 1.558, 8.22435, 1.9088, 0, 0],
  },
  {
    code: 'wellness-amber',
    title: 'Amber mosaic',
    room: 'wash-south',
    text: 'The second washroom repeats the double basin with a gold tile finish. The exact mix of tiles is approximate.',
    lens: [794, 446, 293, 397, 223],
    pose: [36.84735, 1.558, 13.12955, 1.2608, 0, 0],
  },
].map((view, i) => ({
  ...view,
  design: true,
  building: 'wellness',
  light: 'Cloudy',
  credit: 'Domain Architecture · A9.0' + (i < 4 ? 2 : 3),
  date: 'Aug 2026',
  url: media + '2026/10/Construction-Documents_ASMSA_Alumni-Hall_Bid-Set.pdf#page=' + (i < 4 ? 48 : 49),
}))

export const roomViews = [...indoorViews, ...designViews]

export function frameForRoom(building, room) {
  return roomViews.find(
    (shot) => shot.building === building && (shot.room === room || shot.also?.includes(room)),
  )
}

export function photoPlace(shot, previous) {
  const a = visit(buildingById(shot.building), shot.room, previous, null, photoPoint(shot), shot.setup)
  a.eyeMode = true
  return a
}

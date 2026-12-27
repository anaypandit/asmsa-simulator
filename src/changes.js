import { shopDesign } from './woodshop.js'
import { valley, datum } from './elevation.js'
import { lotBoundary, lotPoint, walks } from './little-pine.js'
import { fieldOutline } from './field.js'
import { facets } from './roofs.js'

// Annotations never become walking destinations, obstacles or routes.
// Footprints use the sheet registrations in docs/SOURCES.md.
// Coordinates retain working precision for alignment, not survey accuracy.
const update = 'https://www.asmsa.org/news/asmsa-breaks-ground-on-new-wellness-facility/'
const contract =
  'https://arkleg.state.ar.us/Home/FTPDocument?path=%2FAssembly%2FMeeting+Attachments%2F000%2F27977%2FExhibit+F.12+-+ALC+Review+Subcommittee+Report+-+August+21%2C+2026.pdf#page=8'
const plan =
  'https://www.asmsa.org/wp-content/uploads/2026/10/Construction-Documents_ASMSA_Alumni-Hall_Bid-Set.pdf#page=11'
const relocation = 'https://www.asmsa.org/wp-content/uploads/2026/10/Addendum-2-ASMSA-FB-27002.pdf'
const parking =
  'https://www.arkleg.state.ar.us/Home/FTPDocument?path=%2FAssembly%2FMeeting+Attachments%2F024%2F27836%2FN.8.+Report+-+Contracts+with+No+Material+Change+Report.pdf#page=2'
const littlePine =
  'https://ualr.edu/procurement/wp-content/uploads/sites/238/2025/06/ASMSA-FB-25-005-LittlePine_QuestionsAnswers-06.06.2025.pdf'
export const projects = [
  {
    code: 'wellness',
    interior: 'wellness',
    name: 'Wellness Center',
    preview: plan.replace('#page=11', '#page=34'),
    previewLabel: 'Elevations',
    description: 'The proposed building has two low wings and a raised entry with a sloping metal roof.',
    plan,
    floor: 721.75,
    outline: [
      [-249.13, 4.8],
      [-244.69, -6.93],
      [-238.86, -4.66],
      [-238.39, -5.83],
      [-220.75, 0.87],
      [-220.23, 9.45],
      [-223.6, 9.7],
      [-223.33, 14.23],
      [-219.75, 15.62],
      [-224.09, 27.01],
      [-227.46, 25.7],
      [-232.4, 38.24],
      [-235.69, 36.91],
      [-236.33, 38.51],
      [-241.59, 36.5],
      [-240.96, 34.9],
      [-244.14, 33.72],
      [-237.07, 15.25],
      [-237.55, 9.35],
    ],
    status: 'Ground broken',
    source: update,
    credit: 'ASMSA',
    before: 'The bid calls for moving the greenhouse. Its new location is unconfirmed.',
    x: -233.34,
    z: 13.87,
    yaw: -1.42,
    pitch: 0.54,
    d: 52,
    w: 16,
    r: 25,
    text: 'ASMSA broke ground on Dec. 10, 2026. The school expects to finish the 7,200 sq ft center in mid-2028.',
  },
  {
    code: 'field',
    name: 'New Charter Field',
    status: 'Ground broken',
    source: update,
    credit: 'ASMSA',
    plan: 'https://www.asmsa.org/wp-content/uploads/2025/11/2033-Facilities-Plan-Booklet.pdf#page=17',
    planLabel: 'Concept',
    concept: true,
    outline: fieldOutline,
    x: -321.14,
    z: 10.49,
    text: 'ASMSA’s 2025 concept shows 118,122 sq ft for topsoil and seed. The final field boundary is unverified.',
    before:
      'The earlier clearing lies uphill of the parking lot. The original Charter Field was farther downhill, at today’s Student Center and lot.',
  },
  {
    code: 'woodshop',
    interior: 'woodshop',
    name: 'Maintenance & Woodshop',
    plan,
    floor: shopDesign.floor,
    preview: 'https://www.asmsa.org/wp-content/uploads/2025/10/ASMSA-Color-3D-scaled-e1761934213941.jpg',
    previewLabel: 'School rendering',
    image: true,
    description:
      'The design shows a low gable and two roll-up doors. The preview also shows the proposed matching paint on the two older sheds.',
    before: 'The 2025 survey shows the slope beside the older shops before site work began.',
    fitWidth: 18.8,
    fitHeight: 8.17,
    outline: [
      [-198.57, 33.62],
      [-199.3, 21.37],
      [-168.83, 19.67],
      [-168.18, 31.91],
    ],
    status: 'Opening unverified',
    source: contract,
    inventory: 'https://www.asmsa.org/wp-content/uploads/2026/10/Master-Campus-Equipment-List.pdf#page=1',
    credit: 'State report',
    x: shopDesign.axis.x,
    z: shopDesign.axis.z,
    yaw: 0.518,
    pitch: 0.394,
    d: 35,
    w: 19,
    r: 9,
    text: 'ASMSA listed equipment here in October 2026. The state’s October construction target and December design contract date leave the opening unconfirmed.',
  },
  {
    code: 'little-pine',
    name: 'Little Pine parking',
    status: 'Reported near completion',
    source: parking,
    credit: 'State report',
    plan: littlePine + '#page=2',
    preview: littlePine + '#page=3',
    previewLabel: 'Grading plan',
    walks,
    planText:
      'The 2025 drawings show a sidewalk and crossing toward Pine Street. An alternate would omit the Little Pine sidewalk. The final route is unverified.',
    description:
      'The design shows a loop around two short rows with lights and chargers between them. The driveway faces Little Pine.',
    outline: lotBoundary.map(([u, v]) => lotPoint(u, v)),
    ...lotPoint(54, 53),
    yaw: -1.4455,
    pitch: 1.12,
    d: 66,
    w: 22,
    r: 20,
    text: 'The June 2025 design shows 33 spaces and two chargers. A 2026 report noted unfinished sidewalk work. The final layout is unverified.',
  },
  {
    code: 'hospital',
    interior: 'hospital-steps',
    name: 'Former St. Joseph’s Hospital',
    status: 'Legacy buildings',
    source: update,
    credit: 'ASMSA',
    x: 79,
    z: -19,
    yaw: -2.04,
    pitch: 0.88,
    d: 206,
    w: 40,
    r: 66,
    roof: 6,
    text: 'ASMSA vacated the city-owned hospital in May 2025. The school described demolition as a future step in December 2026.',
  },
  {
    code: 'greenhouse-option',
    name: 'Greenhouse relocation',
    status: 'Possible site',
    credit: 'ASMSA addendum',
    source: relocation + '#page=4',
    plan: relocation + '#page=18',
    planLabel: 'C301',
    x: -332.109,
    z: 26.158,
    yaw: -1.931,
    pitch: 0.945,
    d: 36,
    w: 8,
    r: 6,
    outline: [
      [-335.1, 31.61],
      [-338.27, 26.98],
      [-329.12, 20.71],
      [-325.95, 25.34],
    ],
    text: 'An October 2026 drawing suggests this site near the field. ASMSA has not confirmed the move in the sources reviewed.',
    before:
      'The greenhouse in the 2025 survey is at the future Wellness Center site. You can visit that version in Interiors.',
  },
].map((p, i) => {
  const y = p.y ?? (p.floor ? p.floor * (1200 / 3937) - datum : (p.roof ?? valley(p.x, p.z) + 1))
  // Keep three distinct levels of evidence visually and textually separate.
  const kind = p.concept ? 'Approximate planting area' : p.roof ? 'Modeled roofs' : 'Plan outline'
  const shapes = p.roof
    ? facets
        .filter((f) => f.group.startsWith('Former '))
        .map((f) => f.vertices.map(([x, h, z]) => ({ x, y: h - datum, z })))
    : [p.outline.map((point) => (Array.isArray(point) ? { x: point[0], y, z: point[1] } : point))]
  return { ...p, id: -2 - i, project: true, y, kind, shapes }
})

export function projectNotes(container) {
  for (const p of projects) {
    const line = document.createElement('p')
    const title = document.createElement('b'),
      source = document.createElement('a')
    title.textContent = p.name + ' · ' + p.status
    source.textContent = p.credit
    source.href = p.source
    source.target = '_blank'
    source.rel = 'noopener'
    line.id = 'note-' + p.code
    line.append(title, document.createElement('br'), p.kind + '. ' + p.text + ' ', source)
    if (p.plan) {
      const drawing = source.cloneNode()
      drawing.href = p.plan
      drawing.textContent = (p.planLabel ?? 'Site plan') + ' (PDF)'
      line.append(' · ', drawing)
    }
    if (p.inventory) {
      const inventory = source.cloneNode()
      inventory.href = p.inventory
      inventory.textContent = 'Equipment list (PDF)'
      line.append(' · ', inventory)
    }
    if (p.preview) {
      const drawing = source.cloneNode()
      drawing.href = p.preview
      drawing.textContent = p.previewLabel + (p.image ? '' : ' (PDF)')
      line.append(' ' + p.description + ' ', drawing)
    }
    if (p.planText) line.append(' ' + p.planText)
    if (p.before) line.append(' ' + p.before)
    container.append(line)
  }
}

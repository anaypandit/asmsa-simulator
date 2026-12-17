import { valley } from './elevation.js'

// Approximate centers of interest only. These are separate from the
// walking destinations, collision geometry and routes.
const update = 'https://www.asmsa.org/news/asmsa-breaks-ground-on-new-wellness-facility/'
const facilities = 'https://www.asmsa.org/about-us/facilities/'
const parking =
  'https://www.arkleg.state.ar.us/Home/FTPDocument?path=%2FAssembly%2FMeeting+Attachments%2F024%2F27836%2FN.8.+Report+-+Contracts+with+No+Material+Change+Report.pdf#page=2'
export const projects = [
  {
    name: 'Wellness Center',
    status: 'Ground broken',
    source: update,
    credit: 'ASMSA',
    x: -233,
    z: 8,
    yaw: -1.68,
    pitch: 0.91,
    d: 107,
    w: 21,
    r: 22,
    text: 'ASMSA broke ground on Dec. 10, 2026, beside the upper parking lot. The school expects completion in mid-2028.',
  },
  {
    name: 'New Charter Field',
    status: 'Ground broken',
    source: update,
    credit: 'ASMSA',
    x: -305,
    z: 13,
    yaw: -1.95,
    pitch: 1.02,
    d: 208,
    w: 52,
    r: 55,
    text: 'The new field is part of the same wellness project. The original Charter Field occupied the site of today’s Student Center and parking lot.',
  },
  {
    name: 'Maintenance & Woodshop',
    status: '2026 project',
    source: facilities,
    credit: 'Facilities plan',
    x: -180.05,
    z: 22.66,
    yaw: 0.44,
    pitch: 0.93,
    d: 85,
    w: 19,
    r: 9,
    text: 'The plan places a 4,000 sq ft building beside two existing shops. The survey predates construction. Its final appearance and opening are unverified.',
  },
  {
    name: 'Little Pine parking',
    status: 'Reported near completion',
    source: parking,
    credit: 'State report',
    x: -89.5,
    z: 122,
    yaw: -0.45,
    pitch: 1.16,
    d: 127,
    w: 20,
    r: 21,
    text: 'A 2026 state report describes remaining sidewalk work. The terrain shows the earlier tree cover. The finished layout is unverified.',
  },
  {
    name: 'Former St. Joseph’s Hospital',
    status: 'Legacy buildings',
    source: update,
    credit: 'ASMSA',
    x: 69,
    z: -26,
    yaw: -2.04,
    pitch: 0.88,
    d: 206,
    w: 39,
    r: 56,
    roof: 15,
    text: 'ASMSA returned this complex to the city in 2025. In December 2026 the school still described demolition as a future step.',
  },
].map((p, i) => ({ ...p, id: -2 - i, project: true, y: p.roof ?? valley(p.x, p.z) + 1 }))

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
    line.append(title, document.createElement('br'), p.text + ' ', source)
    container.append(line)
  }
}

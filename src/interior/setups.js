// A shared link must restore the same furniture, room boundaries and
// walking grid. Leave the normal layout intact in other open views.
export const roomLayouts = [
  {
    site: 'auditorium',
    id: 'luncheon',
    label: '2022 luncheon',
    normal: 'Audience seating',
    floor: 'chapel',
    rooms: ['nave', 'balcony', 'stage'],
  },
  {
    site: 'student-center',
    id: 'february',
    label: 'February 2025',
    normal: 'Everyday desk',
    floor: 'residence-1',
    rooms: ['s1front', 'atrium'],
  },
  {
    site: 'cic',
    id: 'ensemble',
    label: 'Wind rehearsal',
    normal: 'Open hall',
    floor: 'community',
    rooms: ['oaklawn-music', 'oaklawn', 'oaklawn-plaza'],
  },
]
export function roomLayout(building, setup) {
  return roomLayouts.find((item) => item.site === building && item.id === setup)
}

const separated = new WeakMap()
export function roomEdges(floor, setup) {
  if (setup !== 'ensemble' || floor.id !== 'community') return floor.parts
  if (!separated.has(floor)) {
    // Close the operable wall along the line on A110. The music end
    // remains accessible from the Morris lobby and the gallery.
    separated.set(
      floor,
      floor.parts.map((edge) =>
        edge.room.id === 'oaklawn' && edge.other?.id === 'oaklawn-music' ? { ...edge, doors: [] } : edge,
      ),
    )
  }
  return separated.get(floor)
}

// A shared link must restore the same furniture, room boundaries and
// walking grid. Leave the normal layout intact in other open views.
export const roomLayouts = [
  {
    site: 'academic-building',
    id: 'reception',
    label: 'Earlier desk',
    normal: 'Open lobby',
    floor: 'academic-1',
    rooms: ['entry', 'vestibule'],
  },
  {
    site: 'academic-building',
    id: 'paper',
    label: 'September 2021',
    normal: 'Regular class',
    floor: 'academic-5',
    rooms: ['a5-math-7'],
  },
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
// Walking to a neighboring room preserves the event for the return
// trip. Only label the rooms that actually change with that event.
export function roomLayout(building, setup, room) {
  return roomLayouts.find(
    (item) => item.site === building && item.id === setup && (!room || item.rooms.includes(room)),
  )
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

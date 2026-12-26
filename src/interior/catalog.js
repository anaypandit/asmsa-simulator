import { history } from './history.js'
import { wellness } from './wellness.js'
import { student } from './student.js'
import { academic } from './academic-plan.js'
import { cic } from './cic-plan.js'
import { administration } from './admin-plan.js'
import { auditorium } from './court.js'
import { seligHall } from './selig-plan.js'
import { workshops } from './workshops.js'

export const directory = [
  student,
  cic,
  auditorium,
  seligHall,
  academic,
  administration,
  ...workshops,
  ...history,
  wellness,
]
export const buildingById = (id) => directory.find((b) => b.id === id)
export const buildingAt = (i) => (i === 9 ? student : directory.find((b) => b.site === i))

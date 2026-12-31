import { courtLobby, landing, lift, stair, street } from './admin-lobby.js'
import { board, gallery, courtGallery, admissions } from './admin-meetings.js'
import { upperOffice } from './upper-offices.js'
import { office, suite, upperLounge, interview, recess } from './admin-offices.js'
import { wash, archive, storage, copy, breakRoom } from './admin-service.js'

export function adminRoom(f, w, d, H) {
  if (!f.room?.kind?.startsWith('admin-')) return false
  switch (f.room.kind.slice(6)) {
    case 'stair':
      stair(f, H)
      break
    case 'lift':
      lift(f, H)
      break
    case 'bend':
      landing(f, H)
      break
    case 'front':
      street(f, H, true)
      break
    case 'conference':
      street(f, H, false)
      break
    case 'welcome':
      courtLobby(f, H, false)
      break
    case 'commons':
      courtLobby(f, H, true)
      break
    case 'board':
      board(f, w, d, H)
      break
    case 'gallery':
      gallery(f, H, false)
      break
    case 'hall':
      gallery(f, H, true)
      break
    case 'court':
      courtGallery(f, H)
      break
    case 'admissions':
      admissions(f, H)
      break
    case 'east':
      upperLounge(f, H)
      break
    case 'office':
      office(f, w, d, H)
      break
    case 'recess':
      recess(f, w, d, H)
      break
    case 'interview':
      interview(f, w, d, H)
      break
    case 'suite':
      suite(f, w, d, H)
      break
    case 'upper':
      upperOffice(f, H)
      break
    case 'wash':
      wash(f, w, d, H)
      break
    case 'copy':
      copy(f, w, d, H)
      break
    case 'break':
      breakRoom(f, w, d, H)
      break
    case 'archive':
      archive(f, w, d, H)
      break
    case 'storage':
      storage(f, w, d, H, false)
      break
    case 'supply':
      storage(f, w, d, H, true)
      break
    default:
      return false
  }
  return true
}

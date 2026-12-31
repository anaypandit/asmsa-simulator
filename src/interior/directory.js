import { roomLayout, roomLayouts } from './setups.js'
import { elevatorAt, stops, takeElevator, stepRide } from './rides.js'
import { directory, buildingAt, buildingById } from './catalog.js'
import { visit, atDoor, stopInside, goInside } from './visit.js'
import { trip, offersWalk, joinRooms, indoorLeg } from './trips.js'
import { exitLocation, nearby, walkingDoor, crossingPoint } from './portals.js'
import { drawPlan, mapPoint } from './map.js'
import { itinerary } from './itinerary.js'
import { planControls } from './plan-control.js'
import { frameForRoom } from './viewpoints.js'
import { findRooms, shopCourse } from './search.js'
import { interiors as previews, previewImage } from '../media.js'
import { icon } from '../icons.js'
import { interiorLink } from '../links.js'

const categories = {
  campus: 'Campus buildings',
  survey: 'Upper grounds · 2025 survey',
  history: 'Former hospital · historical reconstruction',
  project: 'Future projects · design previews',
}
const badges = {
  campus: 'Approximate interior',
  survey: '2025 site · Approximation',
  history: 'Historical reconstruction',
  project: 'Design preview',
}

const make = (tag, text, cls) => {
  const e = document.createElement(tag)
  if (text) e.textContent = text
  if (cls) e.className = cls
  return e
}
const placeTitle = (r, f) => {
  const same = f.rooms.filter((q) => q.name === r.name)
  return same.length === 1 ? r.name : r.name + ' · ' + (same.indexOf(r) + 1)
}
const defaultRoom = (f) => f.main || f.rooms[0].id
const levelText = (f) => 'Floor ' + f.label + ' · ' + f.name
const shortRooms = {
  cafe: 'Dolphin Bay',
  library: 'Sugg Library',
  oaklawn: 'Oaklawn',
  techLobby: 'Tech Center',
  music: 'Morris Studio',
  theater: 'Abernathy',
  glassTower: 'Glass tower',
  atrium: 'Lobby',
  seligLobby: 'Landing',
  health: 'School nurse',
  balcony: 'Balcony',
}
const areaName = (a) => {
  const title = tag(a.building, a.room.name)
  if (innerWidth > 760 && innerHeight > 530) return title
  const short = shortRooms[a.room.kind] || a.room.name
  return a.building.group === 'history'
    ? 'Past · ' + short
    : a.building.group === 'project'
      ? 'Plan · ' + short
      : short
}
const tag = (b, room) =>
  b.group === 'history' ? 'Historic · ' + room : b.group === 'project' ? 'Design · ' + room : room

// All browsing and searching visits the same finite catalog. A link,
// a campus doorway and the room list ultimately call the same enter().
export function interiors({
  $,
  note,
  state,
  prefs,
  notice,
  mode,
  dialog,
  clearPath,
  arrive,
  openMap,
  getView,
  showPhoto,
  showCart,
  locate,
  refreshScene,
  placeOutside,
  walkOutside,
}) {
  const modal = $('interiors'),
    query = $('roomQuery')
  let building,
    floor,
    selected,
    keys = [],
    copied,
    selection = null,
    lastEntry = null,
    lastFloor
  const guideOpen = () => modal.open && !$('levelGuide').hidden
  const journey = itinerary($, state, prefs, draw)
  const plan = planControls($, draw, chooseRoom)
  const sameLevel = () => state.indoor?.floor === floor
  function enter(b, id = b.entry, entry = null, point = null, setup) {
    clearPath()
    // Reuse the furnished scene when leaving a fitted photo camera.
    const framing = state.mode === 'title' ? state.titleRoom : state.photoRoom
    const previous = point && framing?.building === b ? framing : state.indoor
    const a = visit(b, id, previous, entry, point, setup)
    if (point) a.eyeMode = true
    state.indoor = a
    locate(b)
    mode('play')
    hud()
    const status = badges[b.group]
    const layout = roomLayout(b.id, a.model.setup, id)
    notice(b.short + ' · ' + (layout ? layout.label + ' · Approximation' : status), true)
  }
  function through(forward, right) {
    if (prefs.flat) return false
    const a = state.indoor
    const p = a?.p || state.p
    const crossing = walkingDoor(a, p, forward, right)
    if (!crossing) return false
    const { entry, destination, offset } = crossing
    const { building: b } = destination || entry
    const angle = (a?.building.axis.a ?? 0) - (destination || !a ? b.axis.a : 0)
    const yaw = p.yaw + angle
    const carry = { yaw, face: p.face + angle, pitch: p.pitch, speed: p.speed, gait: p.gait }
    if (destination) {
      const indoor = visit(b, destination.door.from, a)
      Object.assign(indoor.p, crossingPoint(destination, -offset, indoor.nav), carry)
      state.indoor = indoor
      locate(b)
    } else if (a) {
      // Hold keys and pointer capture across a manual crossing.
      state.indoor = null
      placeOutside({ ...crossingPoint(entry, offset), ...carry })
      Object.assign(state.p, carry)
    } else {
      clearPath()
      const indoor = visit(b, entry.door.from, null, entry)
      Object.assign(indoor.p, crossingPoint(entry, offset, indoor.nav), carry)
      state.indoor = indoor
      locate(b)
    }
    refreshScene()
    hud()
    notice(a && !destination ? 'Outside · ' + b.short : b.short + ' · ' + badges[b.group], true)
    return true
  }
  function outside(action) {
    const a = state.indoor
    if (!a) return
    const point = exitLocation(a, action)
    const name = a.building.name
    const planned = a.building.group === 'project'
    state.indoor = null
    arrive(point)
    hud()
    notice(planned ? '2025 site · ' + name : 'Outside · ' + name, true)
  }
  function show() {
    if ($('map').open) $('map').close()
    if ($('preferences').open) $('preferences').close()
    if (!modal.open) dialog('interiors')
    modal.scrollTop = 0
  }
  function guide(b = state.indoor.building, id = state.indoor.room.id, byLift = false) {
    if (state.indoor?.ride) {
      state.indoor.ride.onward = null
      stepRide(state.indoor, 0, prefs, note, notice, true)
      if (b === state.indoor.building) id = state.indoor.room.id
    }
    journey.reset(true)
    building = b
    plan.expand(false)
    const picked = b.rooms.get(id)
    $('insideTitle').replaceChildren(make('span', b.name, 'fullTitle'), make('span', b.short, 'smallTitle'))
    $('insideTitle').setAttribute('aria-label', b.name)
    $('insideTitle').title = b.name
    $('indoorCategory').textContent = badges[b.group]
    $('indoorCategory').hidden = $('directoryBack').hidden = $('levelGuide').hidden = false
    $('directory').hidden = true
    $('modelBasis').open = false
    $('basisText').textContent = b.summary + ' ' + b.evidence
    $('basisLink').href = b.source
    const buttons = $('levelButtons')
    buttons.replaceChildren()
    for (const f of b.floors) {
      const key = make('button', f.label)
      key.title = levelText(f)
      key.setAttribute('aria-label', key.title)
      key.onclick = () => {
        const here = state.indoor
        const spot = picked.room.elevator
          ? f.rooms.find((r) => r.elevator?.line === picked.room.elevator.line)
          : byLift && f.rooms.find((r) => Math.hypot(r.x - picked.room.x, r.z - picked.room.z) < 0.62)
        const destination =
          spot?.id || (floor === f ? selected.id : here?.floor === f ? here.room.id : defaultRoom(f))
        chooseFloor(f, destination)
      }
      buttons.append(key)
    }
    const desc = make('span')
    desc.id = 'floorTitle'
    const swap = make('button')
    swap.id = 'changeLayout'
    swap.hidden = true
    buttons.append(desc, swap)
    show()
    chooseFloor(picked.floor, id)
    $('directoryBack').focus({ preventScroll: true })
  }
  function draw() {
    if (!guideOpen() || !floor || !selected) return
    drawPlan(
      $('floorCanvas'),
      'plan',
      state.indoor,
      floor,
      selected,
      sameLevel() ? state.indoor.nav.targets : null,
      plan.focus,
      journey.step,
    )
  }
  function chooseFloor(f, id) {
    floor = f
    plan.reset(f)
    const bar = $('levelButtons')
    building.floors.forEach((level, i) => bar.children[i].setAttribute('aria-pressed', level === f))
    $('floorTitle').textContent = f.name
    $('floorTitle').title = levelText(f)
    const order = building.highlights.map((name) => f.rooms.find((r) => r.id === name)).filter(Boolean)
    const list = $('byRoom')
    list.replaceChildren()
    const items = [...order, ...f.rooms.filter((r) => !order.includes(r))]
    keys = items.map((r) => {
      const name = (r.classCode ? r.classCode + ' · ' : '') + placeTitle(r, f)
      const key = make('button')
      key.title = name
      key.setAttribute('aria-label', name)
      key.append(make('span', name))
      key.insertAdjacentHTML('beforeend', icon('right'))
      key.id = 'room-' + r.id
      key.onclick = () => chooseRoom(r, false, true)
      key.ondblclick = () => enter(building, r.id)
      key.onkeydown = (e) => {
        if (e.key === 'Enter' && selected === r) {
          e.preventDefault()
          enter(building, r.id)
        }
      }
      if (state.indoor?.room === r) key.classList.add('presentRoom')
      list.append(key)
      return { key, room: r }
    })
    $('youKey').hidden = !sameLevel()
    $('roomWalk').hidden = !offersWalk(state.indoor, building, f)
    $('roomGo').firstChild.textContent = state.indoor?.building === building ? 'Teleport' : 'Go inside'
    list.scrollTop = 0
    chooseRoom(building.rooms.get(id).room, true)
  }
  function chooseRoom(r, scroll, fromList = false) {
    selected = r
    plan.reveal(r, fromList)
    clearTimeout(copied)
    $('copyRoom').innerHTML = icon('link')
    $('roomNotice').textContent = ''
    $('roomNotice').classList.add('visuallyHidden')
    $('roomUrl').hidden = true
    $('roomChoice').textContent = placeTitle(r, floor)
    $('roomLevel').textContent = r.classCode
      ? 'Room ' + r.classCode + ' · ' + r.classSource
      : 'Floor ' + floor.label + (r.basis ? ' · ' + r.basis : '')
    const layout =
      state.indoor?.building === building ? roomLayout(building.id, state.indoor.model.setup, r.id) : null
    if (layout) $('roomLevel').textContent += ' · ' + layout.label
    const option = roomLayouts.find((item) => item.site === building.id && item.rooms.includes(r.id))
    const swap = $('changeLayout')
    swap.hidden = !option
    if (option) {
      const name = layout ? option.normal : option.label
      swap.innerHTML = icon('swap')
      swap.append(name)
      swap.title = 'Switch to ' + name + ' and enter ' + r.name
      swap.setAttribute('aria-label', swap.title)
      swap.onclick = () => enter(building, r.id, null, null, layout ? null : option.id)
    }
    const current = state.indoor
    const here = current?.building === building && current.room.id === r.id
    const frame = frameForRoom(building.id, r.id, here ? current.p : null)
    $('roomPhoto').hidden = !frame
    $('roomPhoto').lastChild.textContent = frame?.history
      ? 'Historical view'
      : frame?.design
        ? 'Compare design'
        : frame?.film
          ? 'Compare film'
          : 'Compare photo'
    $('roomPhoto').onclick = frame
      ? () =>
          showPhoto(frame, () => {
            show()
            journey.request(building, selected)
            draw()
          })
      : null
    for (const { key, room } of keys) {
      key.setAttribute('aria-pressed', room === r)
      if (scroll && room === r) {
        const list = $('byRoom'),
          b = key.getBoundingClientRect(),
          p = list.getBoundingClientRect()
        if (b.bottom > p.bottom || b.top < p.top)
          list.scrollTop += b.top - p.top - (p.height - b.height) / 2
      }
    }
    journey.request(building, selected)
    draw()
  }
  $('roomGo').onclick = () => enter(building, selected.id)
  $('copyRoom').onclick = async () => {
    const wanted = selected,
      href = interiorLink(
        building,
        wanted,
        state.indoor?.building === building ? state.indoor.model.setup : undefined,
      )
    try {
      await navigator.clipboard.writeText(href)
      if (wanted !== selected || !guideOpen()) return
      $('copyRoom').innerHTML = icon('check')
      $('roomNotice').textContent = 'Copied the link to ' + selected.name
      clearTimeout(copied)
      copied = setTimeout(() => {
        $('copyRoom').innerHTML = icon('link')
      }, 1900)
    } catch {
      if (wanted !== selected || !guideOpen()) return
      const input = $('roomUrl')
      input.hidden = false
      input.value = href
      input.focus()
      input.select()
      $('roomNotice').textContent = 'Copy the selected link'
    }
  }
  function walk(target) {
    const a = state.indoor
    const ok = target && goInside(a, target)
    if (!ok) {
      notice('Choose clear floor space or a room from the floor guide.')
      return
    }
    if (modal.open) modal.close()
    $(prefs.flat ? 'flat' : 'world').focus({ preventScroll: true })
    hud()
  }
  // Keep the next transition attached only to the active walk. Pausing,
  // cancelling, changing rooms or taking manual control cannot trigger
  // an old doorway after a different route has been selected.
  function walkTrip(b, id) {
    const name = b.rooms.get(id).room.name
    const legs = journey.legs ?? trip(state.indoor, state.p, b, id, prefs)
    if (!legs.length) {
      $('roomNotice').classList.remove('visuallyHidden')
      const action = $('roomGo').firstChild.textContent
      $('roomNotice').textContent = 'No walking route from here. Choose another room or use ' + action + '.'
      $('roomNotice').scrollIntoView({ block: 'nearest' })
      return
    }
    followLegs(legs, name)
  }
  function followLegs(steps, name) {
    const legs = steps.slice()
    mode('play')
    clearPath()
    function next() {
      const leg = legs.shift()
      if (leg.kind === 'outside') {
        walkOutside(leg, name, () => {
          const { entry } = leg
          enter(entry.building, entry.door.from, entry)
          next()
        })
        return
      }
      const moving = indoorLeg(
        state.indoor,
        leg,
        name,
        () => {
          if (leg.kind === 'exit') {
            state.indoor = null
            placeOutside(leg.apron)
          } else {
            state.indoor = joinRooms(state.indoor, leg.to, leg.id)
            locate(leg.to)
            refreshScene()
            notice(leg.to.short + ' · ' + badges[leg.to.group], true)
          }
          next()
        },
        { prefs, note, notice },
      )
      if (!moving) notice('Choose another starting point or teleport to ' + name + '.')
      hud()
    }
    next()
  }
  $('roomWalk').onclick = () => walkTrip(building, selected.id)
  $('cancelInsideWalk').onclick = () => {
    stopInside(state.indoor)
    hud()
  }
  function card(b) {
    const box = make('article', null, 'buildingCard')
    const key = make('button', null, 'enterCard')
    const picture = make('div', null, 'insidePhoto')
    picture.innerHTML = icon('door')
    if (previews[b.id]) {
      const img = make('img')
      img.alt = ''
      img.loading = 'lazy'
      img.decoding = 'async'
      previewImage(img, previews[b.id])
      picture.append(img)
    }
    const name = make('div', null, 'buildingName')
    const n = b.floors.length
    const title = make('strong')
    title.append(make('span', b.name, 'fullTitle'), make('span', b.short, 'smallTitle'))
    const entry = b.rooms.get(b.entry).room
    const brief =
      {
        oaklawn: 'Oaklawn Center',
        academicLobby: 'Main lobby',
        cafe: 'Dolphin Bay Café',
        vault: 'Restored chapel',
      }[entry.kind] || entry.name
    name.append(title, make('small', n + (n === 1 ? ' floor' : ' floors') + '  ·  ' + brief))
    key.title = b.summary
    key.setAttribute('aria-label', 'Enter ' + b.name)
    key.append(picture, name)
    key.onclick = () => enter(b, b.entry, null, null, null)
    const arrow = make('button', null, 'cardGuide')
    arrow.innerHTML = icon('layers')
    arrow.title = 'Floor guide · ' + b.name
    arrow.setAttribute('aria-label', arrow.title)
    arrow.onclick = () => guide(b, b.entry)
    box.append(key, arrow)
    return box
  }
  function results() {
    const input = query.value.trim()
    const content = $('directoryList')
    content.replaceChildren()
    content.scrollTop = 0
    if (!input) {
      for (const [key, title] of Object.entries(categories)) {
        const list = directory.filter((b) => b.group === key)
        if (!list.length) continue
        const grid = make('div', null, 'buildingGrid')
        grid.append(...list.map(card))
        content.append(make('h3', title), grid)
      }
      return
    }
    if (shopCourse(input)) {
      const message = make(
        'p',
        'The fall 2026 timetable lists Modern Design in the Maintenance Shop. It does not say which building. The models below show the two earlier sheds and the newer shop design.',
        'courseNote',
      )
      message.setAttribute('role', 'status')
      const docs = make('a', 'View the schedule')
      docs.href = 'https://www.asmsa.org/wp-content/uploads/2026/08/MasterScheduleF26.pdf#page=3'
      docs.target = '_blank'
      docs.rel = 'noopener noreferrer'
      message.append(' ', docs)
      const grid = make('div', null, 'buildingGrid')
      grid.append(
        ...directory.filter((b) => ['shop-east', 'shop-west', 'woodshop'].includes(b.id)).map(card),
      )
      content.append(make('h3', 'Modern Design'), message, grid)
      return
    }
    const result = findRooms(input)
    if (!result.length)
      content.append(make('p', 'No rooms found. Try a building, room number or subject.', 'noResults'))
    for (const { b, f, r, total, section } of result) {
      const item = make('button', null, 'roomResult')
      const info = make('div')
      info.append(
        make('strong', r.name + (total > 1 ? ' × ' + total : '')),
        make(
          'small',
          tag(b, b.short) +
            ' · Floor ' +
            f.label +
            (section ? ' · ' + section + ' · Shared hall' : r.classCode ? ' · ' + r.classCode : ''),
        ),
      )
      item.append(info)
      item.insertAdjacentHTML('beforeend', icon('right'))
      item.onclick = () => (total > 1 ? guide(b, r.id) : enter(b, r.id))
      const row = make('div', null, 'resultRow')
      row.append(item)
      if (total === 1) {
        const plan = make('button', null, 'resultPlan')
        plan.innerHTML = icon('layers')
        plan.title = 'Floor guide · ' + r.name + ' · ' + b.short + ' · Floor ' + f.label
        plan.setAttribute('aria-label', plan.title)
        plan.onclick = () => guide(b, r.id)
        row.append(plan)
      }
      content.append(row)
    }
  }
  function browse(restore = false) {
    journey.reset(true)
    const lastScroll = $('directoryList').scrollTop
    $('indoorCategory').hidden = $('directoryBack').hidden = $('levelGuide').hidden = true
    $('directory').hidden = false
    $('insideTitle').removeAttribute('aria-label')
    $('insideTitle').textContent = 'Interiors'
    $('insideTitle').title = ''
    if (!restore) query.value = ''
    results()
    show()
    if (restore) $('directoryList').scrollTop = lastScroll
    if (matchMedia('(pointer: fine)').matches) query.focus({ preventScroll: true })
    else modal.querySelector('.close').focus({ preventScroll: true })
  }
  function walkPoint(c, x, y) {
    if (state.indoor?.ride) return
    const a = state.indoor
    const pt = prefs.flat
      ? mapPoint(c, 'flat', a, x, y)
      : getView()?.indoorTarget(a, x / c.clientWidth, y / c.clientHeight)
    walk(pt)
  }
  function ride(a, car, dest) {
    if (a !== state.indoor) return
    $('notice').hidden = true
    if (!takeElevator(a, car, dest, prefs, note, notice)) notice('Move closer to the elevator.')
    hud()
    $(prefs.flat ? 'flat' : 'world').focus({ preventScroll: true })
  }

  function chooseStop(a, car) {
    const panel = $('elevator'),
      list = $('liftButtons')
    const options = stops(a.building, car).reverse()
    $('liftBuilding').textContent = a.building.short + ' · ' + car.name
    $('liftContext').textContent = 'Current floor ' + a.floor.label + ' · ' + a.floor.name
    list.replaceChildren()
    for (const { floor } of options) {
      const b = make('button')
      b.dataset.level = floor.label
      const active = a.floor === floor
      const num = make('b', floor.label)
      const name = make('span', floor.name)
      b.append(num, name)
      if (active) {
        b.setAttribute('aria-current', 'location')
        b.disabled = true
        const check = make('i')
        check.innerHTML = icon('check')
        b.append(check)
      } else {
        b.onclick = () => {
          panel.close()
          ride(a, car, floor)
        }
      }
      b.setAttribute(
        'aria-label',
        (active ? 'Current floor ' : 'Floor ') + floor.label + ' · ' + floor.name,
      )
      list.append(b)
    }
    const enabled = [...list.querySelectorAll('button:enabled')]
    panel.onkeydown = (event) => {
      if (event.altKey || event.metaKey || event.ctrlKey) return
      const i = enabled.indexOf(document.activeElement),
        key = event.key
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) {
        event.preventDefault()
        const next =
          key === 'Home'
            ? 0
            : key === 'End'
              ? enabled.length - 1
              : (i + (key === 'ArrowUp' || key === 'ArrowLeft' ? -1 : 1) + enabled.length) % enabled.length
        enabled[next].focus()
      } else if (!event.repeat && /^[0-9]$/.test(key)) {
        enabled.find((b) => b.dataset.level === key)?.click()
      }
    }
    $('liftGuide').onclick = () => {
      panel.close()
      guide(a.building, car.id)
    }
    dialog('elevator')
    const current = list.querySelector('[aria-current]')
    ;(current.previousElementSibling || current.nextElementSibling).focus()
  }
  function change(delta) {
    const a = state.indoor,
      b = a.building,
      index = b.floors.indexOf(a.floor) + delta
    const dest = b.floors[index]
    if (!dest) {
      notice(b.floors.length === 1 ? 'Single floor' : index < 0 ? 'Lowest floor' : 'Top floor')
      return
    }
    if (a.ride) return
    const car = elevatorAt(a)
    if (car) return ride(a, car, dest)
    enter(b, defaultRoom(dest))
    notice(levelText(dest), true)
  }
  const cartAction = { kind: 'cart', label: 'Inspect cart' }
  function actionAt(a) {
    const door = atDoor(a)
    const track = a.model.instrument
    if (door || a.goal || !track || a.room?.id !== track.room) return door
    if (Math.hypot(a.p.x - track.x, a.p.z - track.z) < 2.67) return cartAction
  }
  function interact() {
    const a = state.indoor
    if (!a) {
      const near = nearby(state.p)
      if (near) enter(near.building, near.room, near.entry)
      else browse()
      return
    }
    if (a.ride) {
      stepRide(a, 0, prefs, note, notice, true)
      hud()
      return
    }
    const action = actionAt(a)
    if (action === cartAction) return showCart(a)
    const car = elevatorAt(a, action)
    if (car) return chooseStop(a, car)
    if (!action || action.kind === 'floors') {
      guide(a.building, action?.room || a.room.id, !!action)
      return
    }
    if (action.kind === 'exit') outside(action)
    else if (action.kind === 'floor') enter(a.building, action.to)
    else if (action.kind === 'link') {
      const [id, room] = action.to.split('/')
      const b = buildingById(id)
      const other = joinRooms(a, b, room)
      state.indoor = other
      locate(b)
      mode('play')
      notice(b.short + ' · ' + badges[b.group], true)
    }
  }
  function hud(suppress = false) {
    const a = state.indoor
    const entry = a ? actionAt(a) : !suppress && nearby(state.p)
    const visible = (!!entry || !!a?.ride) && !a?.goal
    const go = $('interact')
    go.hidden = !visible
    go.classList.toggle('riding', !!a?.ride)
    if (a?.ride)
      go.style.setProperty(
        '--ride',
        Math.min(100, Math.round((100 * a.ride.time) / (a.ride.delay + 1.18 + a.ride.duration))) + '%',
      )
    const stop = $('cancelInsideWalk')
    stop.hidden = !a?.goal
    if (a?.goal) {
      const label = a.goal.name ? 'Stop walk to ' + a.goal.name : 'Stop walking'
      if (stop.title !== label) {
        stop.title = label
        stop.setAttribute('aria-label', label)
        $('walkTarget').textContent = a.goal.name || ''
      }
    }
    if (visible) {
      const r = a?.ride
      const text = r
        ? (r.from < r.to ? '↑  ' : '↓  ') +
          r.display +
          '   →   ' +
          r.destination.floor.label +
          '   ·   Skip ride'
        : a
          ? entry.label
          : entry.building.group === 'history'
            ? 'View past · ' + entry.building.short
            : 'Enter ' +
              entry.building.short +
              (entry.entry?.door.seligLevel != null ? ' · Floor ' + entry.entry.floor.label : '')
      const el = go.querySelector('span')
      if (el.textContent !== text) {
        el.textContent = text
        if (r) go.setAttribute('aria-label', 'Skip ride and arrive on floor ' + r.destination.floor.label)
        else go.removeAttribute('aria-label')
      }
    }
    if (a) {
      const label = areaName(a)
      const area = $('area')
      if (area.textContent !== label) area.textContent = label
      // Different levels and buildings can share a short label.
      const title = a.building.name + ' · ' + levelText(a.floor) + ' · ' + a.room.name
      if (area.title !== title) area.title = title
      if (lastEntry !== a || lastFloor !== a.floor) {
        lastFloor = a.floor
        const b = $('floorBtn')
        b.querySelector('span').textContent = a.building.short + ' · ' + a.floor.label
        b.title = 'Floor guide (M) · ' + levelText(a.floor)
      }
      if (!prefs.flat) drawPlan($('radar'), 'mini', a)
    }
    lastEntry = a
  }
  function refresh() {
    const inside = !!state.indoor && state.mode === 'play'
    document.body.classList.toggle('indoors', inside)
    $('insideControls').hidden = !inside
    $('indoorHint').hidden = inside
    $('mini').setAttribute('aria-label', inside ? 'Open floor guide (M)' : 'Open campus map (M)')
    $('mapBtn').setAttribute('aria-label', inside ? 'Floor guide' : 'Campus map')
    $('flat').setAttribute(
      'aria-label',
      inside
        ? 'Indoor floor plan. Move with WASD or tap a point to walk. Press M for rooms or G to exit.'
        : 'Overhead campus. Use WASD or tap a landmark or open ground to walk. M opens the map.',
    )
  }
  function select(site) {
    selection = buildingAt(site.id)
    $('mapEnter').hidden = !selection
    $('mapEnter').title = selection ? 'Explore ' + selection.name : ''
    $('mapEnter').querySelector('span').textContent =
      selection?.group === 'history' ? 'Past interior' : 'Enter'
    $('map').classList.toggle('hasInterior', !!selection)
  }
  query.oninput = results
  query.onkeydown = (e) => {
    if (e.key === 'Enter' && query.value.trim()) $('directoryList').querySelector('button')?.click()
  }
  for (const id of ['openInside', 'allInside']) $(id).onclick = () => browse()
  $('directoryBack').onclick = () => browse(true)
  $('floorBtn').onclick = () => guide()
  $('mapEnter').onclick = () => {
    if (selection) enter(selection)
  }
  $('goOutside').onclick = () => outside()
  $('interact').onclick = interact
  $('campusFromInside').onclick = () => {
    modal.close()
    openMap(true)
  }
  new ResizeObserver(draw).observe($('insideDrawing'))
  return {
    followLegs,
    guide,
    browse,
    enter,
    interact,
    outside,
    change,
    refresh,
    select,
    hud,
    walkPoint,
    draw,
    through,
  }
}

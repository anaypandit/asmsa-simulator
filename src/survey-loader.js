import { surveyReady, loadSurvey } from './scan.js'

// Keep a single transfer when switching from Compare to Measure.
// Leaving the view cancels both the request and its pending action.
const $ = (id) => document.getElementById(id)
let transfer, next
export function cancelSurvey() {
  if (!next) return
  transfer?.abort()
  transfer = next = null
  $('surveyWait').hidden = true
  $('surveyRetry').onclick = null
}

export function waitForSurvey(resume, reload = false) {
  if (surveyReady()) return false
  next = resume
  if (transfer) return true
  const active = new AbortController()
  transfer = active
  const status = $('surveyStatus'),
    retry = $('surveyRetry')
  $('surveyWait').hidden = false
  $('surveyCancel').onclick = cancelSurvey
  retry.hidden = true
  status.textContent = 'Loading lidar…'
  loadSurvey(active.signal, reload).then(
    () => {
      if (active !== transfer) return
      const run = next
      cancelSurvey()
      run()
    },
    () => {
      if (active !== transfer) return
      active.abort()
      transfer = null
      status.textContent = 'Lidar unavailable'
      retry.hidden = false
      retry.onclick = () => waitForSurvey(next, true)
    },
  )
  return true
}

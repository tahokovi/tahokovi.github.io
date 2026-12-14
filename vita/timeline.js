import {paused} from '/harbor/motion.js'

const find = selector => document.querySelector(selector)
const cv = find('a[data-open="cv"]')
const stage = find('.cv-stage')
const list = find('.sections')
const tabs = [...list.querySelectorAll('button')]
// Build both versions from the same six sections. Keep the original for the menu preview.
const panels = tabs.map(tab => {
  const id = tab.getAttribute('aria-controls')
  const panel = document.getElementById(id.slice('panel-'.length)).cloneNode(true)
  panel.id = id
  panel.querySelector('h2').removeAttribute('id')
  find('.chapters').append(panel)
  return panel
})
const narrow = matchMedia('(max-width:43rem)')
const positions = new Map()
let active = 0

function animate(element, frames, duration, delay = 0) {
  if (!paused()) element.animate(frames, {duration, delay, fill:'backwards', easing:'cubic-bezier(.2,.72,.23,1)'})
}
document.addEventListener('motionchange', () => {
  if (paused()) stage.getAnimations({subtree:true}).forEach(a => a.cancel())
})

// Preserve the original text and native disclosures for coursework and abstracts.
for (const entry of find('#panel-experience').querySelectorAll('.cv-entry')) {
  const details = document.createElement('details')
  details.className = 'job'
  const title = document.createElement('summary')
  for (const selector of ['.cv-meta', '.cv-role', '.cv-org']) {
    const part = entry.querySelector(selector)
    const span = document.createElement('span')
    span.className = part.className
    span.append(...part.childNodes)
    title.append(span)
    part.remove()
  }
  const duties = document.createElement('div')
  duties.className = 'duties'
  duties.append(...entry.childNodes)
  details.append(title, duties)
  entry.append(details)
  details.addEventListener('toggle', () => {
    if (details.open) animate(duties,[{opacity:0, transform:'translateY(-6px)'}, {opacity:1, transform:'none'}],230)
  })
}

function showScrollEdges() {
  const panel = panels[active]
  const remaining = panel.scrollHeight - panel.clientHeight - panel.scrollTop
  panel.style.setProperty('--above', Math.max(0, Math.min(20, panel.scrollTop)) + 'px')
  panel.style.setProperty('--below', Math.max(0, Math.min(32, remaining)) + 'px')
}
const resize = new ResizeObserver(showScrollEdges)
function mark() {
  const tab = tabs[active]
  list.setAttribute('aria-orientation', narrow.matches ? 'horizontal' : 'vertical')
  list.style.setProperty('--marker', (tab.offsetTop + tab.offsetHeight / 2) + 'px')
}
new ResizeObserver(mark).observe(list)
function select(index, focus = false) {
  const previous = active
  if (previous !== index) positions.set(previous, panels[previous].scrollTop)
  active = index
  tabs.forEach((tab, i) => {
    tab.tabIndex = i === active ? 0 : -1
    tab.setAttribute('aria-selected', String(i === active))
    panels[i].hidden = i !== active
  })
  const panel = panels[active]
  if (previous !== active) panel.scrollTop = positions.get(active) || 0
  mark()
  showScrollEdges()
  if (focus) tabs[active].focus({preventScroll:true})
  if (previous !== active) animate(panel, [
    {opacity:0, transform:'translateY(' + (active > previous ? 15 : -15) + 'px)'},
    {opacity:1, transform:'none'}
  ],300)
}
tabs.forEach((tab, i) => {
  const panel = panels[i]
  panel.setAttribute('role','tabpanel')
  panel.setAttribute('aria-labelledby',tab.id)
  panel.tabIndex = 0
  panel.addEventListener('scroll',showScrollEdges,{passive:true})
  resize.observe(panel)
  for (const child of panel.children) resize.observe(child)
  panel.querySelector('h2').hidden = true
  tab.onclick = () => select(i, true)
})
list.onkeydown = event => {
  const step = narrow.matches ? 3 : 1
  const targets = {ArrowDown:active+step, ArrowUp:active-step, ArrowRight:active+1, ArrowLeft:active-1, Home:0, End:tabs.length-1}
  if (!(event.key in targets)) return
  event.preventDefault()
  select((targets[event.key]+tabs.length)%tabs.length,true)
}


cv.setAttribute('aria-controls','slot')
cv.setAttribute('aria-expanded','false')
export function timeline(open, transition) {
  if (open === !stage.hidden) return
  if (!open) positions.set(active, panels[active].scrollTop)
  stage.hidden = !open
  cv.setAttribute('aria-expanded',String(open))
  if (open) {
    find('#slot').append(cv)
    cv.setAttribute('aria-label','CV, return to menu')
    select(active)
    panels[active].scrollTop = positions.get(active) || 0
    showScrollEdges()
    if (transition) {
      for (const el of [list,find('.cv-stage .cv-links'),panels[active]]) {
        animate(el,[{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],420,215)
      }
    }
  } else {
    find('a[data-open="portfolio"]').after(cv)
    cv.removeAttribute('aria-label')
  }
}

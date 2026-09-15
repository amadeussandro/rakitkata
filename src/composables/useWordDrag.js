import { reactive, computed, onBeforeUnmount } from 'vue'

/**
 * Pointer-Events drag engine for word tiles.
 *
 * LIFT → MOVE → INSERT → REORDER → DROP → SNAP
 *
 * How it maps onto Vue:
 *  - The dragged tile's own DOM node stays in its original list (collapsed to
 *    zero size) for the whole gesture. That keeps pointer capture alive even
 *    when the insertion point crosses from the bank to the sentence.
 *  - The visible "gap" is a separate placeholder item that `displayList()`
 *    injects into whichever zone the pointer is over. TransitionGroup's move
 *    class animates the neighbours aside (FLIP) whenever that index changes.
 *  - A ghost copy of the tile follows the pointer via position:fixed and is
 *    rendered by the view through a Teleport to <body>.
 *
 * Nothing in here touches the game model directly: the view passes
 * `getList(zone)` to read the current order and `onDrop(id, zone, index)` to
 * commit a move.
 */

export const PLACEHOLDER_KEY = '__placeholder__'
const START_THRESHOLD_PX = 6
const ZONE_PAD_X = 24
const ZONE_PAD_Y = 16
const SNAP_MS = 200

export function useWordDrag({ zoneEls, getList, onDrop, onTap, enabled }) {
  const drag = reactive({
    active: false,
    id: null,
    fromZone: null,
    fromIndex: 0,
    target: { zone: null, index: 0 },
    hotZone: null,
    snapping: false,
    ghost: { x: 0, y: 0, w: 0, h: 0 },
  })

  // Non-reactive gesture bookkeeping.
  let gesture = null

  const isDragging = computed(() => drag.active)

  /* ------------------------------------------------------------------ */
  /* Display lists                                                        */
  /* ------------------------------------------------------------------ */

  /**
   * Turns the model order of a zone into the items the view should render:
   * words, the collapsed source tile, and (in one zone only) the placeholder.
   */
  function displayList(zone) {
    const ids = getList(zone)
    if (!drag.active) return ids.map((id) => ({ key: id, id, type: 'word' }))

    const items = ids.map((id) => ({
      key: id,
      id,
      type: id === drag.id ? 'source' : 'word',
    }))

    if (drag.target.zone === zone) {
      const real = items.filter((it) => it.type === 'word')
      const ref = real[drag.target.index]
      const at = ref ? items.indexOf(ref) : items.length
      items.splice(at, 0, { key: PLACEHOLDER_KEY, id: null, type: 'placeholder' })
    }
    return items
  }

  /* ------------------------------------------------------------------ */
  /* Pointer handlers                                                     */
  /* ------------------------------------------------------------------ */

  function onPointerDown(event, { id, zone }) {
    if (!enabled.value || gesture) return
    if (event.button !== undefined && event.button !== 0) return
    const el = event.currentTarget
    const rect = el.getBoundingClientRect()

    gesture = {
      id,
      zone,
      el,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      rect,
      started: false,
    }

    window.addEventListener('pointermove', onPointerMove, { passive: false })
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerCancel)
  }

  function beginDrag(event) {
    const g = gesture
    g.started = true

    // Explicit capture: every later event routes to the tile, even if the
    // pointer leaves the window. Touch already has implicit capture.
    try {
      g.el.setPointerCapture(g.pointerId)
    } catch {
      /* not supported: window listeners still cover us */
    }

    const list = getList(g.zone)
    drag.id = g.id
    drag.fromZone = g.zone
    drag.fromIndex = Math.max(0, list.indexOf(g.id))
    drag.target = { zone: g.zone, index: drag.fromIndex }
    drag.hotZone = g.zone
    drag.snapping = false
    drag.ghost = {
      x: event.clientX - g.offsetX,
      y: event.clientY - g.offsetY,
      w: g.rect.width,
      h: g.rect.height,
    }
    drag.active = true

    document.body.classList.add('is-dragging')
    window.addEventListener('touchmove', blockScroll, { passive: false })
    haptic(10)
  }

  function onPointerMove(event) {
    const g = gesture
    if (!g || event.pointerId !== g.pointerId) return

    if (!g.started) {
      const dx = event.clientX - g.startX
      const dy = event.clientY - g.startY
      if (Math.hypot(dx, dy) < START_THRESHOLD_PX) return // still a tap
      beginDrag(event)
    }

    event.preventDefault()
    drag.ghost.x = event.clientX - g.offsetX
    drag.ghost.y = event.clientY - g.offsetY
    updateTarget(event.clientX, event.clientY)
  }

  function onPointerUp(event) {
    const g = gesture
    if (!g || event.pointerId !== g.pointerId) return
    detachListeners()

    if (!g.started) {
      gesture = null
      onTap?.(g.id, g.zone)
      return
    }
    finishDrag()
  }

  function onPointerCancel(event) {
    const g = gesture
    if (!g || event.pointerId !== g.pointerId) return
    detachListeners()
    if (!g.started) {
      gesture = null
      return
    }
    // Interrupted gesture: return the tile to where it came from.
    drag.target = { zone: drag.fromZone, index: drag.fromIndex }
    drag.hotZone = null
    finishDrag()
  }

  /* ------------------------------------------------------------------ */
  /* Target resolution                                                    */
  /* ------------------------------------------------------------------ */

  function updateTarget(x, y) {
    const zone = zoneAt(x, y)
    drag.hotZone = zone

    if (!zone) {
      // Outside every valid zone: the gap goes home so a release snaps back.
      setTarget(drag.fromZone, drag.fromIndex)
      return
    }

    const container = zoneEls[zone].value
    if (!container) return

    // Jitter guard: hovering the gap itself never moves the gap.
    const ph = container.querySelector('.tile--placeholder')
    if (ph && drag.target.zone === zone && insideRect(ph.getBoundingClientRect(), x, y, 6)) {
      return
    }

    setTarget(zone, indexAt(container, x, y))
  }

  function setTarget(zone, index) {
    if (drag.target.zone === zone && drag.target.index === index) return
    drag.target = { zone, index }
  }

  function zoneAt(x, y) {
    for (const zone of Object.keys(zoneEls)) {
      const el = zoneEls[zone].value
      if (!el) continue
      const r = el.getBoundingClientRect()
      if (insideRect(r, x, y, ZONE_PAD_X, ZONE_PAD_Y)) return zone
    }
    return null
  }

  /**
   * Reading-order insertion index inside a wrapping flex container.
   * Iterates real tiles top-to-bottom, left-to-right: the pointer inserts
   * before the first tile whose row is below it, or whose midpoint it has not
   * yet crossed on the same row. Falls through to "append".
   */
  function indexAt(container, x, y) {
    const tiles = container.querySelectorAll('.tile--word')
    for (let i = 0; i < tiles.length; i++) {
      const r = tiles[i].getBoundingClientRect()
      if (y < r.top - 4) return i // pointer is on a row above this tile
      if (y <= r.bottom + 4 && x < r.left + r.width / 2) return i // same row, left half
    }
    return tiles.length
  }

  /* ------------------------------------------------------------------ */
  /* Drop + snap                                                          */
  /* ------------------------------------------------------------------ */

  function finishDrag() {
    const g = gesture
    const { id, fromZone, fromIndex } = { id: drag.id, fromZone: drag.fromZone, fromIndex: drag.fromIndex }
    const { zone, index } = drag.target

    try {
      g.el.releasePointerCapture(g.pointerId)
    } catch {
      /* ignore */
    }

    // Snap the ghost onto the gap, then commit the model change.
    const container = zoneEls[zone]?.value
    const ph = container?.querySelector('.tile--placeholder')
    if (ph) {
      const r = ph.getBoundingClientRect()
      drag.ghost.x = r.left
      drag.ghost.y = r.top
    }
    drag.snapping = true
    drag.hotZone = null
    haptic(12)

    const changed = !(zone === fromZone && index === fromIndex)
    window.setTimeout(() => {
      if (changed) onDrop(id, zone, index)
      resetDrag()
    }, prefersReducedMotion() ? 0 : SNAP_MS)
  }

  function resetDrag() {
    drag.active = false
    drag.snapping = false
    drag.id = null
    drag.fromZone = null
    drag.target = { zone: null, index: 0 }
    drag.hotZone = null
    gesture = null
    document.body.classList.remove('is-dragging')
    window.removeEventListener('touchmove', blockScroll)
  }

  function detachListeners() {
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerup', onPointerUp)
    window.removeEventListener('pointercancel', onPointerCancel)
  }

  onBeforeUnmount(() => {
    detachListeners()
    resetDrag()
  })

  return { drag, isDragging, displayList, onPointerDown }
}

/* -------------------------------------------------------------------- */
/* helpers                                                                */
/* -------------------------------------------------------------------- */

function insideRect(r, x, y, padX = 0, padY = padX) {
  return x >= r.left - padX && x <= r.right + padX && y >= r.top - padY && y <= r.bottom + padY
}

function blockScroll(e) {
  e.preventDefault()
}

function haptic(ms) {
  if (navigator.vibrate) {
    try {
      navigator.vibrate(ms)
    } catch {
      /* ignore */
    }
  }
}

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

import { useEffect, useRef, type DependencyList, type RefObject } from 'react'
import { gsap, ScrollTrigger } from './gsap'

/*
 * Below-the-fold animation setup (ScrollTriggers, SplitText…) is queued and
 * run after the first paint, one job per task, so it never blocks the page
 * from becoming interactive. Jobs run in mount order, which is page order.
 */

type Job = { run: () => void; cancelled: boolean }
const queue: Job[] = []
let firstPaintDone = false
let pumping = false

const nextTask = (fn: () => void) => {
  const s = (globalThis as { scheduler?: { postTask?: (cb: () => void, o?: object) => unknown } }).scheduler
  if (s?.postTask) s.postTask(fn, { priority: 'background' })
  else setTimeout(fn, 0)
}

function pump() {
  if (pumping || !firstPaintDone) return
  pumping = true
  const step = () => {
    const job = queue.shift()
    if (!job) {
      pumping = false
      // Triggers were created in mount order; refresh in page order from now on
      ScrollTrigger.sort()
      return
    }
    if (!job.cancelled) job.run()
    nextTask(step)
  }
  nextTask(step)
}

// Wait for the first frame to be painted before running anything
if (typeof window !== 'undefined') {
  requestAnimationFrame(() =>
    setTimeout(() => {
      firstPaintDone = true
      pump()
    }, 0),
  )
}

function schedule(run: () => void) {
  const job: Job = { run, cancelled: false }
  queue.push(job)
  pump()
  return () => {
    job.cancelled = true
  }
}

/**
 * Like useGSAP, but the setup runs after first paint, in its own task.
 * Use for anything that is not visible when the page first loads.
 */
export function useDeferredGSAP(
  setup: () => void | (() => void),
  { scope, dependencies = [] }: { scope?: RefObject<Element | null>; dependencies?: DependencyList } = {},
) {
  const latest = useRef(setup)
  latest.current = setup

  useEffect(() => {
    let ctx: gsap.Context | null = null
    let cleanup: void | (() => void)
    const cancel = schedule(() => {
      ctx = gsap.context(() => {
        cleanup = latest.current()
      }, scope?.current ?? undefined)
    })
    return () => {
      cancel()
      if (typeof cleanup === 'function') cleanup()
      ctx?.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies)
}

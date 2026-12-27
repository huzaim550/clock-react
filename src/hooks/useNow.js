import { useEffect, useState } from 'react'

/**
 * Keeps a Date in state and re-renders just after every second boundary.
 * A recursive timeout avoids the drift of a plain one-second interval and
 * resynchronises immediately when the tab becomes visible again.
 */
export function useNow() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    let timeoutId

    const scheduleNextTick = () => {
      const delay = 1000 - (Date.now() % 1000) + 20
      timeoutId = window.setTimeout(() => {
        setNow(new Date())
        scheduleNextTick()
      }, delay)
    }

    const syncClock = () => {
      if (!document.hidden) setNow(new Date())
    }

    scheduleNextTick()
    document.addEventListener('visibilitychange', syncClock)
    window.addEventListener('focus', syncClock)

    return () => {
      window.clearTimeout(timeoutId)
      document.removeEventListener('visibilitychange', syncClock)
      window.removeEventListener('focus', syncClock)
    }
  }, [])

  return now
}

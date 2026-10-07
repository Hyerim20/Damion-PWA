import { useEffect, useState } from 'react'
import { applicationBlockReason } from '../utils/applicationEligibility'

export function useApplicationBlockReason(event) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const refresh = () => setNow(Date.now())
    // Re-evaluate even when the user leaves this screen open across the opening time.
    const timer = setInterval(refresh, 1000)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  return applicationBlockReason(event, now)
}

import { useEffect } from 'react'
import { useFileStore } from '../models/fileStore'
import { summarizeAPI } from '../../../shared/utils/api'

export const useAnalysisPolling = (activeDocId) => {
  const { setSummary } = useFileStore()

  useEffect(() => {
    if (!activeDocId) return

    let stopped = false
    let intervalId = null

    const poll = async () => {
      try {
        const res = await summarizeAPI.get(activeDocId)
        if (stopped) return
        setSummary(res)

        if (res?.status === 'COMPLETED' || res?.status === 'FAILED') {
          clearInterval(intervalId)
        }
      } catch (err) {
        console.error('Polling error:', err)
      }
    }

    poll() // fetch turant ek baar, wait na karo 3 sec
    intervalId = setInterval(poll, 3000)

    return () => {
      stopped = true
      clearInterval(intervalId)
    }
  }, [activeDocId, setSummary])
}
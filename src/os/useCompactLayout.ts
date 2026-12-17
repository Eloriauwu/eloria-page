import { useEffect, useState } from 'react'

const BREAKPOINT = 900

export function useCompactLayout() {
  const [compact, setCompact] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < BREAKPOINT,
  )
  useEffect(() => {
    const onResize = () => setCompact(window.innerWidth < BREAKPOINT)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return compact
}
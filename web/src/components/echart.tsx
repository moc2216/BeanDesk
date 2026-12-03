import type { ECharts, EChartsOption } from 'echarts'
import { useEffect, useRef, type ReactNode } from 'react'

import { echarts } from '@/lib/echarts'

export function useChart(option: EChartsOption) {
  const host = useRef<HTMLDivElement>(null)
  const chart = useRef<ECharts | null>(null)
  useEffect(() => {
    if (!host.current) return
    chart.current = echarts.init(host.current, undefined, { renderer: 'canvas' })
    const observer = new ResizeObserver(() => chart.current?.resize())
    observer.observe(host.current)
    return () => {
      observer.disconnect()
      chart.current?.dispose()
      chart.current = null
    }
  }, [])
  useEffect(() => {
    if (!chart.current) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => {
      chart.current?.setOption({ ...option, animation: !reduced.matches }, true)
    }
    apply()
    reduced.addEventListener('change', apply)
    return () => reduced.removeEventListener('change', apply)
  }, [option])
  return host
}

export function Chart({
  option,
  height = 260,
  label,
  summary,
  details,
}: {
  option: EChartsOption
  height?: number
  label?: string
  summary?: string
  details?: ReactNode
}) {
  const host = useChart(option)
  return (
    <figure className="m-0">
      <div
        ref={host}
        role="img"
        aria-label={label ?? summary ?? 'Chart'}
        tabIndex={0}
        className="w-full rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        style={{ height }}
      />
      {summary ? <figcaption className="sr-only">{summary}</figcaption> : null}
      {details}
    </figure>
  )
}

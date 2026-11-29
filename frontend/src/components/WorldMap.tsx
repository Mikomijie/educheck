import { useEffect, useRef } from 'react'
import * as maplibregl from 'maplibre-gl'
import type { StyleSpecification, GeoJSONSource } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import type { FeatureCollection } from 'geojson'
import world from '../data/world.json'
import type { Row } from '../lib/api'
import { RISK, UNSCORED, NODATA_DARK, learningColor } from '../lib/format'

// Tell the map engine where its background worker lives (needed when the app is bundled).
maplibregl.setWorkerUrl(workerUrl)

export type Metric = 'risk' | 'learning'

interface Props {
  rows: Row[]
  unscorable: string[]
  metric: Metric
  selected?: string | null
  onSelect?: (code: string) => void
  spin?: boolean
  className?: string
}

const base = world as unknown as FeatureCollection

function build(rows: Row[], unscorable: string[], metric: Metric): FeatureCollection {
  const byCode = new Map(rows.map((r) => [r.code, r]))
  const un = new Set(unscorable)
  return {
    type: 'FeatureCollection',
    features: base.features.map((f) => {
      const props = (f.properties ?? {}) as { code: string; name: string }
      const r = byCode.get(props.code)
      const fill = r
        ? metric === 'risk'
          ? RISK[r.risk].color
          : learningColor(r.predicted_learning_years ?? 0)
        : un.has(props.code)
          ? UNSCORED
          : NODATA_DARK
      return { ...f, properties: { ...props, fill } }
    }),
  }
}

const STYLE: StyleSpecification = {
  version: 8,
  sources: {},
  projection: { type: 'globe' },
  layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#08121f' } }],
}

export default function WorldMap({ rows, unscorable, metric, selected, onSelect, spin = false, className = '' }: Props) {
  const el = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const readyRef = useRef(false)
  const dataRef = useRef({ rows, unscorable, metric })
  const selectRef = useRef(onSelect)

  useEffect(() => {
    selectRef.current = onSelect
  }, [onSelect])

  function apply() {
    const map = mapRef.current
    if (!map || !readyRef.current) return
    const { rows: r, unscorable: u, metric: m } = dataRef.current
    const src = map.getSource('countries') as GeoJSONSource | undefined
    src?.setData(build(r, u, m))
  }

  // create the map once
  useEffect(() => {
    if (!el.current) return
    const map = new maplibregl.Map({
      container: el.current,
      style: STYLE,
      center: [15, 12],
      zoom: 1.85,
      attributionControl: false,
      dragRotate: false,
    })
    mapRef.current = map
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right')
    const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 12 })
    let spinning = spin
    let timer: ReturnType<typeof setInterval> | undefined

    map.on('load', () => {
      map.addSource('countries', { type: 'geojson', data: build(dataRef.current.rows, dataRef.current.unscorable, dataRef.current.metric) })
      map.addLayer({ id: 'fill', type: 'fill', source: 'countries', paint: { 'fill-color': ['get', 'fill'], 'fill-opacity': 0.92 } })
      map.addLayer({ id: 'outline', type: 'line', source: 'countries', paint: { 'line-color': '#08121f', 'line-width': 0.6 } })
      map.addLayer({
        id: 'selected',
        type: 'line',
        source: 'countries',
        filter: ['==', ['get', 'code'], ''],
        paint: { 'line-color': '#ffffff', 'line-width': 2.2 },
      })
      readyRef.current = true
      apply()
    })

    map.on('mousemove', 'fill', (e) => {
      const f = e.features?.[0]
      if (!f) return
      map.getCanvas().style.cursor = 'pointer'
      const code = (f.properties as { code: string }).code
      const name = (f.properties as { name: string }).name
      const r = dataRef.current.rows.find((x) => x.code === code)
      const line = r
        ? `<div style="color:${RISK[r.risk].color};font-weight:600">${r.risk_label}</div><div style="opacity:.8">${r.predicted_learning_years?.toFixed(1)} learning years (${r.year})</div>`
        : `<div style="opacity:.7">${dataRef.current.unscorable.includes(code) ? 'Not enough data to assess' : 'No data'}</div>`
      popup.setLngLat(e.lngLat).setHTML(`<div style="font-weight:700;margin-bottom:2px">${name}</div>${line}`).addTo(map)
    })
    map.on('mouseleave', 'fill', () => {
      map.getCanvas().style.cursor = ''
      popup.remove()
    })
    map.on('click', 'fill', (e) => {
      const f = e.features?.[0]
      if (!f) return
      const code = (f.properties as { code: string }).code
      selectRef.current?.(code)
    })

    const stop = () => {
      spinning = false
    }
    map.on('mousedown', stop)
    map.on('touchstart', stop)
    map.on('wheel', stop)
    if (spin) {
      timer = setInterval(() => {
        if (!spinning || !readyRef.current) return
        const c = map.getCenter()
        map.easeTo({ center: [c.lng + 6, c.lat], duration: 1000, easing: (t) => t })
      }, 1000)
    }

    return () => {
      if (timer) clearInterval(timer)
      readyRef.current = false
      map.remove()
      mapRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // repaint when data changes
  useEffect(() => {
    dataRef.current = { rows, unscorable, metric }
    apply()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, unscorable, metric])

  // highlight the selected country
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const set = () => map.getLayer('selected') && map.setFilter('selected', ['==', ['get', 'code'], selected ?? ''])
    if (readyRef.current) set()
    else map.once('load', set)
  }, [selected])

  return <div ref={el} className={className} />
}

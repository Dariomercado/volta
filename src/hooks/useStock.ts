import { useEffect, useState } from 'react'
import { PRODUCTS } from '../config/products'
import { hasSupabase, restGet } from '../lib/supabase'

/* Fila cruda de la tabla `stock`: llega de red, por eso `size`/`qty` sin forma fija */
interface StockRow {
  product_id: string
  size: number | string
  qty: number | string
}

/* Mapa producto -> talles agotados */
type SoldOutMap = Record<string, Set<number>>

/* Estado que expone el hook a los componentes */
export interface StockState {
  soldOut: SoldOutMap
  isSoldOut: (productId: string, size: number) => boolean
  ready: boolean
}

/* Cache en módulo: el stock se pide una vez por carga de página */
let cache: SoldOutMap | null = null
let inflight: Promise<SoldOutMap> | null = null

/* Fallback estático si Supabase no está configurado o la request falla */
const staticSoldOut = (): SoldOutMap => {
  const map: SoldOutMap = {}
  PRODUCTS.forEach((p) => { map[p.id] = new Set(p.soldOut || []) })
  return map
}

/**
 * Stock por producto/talle.
 * ready = false mientras carga: en ese momento se usa el fallback estático.
 */
export default function useStock(): StockState {
  const [soldOut, setSoldOut] = useState<SoldOutMap>(() => cache || staticSoldOut())
  const [ready, setReady] = useState(Boolean(cache) || !hasSupabase)

  useEffect(() => {
    if (cache || !hasSupabase) return
    let alive = true
    if (!inflight) {
      inflight = restGet<StockRow[]>('stock', '?select=product_id,size,qty')
        .then((rows) => {
          const map: SoldOutMap = {}
          PRODUCTS.forEach((p) => { map[p.id] = new Set<number>() })
          /* `hasSupabase` ya garantiza `restUrl`, así que acá nunca llega null */
          rows!.forEach((r) => {
            if (!map[r.product_id]) map[r.product_id] = new Set<number>()
            if (Number(r.qty) <= 0) map[r.product_id].add(Number(r.size))
          })
          return map
        })
        .catch(() => staticSoldOut())
    }
    inflight.then((map) => {
      cache = map
      if (!alive) return
      setSoldOut(map)
      setReady(true)
    })
    return () => { alive = false }
  }, [])

  const isSoldOut = (productId: string, size: number): boolean =>
    Boolean(soldOut[productId]?.has(Number(size)))

  return { soldOut, isSoldOut, ready }
}

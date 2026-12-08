import { useEffect, useState } from 'react'
import { PRODUCTS } from '../config/products.js'
import { hasSupabase, restGet } from '../lib/supabase.js'

/* Cache en módulo: el stock se pide una vez por carga de página */
let cache = null
let inflight = null

/* Fallback estático si Supabase no está configurado o la request falla */
const staticSoldOut = () => {
  const map = {}
  PRODUCTS.forEach((p) => { map[p.id] = new Set(p.soldOut || []) })
  return map
}

/**
 * Stock por producto/talle.
 * ready = false mientras carga: en ese momento se usa el fallback estático.
 */
export default function useStock() {
  const [soldOut, setSoldOut] = useState(() => cache || staticSoldOut())
  const [ready, setReady] = useState(Boolean(cache) || !hasSupabase)

  useEffect(() => {
    if (cache || !hasSupabase) return
    let alive = true
    if (!inflight) {
      inflight = restGet('stock', '?select=product_id,size,qty')
        .then((rows) => {
          const map = {}
          PRODUCTS.forEach((p) => { map[p.id] = new Set() })
          rows.forEach((r) => {
            if (!map[r.product_id]) map[r.product_id] = new Set()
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

  const isSoldOut = (productId, size) => Boolean(soldOut[productId]?.has(Number(size)))

  return { soldOut, isSoldOut, ready }
}

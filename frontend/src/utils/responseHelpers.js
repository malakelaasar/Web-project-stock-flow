function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj || {}, key)
}

function isPlainObject(v) {
  return v && typeof v === 'object' && !Array.isArray(v)
}

function safeNumber(v) {
  const n = Number(v)
  return Number.isFinite(n) ? n : undefined
}

/**
 * Legacy helper used by existing code (`unwrapData(response?.data)`).
 * Unwraps up to a couple `{ data: ... }` layers while avoiding breaking `{ items: [] }`.
 */
export function unwrapData(value) {
  if (value == null) return null
  let node = value

  if (isPlainObject(node) && hasOwn(node, 'data')) {
    node = node.data
  }

  // Avoid unwrapping further if it looks like a paginated result container.
  if (
    isPlainObject(node) &&
    hasOwn(node, 'data') &&
    !hasOwn(node, 'items') &&
    node.data !== undefined
  ) {
    node = node.data
  }

  return node
}

/**
 * Extracts the "core" payload from the backend response.
 * Supports:
 * - response.data
 * - response.data.data
 * - response.data.data.data (up to 2 levels of nesting)
 * - response.data.items
 */
export function extractData(response) {
  const root = response?.data
  if (root == null) return undefined

  let node = root
  if (isPlainObject(node) && hasOwn(node, 'data')) node = node.data
  if (isPlainObject(node) && hasOwn(node, 'data')) node = node.data
  return node
}

/**
 * Extracts an array from multiple possible backend shapes:
 * - response.data (array)
 * - response.data.data (array)
 * - response.data.data.items
 * - response.data.items
 */
export function extractArray(response) {
  const root = response?.data
  if (Array.isArray(root)) return root

  const data = extractData(response)
  if (Array.isArray(data)) return data
  if (isPlainObject(data) && Array.isArray(data.items)) return data.items

  // Extra explicit checks for requested shapes.
  if (Array.isArray(response?.data?.items)) return response.data.items
  if (Array.isArray(response?.data?.data?.items)) return response.data.data.items

  return []
}

function extractStatisticsNumbers(obj) {
  if (!isPlainObject(obj)) return {}

  const products = obj.products
  const users = obj.users

  const pickNum = (...candidates) => {
    for (const c of candidates) {
      const v = safeNumber(c)
      if (v !== undefined) return v
    }
    return undefined
  }

  const stats = {
    totalProducts: pickNum(obj.totalProducts, obj.total, products?.total),
    availableProducts: pickNum(obj.availableProducts, obj.available, products?.available),
    outOfStockProducts: pickNum(obj.outOfStockProducts, obj.outOfStock, products?.outOfStock),
    discontinuedProducts: pickNum(obj.discontinuedProducts, obj.discontinued, products?.discontinued),

    totalUsers: pickNum(obj.totalUsers, users?.total, users?.Total, users?.count, obj.totalUserCount),
    activeUsers: pickNum(obj.activeUsers, users?.active),
    inactiveUsers: pickNum(obj.inactiveUsers, users?.inactive),

    totalStatusChanges: pickNum(
      obj.totalStatusChanges,
      obj.totalStatusChange,
      obj.statusChangesTotal,
      obj.statusChanges
    ),
  }

  return stats
}

/**
 * Extracts statistics counts from multiple backend shapes.
 * The returned values may be undefined when the backend doesn't provide them.
 */
export function extractStatistics(response) {
  const root = response?.data
  if (root == null) return {}

  // Many APIs wrap as { success, data }.
  const dataPayload = isPlainObject(root) && hasOwn(root, 'data') ? root.data : root

  // If nested deeper: { data: { data: { ... } } }
  const deeper = isPlainObject(dataPayload) && hasOwn(dataPayload, 'data') ? dataPayload.data : dataPayload

  // Requested shapes may be either inside `products` or directly on the object.
  return {
    ...extractStatisticsNumbers(deeper),
    ...extractStatisticsNumbers(dataPayload),
    ...extractStatisticsNumbers(root),
  }
}

/**
 * Normalizes product status + quantity into stable UI buckets.
 * Returns one of:
 * - "OutOfStock"
 * - "Discontinued"
 * - "LowStock"
 * - "Available"
 * - "Unknown"
 */
export function normalizeStatus(status, quantity) {
  const q = safeNumber(quantity)
  const hasQuantity = q !== undefined

  const raw = status
  const hasStatus = raw !== undefined && raw !== null && raw !== ''

  const q0 = hasQuantity ? q : undefined

  // If backend returns enum numbers.
  if (typeof raw === 'number') {
    if (raw === 0) return 'Available'
    if (raw === 1) return 'OutOfStock'
    if (raw === 2) return 'Discontinued'
  }

  const s = typeof raw === 'string' ? raw.trim().toLowerCase() : ''

  const isOutOfStock =
    s === 'outofstock' ||
    s === 'out of stock' ||
    s === 'out-of-stock' ||
    (hasQuantity && q0 === 0)

  const isDiscontinued = s === 'discontinued'

  // Status-based override: discontinued should always remain discontinued.
  if (isDiscontinued) return 'Discontinued'

  // Out-of-stock override (status or quantity==0).
  if (isOutOfStock) return 'OutOfStock'

  // Quantity rules (UX expectation): low stock vs available.
  if (hasQuantity) {
    if (q0 > 0 && q0 <= 5) return 'LowStock'
    if (q0 > 5) return 'Available'
  }

  if (s === 'available' || s === 'in stock' || s === 'instock' || s === 'in-stock') return 'Available'

  // If both are missing, we don't know.
  if (!hasStatus && !hasQuantity) return 'Unknown'

  return 'Unknown'
}

// ---------------------------------------------------------------------------
// Backward compatible exports (existing code uses these names).
// ---------------------------------------------------------------------------

export function getObjectFromResponse(response, fallback = {}) {
  const data = extractData(response)
  return isPlainObject(data) ? data : fallback
}

export function getArrayFromResponse(response) {
  return extractArray(response)
}

export function getPaginatedFromResponse(response) {
  const data = extractData(response)
  if (isPlainObject(data)) {
    const items = Array.isArray(data.items) ? data.items : []
    return { ...data, items }
  }
  if (Array.isArray(data)) return { items: data }
  return { items: [] }
}

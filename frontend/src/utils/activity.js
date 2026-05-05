const ACTIVITY_KEY = 'pms_recent_activity'

export function addActivity(message) {
  if (!message) return
  const current = getActivities()
  const item = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    message: String(message),
    at: new Date().toISOString(),
  }
  const next = [item, ...current].slice(0, 20)
  localStorage.setItem(ACTIVITY_KEY, JSON.stringify(next))
}

export function getActivities() {
  try {
    const raw = localStorage.getItem(ACTIVITY_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

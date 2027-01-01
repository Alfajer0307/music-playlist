export function formatDuration(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0))
  const minutes = Math.floor(total / 60)
  const rest = total % 60
  return `${minutes}:${String(rest).padStart(2, '0')}`
}

export function formatTotalDuration(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  if (hours > 0) return `${hours} 小时 ${minutes} 分`
  return `${minutes} 分钟`
}

export function toSeconds(minutes, seconds) {
  return Number(minutes || 0) * 60 + Number(seconds || 0)
}

export function splitDuration(total) {
  const value = Math.max(0, Math.round(Number(total) || 0))
  return { minutes: Math.floor(value / 60), seconds: value % 60 }
}

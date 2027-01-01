const state = {
  items: [],
}

let seed = 0

export function pushToast(message, type = 'info') {
  const id = ++seed
  state.items.push({ id, message, type })
  setTimeout(() => {
    const index = state.items.findIndex((item) => item.id === id)
    if (index > -1) state.items.splice(index, 1)
  }, 2400)
}

export function useToast() {
  return {
    toasts: state.items,
    success: (message) => pushToast(message, 'success'),
    info: (message) => pushToast(message, 'info'),
    warn: (message) => pushToast(message, 'warn'),
  }
}

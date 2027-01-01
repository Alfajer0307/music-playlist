import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import './style.css'
import { usePlaylistStore, STORAGE_KEY } from './stores/playlist'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.mount('#app')

// ---- 持久化：状态变化后写入浏览器缓存（localStorage）----
const store = usePlaylistStore(pinia)
let timer = null

store.$subscribe((_mutation, state) => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(state.songs)
      )
    } catch (error) {
      console.warn('写入本地缓存失败', error)
    }
  }, 120)
})

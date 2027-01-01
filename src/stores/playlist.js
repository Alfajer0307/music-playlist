import { defineStore } from 'pinia'
import { seedSongs } from '../data/songs'

export const STORAGE_KEY = 'lumen-playlist-v1'

function loadSongs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seedSongs.map((song) => ({ ...song }))
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return seedSongs.map((song) => ({ ...song }))
    return parsed
  } catch (error) {
    console.warn('读取本地歌单失败，已回退到初始数据', error)
    return seedSongs.map((song) => ({ ...song }))
  }
}

export const usePlaylistStore = defineStore('playlist', {
  state: () => ({
    songs: loadSongs(),
    keyword: '',
    filter: 'all', // all | favorite
    sortBy: 'added', // added | title | artist | rating | duration
    view: 'grid', // grid | list
    batchMode: false,
    selectedIds: [],
  }),

  getters: {
    total(state) {
      return state.songs.length
    },
    favoriteCount(state) {
      return state.songs.filter((song) => song.favorite).length
    },
    totalDuration(state) {
      return state.songs.reduce((sum, song) => sum + Number(song.duration || 0), 0)
    },
    averageRating(state) {
      if (!state.songs.length) return 0
      const sum = state.songs.reduce((acc, song) => acc + Number(song.rating || 0), 0)
      return Math.round((sum / state.songs.length) * 10) / 10
    },
    visibleSongs(state) {
      const keyword = state.keyword.trim().toLowerCase()
      let list = state.songs.filter((song) => {
        if (state.filter === 'favorite' && !song.favorite) return false
        if (!keyword) return true
        return [song.title, song.artist, song.album]
          .join(' ')
          .toLowerCase()
          .includes(keyword)
      })

      const sorters = {
        added: (a, b) => (b.addedAt || 0) - (a.addedAt || 0),
        title: (a, b) => a.title.localeCompare(b.title, 'zh-Hans-CN'),
        artist: (a, b) => a.artist.localeCompare(b.artist, 'zh-Hans-CN'),
        rating: (a, b) => b.rating - a.rating,
        duration: (a, b) => b.duration - a.duration,
      }
      return [...list].sort(sorters[state.sortBy] || sorters.added)
    },
    selectedSongs(state) {
      return state.songs.filter((song) => state.selectedIds.includes(song.id))
    },
  },

  actions: {
    addSong(payload) {
      const song = {
        id: `s${Date.now()}`,
        title: payload.title?.trim() || '未命名歌曲',
        artist: payload.artist?.trim() || '未知歌手',
        album: payload.album?.trim() || '未知专辑',
        duration: Number(payload.duration) || 0,
        favorite: Boolean(payload.favorite),
        rating: Number(payload.rating) || 0,
        cover: Math.floor(Math.random() * 6),
        addedAt: Date.now(),
      }
      this.songs.unshift(song)
      return song
    },
    updateSong(id, payload) {
      const target = this.songs.find((song) => song.id === id)
      if (!target) return null
      Object.assign(target, {
        title: payload.title?.trim() || target.title,
        artist: payload.artist?.trim() || target.artist,
        album: payload.album?.trim() || target.album,
        duration: payload.duration === undefined ? target.duration : Number(payload.duration),
        favorite: payload.favorite === undefined ? target.favorite : Boolean(payload.favorite),
        rating: payload.rating === undefined ? target.rating : Number(payload.rating),
      })
      return target
    },
    removeSong(id) {
      const index = this.songs.findIndex((song) => song.id === id)
      if (index > -1) this.songs.splice(index, 1)
      this.selectedIds = this.selectedIds.filter((item) => item !== id)
    },
    removeMany(ids) {
      const set = new Set(ids)
      this.songs = this.songs.filter((song) => !set.has(song.id))
      this.selectedIds = this.selectedIds.filter((id) => !set.has(id))
    },
    toggleFavorite(id) {
      const target = this.songs.find((song) => song.id === id)
      if (target) target.favorite = !target.favorite
      return target?.favorite
    },
    setRating(id, rating) {
      const target = this.songs.find((song) => song.id === id)
      if (target) target.rating = Math.max(0, Math.min(5, Number(rating)))
    },
    toggleSelect(id) {
      if (this.selectedIds.includes(id)) {
        this.selectedIds = this.selectedIds.filter((item) => item !== id)
      } else {
        this.selectedIds.push(id)
      }
    },
    selectAll(ids) {
      this.selectedIds = [...ids]
    },
    clearSelection() {
      this.selectedIds = []
    },
    exitBatchMode() {
      this.batchMode = false
      this.selectedIds = []
    },
    resetAll() {
      this.songs = seedSongs.map((song) => ({ ...song }))
      this.selectedIds = []
    },
  },
})

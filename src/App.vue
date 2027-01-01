<template>
  <div class="app">
    <header class="topbar">
      <div class="brand">
        <div class="logo">♪</div>
        <div>
          <h1>Lumen 音乐歌单</h1>
          <p>Vue 3 + Pinia + 本地缓存 · 个人音乐歌单管理系统</p>
        </div>
      </div>

      <div class="top-actions">
        <div class="search">
          <span class="ico">⌕</span>
          <input
            v-model="store.keyword"
            placeholder="搜索歌名 / 歌手 / 专辑"
            aria-label="搜索歌曲"
          />
          <button v-if="store.keyword" class="clear" @click="store.keyword = ''">×</button>
        </div>
        <button class="btn ghost" :class="{ on: store.batchMode }" @click="toggleBatch">
          {{ store.batchMode ? '退出批量' : '批量管理' }}
        </button>
        <button class="btn primary" @click="openCreate">+ 添加歌曲</button>
      </div>
    </header>

    <section class="stats">
      <div class="stat">
        <span class="label">曲目总数</span>
        <strong>{{ store.total }}</strong>
        <em>首</em>
      </div>
      <div class="stat">
        <span class="label">已收藏</span>
        <strong>{{ store.favoriteCount }}</strong>
        <em>首</em>
      </div>
      <div class="stat">
        <span class="label">总时长</span>
        <strong>{{ formatTotalDuration(store.totalDuration) }}</strong>
      </div>
      <div class="stat">
        <span class="label">平均评分</span>
        <strong>{{ store.averageRating }}</strong>
        <em>/ 5</em>
      </div>
    </section>

    <section class="toolbar">
      <div class="tabs">
        <button
          class="tab"
          :class="{ active: store.filter === 'all' }"
          @click="store.filter = 'all'"
        >
          全部歌曲
          <span>{{ store.total }}</span>
        </button>
        <button
          class="tab"
          :class="{ active: store.filter === 'favorite' }"
          @click="store.filter = 'favorite'"
        >
          我的收藏
          <span>{{ store.favoriteCount }}</span>
        </button>
      </div>

      <div class="tools">
        <select v-model="store.sortBy" class="select" aria-label="排序方式">
          <option value="added">按添加时间</option>
          <option value="title">按歌名</option>
          <option value="artist">按歌手</option>
          <option value="rating">按评分</option>
          <option value="duration">按时长</option>
        </select>

        <div class="switch-view">
          <button
            :class="{ active: store.view === 'grid' }"
            title="卡片视图"
            @click="store.view = 'grid'"
          >
            ▦
          </button>
          <button
            :class="{ active: store.view === 'list' }"
            title="列表视图"
            @click="store.view = 'list'"
          >
            ☰
          </button>
        </div>
      </div>
    </section>

    <transition name="fade">
      <div v-if="store.batchMode" class="batch-bar">
        <span>已选择 <strong>{{ store.selectedIds.length }}</strong> / {{ store.visibleSongs.length }} 首</span>
        <div class="batch-actions">
          <button class="btn ghost sm" @click="selectAllVisible">全选当前列表</button>
          <button class="btn ghost sm" @click="store.clearSelection()">清空选择</button>
          <button
            class="btn danger sm"
            :disabled="!store.selectedIds.length"
            @click="askBatchDelete"
          >
            批量删除（{{ store.selectedIds.length }}）
          </button>
        </div>
      </div>
    </transition>

    <main class="content">
      <div v-if="!store.visibleSongs.length" class="empty">
        <div class="empty-icon">♫</div>
        <h3>这里还空着</h3>
        <p>
          {{ store.keyword ? '没有匹配的歌曲，换个关键词试试' : '当前分类下没有歌曲，添加一首吧' }}
        </p>
        <button class="btn primary" @click="openCreate">+ 添加歌曲</button>
      </div>

      <transition-group v-else-if="store.view === 'grid'" name="list" tag="div" class="grid">
        <SongCard
          v-for="song in store.visibleSongs"
          :key="song.id"
          :song="song"
          :batch-mode="store.batchMode"
          :selected="store.selectedIds.includes(song.id)"
          @edit="openEdit"
          @remove="askDelete"
          @toggle-fav="toggleFavorite"
          @toggle-select="store.toggleSelect"
          @rate="rate"
        />
      </transition-group>

      <div v-else class="list">
        <div class="list-head">
          <span v-if="store.batchMode" class="c-pick" />
          <span class="c-thumb" />
          <span class="c-main">歌曲 / 歌手</span>
          <span class="c-album">专辑</span>
          <span class="c-time">时长</span>
          <span class="c-rate">评分</span>
          <span class="c-ops">操作</span>
        </div>
        <transition-group name="list" tag="div" class="list-body">
          <SongRow
            v-for="song in store.visibleSongs"
            :key="song.id"
            :song="song"
            :batch-mode="store.batchMode"
            :selected="store.selectedIds.includes(song.id)"
            @edit="openEdit"
            @remove="askDelete"
            @toggle-fav="toggleFavorite"
            @toggle-select="store.toggleSelect"
            @rate="rate"
          />
        </transition-group>
      </div>
    </main>

    <footer class="foot">
      <span>数据保存在浏览器 localStorage 中，刷新或重开页面都不会丢失</span>
      <button class="link" @click="askReset">恢复初始歌单</button>
    </footer>

    <SongDialog
      :open="dialogOpen"
      :song="editingSong"
      @close="closeDialog"
      @save="saveSong"
    />

    <ConfirmDialog
      :open="confirmOpen"
      :title="confirmPayload.title"
      :message="confirmPayload.message"
      :confirm-text="confirmPayload.confirmText"
      @cancel="closeConfirm"
      @confirm="runConfirm"
    />

    <ToastHost />
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { usePlaylistStore } from './stores/playlist'
import { useToast } from './composables/useToast'
import { formatTotalDuration } from './utils/format'
import SongCard from './components/SongCard.vue'
import SongRow from './components/SongRow.vue'
import SongDialog from './components/SongDialog.vue'
import ConfirmDialog from './components/ConfirmDialog.vue'
import ToastHost from './components/ToastHost.vue'

const store = usePlaylistStore()
const toast = useToast()

const dialogOpen = ref(false)
const editingSong = ref(null)

const confirmOpen = ref(false)
const confirmPayload = ref({ title: '', message: '', confirmText: '确认删除' })
const pendingAction = ref(null)

function openCreate() {
  editingSong.value = null
  dialogOpen.value = true
}

function openEdit(song) {
  editingSong.value = song
  dialogOpen.value = true
}

function closeDialog() {
  dialogOpen.value = false
  editingSong.value = null
}

function saveSong(payload) {
  if (editingSong.value) {
    store.updateSong(editingSong.value.id, payload)
    toast.success('歌曲信息已更新')
  } else {
    store.addSong(payload)
    toast.success(`《${payload.title}》已加入歌单`)
  }
  closeDialog()
}

function toggleFavorite(id) {
  const favorite = store.toggleFavorite(id)
  toast.info(favorite ? '已加入收藏' : '已取消收藏')
}

function rate(id, value) {
  store.setRating(id, value)
}

function toggleBatch() {
  if (store.batchMode) {
    store.exitBatchMode()
  } else {
    store.batchMode = true
    store.clearSelection()
  }
}

function selectAllVisible() {
  store.selectAll(store.visibleSongs.map((song) => song.id))
}

function askDelete(id) {
  const song = store.songs.find((item) => item.id === id)
  pendingAction.value = { type: 'single', ids: [id] }
  confirmPayload.value = {
    title: '删除这首歌？',
    message: `即将删除《${song?.title ?? ''}》，删除后可以点底部「恢复初始歌单」找回演示数据。`,
    confirmText: '确认删除',
  }
  confirmOpen.value = true
}

function askBatchDelete() {
  if (!store.selectedIds.length) return
  pendingAction.value = { type: 'batch', ids: [...store.selectedIds] }
  confirmPayload.value = {
    title: `批量删除 ${store.selectedIds.length} 首歌？`,
    message: '所选歌曲会一次性从歌单中移除，该操作不可撤销。',
    confirmText: '全部删除',
  }
  confirmOpen.value = true
}

function askReset() {
  pendingAction.value = { type: 'reset', ids: [] }
  confirmPayload.value = {
    title: '恢复初始歌单？',
    message: '会用 10 首示例歌曲覆盖当前歌单，本地缓存的修改将被清除。',
    confirmText: '恢复初始数据',
  }
  confirmOpen.value = true
}

function closeConfirm() {
  confirmOpen.value = false
  pendingAction.value = null
}

function runConfirm() {
  const action = pendingAction.value
  if (!action) return
  if (action.type === 'single') {
    store.removeSong(action.ids[0])
    toast.warn('已删除 1 首歌')
  } else if (action.type === 'batch') {
    store.removeMany(action.ids)
    toast.warn(`已删除 ${action.ids.length} 首歌`)
    store.clearSelection()
  } else if (action.type === 'reset') {
    store.resetAll()
    toast.success('已恢复初始歌单')
  }
  closeConfirm()
}

function onKeydown(event) {
  if (event.key !== 'Escape') return
  if (confirmOpen.value) closeConfirm()
  else if (dialogOpen.value) closeDialog()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))

const selectedCount = computed(() => store.selectedIds.length)
</script>

<style scoped>
.app {
  max-width: 1180px;
  margin: 0 auto;
  padding: 26px 22px 40px;
}

.topbar {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}
.logo {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  font-size: 22px;
  color: #fff;
  background: linear-gradient(135deg, var(--brand), var(--brand-2));
  box-shadow: 0 12px 26px rgba(139, 123, 255, 0.4);
}
.brand h1 {
  margin: 0;
  font-size: 20px;
  letter-spacing: 0.2px;
}
.brand p {
  margin: 3px 0 0;
  font-size: 12px;
  color: var(--text-dim);
}

.top-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.search {
  position: relative;
  display: flex;
  align-items: center;
}
.search input {
  width: 260px;
  padding: 9px 34px 9px 32px;
  border-radius: 11px;
  border: 1px solid var(--border);
  background: rgba(10, 8, 24, 0.55);
  color: var(--text);
  font-size: 13px;
  outline: none;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}
.search input:focus {
  border-color: var(--brand);
  box-shadow: 0 0 0 3px rgba(139, 123, 255, 0.16);
}
.search .ico {
  position: absolute;
  left: 11px;
  font-size: 14px;
  color: var(--text-dim);
}
.search .clear {
  position: absolute;
  right: 8px;
  border: none;
  background: none;
  color: var(--text-dim);
  font-size: 15px;
}

.btn {
  border-radius: 11px;
  padding: 9px 15px;
  font-size: 13px;
  border: 1px solid transparent;
  transition: all 0.16s ease;
  white-space: nowrap;
}
.btn.ghost {
  background: rgba(255, 255, 255, 0.04);
  border-color: var(--border);
  color: #ded9ff;
}
.btn.ghost:hover {
  background: rgba(139, 123, 255, 0.14);
  border-color: rgba(160, 148, 255, 0.45);
}
.btn.ghost.on {
  background: rgba(139, 123, 255, 0.22);
  border-color: rgba(160, 148, 255, 0.6);
  color: #fff;
}
.btn.primary {
  background: linear-gradient(135deg, var(--brand), var(--brand-2));
  color: #fff;
  font-weight: 600;
  box-shadow: 0 12px 26px rgba(139, 123, 255, 0.34);
}
.btn.primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 16px 32px rgba(139, 123, 255, 0.44);
}
.btn.danger {
  background: linear-gradient(135deg, #ff5f73, #ff8f6b);
  color: #fff;
  font-weight: 600;
}
.btn.danger:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.btn.sm {
  padding: 6px 11px;
  font-size: 12px;
}

.stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}
.stat {
  padding: 14px 16px;
  border-radius: 16px;
  background: var(--panel);
  border: 1px solid var(--border);
  backdrop-filter: blur(12px);
  box-shadow: 0 10px 26px rgba(4, 2, 16, 0.35);
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px;
}
.stat .label {
  width: 100%;
  font-size: 12px;
  color: var(--text-dim);
}
.stat strong {
  font-size: 21px;
  font-weight: 700;
  letter-spacing: 0.3px;
}
.stat em {
  font-style: normal;
  font-size: 12px;
  color: var(--text-dim);
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}
.tabs {
  display: inline-flex;
  gap: 6px;
  padding: 4px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid var(--border);
}
.tab {
  border: none;
  background: none;
  color: var(--text-dim);
  font-size: 13px;
  padding: 7px 13px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  transition: all 0.16s ease;
}
.tab span {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
}
.tab.active {
  background: linear-gradient(135deg, rgba(139, 123, 255, 0.9), rgba(255, 123, 213, 0.8));
  color: #fff;
}
.tab.active span {
  background: rgba(0, 0, 0, 0.2);
}

.tools {
  display: flex;
  align-items: center;
  gap: 10px;
}
.select {
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: rgba(10, 8, 24, 0.6);
  color: var(--text);
  font-size: 12.5px;
  outline: none;
}
.switch-view {
  display: inline-flex;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid var(--border);
}
.switch-view button {
  width: 34px;
  height: 32px;
  border: none;
  background: rgba(10, 8, 24, 0.5);
  color: var(--text-dim);
  font-size: 14px;
}
.switch-view button.active {
  background: rgba(139, 123, 255, 0.3);
  color: #fff;
}

.batch-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 10px 14px;
  margin-bottom: 14px;
  border-radius: 13px;
  background: rgba(139, 123, 255, 0.12);
  border: 1px solid rgba(160, 148, 255, 0.35);
  font-size: 13px;
  color: #ded9ff;
}
.batch-bar strong {
  color: #fff;
}
.batch-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.content {
  min-height: 300px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(215px, 1fr));
  gap: 16px;
  position: relative;
}

.list {
  border-radius: 16px;
  border: 1px solid var(--border);
  background: var(--panel);
  backdrop-filter: blur(12px);
  overflow: hidden;
}
.list-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 22px;
  font-size: 11.5px;
  color: var(--text-dim);
  border-bottom: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.03);
}
.list-head .c-pick {
  width: 18px;
}
.list-head .c-thumb {
  width: 44px;
}
.list-head .c-main {
  flex: 1 1 0;
}
.list-head .c-album {
  flex: 0 0 21%;
}
.list-head .c-time {
  flex: 0 0 54px;
}
.list-head .c-rate {
  flex: 0 0 86px;
}
.list-head .c-ops {
  flex: none;
  width: 132px;
  text-align: right;
}
.list-body {
  position: relative;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.empty {
  padding: 60px 20px;
  text-align: center;
  border-radius: 18px;
  border: 1px dashed rgba(160, 148, 255, 0.35);
  background: rgba(255, 255, 255, 0.02);
}
.empty-icon {
  font-size: 36px;
  color: rgba(160, 148, 255, 0.7);
}
.empty h3 {
  margin: 10px 0 6px;
  font-size: 16px;
}
.empty p {
  margin: 0 0 16px;
  font-size: 13px;
  color: var(--text-dim);
}

.foot {
  margin-top: 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
  color: var(--text-dim);
  flex-wrap: wrap;
}
.link {
  border: none;
  background: none;
  color: rgba(160, 148, 255, 0.9);
  font-size: 12px;
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media (max-width: 900px) {
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .search input {
    width: 180px;
  }
  .list-head {
    display: none;
  }
}
</style>

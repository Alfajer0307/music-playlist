<template>
  <article class="song-card" :class="{ selected }">
    <div class="cover" :style="{ backgroundImage: coverOf(song.cover) }">
      <span class="initial">{{ song.title.slice(0, 1).toUpperCase() }}</span>
      <span class="duration">{{ formatDuration(song.duration) }}</span>

      <label v-if="batchMode" class="pick" @click.stop>
        <input type="checkbox" :checked="selected" @change="$emit('toggle-select', song.id)" />
        <span />
      </label>

      <button
        class="heart"
        :class="{ active: song.favorite }"
        :title="song.favorite ? '取消收藏' : '加入收藏'"
        @click.stop="$emit('toggle-fav', song.id)"
      >
        {{ song.favorite ? '♥' : '♡' }}
      </button>
    </div>

    <div class="body">
      <h3 class="title" :title="song.title">{{ song.title }}</h3>
      <p class="artist">{{ song.artist }}</p>

      <div class="meta">
        <span class="chip">{{ song.album }}</span>
      </div>

      <div class="footer">
        <RatingStars
          :model-value="song.rating"
          @update:model-value="$emit('rate', song.id, $event)"
        />
        <div class="actions">
          <button class="ghost" title="编辑歌曲信息" @click.stop="$emit('edit', song)">
            编辑
          </button>
          <button class="ghost danger" title="删除这首歌" @click.stop="$emit('remove', song.id)">
            删除
          </button>
        </div>
      </div>
    </div>
  </article>
</template>

<script setup>
import RatingStars from './RatingStars.vue'
import { coverOf } from '../data/covers'
import { formatDuration } from '../utils/format'

defineProps({
  song: { type: Object, required: true },
  batchMode: { type: Boolean, default: false },
  selected: { type: Boolean, default: false },
})
defineEmits(['edit', 'remove', 'toggle-fav', 'toggle-select', 'rate'])
</script>

<style scoped>
.song-card {
  position: relative;
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--panel);
  border: 1px solid var(--border);
  box-shadow: var(--shadow);
  backdrop-filter: blur(14px);
  transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
}
.song-card:hover {
  transform: translateY(-5px);
  border-color: rgba(160, 148, 255, 0.45);
  box-shadow: 0 22px 46px rgba(6, 3, 24, 0.62);
}
.song-card.selected {
  border-color: var(--brand);
  box-shadow: 0 0 0 2px rgba(139, 123, 255, 0.35), var(--shadow);
}

.cover {
  position: relative;
  height: 132px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-size: cover;
}
.cover::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(10, 8, 24, 0) 35%, rgba(10, 8, 24, 0.72) 100%);
}
.initial {
  position: relative;
  z-index: 1;
  font-size: 46px;
  font-weight: 800;
  color: rgba(14, 12, 32, 0.35);
  letter-spacing: -2px;
}
.duration {
  position: absolute;
  right: 10px;
  bottom: 8px;
  z-index: 2;
  font-size: 11px;
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(8, 6, 20, 0.6);
  color: #ede9ff;
  backdrop-filter: blur(6px);
}
.heart {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 2;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(10, 8, 24, 0.42);
  color: #fff;
  font-size: 15px;
  line-height: 1;
  display: grid;
  place-items: center;
  backdrop-filter: blur(6px);
  transition: transform 0.18s ease, background 0.18s ease, color 0.18s ease;
}
.heart:hover {
  transform: scale(1.12);
}
.heart.active {
  background: rgba(255, 107, 129, 0.92);
  border-color: transparent;
  color: #fff;
}

.pick {
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 3;
  cursor: pointer;
}
.pick input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}
.pick span {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.55);
  background: rgba(10, 8, 24, 0.45);
  transition: background 0.15s ease, border-color 0.15s ease;
}
.pick input:checked + span {
  background: var(--brand);
  border-color: var(--brand);
}
.pick input:checked + span::after {
  content: '✓';
  font-size: 12px;
  color: #fff;
}

.body {
  padding: 12px 14px 13px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.title {
  margin: 0;
  font-size: 15px;
  font-weight: 650;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.artist {
  margin: 0;
  font-size: 12.5px;
  color: var(--text-dim);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.meta {
  display: flex;
  gap: 6px;
  margin-top: 2px;
}
.chip {
  font-size: 11px;
  color: #cfc8ff;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(139, 123, 255, 0.16);
  border: 1px solid rgba(139, 123, 255, 0.22);
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 6px;
  gap: 8px;
}
.actions {
  display: flex;
  gap: 6px;
}
.ghost {
  border: 1px solid rgba(150, 140, 220, 0.22);
  background: rgba(255, 255, 255, 0.03);
  color: #cfc8f2;
  font-size: 11.5px;
  padding: 4px 9px;
  border-radius: 8px;
  transition: all 0.16s ease;
}
.ghost:hover {
  color: #fff;
  border-color: rgba(160, 148, 255, 0.5);
  background: rgba(139, 123, 255, 0.16);
}
.ghost.danger:hover {
  color: #fff;
  border-color: rgba(255, 107, 129, 0.55);
  background: rgba(255, 107, 129, 0.2);
}
</style>

<template>
  <div class="song-row" :class="{ selected }">
    <label v-if="batchMode" class="pick">
      <input type="checkbox" :checked="selected" @change="$emit('toggle-select', song.id)" />
      <span />
    </label>

    <div class="thumb" :style="{ backgroundImage: coverOf(song.cover) }">
      {{ song.title.slice(0, 1).toUpperCase() }}
    </div>

    <div class="main">
      <strong :title="song.title">{{ song.title }}</strong>
      <span class="artist">{{ song.artist }}</span>
    </div>

    <span class="album" :title="song.album">{{ song.album }}</span>
    <span class="time">{{ formatDuration(song.duration) }}</span>

    <div class="rate">
      <RatingStars
        :model-value="song.rating"
        @update:model-value="$emit('rate', song.id, $event)"
      />
    </div>

    <div class="ops">
      <button
        class="heart"
        :class="{ active: song.favorite }"
        :title="song.favorite ? '取消收藏' : '加入收藏'"
        @click="$emit('toggle-fav', song.id)"
      >
        {{ song.favorite ? '♥' : '♡' }}
      </button>
      <button class="ghost" @click="$emit('edit', song)">编辑</button>
      <button class="ghost danger" @click="$emit('remove', song.id)">删除</button>
    </div>
  </div>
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
.song-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 14px;
  border-radius: 14px;
  border: 1px solid transparent;
  background: rgba(255, 255, 255, 0.02);
  transition: background 0.18s ease, border-color 0.18s ease, transform 0.18s ease;
}
.song-row:hover {
  background: rgba(139, 123, 255, 0.1);
  border-color: rgba(160, 148, 255, 0.3);
}
.song-row.selected {
  background: rgba(139, 123, 255, 0.16);
  border-color: rgba(160, 148, 255, 0.5);
}
.pick {
  cursor: pointer;
  display: grid;
  place-items: center;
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
  width: 18px;
  height: 18px;
  border-radius: 5px;
  border: 1px solid rgba(255, 255, 255, 0.4);
  background: rgba(10, 8, 24, 0.4);
}
.pick input:checked + span {
  background: var(--brand);
  border-color: var(--brand);
}
.pick input:checked + span::after {
  content: '✓';
  font-size: 11px;
  color: #fff;
}
.thumb {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-size: 16px;
  font-weight: 800;
  color: rgba(12, 10, 26, 0.4);
  background-size: cover;
}
.main {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.main strong {
  font-size: 14px;
  font-weight: 620;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.artist {
  font-size: 12px;
  color: var(--text-dim);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.album {
  flex: 0 0 21%;
  min-width: 0;
  font-size: 12.5px;
  color: #c9c3ea;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.time {
  flex: 0 0 54px;
  font-size: 12.5px;
  color: var(--text-dim);
  font-variant-numeric: tabular-nums;
}
.rate {
  flex: 0 0 86px;
}
.ops {
  flex: none;
  display: flex;
  align-items: center;
  gap: 6px;
  justify-content: flex-end;
}
.heart {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.04);
  color: #ded9ff;
  font-size: 13px;
  line-height: 1;
  transition: all 0.16s ease;
}
.heart:hover {
  transform: scale(1.1);
}
.heart.active {
  background: rgba(255, 107, 129, 0.9);
  border-color: transparent;
  color: #fff;
}
.ghost {
  border: 1px solid rgba(150, 140, 220, 0.22);
  background: rgba(255, 255, 255, 0.03);
  color: #cfc8f2;
  font-size: 11.5px;
  padding: 4px 9px;
  border-radius: 8px;
  white-space: nowrap;
  transition: all 0.16s ease;
}
.ghost:hover {
  color: #fff;
  border-color: rgba(160, 148, 255, 0.5);
  background: rgba(139, 123, 255, 0.16);
}
.ghost.danger:hover {
  border-color: rgba(255, 107, 129, 0.55);
  background: rgba(255, 107, 129, 0.2);
  color: #fff;
}
@media (max-width: 880px) {
  .album,
  .time,
  .rate {
    display: none;
  }
}
</style>

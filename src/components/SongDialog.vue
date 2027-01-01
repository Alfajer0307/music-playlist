<template>
  <transition name="fade">
    <div v-if="open" class="overlay" @click.self="$emit('close')">
      <transition name="pop" appear>
        <div class="dialog" role="dialog" aria-modal="true">
          <header class="head">
            <div>
              <h2>{{ isEdit ? '编辑歌曲信息' : '添加一首新歌' }}</h2>
              <p>{{ isEdit ? '修改后立即写入本地缓存' : '填写歌曲信息，加入你的私人歌单' }}</p>
            </div>
            <button class="close" title="关闭" @click="$emit('close')">×</button>
          </header>

          <div class="form">
            <label class="field">
              <span>歌曲名 *</span>
              <input v-model="form.title" placeholder="例如：晴天" maxlength="40" />
            </label>

            <label class="field">
              <span>歌手 *</span>
              <input v-model="form.artist" placeholder="例如：周杰伦" maxlength="30" />
            </label>

            <label class="field span2">
              <span>专辑</span>
              <input v-model="form.album" placeholder="例如：叶惠美" maxlength="40" />
            </label>

            <div class="field">
              <span>时长（分 : 秒）</span>
              <div class="duration">
                <input v-model.number="minutes" type="number" min="0" max="99" />
                <em>:</em>
                <input v-model.number="seconds" type="number" min="0" max="59" />
              </div>
            </div>

            <div class="field">
              <span>评分</span>
              <div class="rate-line">
                <RatingStars v-model="form.rating" />
                <em>{{ form.rating ? `${form.rating} 星` : '未评分' }}</em>
              </div>
            </div>

            <label class="field span2 switch-line">
              <span>收藏状态</span>
              <button
                class="switch"
                :class="{ on: form.favorite }"
                type="button"
                @click="form.favorite = !form.favorite"
              >
                <i />
                <em>{{ form.favorite ? '已收藏' : '未收藏' }}</em>
              </button>
            </label>
          </div>

          <p v-if="error" class="error">{{ error }}</p>

          <footer class="foot">
            <button class="btn ghost" @click="$emit('close')">取消</button>
            <button class="btn primary" @click="submit">
              {{ isEdit ? '保存修改' : '添加歌曲' }}
            </button>
          </footer>
        </div>
      </transition>
    </div>
  </transition>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import RatingStars from './RatingStars.vue'
import { splitDuration, toSeconds } from '../utils/format'

const props = defineProps({
  open: { type: Boolean, default: false },
  song: { type: Object, default: null },
})
const emit = defineEmits(['close', 'save'])

const isEdit = computed(() => Boolean(props.song))
const form = reactive({ title: '', artist: '', album: '', duration: 0, rating: 0, favorite: false })
const minutes = ref(3)
const seconds = ref(30)
const error = ref('')

watch(
  () => [props.open, props.song],
  () => {
    if (!props.open) return
    error.value = ''
    if (props.song) {
      Object.assign(form, {
        title: props.song.title,
        artist: props.song.artist,
        album: props.song.album,
        duration: props.song.duration,
        rating: props.song.rating,
        favorite: props.song.favorite,
      })
      const parts = splitDuration(props.song.duration)
      minutes.value = parts.minutes
      seconds.value = parts.seconds
    } else {
      Object.assign(form, { title: '', artist: '', album: '', duration: 210, rating: 0, favorite: false })
      minutes.value = 3
      seconds.value = 30
    }
  },
  { immediate: true }
)

function submit() {
  if (!form.title.trim()) {
    error.value = '请填写歌曲名'
    return
  }
  if (!form.artist.trim()) {
    error.value = '请填写歌手'
    return
  }
  const total = toSeconds(minutes.value, seconds.value)
  if (total <= 0) {
    error.value = '时长需要大于 0 秒'
    return
  }
  error.value = ''
  emit('save', {
    title: form.title,
    artist: form.artist,
    album: form.album,
    duration: total,
    rating: form.rating,
    favorite: form.favorite,
  })
}
</script>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(6, 4, 18, 0.62);
  backdrop-filter: blur(8px);
}
.dialog {
  width: min(560px, 100%);
  border-radius: 20px;
  padding: 22px 24px 18px;
  background: var(--panel-strong);
  border: 1px solid rgba(160, 148, 255, 0.24);
  box-shadow: 0 30px 70px rgba(3, 1, 12, 0.7);
}
.head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}
.head h2 {
  margin: 0 0 4px;
  font-size: 18px;
}
.head p {
  margin: 0;
  font-size: 12.5px;
  color: var(--text-dim);
}
.close {
  border: none;
  background: rgba(255, 255, 255, 0.06);
  color: #ded9ff;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  font-size: 18px;
  line-height: 1;
}
.close:hover {
  background: rgba(255, 255, 255, 0.14);
}
.form {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 13px 14px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 12.5px;
  color: var(--text-dim);
}
.field.span2 {
  grid-column: span 2;
}
.field input {
  width: 100%;
  padding: 9px 12px;
  border-radius: 10px;
  border: 1px solid rgba(150, 140, 220, 0.26);
  background: rgba(10, 8, 24, 0.55);
  color: var(--text);
  font-size: 13.5px;
  outline: none;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}
.field input:focus {
  border-color: var(--brand);
  box-shadow: 0 0 0 3px rgba(139, 123, 255, 0.18);
}
.duration {
  display: flex;
  align-items: center;
  gap: 6px;
}
.duration input {
  text-align: center;
}
.duration em {
  color: var(--text-dim);
  font-style: normal;
}
.rate-line {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 12px;
  border-radius: 10px;
  border: 1px solid rgba(150, 140, 220, 0.2);
  background: rgba(10, 8, 24, 0.4);
}
.rate-line em {
  font-style: normal;
  font-size: 12px;
  color: var(--text-dim);
}
.switch-line {
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 4px 0;
}
.switch {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 1px solid rgba(150, 140, 220, 0.26);
  background: rgba(10, 8, 24, 0.5);
  color: var(--text-dim);
  border-radius: 999px;
  padding: 5px 12px 5px 6px;
  font-size: 12px;
  transition: all 0.18s ease;
}
.switch i {
  width: 30px;
  height: 18px;
  border-radius: 999px;
  background: rgba(150, 140, 220, 0.4);
  position: relative;
  transition: background 0.2s ease;
}
.switch i::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.2s ease;
}
.switch.on {
  color: #fff;
  border-color: rgba(255, 107, 129, 0.5);
  background: rgba(255, 107, 129, 0.18);
}
.switch.on i {
  background: var(--danger);
}
.switch.on i::after {
  transform: translateX(12px);
}
.switch em {
  font-style: normal;
}
.error {
  margin: 12px 0 0;
  font-size: 12.5px;
  color: var(--danger);
}
.foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 18px;
}
.btn {
  border-radius: 10px;
  padding: 9px 18px;
  font-size: 13.5px;
  border: 1px solid transparent;
  transition: all 0.16s ease;
}
.btn.ghost {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(150, 140, 220, 0.24);
  color: #ded9ff;
}
.btn.ghost:hover {
  background: rgba(255, 255, 255, 0.12);
}
.btn.primary {
  background: linear-gradient(135deg, var(--brand), var(--brand-2));
  color: #fff;
  font-weight: 600;
  box-shadow: 0 10px 24px rgba(139, 123, 255, 0.35);
}
.btn.primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 14px 30px rgba(139, 123, 255, 0.45);
}
</style>

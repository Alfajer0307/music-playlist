<template>
  <div class="stars" :class="{ readonly }">
    <button
      v-for="star in 5"
      :key="star"
      type="button"
      class="star"
      :class="{ on: star <= modelValue }"
      :disabled="readonly"
      :title="`${star} 星`"
      @click="pick(star)"
    >
      ★
    </button>
    <span v-if="showValue" class="value">{{ modelValue.toFixed(1) }}</span>
  </div>
</template>

<script setup>
const props = defineProps({
  modelValue: { type: Number, default: 0 },
  readonly: { type: Boolean, default: false },
  showValue: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue'])

function pick(star) {
  if (props.readonly) return
  // 再次点击同一星值则清零，方便取消评分
  emit('update:modelValue', props.modelValue === star ? 0 : star)
}
</script>

<style scoped>
.stars {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}
.star {
  background: none;
  border: none;
  padding: 0 1px;
  font-size: 13px;
  line-height: 1;
  color: rgba(178, 170, 220, 0.35);
  transition: color 0.15s ease, transform 0.15s ease;
}
.stars:not(.readonly) .star:hover {
  transform: scale(1.18);
}
.star.on {
  color: #ffd166;
  text-shadow: 0 0 10px rgba(255, 209, 102, 0.5);
}
.readonly .star {
  cursor: default;
}
.value {
  margin-left: 6px;
  font-size: 12px;
  color: var(--text-dim);
}
</style>

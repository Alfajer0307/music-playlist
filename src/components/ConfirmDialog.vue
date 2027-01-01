<template>
  <transition name="fade">
    <div v-if="open" class="overlay" @click.self="$emit('cancel')">
      <transition name="pop" appear>
        <div class="confirm">
          <div class="icon">!</div>
          <h3>{{ title }}</h3>
          <p>{{ message }}</p>
          <div class="foot">
            <button class="btn ghost" @click="$emit('cancel')">再想想</button>
            <button class="btn danger" @click="$emit('confirm')">{{ confirmText }}</button>
          </div>
        </div>
      </transition>
    </div>
  </transition>
</template>

<script setup>
defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '确认操作' },
  message: { type: String, default: '该操作不可撤销，确定继续吗？' },
  confirmText: { type: String, default: '确认删除' },
})
defineEmits(['confirm', 'cancel'])
</script>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 85;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(6, 4, 18, 0.66);
  backdrop-filter: blur(8px);
}
.confirm {
  width: min(390px, 100%);
  padding: 26px 24px 20px;
  text-align: center;
  border-radius: 20px;
  background: var(--panel-strong);
  border: 1px solid rgba(255, 107, 129, 0.28);
  box-shadow: 0 30px 60px rgba(3, 1, 12, 0.7);
}
.icon {
  width: 46px;
  height: 46px;
  margin: 0 auto 12px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 22px;
  font-weight: 700;
  color: #ffd7dd;
  background: rgba(255, 107, 129, 0.18);
  border: 1px solid rgba(255, 107, 129, 0.4);
}
h3 {
  margin: 0 0 8px;
  font-size: 16.5px;
}
p {
  margin: 0 0 18px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-dim);
}
.foot {
  display: flex;
  gap: 10px;
  justify-content: center;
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
.btn.danger {
  background: linear-gradient(135deg, #ff5f73, #ff8f6b);
  color: #fff;
  font-weight: 600;
  box-shadow: 0 10px 24px rgba(255, 95, 115, 0.32);
}
.btn.danger:hover {
  transform: translateY(-1px);
}
</style>

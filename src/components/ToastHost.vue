<template>
  <div class="toast-host">
    <transition-group name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="toast"
        :class="toast.type"
      >
        <span class="dot" />
        {{ toast.message }}
      </div>
    </transition-group>
  </div>
</template>

<script setup>
import { useToast } from '../composables/useToast'

const { toasts } = useToast()
</script>

<style scoped>
.toast-host {
  position: fixed;
  right: 22px;
  bottom: 22px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  z-index: 90;
  pointer-events: none;
}
.toast {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 190px;
  padding: 11px 16px;
  border-radius: 12px;
  font-size: 13px;
  color: #f6f4ff;
  background: rgba(28, 24, 50, 0.92);
  border: 1px solid var(--border);
  box-shadow: 0 12px 28px rgba(4, 2, 16, 0.5);
  backdrop-filter: blur(12px);
}
.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--brand);
  box-shadow: 0 0 10px var(--brand);
}
.toast.success .dot {
  background: var(--ok);
  box-shadow: 0 0 10px var(--ok);
}
.toast.warn .dot {
  background: var(--danger);
  box-shadow: 0 0 10px var(--danger);
}
.toast-enter-active,
.toast-leave-active {
  transition: all 0.28s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(24px);
}
</style>

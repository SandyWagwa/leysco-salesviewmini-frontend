/*** @component: LNotificationToast
* @created-date: 29-12-2024
* @leysco-version: 1.0.0
* @description: Toast notification component for transient notifications
*/
<template>
  <transition-group name="toast" tag="div" class="toast-container">
    <div
      v-for="notification in recentNotifications"
      :key="notification.id"
      :class="['toast', `toast-${notification.type}`]"
    >
      <div class="toast-icon">
        <i :class="getIcon(notification.type)"></i>
      </div>
      <div class="toast-content">
        <div v-if="notification.title" class="toast-title">{{ notification.title }}</div>
        <div class="toast-message">{{ notification.message }}</div>
      </div>
      <button class="toast-close" @click="removeNotification(notification.id)">
        <i class="fas fa-times"></i>
      </button>
    </div>
  </transition-group>
</template>

<script>
import { computed } from 'vue'
import { useNotificationsStore } from '@/stores/notifications'

export default {
  name: 'LNotificationToast',
  setup() {
    const notificationsStore = useNotificationsStore()

    const recentNotifications = computed(() => {
      return notificationsStore.notifications
        .filter(n => !n.persistent)
        .slice(0, 5)
    })

    const getIcon = (type) => {
      const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle',
        info: 'fas fa-info-circle'
      }
      return icons[type] || icons.info
    }

    const removeNotification = (id) => {
      notificationsStore.removeNotification(id)
    }

    return {
      recentNotifications,
      getIcon,
      removeNotification
    }
  }
}
</script>

<style scoped>
.toast-container {
  position: fixed;
  top: 80px;
  right: 20px;
  z-index: 10000;
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 400px;
}

.toast {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  min-width: 300px;
  animation: slideIn 0.3s ease-out;
}

.dark-theme .toast {
  background: #2a2a2a;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
}

.toast-success {
  border-left: 4px solid #28a745;
}

.toast-error {
  border-left: 4px solid #dc3545;
}

.toast-warning {
  border-left: 4px solid #ffc107;
}

.toast-info {
  border-left: 4px solid #17a2b8;
}

.toast-icon {
  font-size: 20px;
  flex-shrink: 0;
}

.toast-success .toast-icon {
  color: #28a745;
}

.toast-error .toast-icon {
  color: #dc3545;
}

.toast-warning .toast-icon {
  color: #ffc107;
}

.toast-info .toast-icon {
  color: #17a2b8;
}

.toast-content {
  flex: 1;
  min-width: 0;
}

.toast-title {
  font-weight: 600;
  font-size: 14px;
  color: #333;
  margin-bottom: 4px;
}

.dark-theme .toast-title {
  color: #e0e0e0;
}

.toast-message {
  font-size: 13px;
  color: #666;
  line-height: 1.4;
}

.dark-theme .toast-message {
  color: #999;
}

.toast-close {
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  padding: 4px;
  flex-shrink: 0;
  transition: color 0.3s;
}

.toast-close:hover {
  color: #333;
}

.dark-theme .toast-close:hover {
  color: #e0e0e0;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from {
  transform: translateX(100%);
  opacity: 0;
}

.toast-leave-to {
  transform: translateX(100%);
  opacity: 0;
}
</style>



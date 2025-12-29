/*** @component: LNotificationCenter
* @created-date: 29-12-2024
* @leysco-version: 1.0.0
* @description: Notification center dropdown with notification list
*/
<template>
  <div class="notification-center" @click.stop="showDropdown = !showDropdown">
    <button class="notification-button">
      <i class="fas fa-bell"></i>
      <span v-if="unreadCount > 0" class="badge">{{ unreadCount > 9 ? '9+' : unreadCount }}</span>
    </button>
    <div v-if="showDropdown" class="notification-dropdown">
      <div class="dropdown-header">
        <h3>Notifications</h3>
        <div class="header-actions">
          <button v-if="unreadCount > 0" @click="markAllAsRead" class="action-button">
            Mark all as read
          </button>
          <button @click="clearAll" class="action-button">Clear all</button>
        </div>
      </div>
      <div class="notification-list">
        <div v-if="notifications.length === 0" class="empty-state">
          <i class="fas fa-bell-slash"></i>
          <p>No notifications</p>
        </div>
        <div
          v-for="notification in recentNotifications"
          :key="notification.id"
          :class="['notification-item', { 'unread': !notification.read }]"
          @click="markAsRead(notification.id)"
        >
          <div :class="['notification-icon', `icon-${notification.type}`]">
            <i :class="getIcon(notification.type)"></i>
          </div>
          <div class="notification-content">
            <div v-if="notification.title" class="notification-title">
              {{ notification.title }}
            </div>
            <div class="notification-message">{{ notification.message }}</div>
            <div class="notification-time">{{ formatTime(notification.timestamp) }}</div>
          </div>
          <button
            class="notification-close"
            @click.stop="removeNotification(notification.id)"
          >
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useNotificationsStore } from '@/stores/notifications'

export default {
  name: 'LNotificationCenter',
  setup() {
    const notificationsStore = useNotificationsStore()
    const showDropdown = ref(false)

    const notifications = computed(() => notificationsStore.notifications)
    const unreadCount = computed(() => notificationsStore.unreadCount)
    const recentNotifications = computed(() => notificationsStore.recentNotifications)

    const getIcon = (type) => {
      const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle',
        info: 'fas fa-info-circle'
      }
      return icons[type] || icons.info
    }

    const formatTime = (timestamp) => {
      const date = new Date(timestamp)
      const now = new Date()
      const diff = now - date
      const minutes = Math.floor(diff / 60000)
      const hours = Math.floor(diff / 3600000)
      const days = Math.floor(diff / 86400000)

      if (minutes < 1) return 'Just now'
      if (minutes < 60) return `${minutes}m ago`
      if (hours < 24) return `${hours}h ago`
      if (days < 7) return `${days}d ago`
      return date.toLocaleDateString()
    }

    const markAsRead = (id) => {
      notificationsStore.markAsRead(id)
    }

    const markAllAsRead = () => {
      notificationsStore.markAllAsRead()
    }

    const clearAll = () => {
      notificationsStore.clearAll()
    }

    const removeNotification = (id) => {
      notificationsStore.removeNotification(id)
    }

    const handleClickOutside = (event) => {
      if (!event.target.closest('.notification-center')) {
        showDropdown.value = false
      }
    }

    onMounted(() => {
      document.addEventListener('click', handleClickOutside)
    })

    onUnmounted(() => {
      document.removeEventListener('click', handleClickOutside)
    })

    return {
      showDropdown,
      notifications,
      unreadCount,
      recentNotifications,
      getIcon,
      formatTime,
      markAsRead,
      markAllAsRead,
      clearAll,
      removeNotification
    }
  }
}
</script>

<style scoped>
.notification-center {
  position: relative;
}

.notification-button {
  position: relative;
  background: none;
  border: none;
  font-size: 18px;
  color: #666;
  cursor: pointer;
  padding: 8px;
  border-radius: 6px;
  transition: background 0.3s;
}

.notification-button:hover {
  background: #f0f0f0;
}

.dark-theme .notification-button {
  color: #999;
}

.dark-theme .notification-button:hover {
  background: #3a3a3a;
}

.badge {
  position: absolute;
  top: 4px;
  right: 4px;
  background: #dc3545;
  color: white;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
}

.notification-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  width: 380px;
  max-height: 500px;
  display: flex;
  flex-direction: column;
  z-index: 1001;
}

.dark-theme .notification-dropdown {
  background: #2a2a2a;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
}

.dropdown-header {
  padding: 16px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dark-theme .dropdown-header {
  border-bottom-color: #3a3a3a;
}

.dropdown-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.dark-theme .dropdown-header h3 {
  color: #e0e0e0;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.action-button {
  background: none;
  border: none;
  color: #667eea;
  font-size: 12px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: background 0.3s;
}

.action-button:hover {
  background: #f0f0f0;
}

.dark-theme .action-button:hover {
  background: #3a3a3a;
}

.notification-list {
  flex: 1;
  overflow-y: auto;
  max-height: 400px;
}

.empty-state {
  padding: 40px 20px;
  text-align: center;
  color: #999;
}

.empty-state i {
  font-size: 32px;
  margin-bottom: 12px;
  opacity: 0.5;
}

.empty-state p {
  margin: 0;
  font-size: 14px;
}

.notification-item {
  display: flex;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background 0.3s;
}

.dark-theme .notification-item {
  border-bottom-color: #3a3a3a;
}

.notification-item:hover {
  background: #f8f9fa;
}

.dark-theme .notification-item:hover {
  background: #1a1a1a;
}

.notification-item.unread {
  background: #f0f7ff;
}

.dark-theme .notification-item.unread {
  background: #1a2332;
}

.notification-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 14px;
}

.icon-success {
  background: #d4edda;
  color: #28a745;
}

.icon-error {
  background: #f8d7da;
  color: #dc3545;
}

.icon-warning {
  background: #fff3cd;
  color: #ffc107;
}

.icon-info {
  background: #d1ecf1;
  color: #17a2b8;
}

.notification-content {
  flex: 1;
  min-width: 0;
}

.notification-title {
  font-weight: 600;
  font-size: 13px;
  color: #333;
  margin-bottom: 4px;
}

.dark-theme .notification-title {
  color: #e0e0e0;
}

.notification-message {
  font-size: 12px;
  color: #666;
  line-height: 1.4;
  margin-bottom: 4px;
}

.dark-theme .notification-message {
  color: #999;
}

.notification-time {
  font-size: 11px;
  color: #999;
}

.dark-theme .notification-time {
  color: #666;
}

.notification-close {
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  padding: 4px;
  flex-shrink: 0;
  transition: color 0.3s;
  opacity: 0;
}

.notification-item:hover .notification-close {
  opacity: 1;
}

.notification-close:hover {
  color: #333;
}

.dark-theme .notification-close:hover {
  color: #e0e0e0;
}
</style>



import { defineStore } from 'pinia'

export const useNotificationsStore = defineStore('notifications', {
  state: () => ({
    notifications: [],
    unreadCount: 0
  }),

  getters: {
    unreadNotifications: (state) => {
      return state.notifications.filter(n => !n.read)
    },

    recentNotifications: (state) => {
      return [...state.notifications]
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 10)
    }
  },

  actions: {
    addNotification(notification) {
      const newNotification = {
        id: Date.now(),
        type: notification.type || 'info',
        title: notification.title || '',
        message: notification.message || '',
        timestamp: new Date().toISOString(),
        read: false,
        persistent: notification.persistent || false,
        ...notification
      }

      this.notifications.unshift(newNotification)
      
      if (!newNotification.read) {
        this.unreadCount++
      }

      // Auto-dismiss non-persistent notifications after 5 seconds
      if (!newNotification.persistent) {
        setTimeout(() => {
          this.removeNotification(newNotification.id)
        }, 5000)
      }

      // Limit notifications to 50
      if (this.notifications.length > 50) {
        this.notifications = this.notifications.slice(0, 50)
      }
    },

    removeNotification(id) {
      const index = this.notifications.findIndex(n => n.id === id)
      if (index !== -1) {
        if (!this.notifications[index].read) {
          this.unreadCount--
        }
        this.notifications.splice(index, 1)
      }
    },

    markAsRead(id) {
      const notification = this.notifications.find(n => n.id === id)
      if (notification && !notification.read) {
        notification.read = true
        this.unreadCount--
      }
    },

    markAllAsRead() {
      this.notifications.forEach(n => {
        if (!n.read) {
          n.read = true
        }
      })
      this.unreadCount = 0
    },

    clearAll() {
      this.notifications = []
      this.unreadCount = 0
    }
  }
})



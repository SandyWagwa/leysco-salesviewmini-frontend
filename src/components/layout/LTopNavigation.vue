/*** @component: LTopNavigation
* @created-date: 29-12-2024
* @leysco-version: 1.0.0
* @description: Top navigation bar with user profile and theme toggle
*/
<template>
  <nav class="top-nav">
    <div class="nav-left">
      <h2 class="logo">L-SalesView</h2>
    </div>
    <div class="nav-right">
      <LNotificationCenter />
      <button class="theme-toggle" @click="toggleTheme">
        <i :class="isDarkTheme ? 'fas fa-sun' : 'fas fa-moon'"></i>
      </button>
      <div class="user-menu" @click="showMenu = !showMenu">
        <div class="user-avatar">
          <i class="fas fa-user"></i>
        </div>
        <span class="user-name">{{ userFullName }}</span>
        <i class="fas fa-chevron-down"></i>
        <div v-if="showMenu" class="user-dropdown">
          <div class="user-info">
            <div class="user-name-full">{{ userFullName }}</div>
            <div class="user-role">{{ userRole }}</div>
            <div class="user-email">{{ user?.email }}</div>
          </div>
          <div class="dropdown-divider"></div>
          <router-link to="/profile" class="dropdown-item">
            <i class="fas fa-user"></i> Profile
          </router-link>
          <router-link to="/settings" class="dropdown-item">
            <i class="fas fa-cog"></i> Settings
          </router-link>
          <div class="dropdown-divider"></div>
          <button class="dropdown-item logout" @click="handleLogout">
            <i class="fas fa-sign-out-alt"></i> Logout
          </button>
        </div>
      </div>
    </div>
  </nav>
</template>

<script>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationsStore } from '@/stores/notifications'
import LNotificationCenter from '@/components/notifications/LNotificationCenter.vue'

export default {
  name: 'LTopNavigation',
  components: {
    LNotificationCenter
  },
  setup() {
    const router = useRouter()
    const authStore = useAuthStore()
    const notificationsStore = useNotificationsStore()
    const showMenu = ref(false)

    const userFullName = computed(() => authStore.userFullName)
    const userRole = computed(() => authStore.userRole)
    const user = computed(() => authStore.user)
    const isDarkTheme = computed(() => {
      return authStore.user?.preferences?.theme === 'dark'
    })

    const toggleTheme = () => {
      const newTheme = isDarkTheme.value ? 'light' : 'dark'
      if (authStore.user) {
        authStore.user.preferences.theme = newTheme
        document.documentElement.classList.toggle('dark-theme')
        
        // Update stored user
        const storage = authStore.rememberMe ? localStorage : sessionStorage
        storage.setItem('user', JSON.stringify(authStore.user))
      }
    }

    const handleLogout = () => {
      authStore.logout()
      notificationsStore.addNotification({
        type: 'info',
        title: 'Logged Out',
        message: 'You have been successfully logged out'
      })
      router.push({ name: 'Login' })
    }

    // Close menu when clicking outside
    const handleClickOutside = (event) => {
      if (!event.target.closest('.user-menu')) {
        showMenu.value = false
      }
    }

    document.addEventListener('click', handleClickOutside)

    return {
      showMenu,
      userFullName,
      userRole,
      user,
      isDarkTheme,
      toggleTheme,
      handleLogout
    }
  }
}
</script>

<style scoped>
.top-nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  z-index: 1000;
}

.dark-theme .top-nav {
  background: #2a2a2a;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.nav-left {
  display: flex;
  align-items: center;
}

.logo {
  font-size: 20px;
  font-weight: 700;
  color: #667eea;
  margin: 0;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.theme-toggle {
  background: none;
  border: none;
  font-size: 18px;
  color: #666;
  cursor: pointer;
  padding: 8px;
  border-radius: 6px;
  transition: background 0.3s;
}

.theme-toggle:hover {
  background: #f0f0f0;
}

.dark-theme .theme-toggle {
  color: #e0e0e0;
}

.dark-theme .theme-toggle:hover {
  background: #3a3a3a;
}

.user-menu {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 6px 12px;
  border-radius: 6px;
  transition: background 0.3s;
}

.user-menu:hover {
  background: #f0f0f0;
}

.dark-theme .user-menu:hover {
  background: #3a3a3a;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #667eea;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.dark-theme .user-name {
  color: #e0e0e0;
}

.user-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  min-width: 250px;
  z-index: 1001;
  overflow: hidden;
}

.dark-theme .user-dropdown {
  background: #2a2a2a;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
}

.user-info {
  padding: 16px;
  background: #f8f9fa;
}

.dark-theme .user-info {
  background: #1a1a1a;
}

.user-name-full {
  font-weight: 600;
  font-size: 14px;
  color: #333;
  margin-bottom: 4px;
}

.dark-theme .user-name-full {
  color: #e0e0e0;
}

.user-role {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.dark-theme .user-role {
  color: #999;
}

.user-email {
  font-size: 12px;
  color: #999;
}

.dark-theme .user-email {
  color: #666;
}

.dropdown-divider {
  height: 1px;
  background: #e0e0e0;
}

.dark-theme .dropdown-divider {
  background: #3a3a3a;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  color: #333;
  text-decoration: none;
  font-size: 14px;
  transition: background 0.3s;
  border: none;
  background: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
}

.dark-theme .dropdown-item {
  color: #e0e0e0;
}

.dropdown-item:hover {
  background: #f0f0f0;
}

.dark-theme .dropdown-item:hover {
  background: #3a3a3a;
}

.dropdown-item.logout {
  color: #e74c3c;
}

.dropdown-item i {
  width: 16px;
  text-align: center;
}
</style>



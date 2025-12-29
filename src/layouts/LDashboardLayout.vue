/*** @component: LDashboardLayout
* @created-date: 29-12-2024
* @leysco-version: 1.0.0
* @description: Main dashboard layout with navigation and sidebar
*/
<template>
  <div class="dashboard-layout" :class="{ 'dark-theme': isDarkTheme }">
    <LTopNavigation />
    <div class="layout-content">
      <LSideNavigation :collapsed="sidebarCollapsed" @toggle="sidebarCollapsed = !sidebarCollapsed" />
      <main class="main-content" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
        <LBreadcrumbs />
        <div class="content-wrapper">
          <router-view />
        </div>
      </main>
    </div>
    <LNotificationToast />
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import LTopNavigation from '@/components/layout/LTopNavigation.vue'
import LSideNavigation from '@/components/layout/LSideNavigation.vue'
import LBreadcrumbs from '@/components/layout/LBreadcrumbs.vue'
import LNotificationToast from '@/components/notifications/LNotificationToast.vue'

export default {
  name: 'LDashboardLayout',
  components: {
    LTopNavigation,
    LSideNavigation,
    LBreadcrumbs,
    LNotificationToast
  },
  setup() {
    const authStore = useAuthStore()
    const sidebarCollapsed = ref(false)

    const isDarkTheme = computed(() => {
      return authStore.user?.preferences?.theme === 'dark'
    })

    onMounted(() => {
      // Initialize theme
      if (isDarkTheme.value) {
        document.documentElement.classList.add('dark-theme')
      }
    })

    return {
      sidebarCollapsed,
      isDarkTheme
    }
  }
}
</script>

<style scoped>
.dashboard-layout {
  min-height: 100vh;
  background: #f5f5f5;
  transition: background 0.3s;
}

.dashboard-layout.dark-theme {
  background: #1a1a1a;
  color: #e0e0e0;
}

.layout-content {
  display: flex;
  margin-top: 60px;
}

.main-content {
  flex: 1;
  margin-left: 250px;
  transition: margin-left 0.3s;
  padding: 20px;
}

.main-content.sidebar-collapsed {
  margin-left: 70px;
}

.content-wrapper {
  max-width: 1400px;
  margin: 0 auto;
}
</style>


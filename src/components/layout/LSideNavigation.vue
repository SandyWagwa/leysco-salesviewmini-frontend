/*** @component: LSideNavigation
* @created-date: 29-12-2024
* @leysco-version: 1.0.0
* @description: Side navigation with collapsible menu items
*/
<template>
  <aside class="side-nav" :class="{ 'collapsed': collapsed }">
    <div class="nav-profile">
      <div class="profile-avatar">
        <i class="fas fa-user"></i>
      </div>
      <div v-if="!collapsed" class="profile-info">
        <div class="profile-name">{{ userFullName }}</div>
        <div class="profile-role">{{ userRole }}</div>
      </div>
    </div>

    <nav class="nav-menu">
      <router-link
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        class="nav-item"
        :class="{ 'active': $route.path === item.path || $route.path.startsWith(item.path + '/') }"
      >
        <i :class="item.icon"></i>
        <span v-if="!collapsed" class="nav-label">{{ item.label }}</span>
      </router-link>
    </nav>

    <button class="collapse-toggle" @click="$emit('toggle')">
      <i :class="collapsed ? 'fas fa-chevron-right' : 'fas fa-chevron-left'"></i>
    </button>
  </aside>
</template>

<script>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

export default {
  name: 'LSideNavigation',
  props: {
    collapsed: {
      type: Boolean,
      default: false
    }
  },
  emits: ['toggle'],
  setup() {
    const authStore = useAuthStore()

    const userFullName = computed(() => authStore.userFullName)
    const userRole = computed(() => authStore.userRole)

    const menuItems = [
      { path: '/', label: 'Dashboard', icon: 'fas fa-home' },
      { path: '/inventory', label: 'Inventory', icon: 'fas fa-boxes' },
      { path: '/sales', label: 'Sales', icon: 'fas fa-shopping-cart' },
      { path: '/customers', label: 'Customers', icon: 'fas fa-users' }
    ]

    return {
      userFullName,
      userRole,
      menuItems
    }
  }
}
</script>

<style scoped>
.side-nav {
  position: fixed;
  left: 0;
  top: 60px;
  width: 250px;
  height: calc(100vh - 60px);
  background: white;
  box-shadow: 2px 0 4px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  transition: width 0.3s;
  z-index: 999;
}

.dark-theme .side-nav {
  background: #2a2a2a;
  box-shadow: 2px 0 4px rgba(0, 0, 0, 0.3);
}

.side-nav.collapsed {
  width: 70px;
}

.nav-profile {
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid #e0e0e0;
}

.dark-theme .nav-profile {
  border-bottom-color: #3a3a3a;
}

.side-nav.collapsed .nav-profile {
  justify-content: center;
}

.profile-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #667eea;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.profile-info {
  flex: 1;
  min-width: 0;
}

.side-nav.collapsed .profile-info {
  display: none;
}

.profile-name {
  font-weight: 600;
  font-size: 14px;
  color: #333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dark-theme .profile-name {
  color: #e0e0e0;
}

.profile-role {
  font-size: 12px;
  color: #666;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dark-theme .profile-role {
  color: #999;
}

.nav-menu {
  flex: 1;
  padding: 12px 0;
  overflow-y: auto;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  color: #666;
  text-decoration: none;
  font-size: 14px;
  transition: all 0.3s;
  border-left: 3px solid transparent;
}

.dark-theme .nav-item {
  color: #999;
}

.nav-item:hover {
  background: #f0f0f0;
  color: #667eea;
}

.dark-theme .nav-item:hover {
  background: #3a3a3a;
  color: #667eea;
}

.nav-item.active {
  background: #f0f0f0;
  color: #667eea;
  border-left-color: #667eea;
  font-weight: 600;
}

.dark-theme .nav-item.active {
  background: #3a3a3a;
}

.side-nav.collapsed .nav-item {
  justify-content: center;
  padding: 12px;
}

.side-nav.collapsed .nav-label {
  display: none;
}

.nav-item i {
  width: 20px;
  text-align: center;
  font-size: 16px;
}

.collapse-toggle {
  padding: 12px;
  background: #f8f9fa;
  border: none;
  border-top: 1px solid #e0e0e0;
  color: #666;
  cursor: pointer;
  transition: all 0.3s;
}

.dark-theme .collapse-toggle {
  background: #1a1a1a;
  border-top-color: #3a3a3a;
  color: #999;
}

.collapse-toggle:hover {
  background: #e9ecef;
}

.dark-theme .collapse-toggle:hover {
  background: #2a2a2a;
}
</style>



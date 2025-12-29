/*** @component: LBreadcrumbs
* @created-date: 29-12-2024
* @leysco-version: 1.0.0
* @description: Breadcrumb navigation component
*/
<template>
  <nav class="breadcrumbs">
    <router-link to="/" class="breadcrumb-item">
      <i class="fas fa-home"></i>
      <span>Home</span>
    </router-link>
    <template v-for="(crumb, index) in breadcrumbs" :key="index">
      <i class="fas fa-chevron-right separator"></i>
      <router-link
        v-if="index < breadcrumbs.length - 1"
        :to="crumb.path"
        class="breadcrumb-item"
      >
        {{ crumb.label }}
      </router-link>
      <span v-else class="breadcrumb-item current">
        {{ crumb.label }}
      </span>
    </template>
  </nav>
</template>

<script>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

export default {
  name: 'LBreadcrumbs',
  setup() {
    const route = useRoute()

    const breadcrumbs = computed(() => {
      const crumbs = []
      const pathMap = {
        '/': 'Dashboard',
        '/inventory': 'Inventory',
        '/sales': 'Sales',
        '/customers': 'Customers'
      }

      if (route.path !== '/') {
        const pathSegments = route.path.split('/').filter(Boolean)
        let currentPath = ''

        pathSegments.forEach((segment, index) => {
          currentPath += `/${segment}`
          const label = pathMap[currentPath] || segment.charAt(0).toUpperCase() + segment.slice(1)
          crumbs.push({ path: currentPath, label })
        })
      }

      return crumbs
    })

    return {
      breadcrumbs
    }
  }
}
</script>

<style scoped>
.breadcrumbs {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
  font-size: 14px;
}

.breadcrumb-item {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #666;
  text-decoration: none;
  transition: color 0.3s;
}

.dark-theme .breadcrumb-item {
  color: #999;
}

.breadcrumb-item:hover {
  color: #667eea;
}

.breadcrumb-item.current {
  color: #333;
  font-weight: 600;
}

.dark-theme .breadcrumb-item.current {
  color: #e0e0e0;
}

.separator {
  color: #ccc;
  font-size: 12px;
}

.dark-theme .separator {
  color: #555;
}
</style>



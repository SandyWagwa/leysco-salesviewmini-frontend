/*** @component: LInventoryList
* @created-date: 29-12-2024
* @leysco-version: 1.0.0
* @description: Inventory listing page with filters and data table
*/
<template>
  <div class="inventory-list">
    <div class="page-header">
      <h1>Inventory Management</h1>
      <button class="btn btn-primary">
        <i class="fas fa-plus"></i> Add Product
      </button>
    </div>

    <div class="filters-section">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search products..."
          @input="handleSearch"
        />
      </div>
      <div class="filter-group">
        <select v-model="selectedCategory" @change="handleCategoryChange">
          <option value="">All Categories</option>
          <option v-for="cat in categories" :key="cat" :value="cat">
            {{ cat }}
          </option>
        </select>
        <select v-model="selectedWarehouse" @change="handleWarehouseChange">
          <option value="">All Warehouses</option>
          <option v-for="wh in warehouses" :key="wh.id" :value="wh.id">
            {{ wh.name }}
          </option>
        </select>
      </div>
    </div>

    <div v-if="loading" class="loading">
      <div class="spinner"></div>
    </div>

    <div v-else class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th @click="sortBy('sku')">
              SKU
              <i :class="getSortIcon('sku')"></i>
            </th>
            <th @click="sortBy('name')">
              Product Name
              <i :class="getSortIcon('name')"></i>
            </th>
            <th @click="sortBy('category')">
              Category
              <i :class="getSortIcon('category')"></i>
            </th>
            <th>Total Stock</th>
            <th>Available</th>
            <th>Status</th>
            <th @click="sortBy('price')">
              Unit Price
              <i :class="getSortIcon('price')"></i>
            </th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="product in paginatedProducts"
            :key="product.id"
            @click="$router.push({ name: 'ProductDetail', params: { id: product.id } })"
          >
            <td>{{ product.sku }}</td>
            <td>{{ product.name }}</td>
            <td>{{ product.category }}</td>
            <td>{{ getTotalStock(product.id) }}</td>
            <td>{{ getAvailableStock(product.id) }}</td>
            <td>
              <span :class="['status-badge', getStockStatus(product.id)]">
                {{ getStockStatus(product.id) }}
              </span>
            </td>
            <td>{{ formatCurrency(product.price) }}</td>
            <td>
              <button
                class="action-btn"
                @click.stop="$router.push({ name: 'ProductDetail', params: { id: product.id } })"
              >
                <i class="fas fa-eye"></i>
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <div class="pagination">
        <button
          :disabled="currentPage === 1"
          @click="currentPage--"
          class="page-btn"
        >
          Previous
        </button>
        <span class="page-info">
          Page {{ currentPage }} of {{ totalPages }}
        </span>
        <button
          :disabled="currentPage === totalPages"
          @click="currentPage++"
          class="page-btn"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useInventoryStore } from '@/stores/inventory'
import { leysSalesFormatter } from '@/utils/leysSalesFormatter'

export default {
  name: 'LInventoryList',
  setup() {
    const inventoryStore = useInventoryStore()
    const searchQuery = ref('')
    const selectedCategory = ref('')
    const selectedWarehouse = ref('')
    const currentPage = ref(1)
    const itemsPerPage = 10
    const sortField = ref('name')
    const sortOrder = ref('asc')

    const loading = computed(() => inventoryStore.loading)
    const categories = computed(() => inventoryStore.categories)
    const warehouses = computed(() => inventoryStore.warehouses)

    const filteredProducts = computed(() => {
      let products = [...inventoryStore.filteredProducts]

      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        products = products.filter(p =>
          p.name.toLowerCase().includes(query) ||
          p.sku.toLowerCase().includes(query)
        )
      }

      if (selectedCategory.value) {
        products = products.filter(p => p.category === selectedCategory.value)
      }

      return products
    })

    const paginatedProducts = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage
      const end = start + itemsPerPage
      return filteredProducts.value.slice(start, end)
    })

    const totalPages = computed(() => {
      return Math.ceil(filteredProducts.value.length / itemsPerPage)
    })

    const getTotalStock = (productId) => {
      return inventoryStore.getTotalStock(productId)
    }

    const getAvailableStock = (productId) => {
      return inventoryStore.getAvailableStock(productId)
    }

    const getStockStatus = (productId) => {
      const product = inventoryStore.products.find(p => p.id === productId)
      if (!product) return 'unknown'
      const total = getTotalStock(productId)
      if (total <= product.reorder_level) return 'critical'
      if (total <= product.reorder_level * 1.5) return 'low'
      return 'ok'
    }

    const formatCurrency = (amount) => {
      return leysSalesFormatter(amount)
    }

    const sortBy = (field) => {
      if (sortField.value === field) {
        sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
      } else {
        sortField.value = field
        sortOrder.value = 'asc'
      }
      inventoryStore.setSort(sortField.value, sortOrder.value)
    }

    const getSortIcon = (field) => {
      if (sortField.value !== field) return 'fas fa-sort'
      return sortOrder.value === 'asc' ? 'fas fa-sort-up' : 'fas fa-sort-down'
    }

    const handleSearch = () => {
      inventoryStore.setFilter('search', searchQuery.value)
      currentPage.value = 1
    }

    const handleCategoryChange = () => {
      inventoryStore.setFilter('category', selectedCategory.value)
      currentPage.value = 1
    }

    const handleWarehouseChange = () => {
      inventoryStore.setFilter('warehouse', selectedWarehouse.value)
      currentPage.value = 1
    }

    onMounted(async () => {
      await Promise.all([
        inventoryStore.loadProducts(),
        inventoryStore.loadWarehouses()
      ])
    })

    return {
      loading,
      searchQuery,
      selectedCategory,
      selectedWarehouse,
      categories,
      warehouses,
      filteredProducts,
      paginatedProducts,
      currentPage,
      totalPages,
      getTotalStock,
      getAvailableStock,
      getStockStatus,
      formatCurrency,
      sortBy,
      getSortIcon,
      handleSearch,
      handleCategoryChange,
      handleWarehouseChange
    }
  }
}
</script>

<style scoped>
.inventory-list {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-header h1 {
  font-size: 28px;
  font-weight: 700;
  color: #333;
  margin: 0;
}

.dark-theme .page-header h1 {
  color: #e0e0e0;
}

.filters-section {
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 24px;
  display: flex;
  gap: 16px;
  align-items: center;
  flex-wrap: wrap;
}

.dark-theme .filters-section {
  background: #2a2a2a;
}

.search-box {
  flex: 1;
  min-width: 250px;
  position: relative;
}

.search-box i {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #999;
}

.search-box input {
  width: 100%;
  padding: 10px 12px 10px 36px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
}

.dark-theme .search-box input {
  background: #1a1a1a;
  border-color: #3a3a3a;
  color: #e0e0e0;
}

.filter-group {
  display: flex;
  gap: 12px;
}

.filter-group select {
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  color: #333;
  cursor: pointer;
}

.dark-theme .filter-group select {
  background: #1a1a1a;
  border-color: #3a3a3a;
  color: #e0e0e0;
}

.table-container {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.dark-theme .table-container {
  background: #2a2a2a;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table thead {
  background: #f8f9fa;
}

.dark-theme .data-table thead {
  background: #1a1a1a;
}

.data-table th {
  padding: 12px;
  text-align: left;
  font-weight: 600;
  font-size: 12px;
  text-transform: uppercase;
  color: #666;
  cursor: pointer;
  user-select: none;
}

.dark-theme .data-table th {
  color: #999;
}

.data-table th:hover {
  background: #e9ecef;
}

.dark-theme .data-table th:hover {
  background: #2a2a2a;
}

.data-table th i {
  margin-left: 4px;
  font-size: 10px;
}

.data-table td {
  padding: 12px;
  border-top: 1px solid #e0e0e0;
  color: #333;
}

.dark-theme .data-table td {
  border-top-color: #3a3a3a;
  color: #e0e0e0;
}

.data-table tbody tr {
  cursor: pointer;
  transition: background 0.3s;
}

.data-table tbody tr:hover {
  background: #f8f9fa;
}

.dark-theme .data-table tbody tr:hover {
  background: #1a1a1a;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
}

.status-badge.ok {
  background: #d4edda;
  color: #28a745;
}

.status-badge.low {
  background: #fff3cd;
  color: #ffc107;
}

.status-badge.critical {
  background: #f8d7da;
  color: #dc3545;
}

.action-btn {
  background: none;
  border: none;
  color: #667eea;
  cursor: pointer;
  padding: 6px;
  border-radius: 4px;
  transition: background 0.3s;
}

.action-btn:hover {
  background: #f0f0f0;
}

.dark-theme .action-btn:hover {
  background: #3a3a3a;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border-top: 1px solid #e0e0e0;
}

.dark-theme .pagination {
  border-top-color: #3a3a3a;
}

.page-btn {
  padding: 8px 16px;
  border: 1px solid #ddd;
  border-radius: 6px;
  background: white;
  color: #333;
  cursor: pointer;
  transition: all 0.3s;
}

.dark-theme .page-btn {
  background: #1a1a1a;
  border-color: #3a3a3a;
  color: #e0e0e0;
}

.page-btn:hover:not(:disabled) {
  border-color: #667eea;
  color: #667eea;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  font-size: 14px;
  color: #666;
}

.dark-theme .page-info {
  color: #999;
}
</style>



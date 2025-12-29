import { defineStore } from 'pinia'
import { fetchProducts, fetchWarehouses } from '@/utils/api'

export const useInventoryStore = defineStore('inventory', {
  state: () => ({
    products: [],
    warehouses: [],
    loading: false,
    error: null,
    filters: {
      category: '',
      warehouse: '',
      search: ''
    },
    sortBy: 'name',
    sortOrder: 'asc'
  }),

  getters: {
    filteredProducts: (state) => {
      let filtered = [...state.products]

      // Search filter
      if (state.filters.search) {
        const search = state.filters.search.toLowerCase()
        filtered = filtered.filter(p => 
          p.name.toLowerCase().includes(search) ||
          p.sku.toLowerCase().includes(search) ||
          p.category.toLowerCase().includes(search)
        )
      }

      // Category filter
      if (state.filters.category) {
        filtered = filtered.filter(p => p.category === state.filters.category)
      }

      // Warehouse filter
      if (state.filters.warehouse) {
        filtered = filtered.filter(p => 
          p.stock.some(s => s.warehouse_id === state.filters.warehouse)
        )
      }

      // Sort
      filtered.sort((a, b) => {
        let aVal = a[state.sortBy]
        let bVal = b[state.sortBy]

        if (typeof aVal === 'string') {
          aVal = aVal.toLowerCase()
          bVal = bVal.toLowerCase()
        }

        if (state.sortOrder === 'asc') {
          return aVal > bVal ? 1 : -1
        } else {
          return aVal < bVal ? 1 : -1
        }
      })

      return filtered
    },

    categories: (state) => {
      return [...new Set(state.products.map(p => p.category))]
    },

    getProductById: (state) => (id) => {
      return state.products.find(p => p.id === id)
    },

    getTotalStock: (state) => (productId) => {
      const product = state.products.find(p => p.id === productId)
      if (!product) return 0
      return product.stock.reduce((sum, s) => sum + s.quantity, 0)
    },

    getAvailableStock: (state) => (productId) => {
      const product = state.products.find(p => p.id === productId)
      if (!product) return 0
      return product.stock.reduce((sum, s) => sum + (s.quantity - s.reserved), 0)
    }
  },

  actions: {
    async loadProducts() {
      this.loading = true
      this.error = null
      try {
        this.products = await fetchProducts()
      } catch (error) {
        this.error = 'Failed to load products'
        console.error(error)
      } finally {
        this.loading = false
      }
    },

    async loadWarehouses() {
      this.loading = true
      this.error = null
      try {
        this.warehouses = await fetchWarehouses()
      } catch (error) {
        this.error = 'Failed to load warehouses'
        console.error(error)
      } finally {
        this.loading = false
      }
    },

    setFilter(filter, value) {
      this.filters[filter] = value
    },

    setSort(sortBy, sortOrder) {
      this.sortBy = sortBy
      this.sortOrder = sortOrder
    }
  }
})



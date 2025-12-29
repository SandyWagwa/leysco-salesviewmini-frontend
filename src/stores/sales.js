import { defineStore } from 'pinia'
import { fetchSales, fetchCustomers } from '@/utils/api'

export const useSalesStore = defineStore('sales', {
  state: () => ({
    orders: [],
    customers: [],
    currentOrder: {
      customer: null,
      items: [],
      discount: 0,
      notes: '',
      deliveryDate: null
    },
    loading: false,
    error: null
  }),

  getters: {
    currentOrderSubtotal: (state) => {
      return state.currentOrder.items.reduce((sum, item) => {
        return sum + (item.unitPrice * item.quantity)
      }, 0)
    },

    currentOrderDiscount: (state) => {
      if (state.currentOrder.discountType === 'percentage') {
        return (state.currentOrderSubtotal * state.currentOrder.discount) / 100
      }
      return state.currentOrder.discount || 0
    },

    currentOrderTax: (state) => {
      const subtotal = state.currentOrderSubtotal - state.currentOrderDiscount
      return state.currentOrder.items.reduce((sum, item) => {
        const itemSubtotal = (item.unitPrice * item.quantity) - (item.discount || 0)
        return sum + (itemSubtotal * (item.taxRate || 16) / 100)
      }, 0)
    },

    currentOrderTotal: (state, getters) => {
      const subtotal = getters.currentOrderSubtotal - getters.currentOrderDiscount
      return subtotal + getters.currentOrderTax
    }
  },

  actions: {
    async loadSales() {
      this.loading = true
      this.error = null
      try {
        this.orders = await fetchSales()
      } catch (error) {
        this.error = 'Failed to load sales data'
        console.error(error)
      } finally {
        this.loading = false
      }
    },

    async loadCustomers() {
      this.loading = true
      this.error = null
      try {
        this.customers = await fetchCustomers()
      } catch (error) {
        this.error = 'Failed to load customers'
        console.error(error)
      } finally {
        this.loading = false
      }
    },

    setCurrentCustomer(customer) {
      this.currentOrder.customer = customer
    },

    addOrderItem(product, quantity, warehouseId) {
      const existingItem = this.currentOrder.items.find(
        item => item.productId === product.id && item.warehouseId === warehouseId
      )

      if (existingItem) {
        existingItem.quantity += quantity
      } else {
        this.currentOrder.items.push({
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          unitPrice: product.price,
          quantity: quantity,
          taxRate: product.tax_rate,
          warehouseId: warehouseId,
          discount: 0
        })
      }
    },

    removeOrderItem(index) {
      this.currentOrder.items.splice(index, 1)
    },

    updateOrderItem(index, updates) {
      Object.assign(this.currentOrder.items[index], updates)
    },

    clearCurrentOrder() {
      this.currentOrder = {
        customer: null,
        items: [],
        discount: 0,
        notes: '',
        deliveryDate: null
      }
    },

    async submitOrder() {
      this.loading = true
      this.error = null

      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000))

        const newOrder = {
          order_id: `ORD-${new Date().toISOString().split('T')[0]}-${String(this.orders.length + 1).padStart(3, '0')}`,
          customer_id: this.currentOrder.customer.id,
          order_date: new Date().toISOString(),
          delivery_date: this.currentOrder.deliveryDate || new Date().toISOString(),
          status: 'Pending',
          payment_status: 'Not Paid',
          payment_method: 'Credit',
          total_amount: this.currentOrderSubtotal,
          tax_amount: this.currentOrderTax,
          discount_amount: this.currentOrderDiscount,
          net_amount: this.currentOrderTotal,
          items: this.currentOrder.items.map(item => ({
            product_id: item.productId,
            quantity: item.quantity,
            unit_price: item.unitPrice,
            tax_rate: item.taxRate,
            discount_percent: item.discount || 0,
            total: (item.unitPrice * item.quantity) - (item.discount || 0)
          })),
          notes: this.currentOrder.notes
        }

        this.orders.unshift(newOrder)
        this.clearCurrentOrder()

        return { success: true, order: newOrder }
      } catch (error) {
        this.error = 'Failed to submit order'
        return { success: false, error: 'Failed to submit order' }
      } finally {
        this.loading = false
      }
    }
  }
})



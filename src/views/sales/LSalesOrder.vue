/*** @component: LSalesOrder
* @created-date: 29-12-2024
* @leysco-version: 1.0.0
* @description: Sales order creation flow component
*/
<template>
  <div class="sales-order">
    <div class="page-header">
      <h1>Create Sales Order</h1>
    </div>

    <div class="order-steps">
      <div class="step" :class="{ active: currentStep === 1, completed: currentStep > 1 }">
        <div class="step-number">1</div>
        <div class="step-label">Customer</div>
      </div>
      <div class="step-line"></div>
      <div class="step" :class="{ active: currentStep === 2, completed: currentStep > 2 }">
        <div class="step-number">2</div>
        <div class="step-label">Products</div>
      </div>
      <div class="step-line"></div>
      <div class="step" :class="{ active: currentStep === 3, completed: currentStep > 3 }">
        <div class="step-number">3</div>
        <div class="step-label">Review</div>
      </div>
    </div>

    <div class="order-content">
      <!-- Step 1: Customer Selection -->
      <div v-if="currentStep === 1" class="step-content">
        <div class="search-box">
          <i class="fas fa-search"></i>
          <input
            v-model="customerSearch"
            type="text"
            placeholder="Search customers..."
            @input="filterCustomers"
          />
        </div>
        <div class="customer-list">
          <div
            v-for="customer in filteredCustomersList"
            :key="customer.id"
            :class="['customer-card', { selected: selectedCustomer?.id === customer.id }]"
            @click="selectCustomer(customer)"
          >
            <div class="customer-name">{{ customer.name }}</div>
            <div class="customer-details">
              <span>{{ customer.type }}</span>
              <span>{{ customer.category }}</span>
            </div>
            <div class="customer-info">
              <div>Credit Limit: {{ formatCurrency(customer.credit_limit) }}</div>
              <div>Balance: {{ formatCurrency(customer.current_balance) }}</div>
              <div>Available: {{ formatCurrency(customer.credit_limit - customer.current_balance) }}</div>
            </div>
          </div>
        </div>
        <div class="step-actions">
          <button class="btn btn-primary" @click="nextStep" :disabled="!selectedCustomer">
            Next: Select Products
          </button>
        </div>
      </div>

      <!-- Step 2: Product Selection -->
      <div v-if="currentStep === 2" class="step-content">
        <div class="product-selection">
          <div class="search-box">
            <i class="fas fa-search"></i>
            <input
              v-model="productSearch"
              type="text"
              placeholder="Search products..."
            />
          </div>
          <div class="product-list">
            <div
              v-for="product in filteredProducts"
              :key="product.id"
              class="product-card"
            >
              <div class="product-info">
                <div class="product-name">{{ product.name }}</div>
                <div class="product-sku">{{ product.sku }}</div>
                <div class="product-price">{{ formatCurrency(product.price) }}</div>
                <div class="product-stock">
                  Available: {{ getAvailableStock(product.id) }} {{ product.unit }}
                </div>
              </div>
              <div class="product-actions">
                <select v-model="selectedWarehouses[product.id]" class="warehouse-select">
                  <option value="">Select Warehouse</option>
                  <option
                    v-for="stock in product.stock"
                    :key="stock.warehouse_id"
                    :value="stock.warehouse_id"
                  >
                    {{ getWarehouseName(stock.warehouse_id) }} ({{ stock.quantity - stock.reserved }})
                  </option>
                </select>
                <div class="quantity-controls">
                  <button
                    class="qty-btn"
                    @click="decreaseQuantity(product.id)"
                    :disabled="!orderItems[product.id] || orderItems[product.id] <= 0"
                  >
                    -
                  </button>
                  <input
                    v-model.number="orderItems[product.id]"
                    type="number"
                    min="0"
                    :max="getMaxQuantity(product.id)"
                    class="qty-input"
                    placeholder="0"
                  />
                  <button
                    class="qty-btn"
                    @click="increaseQuantity(product.id)"
                    :disabled="getMaxQuantity(product.id) === 0"
                  >
                    +
                  </button>
                </div>
                <button
                  class="btn btn-primary"
                  @click="addToOrder(product)"
                  :disabled="!orderItems[product.id] || orderItems[product.id] <= 0 || !selectedWarehouses[product.id]"
                >
                  Add to Order
                </button>
              </div>
            </div>
          </div>
        </div>
        <div class="order-items-preview">
          <h3>Order Items ({{ currentOrder.items.length }})</h3>
          <div v-if="currentOrder.items.length > 0" class="items-list">
            <div
              v-for="(item, index) in currentOrder.items"
              :key="index"
              class="order-item"
            >
              <div class="item-info">
                <div class="item-name">{{ item.productName }}</div>
                <div class="item-details">
                  {{ item.quantity }} x {{ formatCurrency(item.unitPrice) }}
                </div>
              </div>
              <div class="item-total">{{ formatCurrency(item.quantity * item.unitPrice) }}</div>
              <button class="remove-btn" @click="removeItem(index)">
                <i class="fas fa-times"></i>
              </button>
            </div>
          </div>
        </div>
        <div class="step-actions">
          <button class="btn btn-secondary" @click="prevStep">Back</button>
          <button class="btn btn-primary" @click="nextStep" :disabled="currentOrder.items.length === 0">
            Next: Review Order
          </button>
        </div>
      </div>

      <!-- Step 3: Review and Submit -->
      <div v-if="currentStep === 3" class="step-content">
        <div class="order-summary">
          <div class="summary-section">
            <h3>Customer Information</h3>
            <div class="info-item">
              <label>Name:</label>
              <div>{{ selectedCustomer?.name }}</div>
            </div>
            <div class="info-item">
              <label>Contact:</label>
              <div>{{ selectedCustomer?.phone }}</div>
            </div>
            <div class="info-item">
              <label>Available Credit:</label>
              <div>{{ formatCurrency(selectedCustomer?.credit_limit - selectedCustomer?.current_balance) }}</div>
            </div>
          </div>

          <div class="summary-section">
            <h3>Order Items</h3>
            <div class="items-table">
              <div
                v-for="(item, index) in currentOrder.items"
                :key="index"
                class="summary-item"
              >
                <div>{{ item.productName }}</div>
                <div>{{ item.quantity }} x {{ formatCurrency(item.unitPrice) }}</div>
                <div>{{ formatCurrency(item.quantity * item.unitPrice) }}</div>
              </div>
            </div>
          </div>

          <div class="summary-section">
            <div class="summary-row">
              <label>Subtotal:</label>
              <div>{{ formatCurrency(currentOrderSubtotal) }}</div>
            </div>
            <div class="summary-row">
              <label>Tax:</label>
              <div>{{ formatCurrency(currentOrderTax) }}</div>
            </div>
            <div class="summary-row total">
              <label>Total:</label>
              <div>{{ formatCurrency(currentOrderTotal) }}</div>
            </div>
          </div>

          <div class="summary-section">
            <label>Delivery Date:</label>
            <input v-model="deliveryDate" type="date" class="date-input" />
          </div>

          <div class="summary-section">
            <label>Notes:</label>
            <textarea v-model="orderNotes" class="notes-input" rows="3"></textarea>
          </div>
        </div>

        <div class="step-actions">
          <button class="btn btn-secondary" @click="prevStep">Back</button>
          <button class="btn btn-primary" @click="submitOrder" :disabled="submitting">
            <span v-if="submitting" class="spinner"></span>
            <span v-else>Submit Order</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useSalesStore } from '@/stores/sales'
import { useInventoryStore } from '@/stores/inventory'
import { useNotificationsStore } from '@/stores/notifications'
import { leysSalesFormatter } from '@/utils/leysSalesFormatter'

export default {
  name: 'LSalesOrder',
  setup() {
    const salesStore = useSalesStore()
    const inventoryStore = useInventoryStore()
    const notificationsStore = useNotificationsStore()

    const currentStep = ref(1)
    const customerSearch = ref('')
    const productSearch = ref('')
    const selectedCustomer = ref(null)
    const orderItems = ref({})
    const selectedWarehouses = ref({})
    const deliveryDate = ref('')
    const orderNotes = ref('')
    const submitting = ref(false)

    const filteredCustomersList = computed(() => {
      if (!customerSearch.value) return salesStore.customers
      const search = customerSearch.value.toLowerCase()
      return salesStore.customers.filter(c =>
        c.name.toLowerCase().includes(search) ||
        c.type.toLowerCase().includes(search)
      )
    })

    const filteredProducts = computed(() => {
      if (!productSearch.value) return inventoryStore.products
      const search = productSearch.value.toLowerCase()
      return inventoryStore.products.filter(p =>
        p.name.toLowerCase().includes(search) ||
        p.sku.toLowerCase().includes(search)
      )
    })

    const currentOrder = computed(() => salesStore.currentOrder)
    const currentOrderSubtotal = computed(() => salesStore.currentOrderSubtotal)
    const currentOrderTax = computed(() => salesStore.currentOrderTax)
    const currentOrderTotal = computed(() => salesStore.currentOrderTotal)

    const formatCurrency = (amount) => {
      return leysSalesFormatter(amount)
    }

    const getAvailableStock = (productId) => {
      return inventoryStore.getAvailableStock(productId)
    }

    const getWarehouseName = (warehouseId) => {
      const warehouse = inventoryStore.warehouses.find(w => w.id === warehouseId)
      return warehouse ? warehouse.name : warehouseId
    }

    const getMaxQuantity = (productId) => {
      const product = inventoryStore.products.find(p => p.id === productId)
      if (!product) return 0
      const warehouseId = selectedWarehouses.value[productId]
      if (!warehouseId) return 0
      const stock = product.stock.find(s => s.warehouse_id === warehouseId)
      return stock ? stock.quantity - stock.reserved : 0
    }

    const selectCustomer = (customer) => {
      selectedCustomer.value = customer
      salesStore.setCurrentCustomer(customer)
    }

    const increaseQuantity = (productId) => {
      if (!orderItems.value[productId]) {
        orderItems.value[productId] = 0
      }
      const max = getMaxQuantity(productId)
      if (orderItems.value[productId] < max) {
        orderItems.value[productId]++
      }
    }

    const decreaseQuantity = (productId) => {
      if (orderItems.value[productId] > 0) {
        orderItems.value[productId]--
      }
    }

    const addToOrder = (product) => {
      const quantity = orderItems.value[product.id] || 0
      const warehouseId = selectedWarehouses.value[product.id]

      if (quantity > 0 && warehouseId) {
        salesStore.addOrderItem(product, quantity, warehouseId)
        orderItems.value[product.id] = 0
        selectedWarehouses.value[product.id] = ''
        notificationsStore.addNotification({
          type: 'success',
          title: 'Product Added',
          message: `${product.name} added to order`
        })
      }
    }

    const removeItem = (index) => {
      salesStore.removeOrderItem(index)
    }

    const nextStep = () => {
      if (currentStep.value < 3) {
        currentStep.value++
      }
    }

    const prevStep = () => {
      if (currentStep.value > 1) {
        currentStep.value--
      }
    }

    const submitOrder = async () => {
      submitting.value = true
      salesStore.currentOrder.deliveryDate = deliveryDate.value
      salesStore.currentOrder.notes = orderNotes.value

      const result = await salesStore.submitOrder()

      if (result.success) {
        notificationsStore.addNotification({
          type: 'success',
          title: 'Order Submitted',
          message: `Order ${result.order.order_id} has been created successfully`
        })
        currentStep.value = 1
        selectedCustomer.value = null
        orderItems.value = {}
        selectedWarehouses.value = {}
        deliveryDate.value = ''
        orderNotes.value = ''
        salesStore.clearCurrentOrder()
      } else {
        notificationsStore.addNotification({
          type: 'error',
          title: 'Order Failed',
          message: result.error || 'Failed to submit order'
        })
      }

      submitting.value = false
    }

    const filterCustomers = () => {
      // Already handled by computed
    }

    onMounted(async () => {
      await Promise.all([
        salesStore.loadCustomers(),
        inventoryStore.loadProducts(),
        inventoryStore.loadWarehouses()
      ])
    })

    return {
      currentStep,
      customerSearch,
      productSearch,
      selectedCustomer,
      orderItems,
      selectedWarehouses,
      deliveryDate,
      orderNotes,
      submitting,
      filteredCustomersList,
      filteredProducts,
      currentOrder,
      currentOrderSubtotal,
      currentOrderTax,
      currentOrderTotal,
      formatCurrency,
      getAvailableStock,
      getWarehouseName,
      getMaxQuantity,
      selectCustomer,
      increaseQuantity,
      decreaseQuantity,
      addToOrder,
      removeItem,
      nextStep,
      prevStep,
      submitOrder,
      filterCustomers
    }
  }
}
</script>

<style scoped>
.sales-order {
  padding: 0;
}

.order-steps {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 32px;
  padding: 24px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.dark-theme .order-steps {
  background: #2a2a2a;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.step-number {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #e0e0e0;
  color: #666;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  transition: all 0.3s;
}

.step.active .step-number {
  background: #667eea;
  color: white;
}

.step.completed .step-number {
  background: #28a745;
  color: white;
}

.step-label {
  font-size: 12px;
  color: #666;
}

.step.active .step-label {
  color: #667eea;
  font-weight: 600;
}

.step-line {
  flex: 1;
  height: 2px;
  background: #e0e0e0;
  margin: 0 16px;
}

.order-content {
  background: white;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.dark-theme .order-content {
  background: #2a2a2a;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.step-content {
  min-height: 400px;
}

.search-box {
  position: relative;
  margin-bottom: 24px;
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
  padding: 12px 12px 12px 36px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
}

.dark-theme .search-box input {
  background: #1a1a1a;
  border-color: #3a3a3a;
  color: #e0e0e0;
}

.customer-list,
.product-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
  max-height: 400px;
  overflow-y: auto;
}

.customer-card,
.product-card {
  padding: 16px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.dark-theme .customer-card,
.dark-theme .product-card {
  border-color: #3a3a3a;
}

.customer-card:hover,
.product-card:hover {
  border-color: #667eea;
  transform: translateY(-2px);
}

.customer-card.selected {
  border-color: #667eea;
  background: #f0f7ff;
}

.dark-theme .customer-card.selected {
  background: #1a2332;
}

.customer-name {
  font-weight: 600;
  font-size: 16px;
  margin-bottom: 8px;
  color: #333;
}

.dark-theme .customer-name {
  color: #e0e0e0;
}

.customer-details {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 12px;
  color: #666;
}

.dark-theme .customer-details {
  color: #999;
}

.customer-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
  color: #666;
}

.dark-theme .customer-info {
  color: #999;
}

.product-info {
  margin-bottom: 12px;
}

.product-name {
  font-weight: 600;
  font-size: 16px;
  margin-bottom: 4px;
  color: #333;
}

.dark-theme .product-name {
  color: #e0e0e0;
}

.product-sku {
  font-size: 12px;
  color: #666;
  margin-bottom: 8px;
}

.dark-theme .product-sku {
  color: #999;
}

.product-price {
  font-size: 18px;
  font-weight: 700;
  color: #667eea;
  margin-bottom: 8px;
}

.product-stock {
  font-size: 13px;
  color: #666;
}

.dark-theme .product-stock {
  color: #999;
}

.product-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.warehouse-select {
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
}

.dark-theme .warehouse-select {
  background: #1a1a1a;
  border-color: #3a3a3a;
  color: #e0e0e0;
}

.quantity-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qty-btn {
  width: 32px;
  height: 32px;
  border: 1px solid #ddd;
  border-radius: 6px;
  background: white;
  cursor: pointer;
  font-size: 18px;
  transition: all 0.3s;
}

.dark-theme .qty-btn {
  background: #1a1a1a;
  border-color: #3a3a3a;
  color: #e0e0e0;
}

.qty-btn:hover:not(:disabled) {
  border-color: #667eea;
  color: #667eea;
}

.qty-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.qty-input {
  flex: 1;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 6px;
  text-align: center;
  font-size: 14px;
}

.dark-theme .qty-input {
  background: #1a1a1a;
  border-color: #3a3a3a;
  color: #e0e0e0;
}

.order-items-preview {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #e0e0e0;
}

.dark-theme .order-items-preview {
  border-top-color: #3a3a3a;
}

.order-items-preview h3 {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #333;
}

.dark-theme .order-items-preview h3 {
  color: #e0e0e0;
}

.items-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.order-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 6px;
}

.dark-theme .order-item {
  background: #1a1a1a;
}

.item-info {
  flex: 1;
}

.item-name {
  font-weight: 600;
  margin-bottom: 4px;
  color: #333;
}

.dark-theme .item-name {
  color: #e0e0e0;
}

.item-details {
  font-size: 12px;
  color: #666;
}

.dark-theme .item-details {
  color: #999;
}

.item-total {
  font-weight: 600;
  color: #667eea;
  margin-right: 12px;
}

.remove-btn {
  background: none;
  border: none;
  color: #dc3545;
  cursor: pointer;
  padding: 4px;
}

.step-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #e0e0e0;
}

.dark-theme .step-actions {
  border-top-color: #3a3a3a;
}

.order-summary {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.summary-section {
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.dark-theme .summary-section {
  background: #1a1a1a;
}

.summary-section h3 {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #333;
}

.dark-theme .summary-section h3 {
  color: #e0e0e0;
}

.info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.info-item label {
  font-weight: 600;
  color: #666;
}

.dark-theme .info-item label {
  color: #999;
}

.items-table {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid #e0e0e0;
}

.dark-theme .summary-item {
  border-bottom-color: #3a3a3a;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  font-size: 16px;
}

.summary-row.total {
  font-size: 20px;
  font-weight: 700;
  border-top: 2px solid #e0e0e0;
  padding-top: 16px;
  margin-top: 8px;
  color: #667eea;
}

.dark-theme .summary-row.total {
  border-top-color: #3a3a3a;
}

.date-input,
.notes-input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  margin-top: 8px;
}

.dark-theme .date-input,
.dark-theme .notes-input {
  background: #1a1a1a;
  border-color: #3a3a3a;
  color: #e0e0e0;
}
</style>



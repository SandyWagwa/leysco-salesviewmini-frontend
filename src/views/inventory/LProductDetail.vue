/*** @component: LProductDetail
* @created-date: 29-12-2024
* @leysco-version: 1.0.0
* @description: Product detail view with comprehensive information
*/
<template>
  <div class="product-detail">
    <div class="detail-header">
      <button class="back-btn" @click="$router.go(-1)">
        <i class="fas fa-arrow-left"></i> Back
      </button>
      <h1>{{ product?.name || 'Product Details' }}</h1>
    </div>

    <div v-if="loading" class="loading">
      <div class="spinner"></div>
    </div>

    <div v-else-if="product" class="detail-content">
      <div class="product-overview">
        <div class="product-image">
          <i class="fas fa-image"></i>
        </div>
        <div class="product-info">
          <div class="product-sku">SKU: {{ product.sku }}</div>
          <div class="product-category">{{ product.category }} / {{ product.subcategory }}</div>
          <div class="product-description">{{ product.description }}</div>
          <div class="product-price">{{ formatCurrency(product.price) }}</div>
        </div>
      </div>

      <div class="tabs">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          :class="['tab-btn', { active: activeTab === tab.id }]"
          @click="activeTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="tab-content">
        <div v-if="activeTab === 'overview'" class="tab-panel">
          <div class="info-grid">
            <div class="info-item">
              <label>Unit</label>
              <div>{{ product.unit }}</div>
            </div>
            <div class="info-item">
              <label>Packaging</label>
              <div>{{ product.packaging }}</div>
            </div>
            <div class="info-item">
              <label>Min Order Quantity</label>
              <div>{{ product.min_order_quantity }}</div>
            </div>
            <div class="info-item">
              <label>Reorder Level</label>
              <div>{{ product.reorder_level }}</div>
            </div>
            <div class="info-item">
              <label>Tax Rate</label>
              <div>{{ product.tax_rate }}%</div>
            </div>
          </div>
        </div>

        <div v-if="activeTab === 'stock'" class="tab-panel">
          <div class="stock-section">
            <div class="stock-summary">
              <div class="summary-item">
                <label>Total Stock</label>
                <div class="value">{{ getTotalStock(product.id) }}</div>
              </div>
              <div class="summary-item">
                <label>Available Stock</label>
                <div class="value">{{ getAvailableStock(product.id) }}</div>
              </div>
              <div class="summary-item">
                <label>Reserved</label>
                <div class="value">{{ getReservedStock(product.id) }}</div>
              </div>
            </div>
            <div class="warehouse-stock">
              <h3>Warehouse Breakdown</h3>
              <div
                v-for="stock in product.stock"
                :key="stock.warehouse_id"
                class="warehouse-item"
              >
                <div class="warehouse-name">
                  {{ getWarehouseName(stock.warehouse_id) }}
                </div>
                <div class="warehouse-stock-info">
                  <span>Total: {{ stock.quantity }}</span>
                  <span>Reserved: {{ stock.reserved }}</span>
                  <span>Available: {{ stock.quantity - stock.reserved }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="activeTab === 'specifications'" class="tab-panel">
          <div class="specs-grid">
            <div
              v-for="(value, key) in product.specifications"
              :key="key"
              class="spec-item"
            >
              <label>{{ formatSpecKey(key) }}</label>
              <div>{{ value }}</div>
            </div>
          </div>
        </div>

        <div v-if="activeTab === 'related'" class="tab-panel">
          <div class="related-products">
            <div
              v-for="relatedId in product.related_products"
              :key="relatedId"
              class="related-item"
              @click="goToProduct(relatedId)"
            >
              {{ getProductName(relatedId) }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useInventoryStore } from '@/stores/inventory'
import { leysSalesFormatter } from '@/utils/leysSalesFormatter'

export default {
  name: 'LProductDetail',
  setup() {
    const route = useRoute()
    const router = useRouter()
    const inventoryStore = useInventoryStore()
    const activeTab = ref('overview')

    const loading = computed(() => inventoryStore.loading)
    const product = computed(() => inventoryStore.getProductById(route.params.id))

    const tabs = [
      { id: 'overview', label: 'Overview' },
      { id: 'stock', label: 'Stock Information' },
      { id: 'specifications', label: 'Specifications' },
      { id: 'related', label: 'Related Products' }
    ]

    const getTotalStock = (productId) => {
      return inventoryStore.getTotalStock(productId)
    }

    const getAvailableStock = (productId) => {
      return inventoryStore.getAvailableStock(productId)
    }

    const getReservedStock = (productId) => {
      if (!product.value) return 0
      return product.value.stock.reduce((sum, s) => sum + s.reserved, 0)
    }

    const getWarehouseName = (warehouseId) => {
      const warehouse = inventoryStore.warehouses.find(w => w.id === warehouseId)
      return warehouse ? warehouse.name : warehouseId
    }

    const formatCurrency = (amount) => {
      return leysSalesFormatter(amount)
    }

    const formatSpecKey = (key) => {
      return key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
    }

    const getProductName = (productId) => {
      const product = inventoryStore.products.find(p => p.id === productId)
      return product ? product.name : productId
    }

    const goToProduct = (productId) => {
      router.push({ name: 'ProductDetail', params: { id: productId } })
    }

    onMounted(async () => {
      await Promise.all([
        inventoryStore.loadProducts(),
        inventoryStore.loadWarehouses()
      ])
    })

    return {
      loading,
      product,
      activeTab,
      tabs,
      getTotalStock,
      getAvailableStock,
      getReservedStock,
      getWarehouseName,
      formatCurrency,
      formatSpecKey,
      getProductName,
      goToProduct
    }
  }
}
</script>

<style scoped>
.product-detail {
  padding: 0;
}

.detail-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.back-btn {
  background: none;
  border: 1px solid #ddd;
  padding: 8px 16px;
  border-radius: 6px;
  color: #666;
  cursor: pointer;
  transition: all 0.3s;
}

.back-btn:hover {
  border-color: #667eea;
  color: #667eea;
}

.detail-header h1 {
  font-size: 28px;
  font-weight: 700;
  color: #333;
  margin: 0;
}

.dark-theme .detail-header h1 {
  color: #e0e0e0;
}

.detail-content {
  background: white;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.dark-theme .detail-content {
  background: #2a2a2a;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.product-overview {
  display: flex;
  gap: 24px;
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid #e0e0e0;
}

.dark-theme .product-overview {
  border-bottom-color: #3a3a3a;
}

.product-image {
  width: 200px;
  height: 200px;
  background: #f0f0f0;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  color: #999;
  flex-shrink: 0;
}

.dark-theme .product-image {
  background: #1a1a1a;
}

.product-info {
  flex: 1;
}

.product-sku {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.dark-theme .product-sku {
  color: #999;
}

.product-category {
  font-size: 14px;
  color: #667eea;
  margin-bottom: 12px;
}

.product-description {
  font-size: 16px;
  color: #333;
  margin-bottom: 16px;
  line-height: 1.6;
}

.dark-theme .product-description {
  color: #e0e0e0;
}

.product-price {
  font-size: 24px;
  font-weight: 700;
  color: #667eea;
}

.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  border-bottom: 2px solid #e0e0e0;
}

.dark-theme .tabs {
  border-bottom-color: #3a3a3a;
}

.tab-btn {
  padding: 12px 24px;
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  color: #666;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s;
  margin-bottom: -2px;
}

.dark-theme .tab-btn {
  color: #999;
}

.tab-btn:hover {
  color: #667eea;
}

.tab-btn.active {
  color: #667eea;
  border-bottom-color: #667eea;
}

.tab-content {
  min-height: 300px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.info-item label {
  display: block;
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.dark-theme .info-item label {
  color: #999;
}

.info-item div {
  font-size: 16px;
  color: #333;
  font-weight: 500;
}

.dark-theme .info-item div {
  color: #e0e0e0;
}

.stock-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.stock-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.summary-item {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
}

.dark-theme .summary-item {
  background: #1a1a1a;
}

.summary-item label {
  display: block;
  font-size: 12px;
  color: #666;
  margin-bottom: 8px;
  text-transform: uppercase;
}

.dark-theme .summary-item label {
  color: #999;
}

.summary-item .value {
  font-size: 24px;
  font-weight: 700;
  color: #333;
}

.dark-theme .summary-item .value {
  color: #e0e0e0;
}

.warehouse-stock h3 {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #333;
}

.dark-theme .warehouse-stock h3 {
  color: #e0e0e0;
}

.warehouse-item {
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  margin-bottom: 12px;
}

.dark-theme .warehouse-item {
  border-color: #3a3a3a;
}

.warehouse-name {
  font-weight: 600;
  margin-bottom: 8px;
  color: #333;
}

.dark-theme .warehouse-name {
  color: #e0e0e0;
}

.warehouse-stock-info {
  display: flex;
  gap: 16px;
  font-size: 14px;
  color: #666;
}

.dark-theme .warehouse-stock-info {
  color: #999;
}

.specs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.spec-item {
  padding: 12px;
  background: #f8f9fa;
  border-radius: 6px;
}

.dark-theme .spec-item {
  background: #1a1a1a;
}

.spec-item label {
  display: block;
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
  text-transform: uppercase;
}

.dark-theme .spec-item label {
  color: #999;
}

.spec-item div {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.dark-theme .spec-item div {
  color: #e0e0e0;
}

.related-products {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}

.related-item {
  padding: 12px;
  background: #f8f9fa;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
}

.dark-theme .related-item {
  background: #1a1a1a;
}

.related-item:hover {
  background: #e9ecef;
  transform: translateY(-2px);
}

.dark-theme .related-item:hover {
  background: #2a2a2a;
}
</style>



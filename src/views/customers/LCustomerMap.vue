/*** @component: LCustomerMap
* @created-date: 29-12-2024
* @leysco-version: 1.0.0
* @description: Customer map view with location markers
*/
<template>
  <div class="customer-map">
    <div class="page-header">
      <h1>Customer Map</h1>
    </div>

    <div v-if="loading" class="loading">
      <div class="spinner"></div>
    </div>

    <div v-else class="map-container">
      <div id="map" class="map"></div>
      <div class="customer-list-sidebar">
        <h3>Customers</h3>
        <div class="customer-list">
          <div
            v-for="customer in customers"
            :key="customer.id"
            :class="['customer-item', { active: selectedCustomer?.id === customer.id }]"
            @click="selectCustomer(customer)"
          >
            <div class="customer-name">{{ customer.name }}</div>
            <div class="customer-type">{{ customer.type }}</div>
            <div class="customer-location">{{ customer.physical_address.city }}</div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="selectedCustomer" class="customer-popup">
      <div class="popup-header">
        <h3>{{ selectedCustomer.name }}</h3>
        <button class="close-btn" @click="selectedCustomer = null">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="popup-content">
        <div class="popup-item">
          <label>Type:</label>
          <div>{{ selectedCustomer.type }}</div>
        </div>
        <div class="popup-item">
          <label>Category:</label>
          <div>{{ selectedCustomer.category }}</div>
        </div>
        <div class="popup-item">
          <label>Contact Person:</label>
          <div>{{ selectedCustomer.contact_person }}</div>
        </div>
        <div class="popup-item">
          <label>Phone:</label>
          <div>{{ selectedCustomer.phone }}</div>
        </div>
        <div class="popup-item">
          <label>Email:</label>
          <div>{{ selectedCustomer.email }}</div>
        </div>
        <div class="popup-item">
          <label>Address:</label>
          <div>{{ formatAddress(selectedCustomer.physical_address) }}</div>
        </div>
        <div class="popup-item">
          <label>Credit Limit:</label>
          <div>{{ formatCurrency(selectedCustomer.credit_limit) }}</div>
        </div>
        <div class="popup-item">
          <label>Current Balance:</label>
          <div>{{ formatCurrency(selectedCustomer.current_balance) }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useSalesStore } from '@/stores/sales'
import { leysSalesFormatter } from '@/utils/leysSalesFormatter'
import L from 'leaflet'

export default {
  name: 'LCustomerMap',
  setup() {
    const salesStore = useSalesStore()
    const loading = ref(false)
    const selectedCustomer = ref(null)
    let map = null
    let markers = []

    const customers = computed(() => salesStore.customers)

    const formatCurrency = (amount) => {
      return leysSalesFormatter(amount)
    }

    const formatAddress = (address) => {
      return `${address.street}, ${address.building}, ${address.city}`
    }

    const selectCustomer = (customer) => {
      selectedCustomer.value = customer
      // Center map on customer location
      if (map && customer.location) {
        map.setView([customer.location.latitude, customer.location.longitude], 15)
      }
    }

    const initializeMap = () => {
      // Wait for next tick to ensure DOM is ready
      if (!document.getElementById('map')) {
        setTimeout(initializeMap, 100)
        return
      }

      // Initialize map centered on Nairobi
      map = L.map('map').setView([-1.2921, 36.8219], 10)

      // Add tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(map)

      // Add markers for each customer
      customers.value.forEach(customer => {
        if (customer.location && customer.location.latitude && customer.location.longitude) {
          const marker = L.marker([customer.location.latitude, customer.location.longitude])
            .addTo(map)
            .bindPopup(`
              <div style="min-width: 200px;">
                <h4 style="margin: 0 0 8px 0;">${customer.name}</h4>
                <p style="margin: 4px 0;"><strong>Type:</strong> ${customer.type}</p>
                <p style="margin: 4px 0;"><strong>Category:</strong> ${customer.category}</p>
                <p style="margin: 4px 0;"><strong>Contact:</strong> ${customer.contact_person}</p>
                <p style="margin: 4px 0;"><strong>Phone:</strong> ${customer.phone}</p>
                <button onclick="window.selectCustomerFromMap('${customer.id}')" style="margin-top: 8px; padding: 6px 12px; background: #667eea; color: white; border: none; border-radius: 4px; cursor: pointer;">
                  View Details
                </button>
              </div>
            `)

          marker.on('click', () => {
            selectCustomer(customer)
          })

          markers.push(marker)
        }
      })
    }

    onMounted(async () => {
      loading.value = true
      await salesStore.loadCustomers()
      
      // Wait for DOM to be ready
      setTimeout(() => {
        initializeMap()
        loading.value = false
      }, 100)

      // Make selectCustomer available globally for popup buttons
      window.selectCustomerFromMap = (customerId) => {
        const customer = customers.value.find(c => c.id === customerId)
        if (customer) {
          selectCustomer(customer)
        }
      }
    })

    onUnmounted(() => {
      if (map) {
        map.remove()
      }
      delete window.selectCustomerFromMap
    })

    return {
      loading,
      customers,
      selectedCustomer,
      formatCurrency,
      formatAddress,
      selectCustomer
    }
  }
}
</script>

<style scoped>
.customer-map {
  padding: 0;
}

.map-container {
  position: relative;
  display: flex;
  height: calc(100vh - 200px);
  min-height: 600px;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.dark-theme .map-container {
  background: #2a2a2a;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.map {
  flex: 1;
  height: 100%;
}

.customer-list-sidebar {
  width: 300px;
  border-left: 1px solid #e0e0e0;
  background: white;
  overflow-y: auto;
}

.dark-theme .customer-list-sidebar {
  background: #2a2a2a;
  border-left-color: #3a3a3a;
}

.customer-list-sidebar h3 {
  padding: 16px;
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  border-bottom: 1px solid #e0e0e0;
  color: #333;
}

.dark-theme .customer-list-sidebar h3 {
  border-bottom-color: #3a3a3a;
  color: #e0e0e0;
}

.customer-list {
  padding: 8px;
}

.customer-item {
  padding: 12px;
  margin-bottom: 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid transparent;
}

.customer-item:hover {
  background: #f8f9fa;
  border-color: #667eea;
}

.dark-theme .customer-item {
  border-color: #3a3a3a;
}

.dark-theme .customer-item:hover {
  background: #1a1a1a;
  border-color: #667eea;
}

.customer-item.active {
  background: #f0f7ff;
  border-color: #667eea;
}

.dark-theme .customer-item.active {
  background: #1a2332;
}

.customer-name {
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 4px;
  color: #333;
}

.dark-theme .customer-name {
  color: #e0e0e0;
}

.customer-type {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.dark-theme .customer-type {
  color: #999;
}

.customer-location {
  font-size: 12px;
  color: #999;
}

.dark-theme .customer-location {
  color: #666;
}

.customer-popup {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 90%;
  max-width: 500px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  z-index: 10000;
  max-height: 80vh;
  overflow-y: auto;
}

.dark-theme .customer-popup {
  background: #2a2a2a;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #e0e0e0;
}

.dark-theme .popup-header {
  border-bottom-color: #3a3a3a;
}

.popup-header h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #333;
}

.dark-theme .popup-header h3 {
  color: #e0e0e0;
}

.close-btn {
  background: none;
  border: none;
  color: #666;
  cursor: pointer;
  font-size: 18px;
  padding: 4px;
  transition: color 0.3s;
}

.close-btn:hover {
  color: #333;
}

.dark-theme .close-btn {
  color: #999;
}

.dark-theme .close-btn:hover {
  color: #e0e0e0;
}

.popup-content {
  padding: 16px;
}

.popup-item {
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.dark-theme .popup-item {
  border-bottom-color: #3a3a3a;
}

.popup-item:last-child {
  border-bottom: none;
}

.popup-item label {
  font-weight: 600;
  color: #666;
  font-size: 14px;
}

.dark-theme .popup-item label {
  color: #999;
}

.popup-item div {
  color: #333;
  font-size: 14px;
  text-align: right;
}

.dark-theme .popup-item div {
  color: #e0e0e0;
}
</style>


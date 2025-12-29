/*** @component: LDashboard
* @created-date: 29-12-2024
* @leysco-version: 1.0.0
* @description: Main dashboard view with metrics and charts
*/
<template>
  <div class="dashboard">
    <div class="dashboard-header">
      <h1>Dashboard</h1>
      <div class="header-actions">
        <select v-model="timePeriod" class="period-select">
          <option value="today">Today</option>
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="quarter">This Quarter</option>
          <option value="year">This Year</option>
        </select>
        <button class="btn btn-primary" @click="refreshData">
          <i class="fas fa-sync-alt"></i> Refresh
        </button>
      </div>
    </div>

    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-icon sales">
          <i class="fas fa-chart-line"></i>
        </div>
        <div class="metric-content">
          <div class="metric-label">Total Sales</div>
          <div class="metric-value">{{ formatCurrency(totalSales) }}</div>
          <div class="metric-change positive">
            <i class="fas fa-arrow-up"></i> 12.5%
          </div>
        </div>
      </div>

      <div class="metric-card">
        <div class="metric-icon orders">
          <i class="fas fa-shopping-cart"></i>
        </div>
        <div class="metric-content">
          <div class="metric-label">Total Orders</div>
          <div class="metric-value">{{ totalOrders }}</div>
          <div class="metric-change positive">
            <i class="fas fa-arrow-up"></i> 8.2%
          </div>
        </div>
      </div>

      <div class="metric-card">
        <div class="metric-icon customers">
          <i class="fas fa-users"></i>
        </div>
        <div class="metric-content">
          <div class="metric-label">Active Customers</div>
          <div class="metric-value">{{ totalCustomers }}</div>
          <div class="metric-change positive">
            <i class="fas fa-arrow-up"></i> 5.1%
          </div>
        </div>
      </div>

      <div class="metric-card">
        <div class="metric-icon inventory">
          <i class="fas fa-boxes"></i>
        </div>
        <div class="metric-content">
          <div class="metric-label">Inventory Items</div>
          <div class="metric-value">{{ totalProducts }}</div>
          <div class="metric-change negative">
            <i class="fas fa-arrow-down"></i> 2.3%
          </div>
        </div>
      </div>
    </div>

    <div class="charts-grid">
      <div class="chart-card">
        <div class="card-header">
          <h3>Sales Performance</h3>
          <div class="chart-controls">
            <button
              v-for="period in ['daily', 'weekly']"
              :key="period"
              :class="['period-btn', { active: chartPeriod === period }]"
              @click="chartPeriod = period"
            >
              {{ period.charAt(0).toUpperCase() + period.slice(1) }}
            </button>
          </div>
        </div>
        <div class="chart-container">
          <LSalesChart :period="chartPeriod" :timeRange="timePeriod" />
        </div>
      </div>

      <div class="chart-card">
        <div class="card-header">
          <h3>Inventory Status by Category</h3>
        </div>
        <div class="chart-container">
          <LInventoryChart />
        </div>
      </div>
    </div>

    <div class="bottom-section">
      <div class="chart-card">
        <div class="card-header">
          <h3>Top 5 Selling Products</h3>
        </div>
        <div class="chart-container">
          <LTopProductsChart />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useSalesStore } from '@/stores/sales'
import { useInventoryStore } from '@/stores/inventory'
import { leysSalesFormatter } from '@/utils/leysSalesFormatter'
import LSalesChart from '@/components/charts/LSalesChart.vue'
import LInventoryChart from '@/components/charts/LInventoryChart.vue'
import LTopProductsChart from '@/components/charts/LTopProductsChart.vue'

export default {
  name: 'LDashboard',
  components: {
    LSalesChart,
    LInventoryChart,
    LTopProductsChart
  },
  setup() {
    const salesStore = useSalesStore()
    const inventoryStore = useInventoryStore()
    const timePeriod = ref('month')
    const chartPeriod = ref('daily')

    const totalSales = computed(() => {
      return salesStore.orders.reduce((sum, order) => sum + order.net_amount, 0)
    })

    const totalOrders = computed(() => salesStore.orders.length)
    const totalCustomers = computed(() => salesStore.customers.length)
    const totalProducts = computed(() => inventoryStore.products.length)

    const formatCurrency = (amount) => {
      return leysSalesFormatter(amount)
    }

    const refreshData = async () => {
      await Promise.all([
        salesStore.loadSales(),
        salesStore.loadCustomers(),
        inventoryStore.loadProducts()
      ])
    }

    onMounted(() => {
      refreshData()
    })

    return {
      timePeriod,
      chartPeriod,
      totalSales,
      totalOrders,
      totalCustomers,
      totalProducts,
      formatCurrency,
      refreshData
    }
  }
}
</script>

<style scoped>
.dashboard {
  padding: 0;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.dashboard-header h1 {
  font-size: 28px;
  font-weight: 700;
  color: #333;
  margin: 0;
}

.dark-theme .dashboard-header h1 {
  color: #e0e0e0;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.period-select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  color: #333;
  cursor: pointer;
}

.dark-theme .period-select {
  background: #2a2a2a;
  border-color: #3a3a3a;
  color: #e0e0e0;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.metric-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 16px;
  transition: transform 0.3s, box-shadow 0.3s;
}

.dark-theme .metric-card {
  background: #2a2a2a;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.metric-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
}

.metric-icon.sales {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.metric-icon.orders {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.metric-icon.customers {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.metric-icon.inventory {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.metric-content {
  flex: 1;
}

.metric-label {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.dark-theme .metric-label {
  color: #999;
}

.metric-value {
  font-size: 24px;
  font-weight: 700;
  color: #333;
  margin-bottom: 4px;
}

.dark-theme .metric-value {
  color: #e0e0e0;
}

.metric-change {
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
}

.metric-change.positive {
  color: #28a745;
}

.metric-change.negative {
  color: #dc3545;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.chart-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.dark-theme .chart-card {
  background: #2a2a2a;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.card-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.dark-theme .card-header h3 {
  color: #e0e0e0;
}

.chart-controls {
  display: flex;
  gap: 8px;
}

.period-btn {
  padding: 6px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  background: white;
  color: #666;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.dark-theme .period-btn {
  background: #1a1a1a;
  border-color: #3a3a3a;
  color: #999;
}

.period-btn:hover {
  border-color: #667eea;
  color: #667eea;
}

.period-btn.active {
  background: #667eea;
  border-color: #667eea;
  color: white;
}

.chart-container {
  height: 300px;
  position: relative;
}

.bottom-section {
  margin-top: 24px;
}

.bottom-section .chart-card {
  width: 100%;
}

.bottom-section .chart-container {
  height: 250px;
}
</style>



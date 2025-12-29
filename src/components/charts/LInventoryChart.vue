/*** @component: LInventoryChart
* @created-date: 29-12-2024
* @leysco-version: 1.0.0
* @description: Inventory status by category pie/doughnut chart
*/
<template>
  <div class="inventory-chart">
    <canvas ref="chartCanvas"></canvas>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { Chart, registerables } from 'chart.js'
import { useInventoryStore } from '@/stores/inventory'

Chart.register(...registerables)

export default {
  name: 'LInventoryChart',
  setup() {
    const chartCanvas = ref(null)
    const inventoryStore = useInventoryStore()
    let chartInstance = null

    const createChart = () => {
      if (!chartCanvas.value) return

      const categories = inventoryStore.categories
      const colors = [
        '#667eea',
        '#f093fb',
        '#4facfe',
        '#43e97b',
        '#fa709a',
        '#fee140',
        '#30cfd0'
      ]

      const data = categories.map((cat, index) => {
        const products = inventoryStore.products.filter(p => p.category === cat)
        const totalStock = products.reduce((sum, p) => {
          return sum + p.stock.reduce((s, st) => s + st.quantity, 0)
        }, 0)
        return totalStock
      })

      if (chartInstance) {
        chartInstance.destroy()
      }

      const ctx = chartCanvas.value.getContext('2d')
      chartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: categories,
          datasets: [{
            data,
            backgroundColor: colors.slice(0, categories.length),
            borderWidth: 2,
            borderColor: '#fff'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'right'
            }
          }
        }
      })
    }

    onMounted(async () => {
      await inventoryStore.loadProducts()
      createChart()
    })

    return {
      chartCanvas
    }
  }
}
</script>

<style scoped>
.inventory-chart {
  width: 100%;
  height: 100%;
}
</style>



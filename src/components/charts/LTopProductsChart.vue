/*** @component: LTopProductsChart
* @created-date: 29-12-2024
* @leysco-version: 1.0.0
* @description: Top 5 selling products horizontal bar chart
*/
<template>
  <div class="top-products-chart">
    <canvas ref="chartCanvas"></canvas>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { Chart, registerables } from 'chart.js'
import { useSalesStore } from '@/stores/sales'
import { useInventoryStore } from '@/stores/inventory'

Chart.register(...registerables)

export default {
  name: 'LTopProductsChart',
  setup() {
    const chartCanvas = ref(null)
    const salesStore = useSalesStore()
    const inventoryStore = useInventoryStore()
    let chartInstance = null

    const createChart = () => {
      if (!chartCanvas.value) return

      // Calculate top products by sales
      const productSales = {}
      salesStore.orders.forEach(order => {
        order.items.forEach(item => {
          if (!productSales[item.product_id]) {
            productSales[item.product_id] = 0
          }
          productSales[item.product_id] += item.quantity
        })
      })

      const topProducts = Object.entries(productSales)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([productId, quantity]) => {
          const product = inventoryStore.products.find(p => p.id === productId)
          return {
            name: product ? product.name : productId,
            quantity
          }
        })

      const labels = topProducts.map(p => p.name)
      const data = topProducts.map(p => p.quantity)

      if (chartInstance) {
        chartInstance.destroy()
      }

      const ctx = chartCanvas.value.getContext('2d')
      chartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'Quantity Sold',
            data,
            backgroundColor: '#667eea',
            borderRadius: 4
          }]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false
            }
          },
          scales: {
            x: {
              beginAtZero: true
            }
          }
        }
      })
    }

    onMounted(async () => {
      await Promise.all([
        salesStore.loadSales(),
        inventoryStore.loadProducts()
      ])
      createChart()
    })

    return {
      chartCanvas
    }
  }
}
</script>

<style scoped>
.top-products-chart {
  width: 100%;
  height: 100%;
}
</style>



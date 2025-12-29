/*** @component: LSalesChart
* @created-date: 29-12-2024
* @leysco-version: 1.0.0
* @description: Sales performance line chart component
*/
<template>
  <div class="sales-chart">
    <canvas ref="chartCanvas"></canvas>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue'
import { Chart, registerables } from 'chart.js'
import { useSalesStore } from '@/stores/sales'

Chart.register(...registerables)

export default {
  name: 'LSalesChart',
  props: {
    period: {
      type: String,
      default: 'daily'
    },
    timeRange: {
      type: String,
      default: 'month'
    }
  },
  setup(props) {
    const chartCanvas = ref(null)
    const salesStore = useSalesStore()
    let chartInstance = null

    const generateData = () => {
      const days = props.period === 'daily' ? 30 : 12
      const labels = []
      const data = []

      for (let i = days - 1; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))
        data.push(Math.floor(Math.random() * 50000) + 20000)
      }

      return { labels, data }
    }

    const createChart = () => {
      if (!chartCanvas.value) return

      const { labels, data } = generateData()

      if (chartInstance) {
        chartInstance.destroy()
      }

      const ctx = chartCanvas.value.getContext('2d')
      chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Sales',
            data,
            borderColor: '#667eea',
            backgroundColor: 'rgba(102, 126, 234, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: function(value) {
                  return 'KES ' + (value / 1000).toFixed(0) + 'K'
                }
              }
            }
          }
        }
      })
    }

    onMounted(() => {
      createChart()
    })

    watch([() => props.period, () => props.timeRange], () => {
      createChart()
    })

    return {
      chartCanvas
    }
  }
}
</script>

<style scoped>
.sales-chart {
  width: 100%;
  height: 100%;
}
</style>



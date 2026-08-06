<template>
  <div class="space-y-6">
    <!-- 统计卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <el-card class="stats-card-blue !text-white shadow-lg">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-blue-100 text-sm">选题总数</p>
            <p class="text-3xl font-bold mt-2">{{ stats.totalTopics }}</p>
            <p class="text-blue-100 text-xs mt-1">较上周 +{{ stats.topicGrowth }}%</p>
          </div>
          <div class="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
            <el-icon :size="28"><Document /></el-icon>
          </div>
        </div>
      </el-card>

      <el-card class="stats-card-green !text-white shadow-lg">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-green-100 text-sm">已创作内容</p>
            <p class="text-3xl font-bold mt-2">{{ stats.completedWorks }}</p>
            <p class="text-green-100 text-xs mt-1">完成率 {{ stats.completionRate }}%</p>
          </div>
          <div class="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
            <el-icon :size="28"><SuccessFilled /></el-icon>
          </div>
        </div>
      </el-card>

      <el-card class="stats-card-amber !text-white shadow-lg">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-amber-100 text-sm">待创作内容</p>
            <p class="text-3xl font-bold mt-2">{{ stats.pendingWorks }}</p>
            <p class="text-amber-100 text-xs mt-1">本周计划 {{ stats.weeklyPlan }} 条</p>
          </div>
          <div class="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
            <el-icon :size="28"><Clock /></el-icon>
          </div>
        </div>
      </el-card>

      <el-card class="stats-card-brown !text-white shadow-lg">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-brown-100 text-sm">累计播放量</p>
            <p class="text-3xl font-bold mt-2">{{ formatNumber(stats.totalViews) }}</p>
            <p class="text-brown-100 text-xs mt-1">总互动 {{ formatNumber(stats.totalInteractions) }}</p>
          </div>
          <div class="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
            <el-icon :size="28"><TrendCharts /></el-icon>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 图表区域 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <el-card>
        <template #header>
          <div class="flex items-center justify-between">
            <span class="font-semibold text-gray-800">作品发布趋势</span>
            <el-radio-group v-model="timeRange" size="small">
              <el-radio-button label="week">近7天</el-radio-button>
              <el-radio-button label="month">近30天</el-radio-button>
            </el-radio-group>
          </div>
        </template>
        <div ref="trendChartRef" class="h-80"></div>
      </el-card>

      <el-card>
        <template #header>
          <span class="font-semibold text-gray-800">平台数据分布</span>
        </template>
        <div ref="platformChartRef" class="h-80"></div>
      </el-card>
    </div>

    <!-- 近期爆款和选题 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <el-card>
        <template #header>
          <span class="font-semibold text-gray-800">近期爆款作品</span>
        </template>
        <el-table :data="hotWorks" style="width: 100%">
          <el-table-column prop="title" label="作品标题" min-width="180" show-overflow-tooltip />
          <el-table-column prop="platform" label="平台" width="80">
            <template #default="{ row }">
              <el-tag :type="getPlatformTagType(row.platform)" size="small">{{ row.platform }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="views" label="播放量" width="100" align="right">
            <template #default="{ row }">{{ formatNumber(row.views) }}</template>
          </el-table-column>
          <el-table-column prop="likes" label="点赞" width="80" align="right">
            <template #default="{ row }">{{ formatNumber(row.likes) }}</template>
          </el-table-column>
        </el-table>
      </el-card>

      <el-card>
        <template #header>
          <span class="font-semibold text-gray-800">今日待创作选题</span>
        </template>
        <div class="space-y-3">
          <template v-for="topic in todayTopics" :key="topic.id">
            <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-800 truncate">{{ topic.title }}</p>
                <p class="text-xs text-gray-500 mt-1">{{ topic.tags?.join(' / ') }}</p>
              </div>
              <el-button type="primary" size="small" @click="goToMaterials(topic)">开始创作</el-button>
            </div>
          </template>
          <el-empty v-if="todayTopics.length === 0" description="暂无待创作选题" :image-size="80" />
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { getStats, getChartData } from '@/api'
import { Document, SuccessFilled, Clock, TrendCharts } from '@element-plus/icons-vue'

const router = useRouter()
const trendChartRef = ref(null)
const platformChartRef = ref(null)
const timeRange = ref('week')

const stats = ref({
  totalTopics: 0,
  topicGrowth: 0,
  completedWorks: 0,
  completionRate: 0,
  pendingWorks: 0,
  weeklyPlan: 0,
  totalViews: 0,
  totalInteractions: 0
})

const hotWorks = ref([])
const todayTopics = ref([])

let trendChart = null
let platformChart = null

function formatNumber(num) {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  }
  return num?.toLocaleString() || '0'
}

function getPlatformTagType(platform) {
  const types = {
    '抖音': 'danger',
    '小红书': 'warning',
    'B站': 'primary'
  }
  return types[platform] || ''
}

function initTrendChart(data) {
  if (!trendChartRef.value) return
  
  trendChart = echarts.init(trendChartRef.value)
  const option = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['发布数量', '播放量'], top: 0 },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', boundaryGap: false, data: data.dates },
    yAxis: [
      { type: 'value', name: '发布数', position: 'left' },
      { type: 'value', name: '播放量', position: 'right' }
    ],
    series: [
      {
        name: '发布数量',
        type: 'line',
        smooth: true,
        data: data.publishCounts,
        itemStyle: { color: '#409EFF' },
        areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
          { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
        ])}
      },
      {
        name: '播放量',
        type: 'bar',
        yAxisIndex: 1,
        data: data.viewsData,
        itemStyle: { color: '#67C23A', borderRadius: [4, 4, 0, 0] }
      }
    ]
  }
  trendChart.setOption(option)
}

function initPlatformChart(data) {
  if (!platformChartRef.value) return
  
  platformChart = echarts.init(platformChartRef.value)
  const option = {
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', left: 'left', top: 'center' },
    series: [{
      name: '平台分布',
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['60%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
      label: { show: true, formatter: '{b}: {c} ({d}%)' },
      emphasis: { label: { show: true, fontSize: 16, fontWeight: 'bold' } },
      data: [
        { value: data.douyin, name: '抖音', itemStyle: { color: '#F56C6C' } },
        { value: data.xiaohongshu, name: '小红书', itemStyle: { color: '#E6A23C' } },
        { value: data.bilibili, name: 'B站', itemStyle: { color: '#409EFF' } }
      ]
    }]
  }
  platformChart.setOption(option)
}

async function loadData() {
  try {
    const statsRes = await getStats()
    if (statsRes.success) {
      stats.value = statsRes.data
    }

    const chartRes = await getChartData()
    if (chartRes.success) {
      await nextTick()
      initTrendChart(chartRes.data.trend)
      initPlatformChart(chartRes.data.platform)
      hotWorks.value = chartRes.data.hotWorks
      todayTopics.value = chartRes.data.todayTopics
    }
  } catch (error) {
    console.error('加载数据失败:', error)
    // 使用模拟数据
    loadMockData()
  }
}

function loadMockData() {
  stats.value = {
    totalTopics: 156,
    topicGrowth: 12,
    completedWorks: 89,
    completionRate: 57,
    pendingWorks: 18,
    weeklyPlan: 5,
    totalViews: 2680000,
    totalInteractions: 156000
  }

  const mockTrend = {
    dates: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    publishCounts: [2, 1, 3, 2, 1, 2, 1],
    viewsData: [120000, 85000, 210000, 156000, 98000, 185000, 112000]
  }

  const mockPlatform = {
    douyin: 45,
    xiaohongshu: 32,
    bilibili: 23
  }

  hotWorks.value = [
    { title: 'AI选题神器！让你再也不愁写什么', platform: '抖音', views: 156000, likes: 23000 },
    { title: '3个AI工具，让你的效率提升10倍', platform: '小红书', views: 89000, likes: 12500 },
    { title: '普通人如何用AI做副业赚钱', platform: 'B站', views: 234000, likes: 45000 }
  ]

  todayTopics.value = [
    { id: 1, title: 'AI文案生成工具对比评测', tags: ['AI工具', '文案', '评测'] },
    { id: 2, title: '如何用ChatGPT快速写小红书爆款标题', tags: ['ChatGPT', '小红书', '运营技巧'] }
  ]

  nextTick(() => {
    initTrendChart(mockTrend)
    initPlatformChart(mockPlatform)
  })
}

function goToMaterials(topic) {
  router.push({ path: '/materials', query: { topicId: topic.id } })
}

onMounted(() => {
  loadMockData()

  window.addEventListener('resize', () => {
    trendChart?.resize()
    platformChart?.resize()
  })
})
</script>

<style scoped>
</style>

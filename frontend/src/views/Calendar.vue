<template>
  <div class="space-y-6">
    <!-- 顶部统计卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <el-card class="stats-card-blue !text-white shadow-lg">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-blue-100 text-sm">本周已发布</p>
            <p class="text-3xl font-bold mt-2">{{ weeklyStats.published }}</p>
            <p class="text-blue-100 text-xs mt-1">计划 {{ weeklyStats.planned }} 篇</p>
          </div>
          <div class="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
            <el-icon :size="28"><Document /></el-icon>
          </div>
        </div>
      </el-card>

      <el-card class="stats-card-green !text-white shadow-lg">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-green-100 text-sm">本月已发布</p>
            <p class="text-3xl font-bold mt-2">{{ monthlyStats.published }}</p>
            <p class="text-green-100 text-xs mt-1">目标 {{ monthlyStats.target }} 篇</p>
          </div>
          <div class="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
            <el-icon :size="28"><TrendCharts /></el-icon>
          </div>
        </div>
      </el-card>

      <el-card class="stats-card-amber !text-white shadow-lg">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-amber-100 text-sm">即将到来热点</p>
            <p class="text-3xl font-bold mt-2">{{ upcomingHolidays.length }}</p>
            <p class="text-amber-100 text-xs mt-1">个节日热点</p>
          </div>
          <div class="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
            <el-icon :size="28"><Star /></el-icon>
          </div>
        </div>
      </el-card>

      <el-card class="stats-card-brown !text-white shadow-lg">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-brown-100 text-sm">完成率</p>
            <p class="text-3xl font-bold mt-2">{{ completionRate }}%</p>
            <p class="text-brown-100 text-xs mt-1">较上周 +{{ growthRate }}%</p>
          </div>
          <div class="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
            <el-icon :size="28"><CircleCheck /></el-icon>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 日历主体区域 -->
    <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <!-- 左侧日历 -->
      <el-card class="lg:col-span-3">
        <template #header>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-4">
              <el-button :icon="ArrowLeft" circle @click="prevMonth" />
              <span class="text-xl font-semibold text-brown-800">{{ currentMonthLabel }}</span>
              <el-button :icon="ArrowRight" circle @click="nextMonth" />
            </div>
            <div class="flex gap-2">
              <el-button size="small" @click="goToToday">今天</el-button>
              <el-button type="primary" size="small" :icon="Plus" @click="showAddPlanDialog">添加计划</el-button>
            </div>
          </div>
        </template>

        <!-- 星期标题 -->
        <div class="grid grid-cols-7 gap-2 mb-4">
          <div v-for="day in weekDays" :key="day" class="text-center text-sm font-medium text-brown-600 py-2">
            {{ day }}
          </div>
        </div>

        <!-- 日期网格 -->
        <div class="grid grid-cols-7 gap-2">
          <div
            v-for="(day, index) in calendarDays"
            :key="index"
            :class="[
              'calendar-day min-h-24 p-3 rounded-lg border cursor-pointer relative',
              day.isCurrentMonth ? 'bg-white border-brown-200' : 'bg-brown-50 border-brown-100',
              day.isToday ? 'calendar-today' : '',
              day.isHoliday ? 'calendar-holiday' : '',
              day.plans?.length > 0 ? 'calendar-has-plan' : ''
            ]"
            @click="selectDay(day)"
          >
            <div class="flex items-center justify-between mb-2">
              <span :class="[
                'text-sm font-medium',
                day.isCurrentMonth ? 'text-brown-800' : 'text-brown-400',
                day.isToday ? '!text-amber-600 font-bold' : ''
              ]">{{ day.date }}</span>
              <span v-if="day.dayOfWeek === 0 || day.dayOfWeek === 6" class="text-xs text-brown-400">休</span>
            </div>
            
            <!-- 节日标签 -->
            <div v-if="day.holiday" class="mb-1">
              <el-tag size="small" type="warning" class="!text-xs">{{ day.holiday }}</el-tag>
            </div>

            <!-- 计划列表 -->
            <div class="space-y-1">
              <div
                v-for="(plan, planIndex) in day.plans?.slice(0, 2)"
                :key="planIndex"
                class="text-xs px-2 py-1 rounded truncate"
                :class="getPlanStatusClass(plan.status)"
              >
                {{ plan.title }}
              </div>
              <div v-if="day.plans?.length > 2" class="text-xs text-brown-500">
                +{{ day.plans.length - 2 }} 个计划
              </div>
            </div>
          </div>
        </div>

        <!-- 图例 -->
        <div class="mt-6 pt-4 border-t border-brown-200">
          <div class="flex flex-wrap gap-6 text-sm">
            <div class="flex items-center gap-2">
              <div class="w-4 h-4 rounded border-2 border-amber-500"></div>
              <span class="text-brown-600">今天</span>
            </div>
            <div class="flex items-center gap-2">
              <div class="w-4 h-4 rounded bg-amber-50 border-l-4 border-amber-400"></div>
              <span class="text-brown-600">节日热点</span>
            </div>
            <div class="flex items-center gap-2">
              <div class="w-4 h-4 rounded bg-blue-50 border-l-4 border-blue-400"></div>
              <span class="text-brown-600">有发布计划</span>
            </div>
            <div class="flex items-center gap-2">
              <div class="w-4 h-4 rounded bg-green-100"></div>
              <span class="text-brown-600">已发布</span>
            </div>
            <div class="flex items-center gap-2">
              <div class="w-4 h-4 rounded bg-amber-100"></div>
              <span class="text-brown-600">待发布</span>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 右侧侧边栏 -->
      <div class="space-y-6">
        <!-- 即将到来热点 -->
        <el-card>
          <template #header>
            <span class="font-semibold text-brown-800">🔥 近期热点节日</span>
          </template>
          <div class="space-y-3">
            <div
              v-for="holiday in upcomingHolidays"
              :key="holiday.date"
              class="p-3 bg-amber-50 rounded-lg border border-amber-200"
            >
              <div class="flex items-center justify-between mb-1">
                <span class="font-medium text-brown-800">{{ holiday.name }}</span>
                <el-tag size="small" type="warning">{{ holiday.daysLeft }}天后</el-tag>
              </div>
              <p class="text-xs text-brown-600">{{ holiday.date }}</p>
              <p class="text-xs text-brown-500 mt-1">{{ holiday.hotTopic }}</p>
            </div>
          </div>
        </el-card>

        <!-- 选中日期详情 -->
        <el-card v-if="selectedDay">
          <template #header>
            <span class="font-semibold text-brown-800">{{ selectedDay.fullDate }} 计划</span>
          </template>
          <div class="space-y-3" v-if="selectedDay.plans?.length > 0">
            <div
              v-for="(plan, index) in selectedDay.plans"
              :key="index"
              class="p-3 rounded-lg border"
              :class="getPlanStatusClass(plan.status)"
            >
              <div class="flex items-center justify-between mb-2">
                <span class="font-medium text-brown-800">{{ plan.title }}</span>
                <el-tag :type="getPlanTagType(plan.status)" size="small">
                  {{ getPlanStatusText(plan.status) }}
                </el-tag>
              </div>
              <p class="text-xs text-brown-600 mb-2">{{ platform }}</p>
              <p class="text-xs text-brown-500">{{ plan.topic }}</p>
              <div class="mt-2 flex gap-2">
                <el-button size="small" link type="primary">编辑</el-button>
                <el-button size="small" link type="danger">删除</el-button>
              </div>
            </div>
          </div>
          <el-empty v-else description="暂无计划" :image-size="80">
            <el-button type="primary" size="small" @click="showAddPlanDialog">添加计划</el-button>
          </el-empty>
        </el-card>

        <!-- 发布频率统计 -->
        <el-card>
          <template #header>
            <span class="font-semibold text-brown-800">📊 近7天发布频率</span>
          </template>
          <div class="h-48">
            <div ref="frequencyChartRef"></div>
          </div>
        </el-card>
      </div>
    </div>

    <!-- 添加计划弹窗 -->
    <el-dialog v-model="showPlanDialog" title="添加发布计划" width="500px">
      <el-form :model="planForm" label-width="80px">
        <el-form-item label="计划标题" required>
          <el-input v-model="planForm.title" placeholder="请输入内容标题" />
        </el-form-item>
        <el-form-item label="发布日期" required>
          <el-date-picker v-model="planForm.publishDate" type="date" style="width: 100%" />
        </el-form-item>
        <el-form-item label="发布平台" required>
          <el-select v-model="planForm.platform" style="width: 100%">
            <el-option label="抖音" value="抖音" />
            <el-option label="小红书" value="小红书" />
            <el-option label="B站" value="B站" />
            <el-option label="公众号" value="公众号" />
          </el-select>
        </el-form-item>
        <el-form-item label="关联选题">
          <el-select v-model="planForm.topicId" style="width: 100%" placeholder="选择关联选题">
            <el-option label="AI工具测评" :value="1" />
            <el-option label="副业经验分享" :value="2" />
            <el-option label="效率技巧" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="planForm.status">
            <el-radio label="pending">待发布</el-radio>
            <el-radio label="draft">草稿中</el-radio>
            <el-radio label="published">已发布</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="planForm.remark" type="textarea" :rows="2" placeholder="计划备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showPlanDialog = false">取消</el-button>
        <el-button type="primary" @click="savePlan">保存计划</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import {
  Document, TrendCharts, Star, CircleCheck,
  ArrowLeft, ArrowRight, Plus, Calendar
} from '@element-plus/icons-vue'

const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
const currentDate = ref(new Date())
const selectedDay = ref(null)
const showPlanDialog = ref(false)
const frequencyChartRef = ref(null)

// 表单数据
const planForm = ref({
  title: '',
  publishDate: '',
  platform: '',
  topicId: null,
  status: 'pending',
  remark: ''
})

// 统计数据
const weeklyStats = ref({
  published: 3,
  planned: 5
})

const monthlyStats = ref({
  published: 12,
  target: 20
})

const completionRate = computed(() => {
  if (monthlyStats.value.target === 0) return 0
  return Math.round((monthlyStats.value.published / monthlyStats.value.target) * 100)
})

const growthRate = ref(15)

// 节日热点数据
const upcomingHolidays = ref([
  { name: '情人节', date: '2月14日', daysLeft: 8, hotTopic: '浪漫主题、情感表达、礼物推荐' },
  { name: '元宵节', date: '2月24日', daysLeft: 18, hotTopic: '传统习俗、灯谜、团圆主题' },
  { name: '女神节', date: '3月8日', daysLeft: 30, hotTopic: '女性成长、职场女性、美妆护肤' },
  { name: '植树节', date: '3月12日', daysLeft: 34, hotTopic: '环保、绿色生活、公益活动' }
])

// 当前月份标签
const currentMonthLabel = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth() + 1
  return `${year}年${month}月`
})

// 生成日历数据
const calendarDays = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  
  // 当月第一天
  const firstDay = new Date(year, month, 1)
  // 当月最后一天
  const lastDay = new Date(year, month + 1, 0)
  // 第一天是周几
  const firstDayOfWeek = firstDay.getDay()
  
  const days = []
  const today = new Date()
  
  // 添加上月的日期
  const prevMonthLastDay = new Date(year, month, 0).getDate()
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const date = prevMonthLastDay - i
    days.push({
      date,
      dayOfWeek: (firstDayOfWeek - 1 - i) % 7,
      isCurrentMonth: false,
      fullDate: `${year}年${month}月${date}日`
    })
  }
  
  // 添加当月的日期
  for (let date = 1; date <= lastDay.getDate(); date++) {
    const currentDay = new Date(year, month, date)
    const dayOfWeek = currentDay.getDay()
    const isToday = date === today.getDate() && month === today.getMonth() && year === today.getFullYear()
    
    // 检查是否有节日
    const holiday = getHoliday(year, month + 1, date)
    
    // 检查是否有计划
    const plans = getPlansForDate(year, month + 1, date)
    
    days.push({
      date,
      dayOfWeek,
      isCurrentMonth: true,
      isToday,
      holiday,
      plans,
      fullDate: `${year}年${month + 1}月${date}日`
    })
  }
  
  // 添加下月的日期，补齐42格
  const remaining = 42 - days.length
  for (let date = 1; date <= remaining; date++) {
    days.push({
      date,
      dayOfWeek: (firstDayOfWeek + lastDay.getDate() + date - 1) % 7,
      isCurrentMonth: false,
      fullDate: `${year}年${month + 2}月${date}日`
    })
  }
  
  return days
})

// 获取节日
function getHoliday(year, month, date) {
  const holidays = {
    '1-1': '元旦',
    '2-14': '情人节',
    '3-8': '女神节',
    '3-12': '植树节',
    '4-1': '愚人节',
    '5-1': '劳动节',
    '5-12': '母亲节',
    '6-1': '儿童节',
    '6-18': '父亲节',
    '8-15': '中秋节',
    '10-1': '国庆节',
    '12-25': '圣诞节'
  }
  return holidays[`${month}-${date}`] || null
}

// 获取某天的计划
function getPlansForDate(year, month, date) {
  // 模拟计划数据
  const mockPlans = {
    [`${year}-${month}-8`]: [{ title: '情人节特辑', status: 'pending', platform: '小红书', topic: '情感话题' }],
    [`${year}-${month}-12`]: [{ title: '女神节专题', status: 'draft', platform: '抖音', topic: '女性成长' }],
    [`${year}-${month}-14`]: [{ title: '植树节科普', status: 'published', platform: 'B站', topic: '环保主题' }],
    [`${year}-${month}-18`]: [{ title: '周末特刊', status: 'pending', platform: '公众号', topic: '每周总结' }],
    [`${year}-${month}-22`]: [{ title: 'AI工具推荐', status: 'pending', platform: '小红书', topic: '效率工具' }],
    [`${year}-${month}-25`]: [{ title: '副业经验分享', status: 'draft', platform: '抖音', topic: '副业赚钱' }]
  }
  return mockPlans[`${year}-${month}-${date}`] || []
}

// 获取计划状态样式
function getPlanStatusClass(status) {
  const classes = {
    published: 'bg-green-50 border-green-200',
    pending: 'bg-amber-50 border-amber-200',
    draft: 'bg-gray-50 border-gray-200'
  }
  return classes[status] || classes.draft
}

function getPlanTagType(status) {
  const types = {
    published: 'success',
    pending: 'warning',
    draft: 'info'
  }
  return types[status] || 'info'
}

function getPlanStatusText(status) {
  const texts = {
    published: '已发布',
    pending: '待发布',
    draft: '草稿中'
  }
  return texts[status] || status
}

// 月份导航
function prevMonth() {
  currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() - 1, 1)
}

function nextMonth() {
  currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() + 1, 1)
}

function goToToday() {
  currentDate.value = new Date()
}

// 选择日期
function selectDay(day) {
  selectedDay.value = day
}

// 显示添加计划弹窗
function showAddPlanDialog() {
  if (selectedDay.value) {
    // 解析选中日期设置为默认
  }
  showPlanDialog.value = true
}

// 保存计划
function savePlan() {
  if (!planForm.value.title || !planForm.value.publishDate || !planForm.value.platform) {
    ElMessage.warning('请填写必填项')
    return
  }
  ElMessage.success('计划保存成功！')
  showPlanDialog.value = false
  // 重置表单
  planForm.value = {
    title: '',
    publishDate: '',
    platform: '',
    topicId: null,
    status: 'pending',
    remark: ''
  }
}

// 初始化发布频率图表
function initFrequencyChart() {
  if (!frequencyChartRef.value) return
  
  const chart = echarts.init(frequencyChartRef.value)
  const option = {
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      axisLine: { lineStyle: { color: '#d4cdbc' } },
      axisLabel: { color: '#5d5142' }
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#d4cdbc' } },
      axisLabel: { color: '#5d5142' },
      splitLine: { lineStyle: { color: '#e9e5dd' } }
    },
    series: [{
      type: 'bar',
      data: [1, 2, 1, 0, 1, 2, 1],
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#c9a961' },
          { offset: 1, color: '#8b7355' }
        ]),
        borderRadius: [4, 4, 0, 0]
      }
    }]
  }
  chart.setOption(option)
}

onMounted(() => {
  nextTick(() => {
    initFrequencyChart()
  })
})
</script>

<style scoped>
</style>

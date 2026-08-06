<template>
  <div class="space-y-6">
    <!-- 操作工具栏 -->
    <el-card class="!p-4">
      <div class="flex items-center justify-between">
        <div class="flex gap-3 items-center">
          <el-select v-model="filterForm.platform" placeholder="选择平台" clearable style="width: 120px">
            <el-option label="全部平台" value="all" />
            <el-option label="抖音" value="douyin" />
            <el-option label="小红书" value="xiaohongshu" />
            <el-option label="B站" value="bilibili" />
          </el-select>
          <el-date-picker 
            v-model="filterForm.dateRange" 
            type="daterange" 
            range-separator="至" 
            start-placeholder="开始日期" 
            end-placeholder="结束日期"
            style="width: 260px"
          />
          <el-button type="primary" @click="loadWorks">查询</el-button>
        </div>
        <div class="flex gap-3">
          <el-button type="success" :icon="MagicStick" @click="runAnalysis">AI智能分析</el-button>
          <el-button type="primary" :icon="Plus" @click="showAddDialog = true">录入作品数据</el-button>
        </div>
      </div>
    </el-card>

    <!-- 数据概览卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <el-card shadow="hover">
        <div class="text-center">
          <p class="text-gray-500 text-sm">作品总数</p>
          <p class="text-3xl font-bold text-gray-800 mt-2">{{ overview.totalWorks }}</p>
        </div>
      </el-card>
      <el-card shadow="hover">
        <div class="text-center">
          <p class="text-gray-500 text-sm">总播放量</p>
          <p class="text-3xl font-bold text-blue-600 mt-2">{{ formatNumber(overview.totalViews) }}</p>
        </div>
      </el-card>
      <el-card shadow="hover">
        <div class="text-center">
          <p class="text-gray-500 text-sm">总互动量</p>
          <p class="text-3xl font-bold text-green-600 mt-2">{{ formatNumber(overview.totalInteractions) }}</p>
        </div>
      </el-card>
      <el-card shadow="hover">
        <div class="text-center">
          <p class="text-gray-500 text-sm">平均完播率</p>
          <p class="text-3xl font-bold text-orange-600 mt-2">{{ overview.avgCompletionRate }}%</p>
        </div>
      </el-card>
    </div>

    <!-- 作品列表和分析结果 -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- 作品列表 -->
      <el-card class="lg:col-span-2">
        <template #header>
          <span class="font-semibold text-gray-800">作品数据列表</span>
        </template>
        <el-table :data="works" v-loading="loading" stripe style="width: 100%">
          <el-table-column prop="title" label="作品标题" min-width="180" show-overflow-tooltip />
          <el-table-column prop="platform" label="平台" width="80">
            <template #default="{ row }">
              <el-tag :type="getPlatformTagType(row.platform)" size="small">{{ row.platform }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="views" label="播放量" width="90" align="right">
            <template #default="{ row }">{{ formatNumber(row.views) }}</template>
          </el-table-column>
          <el-table-column prop="likes" label="点赞" width="70" align="right">
            <template #default="{ row }">{{ formatNumber(row.likes) }}</template>
          </el-table-column>
          <el-table-column prop="comments" label="评论" width="70" align="right">
            <template #default="{ row }">{{ formatNumber(row.comments) }}</template>
          </el-table-column>
          <el-table-column prop="shares" label="转发" width="70" align="right">
            <template #default="{ row }">{{ formatNumber(row.shares) }}</template>
          </el-table-column>
          <el-table-column prop="publishDate" label="发布日期" width="110" />
          <el-table-column label="操作" width="100" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" size="small" link @click="editWork(row)">编辑</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="mt-4 flex justify-end">
          <el-pagination 
            v-model:current-page="pagination.page" 
            v-model:page-size="pagination.size" 
            :total="pagination.total"
            layout="prev, pager, next"
          />
        </div>
      </el-card>

      <!-- AI分析结果 -->
      <el-card>
        <template #header>
          <div class="flex items-center gap-2">
            <el-icon class="text-blue-500"><MagicStick /></el-icon>
            <span class="font-semibold text-gray-800">AI智能分析</span>
          </div>
        </template>
        
        <div v-if="!analysisResult" class="py-12 text-center">
          <el-icon :size="48" class="text-gray-300 mb-4"><DataAnalysis /></el-icon>
          <p class="text-gray-500 mb-4">点击上方"AI智能分析"按钮</p>
          <p class="text-gray-400 text-sm">AI将自动分析数据并给出优化建议</p>
        </div>

        <div v-else class="space-y-4">
          <div>
            <h4 class="font-medium text-gray-800 mb-2 flex items-center gap-2">
              <el-icon class="text-green-500"><Star /></el-icon>
              爆款共性分析
            </h4>
            <div class="p-3 bg-green-50 rounded-lg">
              <ul class="text-sm text-gray-700 space-y-1">
                <li v-for="(item, index) in analysisResult.hotFeatures" :key="index">• {{ item }}</li>
              </ul>
            </div>
          </div>

          <div>
            <h4 class="font-medium text-gray-800 mb-2 flex items-center gap-2">
              <el-icon class="text-orange-500"><Warning /></el-icon>
              内容短板识别
            </h4>
            <div class="p-3 bg-orange-50 rounded-lg">
              <ul class="text-sm text-gray-700 space-y-1">
                <li v-for="(item, index) in analysisResult.weaknesses" :key="index">• {{ item }}</li>
              </ul>
            </div>
          </div>

          <div>
            <h4 class="font-medium text-gray-800 mb-2 flex items-center gap-2">
              <el-icon class="text-blue-500"><MagicStick /></el-icon>
              优化建议
            </h4>
            <div class="p-3 bg-blue-50 rounded-lg">
              <ul class="text-sm text-gray-700 space-y-1">
                <li v-for="(item, index) in analysisResult.suggestions" :key="index">• {{ item }}</li>
              </ul>
            </div>
          </div>

          <div>
            <h4 class="font-medium text-gray-800 mb-2 flex items-center gap-2">
              <el-icon class="text-purple-500"><TrendCharts /></el-icon>
              最佳发布时间
            </h4>
            <div class="p-3 bg-purple-50 rounded-lg">
              <p class="text-sm text-gray-700">{{ analysisResult.bestTime }}</p>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 录入/编辑作品弹窗 -->
    <el-dialog v-model="showAddDialog" :title="editingWork ? '编辑作品数据' : '录入作品数据'" width="600px">
      <el-form :model="workForm" label-width="100px">
        <el-form-item label="作品标题" required>
          <el-input v-model="workForm.title" placeholder="请输入作品标题" />
        </el-form-item>
        <el-form-item label="发布平台" required>
          <el-select v-model="workForm.platform" style="width: 100%">
            <el-option label="抖音" value="抖音" />
            <el-option label="小红书" value="小红书" />
            <el-option label="B站" value="B站" />
          </el-select>
        </el-form-item>
        <el-form-item label="发布日期" required>
          <el-date-picker v-model="workForm.publishDate" type="date" style="width: 100%" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="播放/浏览量">
              <el-input-number v-model="workForm.views" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="点赞量">
              <el-input-number v-model="workForm.likes" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="评论量">
              <el-input-number v-model="workForm.comments" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="转发/收藏量">
              <el-input-number v-model="workForm.shares" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="完播率">
          <el-slider v-model="workForm.completionRate" :min="0" :max="100" show-input :suffix="'%'" />
        </el-form-item>
        <el-form-item label="关联选题">
          <el-select v-model="workForm.topicId" placeholder="选择关联的选题" style="width: 100%" clearable>
            <el-option label="AI文案工具对比测评" :value="1" />
            <el-option label="ChatGPT实战技巧" :value="2" />
            <el-option label="副业赚钱经验分享" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="workForm.remark" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="saveWork">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { MagicStick, Plus, DataAnalysis, Star, Warning, TrendCharts } from '@element-plus/icons-vue'

const loading = ref(false)
const analyzing = ref(false)
const showAddDialog = ref(false)
const editingWork = ref(null)

const filterForm = ref({
  platform: 'all',
  dateRange: null
})

const pagination = ref({
  page: 1,
  size: 10,
  total: 0
})

const overview = ref({
  totalWorks: 89,
  totalViews: 2680000,
  totalInteractions: 156000,
  avgCompletionRate: 62
})

const works = ref([])
const analysisResult = ref(null)

const workForm = ref({
  title: '',
  platform: '抖音',
  publishDate: '',
  views: 0,
  likes: 0,
  comments: 0,
  shares: 0,
  completionRate: 50,
  topicId: null,
  remark: ''
})

function formatNumber(num) {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  }
  return num?.toLocaleString() || '0'
}

function getPlatformTagType(platform) {
  const types = { '抖音': 'danger', '小红书': 'warning', 'B站': 'primary' }
  return types[platform] || ''
}

function loadWorks() {
  loading.value = true
  setTimeout(() => {
    works.value = [
      { id: 1, title: 'AI绘画真的太强大了！普通人也能一键生成专业画作', platform: '抖音', views: 156000, likes: 23000, comments: 1560, shares: 3200, publishDate: '2024-01-15' },
      { id: 2, title: '3个ChatGPT隐藏技巧，让你的效率提升10倍', platform: '小红书', views: 89000, likes: 12500, comments: 890, shares: 2100, publishDate: '2024-01-14' },
      { id: 3, title: '2024年最值得关注的AI工具TOP10', platform: 'B站', views: 234000, likes: 45000, comments: 3200, shares: 5600, publishDate: '2024-01-13' },
      { id: 4, title: '普通人如何利用AI做副业，月入过万的实战经验', platform: '抖音', views: 198000, likes: 28500, comments: 2100, shares: 4500, publishDate: '2024-01-12' },
      { id: 5, title: '小红书爆款标题公式，AI帮你一键生成', platform: '小红书', views: 76000, likes: 9800, comments: 650, shares: 1800, publishDate: '2024-01-11' }
    ]
    pagination.value.total = 89
    loading.value = false
  }, 500)
}

function editWork(row) {
  editingWork.value = row
  workForm.value = { ...row }
  showAddDialog.value = true
}

function saveWork() {
  if (!workForm.value.title.trim()) {
    ElMessage.warning('请输入作品标题')
    return
  }
  ElMessage.success(editingWork.value ? '更新成功' : '录入成功')
  showAddDialog.value = false
  editingWork.value = null
  workForm.value = {
    title: '',
    platform: '抖音',
    publishDate: '',
    views: 0,
    likes: 0,
    comments: 0,
    shares: 0,
    completionRate: 50,
    topicId: null,
    remark: ''
  }
  loadWorks()
}

function runAnalysis() {
  analyzing.value = true
  ElMessage.info('AI正在分析数据，请稍候...')
  
  setTimeout(() => {
    analyzing.value = false
    analysisResult.value = {
      hotFeatures: [
        '标题带数字的作品平均播放量高出35%',
        '干货类内容互动率比泛娱乐高42%',
        '开头3秒设置悬念的作品完播率更高'
      ],
      weaknesses: [
        '视频结尾引导关注的CTA不足',
        '话题标签使用数量偏少',
        '部分作品封面辨识度不够'
      ],
      suggestions: [
        '建议在每篇内容结尾增加明确的互动引导',
        '每篇作品使用5-8个相关话题标签',
        '封面风格统一化，增加文字标题对比'
      ],
      bestTime: '根据数据分析，你的粉丝活跃高峰时段为：工作日 12:00-13:30、18:00-22:00，周末 10:00-12:00、15:00-18:00。建议在这些时段发布作品。'
    }
    ElMessage.success('分析完成！查看右侧分析结果')
  }, 2500)
}

loadWorks()
</script>

<style scoped>
</style>

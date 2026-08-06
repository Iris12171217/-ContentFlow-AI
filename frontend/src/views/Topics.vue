<template>
  <div class="space-y-6">
    <!-- 操作工具栏 -->
    <el-card class="!p-4">
      <div class="flex flex-wrap gap-4 items-center justify-between">
        <div class="flex flex-wrap gap-3 items-center">
          <el-input 
            v-model="searchForm.keyword" 
            placeholder="搜索选题关键词" 
            clearable
            style="width: 240px"
            @keyup.enter="handleSearch"
          >
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>
          <el-select v-model="searchForm.tag" placeholder="选择标签" clearable style="width: 140px">
            <el-option v-for="tag in allTags" :key="tag" :label="tag" :value="tag" />
          </el-select>
          <el-select v-model="searchForm.status" placeholder="创作状态" clearable style="width: 120px">
            <el-option label="待创作" value="pending" />
            <el-option label="创作中" value="writing" />
            <el-option label="已完成" value="completed" />
          </el-select>
          <el-date-picker 
            v-model="searchForm.dateRange" 
            type="daterange" 
            range-separator="至" 
            start-placeholder="开始日期" 
            end-placeholder="结束日期"
            style="width: 260px"
          />
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </div>
        <div class="flex gap-3">
          <el-button type="success" :icon="MagicStick" @click="showGenerateDialog = true">AI批量生成</el-button>
          <el-button type="warning" :icon="TrendCharts" @click="showHotSearchDialog = true">全网热点检索</el-button>
          <el-button type="primary" :icon="Plus" @click="showAddDialog = true">新增选题</el-button>
        </div>
      </div>
    </el-card>

    <!-- 选题列表 -->
    <el-card>
      <el-table :data="topics" v-loading="loading" stripe style="width: 100%">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="title" label="选题标题" min-width="220" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="font-medium text-gray-800">{{ row.title }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="tags" label="标签" width="180">
          <template #default="{ row }">
            <el-tag v-for="tag in row.tags?.slice(0, 2)" :key="tag" size="small" class="mr-1">{{ tag }}</el-tag>
            <el-tag v-if="row.tags?.length > 2" size="small" type="info">+{{ row.tags.length - 2 }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="source" label="来源" width="100">
          <template #default="{ row }">{{ row.source || '手动添加' }}</template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="160">
          <template #default="{ row }">{{ formatDate(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleExpand(row)">AI扩写</el-button>
            <el-button link type="success" size="small" @click="handleOptimize(row)">优化标题</el-button>
            <el-button link type="warning" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="mt-4 flex justify-end">
        <el-pagination 
          v-model:current-page="pagination.page" 
          v-model:page-size="pagination.size" 
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </el-card>

    <!-- 新增/编辑选题弹窗 -->
    <el-dialog v-model="showAddDialog" :title="editingTopic ? '编辑选题' : '新增选题'" width="600px">
      <el-form :model="topicForm" label-width="80px">
        <el-form-item label="选题标题" required>
          <el-input v-model="topicForm.title" type="textarea" :rows="2" placeholder="请输入选题标题" />
        </el-form-item>
        <el-form-item label="标签">
          <el-select 
            v-model="topicForm.tags" 
            multiple 
            filterable 
            allow-create 
            default-first-option
            placeholder="选择或创建标签"
            style="width: 100%"
          >
            <el-option v-for="tag in allTags" :key="tag" :label="tag" :value="tag" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="topicForm.status" style="width: 100%">
            <el-option label="待创作" value="pending" />
            <el-option label="创作中" value="writing" />
            <el-option label="已完成" value="completed" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="topicForm.remark" type="textarea" :rows="3" placeholder="选题相关备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="saveTopic">保存</el-button>
      </template>
    </el-dialog>

    <!-- AI批量生成弹窗 -->
    <el-dialog v-model="showGenerateDialog" title="AI批量生成选题" width="600px">
      <el-form label-width="100px">
        <el-form-item label="生成方向">
          <el-input v-model="generateForm.direction" type="textarea" :rows="3" placeholder="描述你想要的选题方向，例如：AI工具、副业赚钱、效率提升" />
        </el-form-item>
        <el-form-item label="生成数量">
          <el-slider v-model="generateForm.count" :min="5" :max="30" show-input :marks="{ 5: '5条', 10: '10条', 20: '20条', 30: '30条' }" />
        </el-form-item>
        <el-form-item label="目标平台">
          <el-checkbox-group v-model="generateForm.platforms">
            <el-checkbox label="抖音">抖音</el-checkbox>
            <el-checkbox label="小红书">小红书</el-checkbox>
            <el-checkbox label="B站">B站</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showGenerateDialog = false">取消</el-button>
        <el-button type="primary" :loading="generating" @click="generateTopics">开始生成</el-button>
      </template>
    </el-dialog>

    <!-- 全网热点检索弹窗 -->
    <el-dialog v-model="showHotSearchDialog" title="全网热点选题检索" width="900px">
      <div class="mb-4 flex gap-3 items-center">
        <el-select v-model="hotSearchForm.platform" placeholder="选择平台" style="width: 120px">
          <el-option label="全部平台" value="all" />
          <el-option label="抖音" value="douyin" />
          <el-option label="小红书" value="xiaohongshu" />
          <el-option label="B站" value="bilibili" />
        </el-select>
        <el-select v-model="hotSearchForm.timeRange" placeholder="时间范围" style="width: 120px">
          <el-option label="今日" value="today" />
          <el-option label="近3天" value="3days" />
          <el-option label="近7天" value="7days" />
          <el-option label="近30天" value="30days" />
        </el-select>
        <el-input v-model="hotSearchForm.keyword" placeholder="搜索关键词" style="width: 200px" clearable />
        <el-button type="primary" :loading="hotSearching" @click="doSearchHotTopics">开始检索</el-button>
      </div>
      
      <el-table :data="hotTopics" height="400" stripe>
        <el-table-column prop="title" label="热点标题" min-width="250" show-overflow-tooltip />
        <el-table-column prop="platform" label="平台" width="80">
          <template #default="{ row }">
            <el-tag :type="getPlatformTagType(row.platform)" size="small">{{ row.platform }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="heat" label="热度指数" width="100" align="right">
          <template #default="{ row }">
            <span class="font-semibold text-orange-500">{{ row.heat }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="publishTime" label="发布时间" width="120" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="collectTopic(row)">一键收录</el-button>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button @click="showHotSearchDialog = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus, MagicStick, TrendCharts } from '@element-plus/icons-vue'
import { getTopics, createTopic, updateTopic, deleteTopic, batchGenerateTopics, searchHotTopics } from '@/api'
import dayjs from 'dayjs'

const loading = ref(false)
const generating = ref(false)
const hotSearching = ref(false)

const searchForm = ref({
  keyword: '',
  tag: '',
  status: '',
  dateRange: null
})

const pagination = ref({
  page: 1,
  size: 20,
  total: 0
})

const topics = ref([])
const allTags = ref(['AI工具', 'ChatGPT', '副业赚钱', '效率提升', '运营技巧', '短视频', '小红书', '抖音', 'B站'])

const showAddDialog = ref(false)
const showGenerateDialog = ref(false)
const showHotSearchDialog = ref(false)
const editingTopic = ref(null)

const topicForm = ref({
  title: '',
  tags: [],
  status: 'pending',
  remark: ''
})

const generateForm = ref({
  direction: '',
  count: 10,
  platforms: ['抖音', '小红书']
})

const hotSearchForm = ref({
  platform: 'all',
  timeRange: '7days',
  keyword: ''
})
const hotTopics = ref([])

function formatDate(date) {
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

function getStatusType(status) {
  const types = { pending: 'info', writing: 'warning', completed: 'success' }
  return types[status] || 'info'
}

function getStatusText(status) {
  const texts = { pending: '待创作', writing: '创作中', completed: '已完成' }
  return texts[status] || status
}

function getPlatformTagType(platform) {
  const types = { '抖音': 'danger', '小红书': 'warning', 'B站': 'primary' }
  return types[platform] || ''
}

async function handleSearch() {
  loading.value = true
  // 模拟API调用
  setTimeout(() => {
    loading.value = false
  }, 500)
}

function resetSearch() {
  searchForm.value = { keyword: '', tag: '', status: '', dateRange: null }
  handleSearch()
}

function handleEdit(row) {
  editingTopic.value = row
  topicForm.value = { ...row }
  showAddDialog.value = true
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm('确定要删除这个选题吗？', '提示', { type: 'warning' })
    ElMessage.success('删除成功')
    loadTopics()
  } catch {}
}

async function saveTopic() {
  if (!topicForm.value.title.trim()) {
    ElMessage.warning('请输入选题标题')
    return
  }
  
  ElMessage.success(editingTopic.value ? '更新成功' : '添加成功')
  showAddDialog.value = false
  editingTopic.value = null
  topicForm.value = { title: '', tags: [], status: 'pending', remark: '' }
  loadTopics()
}

async function generateTopics() {
  if (!generateForm.value.direction.trim()) {
    ElMessage.warning('请输入生成方向')
    return
  }
  
  generating.value = true
  setTimeout(() => {
    generating.value = false
    showGenerateDialog.value = false
    ElMessage.success(`成功生成 ${generateForm.value.count} 条选题`)
    loadTopics()
  }, 2000)
}

async function doSearchHotTopics() {
  hotSearching.value = true
  setTimeout(() => {
    hotSearching.value = false
    hotTopics.value = [
      { title: 'AI绘画真的太强大了！普通人也能一键生成专业画作', platform: '抖音', heat: 985000, publishTime: '2小时前' },
      { title: '3个ChatGPT隐藏技巧，让你的效率提升10倍', platform: '小红书', heat: 756000, publishTime: '5小时前' },
      { title: '2024年最值得关注的AI工具TOP10', platform: 'B站', heat: 1230000, publishTime: '1天前' },
      { title: '普通人如何利用AI做副业，月入过万的实战经验', platform: '抖音', heat: 892000, publishTime: '3小时前' },
      { title: '小红书爆款标题公式，AI帮你一键生成', platform: '小红书', heat: 645000, publishTime: '6小时前' }
    ]
  }, 1500)
}

function collectTopic(topic) {
  ElMessage.success(`已收录选题：${topic.title.slice(0, 20)}...`)
}

function handleExpand(row) {
  ElMessage.success('正在为您AI扩写选题内容...')
}

function handleOptimize(row) {
  ElMessage.success('正在为您优化选题标题...')
}

function loadTopics() {
  loading.value = true
  setTimeout(() => {
    topics.value = [
      { id: 1, title: 'AI文案生成工具对比：哪款最适合自媒体人？', tags: ['AI工具', '文案', '对比'], status: 'pending', source: '手动添加', createdAt: '2024-01-15 10:30' },
      { id: 2, title: 'ChatGPT+剪映：AI短视频制作全流程', tags: ['ChatGPT', '短视频', '剪映'], status: 'writing', source: 'AI生成', createdAt: '2024-01-15 09:20' },
      { id: 3, title: '小红书爆款笔记的3个AI写作技巧', tags: ['小红书', '运营技巧', 'AI'], status: 'completed', source: '热点收录', createdAt: '2024-01-14 16:45' },
      { id: 4, title: '普通人用AI做副业的5个真实案例', tags: ['副业赚钱', 'AI', '实战'], status: 'pending', source: '手动添加', createdAt: '2024-01-14 14:30' },
      { id: 5, title: 'AI工具避坑指南：这5款付费工具真的值得买吗？', tags: ['AI工具', '避坑', '评测'], status: 'pending', source: 'AI生成', createdAt: '2024-01-13 11:20' }
    ]
    pagination.value.total = 56
    loading.value = false
  }, 500)
}

onMounted(() => {
  loadTopics()
})
</script>

<style scoped>
</style>

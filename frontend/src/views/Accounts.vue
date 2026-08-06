<template>
  <div class="space-y-6">
    <!-- 账号概览卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <el-card class="bg-gradient-to-br from-red-500 to-red-600 text-white" shadow="hover">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-red-100 text-sm">抖音账号</p>
            <p class="text-2xl font-bold mt-2">{{ accounts.douyin?.name || '未绑定' }}</p>
            <p class="text-red-100 text-xs mt-1" v-if="accounts.douyin">粉丝 {{ formatNumber(accounts.douyin.fans) }}</p>
          </div>
          <div class="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
            <span class="text-2xl">🎵</span>
          </div>
        </div>
      </el-card>

      <el-card class="bg-gradient-to-br from-orange-500 to-red-500 text-white" shadow="hover">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-orange-100 text-sm">小红书账号</p>
            <p class="text-2xl font-bold mt-2">{{ accounts.xiaohongshu?.name || '未绑定' }}</p>
            <p class="text-orange-100 text-xs mt-1" v-if="accounts.xiaohongshu">粉丝 {{ formatNumber(accounts.xiaohongshu.fans) }}</p>
          </div>
          <div class="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
            <span class="text-2xl">📕</span>
          </div>
        </div>
      </el-card>

      <el-card class="bg-gradient-to-br from-blue-500 to-blue-600 text-white" shadow="hover">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-blue-100 text-sm">B站账号</p>
            <p class="text-2xl font-bold mt-2">{{ accounts.bilibili?.name || '未绑定' }}</p>
            <p class="text-blue-100 text-xs mt-1" v-if="accounts.bilibili">粉丝 {{ formatNumber(accounts.bilibili.fans) }}</p>
          </div>
          <div class="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
            <span class="text-2xl">📺</span>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 账号管理列表 -->
    <el-card>
      <template #header>
        <div class="flex items-center justify-between">
          <span class="font-semibold text-gray-800">账号管理</span>
          <el-button type="primary" :icon="Plus" @click="showAddDialog = true">添加账号</el-button>
        </div>
      </template>

      <el-table :data="accountList" stripe style="width: 100%">
        <el-table-column label="平台" width="100">
          <template #default="{ row }">
            <div class="flex items-center gap-2">
              <span class="text-xl">{{ getPlatformIcon(row.platform) }}</span>
              <span>{{ row.platform }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="账号名称" min-width="150" />
        <el-table-column prop="username" label="账号ID" width="150" />
        <el-table-column prop="fans" label="粉丝数" width="120" align="right">
          <template #default="{ row }">{{ formatNumber(row.fans) }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'info'" size="small">
              {{ row.status === 'active' ? '已授权' : '待授权' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastSync" label="最后同步" width="160" />
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.status !== 'active'" type="primary" size="small" link @click="authAccount(row)">去授权</el-button>
            <el-button v-else type="success" size="small" link @click="syncData(row)">同步数据</el-button>
            <el-button type="warning" size="small" link @click="editAccount(row)">编辑</el-button>
            <el-button type="danger" size="small" link @click="deleteAccount(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- API配置区 -->
    <el-card>
      <template #header>
        <div class="flex items-center gap-2">
          <el-icon class="text-blue-500"><Setting /></el-icon>
          <span class="font-semibold text-gray-800">API对接配置</span>
        </div>
      </template>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h4 class="font-medium text-gray-800 mb-4">第三方平台接入配置</h4>
          <el-alert 
            title="预留接口说明" 
            type="info" 
            :closable="false"
            class="mb-4"
          >
            <template #default>
              <p class="text-sm">以下为各平台API对接预留配置项，实际使用时需要申请各平台的开发者权限并填入对应信息。</p>
            </template>
          </el-alert>

          <div class="space-y-4">
            <div class="p-4 border border-gray-200 rounded-lg">
              <div class="flex items-center justify-between mb-3">
                <div class="flex items-center gap-2">
                  <span class="text-xl">🎵</span>
                  <span class="font-medium">抖音开放平台</span>
                </div>
                <el-tag size="small" type="info">待配置</el-tag>
              </div>
              <el-form label-width="100px" size="small">
                <el-form-item label="App Key">
                  <el-input v-model="apiConfig.douyin.appKey" placeholder="请输入App Key" />
                </el-form-item>
                <el-form-item label="App Secret">
                  <el-input v-model="apiConfig.douyin.appSecret" type="password" placeholder="请输入App Secret" show-password />
                </el-form-item>
              </el-form>
            </div>

            <div class="p-4 border border-gray-200 rounded-lg">
              <div class="flex items-center justify-between mb-3">
                <div class="flex items-center gap-2">
                  <span class="text-xl">📕</span>
                  <span class="font-medium">小红书开放平台</span>
                </div>
                <el-tag size="small" type="info">待配置</el-tag>
              </div>
              <el-form label-width="100px" size="small">
                <el-form-item label="App Key">
                  <el-input v-model="apiConfig.xiaohongshu.appKey" placeholder="请输入App Key" />
                </el-form-item>
                <el-form-item label="App Secret">
                  <el-input v-model="apiConfig.xiaohongshu.appSecret" type="password" placeholder="请输入App Secret" show-password />
                </el-form-item>
              </el-form>
            </div>

            <div class="p-4 border border-gray-200 rounded-lg">
              <div class="flex items-center justify-between mb-3">
                <div class="flex items-center gap-2">
                  <span class="text-xl">📺</span>
                  <span class="font-medium">B站开放平台</span>
                </div>
                <el-tag size="small" type="info">待配置</el-tag>
              </div>
              <el-form label-width="100px" size="small">
                <el-form-item label="App Key">
                  <el-input v-model="apiConfig.bilibili.appKey" placeholder="请输入App Key" />
                </el-form-item>
                <el-form-item label="App Secret">
                  <el-input v-model="apiConfig.bilibili.appSecret" type="password" placeholder="请输入App Secret" show-password />
                </el-form-item>
              </el-form>
            </div>
          </div>
        </div>

        <div>
          <h4 class="font-medium text-gray-800 mb-4">AI服务配置</h4>
          
          <div class="space-y-4">
            <div class="p-4 border border-gray-200 rounded-lg">
              <div class="flex items-center justify-between mb-3">
                <div class="flex items-center gap-2">
                  <span class="text-xl">🤖</span>
                  <span class="font-medium">OpenAI / ChatGPT</span>
                </div>
                <el-tag size="small" type="success">已配置</el-tag>
              </div>
              <el-form label-width="100px" size="small">
                <el-form-item label="API Key">
                  <el-input v-model="apiConfig.openai.apiKey" type="password" placeholder="请输入API Key" show-password />
                </el-form-item>
                <el-form-item label="API Endpoint">
                  <el-input v-model="apiConfig.openai.endpoint" placeholder="默认：https://api.openai.com/v1" />
                </el-form-item>
                <el-form-item label="默认模型">
                  <el-select v-model="apiConfig.openai.model" style="width: 100%">
                    <el-option label="gpt-4o" value="gpt-4o" />
                    <el-option label="gpt-4-turbo" value="gpt-4-turbo" />
                    <el-option label="gpt-3.5-turbo" value="gpt-3.5-turbo" />
                  </el-select>
                </el-form-item>
              </el-form>
            </div>

            <div class="p-4 border border-gray-200 rounded-lg">
              <div class="flex items-center justify-between mb-3">
                <div class="flex items-center gap-2">
                  <span class="text-xl">🎨</span>
                  <span class="font-medium">AI 图像生成</span>
                </div>
                <el-tag size="small" type="info">待配置</el-tag>
              </div>
              <el-form label-width="100px" size="small">
                <el-form-item label="服务选择">
                  <el-select v-model="apiConfig.image.provider" style="width: 100%">
                    <el-option label="DALL-E 3" value="dalle" />
                    <el-option label="Midjourney API" value="midjourney" />
                    <el-option label="Stable Diffusion" value="sd" />
                  </el-select>
                </el-form-item>
                <el-form-item label="API Key">
                  <el-input v-model="apiConfig.image.apiKey" type="password" placeholder="请输入API Key" show-password />
                </el-form-item>
              </el-form>
            </div>
          </div>

          <div class="mt-6 flex gap-3">
            <el-button type="primary" @click="saveConfig">保存配置</el-button>
            <el-button @click="testConnection">测试连接</el-button>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 添加/编辑账号弹窗 -->
    <el-dialog v-model="showAddDialog" :title="editingAccount ? '编辑账号' : '添加账号'" width="500px">
      <el-form :model="accountForm" label-width="100px">
        <el-form-item label="平台" required>
          <el-select v-model="accountForm.platform" style="width: 100%">
            <el-option label="抖音" value="抖音" />
            <el-option label="小红书" value="小红书" />
            <el-option label="B站" value="B站" />
          </el-select>
        </el-form-item>
        <el-form-item label="账号名称" required>
          <el-input v-model="accountForm.name" placeholder="请输入账号名称" />
        </el-form-item>
        <el-form-item label="账号ID" required>
          <el-input v-model="accountForm.username" placeholder="请输入账号ID/链接" />
        </el-form-item>
        <el-form-item label="粉丝数">
          <el-input-number v-model="accountForm.fans" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="accountForm.remark" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="saveAccount">保存</el-button>
      </template>
    </el-dialog>

    <!-- 授权弹窗 -->
    <el-dialog v-model="showAuthDialog" title="平台授权" width="600px">
      <div class="text-center py-8">
        <el-icon :size="64" class="text-blue-500 mb-4"><Lock /></el-icon>
        <h3 class="text-lg font-semibold mb-2">授权 {{ currentAuthPlatform }} 账号</h3>
        <p class="text-gray-500 mb-6">点击下方按钮跳转到 {{ currentAuthPlatform }} 授权页面，完成授权后即可自动同步数据</p>
        <el-button type="primary" size="large" @click="handleAuth">去 {{ currentAuthPlatform }} 授权</el-button>
        <div class="mt-6 text-sm text-gray-400">
          <p>• 我们不会存储您的账号密码</p>
          <p>• 仅获取作品数据和粉丝数据权限</p>
          <p>• 可以随时在平台端取消授权</p>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Setting, Lock } from '@element-plus/icons-vue'

const showAddDialog = ref(false)
const showAuthDialog = ref(false)
const editingAccount = ref(null)
const currentAuthPlatform = ref('')

const accounts = ref({
  douyin: { name: 'AI创作小助手', fans: 125600 },
  xiaohongshu: null,
  bilibili: { name: 'AI技术分享', fans: 89500 }
})

const accountList = ref([
  { id: 1, platform: '抖音', name: 'AI创作小助手', username: '@ai_creator', fans: 125600, status: 'active', lastSync: '2024-01-15 10:30' },
  { id: 2, platform: 'B站', name: 'AI技术分享', username: 'AI技术官', fans: 89500, status: 'active', lastSync: '2024-01-15 09:15' },
  { id: 3, platform: '小红书', name: '', username: '', fans: 0, status: 'inactive', lastSync: '-' }
])

const apiConfig = ref({
  douyin: { appKey: '', appSecret: '' },
  xiaohongshu: { appKey: '', appSecret: '' },
  bilibili: { appKey: '', appSecret: '' },
  openai: { apiKey: 'sk-*******************', endpoint: '', model: 'gpt-4o' },
  image: { provider: 'dalle', apiKey: '' }
})

const accountForm = ref({
  platform: '抖音',
  name: '',
  username: '',
  fans: 0,
  remark: ''
})

function formatNumber(num) {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  }
  return num?.toLocaleString() || '0'
}

function getPlatformIcon(platform) {
  const icons = { '抖音': '🎵', '小红书': '📕', 'B站': '📺' }
  return icons[platform] || '📱'
}

function saveAccount() {
  if (!accountForm.value.name.trim()) {
    ElMessage.warning('请输入账号名称')
    return
  }
  ElMessage.success(editingAccount.value ? '更新成功' : '添加成功')
  showAddDialog.value = false
  editingAccount.value = null
}

function editAccount(row) {
  editingAccount.value = row
  accountForm.value = { ...row }
  showAddDialog.value = true
}

function deleteAccount(row) {
  ElMessage.success(`已删除账号：${row.name || row.platform}`)
}

function authAccount(row) {
  currentAuthPlatform.value = row.platform
  showAuthDialog.value = true
}

function handleAuth() {
  showAuthDialog.value = false
  ElMessage.success('授权成功！')
}

function syncData(row) {
  ElMessage.info(`正在同步 ${row.platform} 数据...`)
  setTimeout(() => {
    ElMessage.success('数据同步完成')
  }, 1500)
}

function saveConfig() {
  ElMessage.success('配置已保存')
}

function testConnection() {
  ElMessage.info('正在测试连接...')
  setTimeout(() => {
    ElMessage.success('连接测试成功！')
  }, 1000)
}
</script>

<style scoped>
</style>

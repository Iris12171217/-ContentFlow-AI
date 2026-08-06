<template>
  <div class="h-screen flex bg-gray-50">
    <!-- 左侧导航栏 -->
    <aside 
      :class="[
        'bg-gradient-to-b from-[#5d5142] to-[#3a332c] transition-all duration-300 flex flex-col',
        isCollapse ? 'w-16' : 'w-64'
      ]"
    >
      <!-- Logo区域 -->
      <div class="h-16 flex items-center justify-center border-b border-blue-500/30">
        <template v-if="!isCollapse">
          <span class="text-white text-xl font-bold">AI运营平台</span>
        </template>
        <template v-else>
          <el-icon class="text-white text-2xl"><Monitor /></el-icon>
        </template>
      </div>

      <!-- 菜单区域 -->
      <nav class="flex-1 py-4 px-2 space-y-1">
        <template v-for="item in menuItems" :key="item.path">
          <router-link
            :to="item.path"
            :class="[
              'flex items-center px-3 py-3 rounded-lg transition-all duration-200 group',
              currentMenu === item.path.slice(1) 
                ? 'bg-white/20 text-white' 
                : 'text-blue-100 hover:bg-white/10 hover:text-white'
            ]"
            @click="handleMenuClick(item.path.slice(1))"
          >
            <el-icon :size="20" class="flex-shrink-0">
              <component :is="item.icon" />
            </el-icon>
            <span v-if="!isCollapse" class="ml-3 text-sm font-medium">{{ item.title }}</span>
          </router-link>
        </template>
      </nav>

      <!-- 底部折叠按钮 -->
      <div class="p-4 border-t border-blue-500/30">
        <button 
          @click="toggleSidebar"
          class="w-full flex items-center justify-center py-2 text-blue-100 hover:text-white transition-colors"
        >
          <el-icon :size="20">
            <Fold v-if="!isCollapse" />
            <Expand v-else />
          </el-icon>
          <span v-if="!isCollapse" class="ml-2 text-sm">收起菜单</span>
        </button>
      </div>
    </aside>

    <!-- 右侧内容区 -->
    <div class="flex-1 flex flex-col overflow-hidden">
      <!-- 顶部导航 -->
      <header class="h-16 bg-white shadow-sm flex items-center justify-between px-6">
        <div class="flex items-center">
          <h1 class="text-lg font-semibold text-gray-800">{{ currentTitle }}</h1>
        </div>
        <div class="flex items-center space-x-4">
          <el-badge :value="3" :hidden="true">
            <el-button circle :icon="Bell" class="!bg-gray-100 hover:!bg-gray-200" />
          </el-badge>
          <div class="flex items-center space-x-2">
            <div class="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
              <span class="text-white text-sm font-medium">创</span>
            </div>
            <span class="text-sm text-gray-600">创作者</span>
          </div>
        </div>
      </header>

      <!-- 内容区域 -->
      <main class="flex-1 overflow-auto p-6">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAppStore } from '@/store/app'
import { 
  DataAnalysis, 
  MagicStick, 
  Picture, 
  TrendCharts, 
  User,
  Monitor,
  Fold,
  Expand,
  Bell,
  Calendar
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const appStore = useAppStore()

const isCollapse = computed(() => appStore.isCollapse)
const currentMenu = computed(() => appStore.currentMenu)

const menuItems = [
  { path: '/dashboard', title: '数据总看板', icon: DataAnalysis },
  { path: '/calendar', title: '日历计划表', icon: Calendar },
  { path: '/topics', title: '灵感选题库', icon: MagicStick },
  { path: '/materials', title: 'AI素材生成中心', icon: Picture },
  { path: '/analytics', title: 'AI数据复盘中心', icon: TrendCharts },
  { path: '/accounts', title: '多平台账号管理', icon: User }
]

const currentTitle = computed(() => {
  const item = menuItems.find(m => m.path.slice(1) === currentMenu.value)
  return item ? item.title : ''
})

function handleMenuClick(path) {
  appStore.setCurrentMenu(path)
}

function toggleSidebar() {
  appStore.toggleSidebar()
}

onMounted(() => {
  appStore.setCurrentMenu(route.path.slice(1) || 'dashboard')
})
</script>

<style scoped>
</style>

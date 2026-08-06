<template>
  <div class="space-y-6">
    <!-- 选题选择区 -->
    <el-card>
      <template #header>
        <div class="flex items-center justify-between">
          <span class="font-semibold text-gray-800">选择创作选题</span>
          <el-button type="primary" size="small" link @click="showTopicSelect = true">切换选题</el-button>
        </div>
      </template>
      
      <div v-if="selectedTopic" class="p-4 bg-blue-50 rounded-lg border border-blue-100">
        <div class="flex items-start justify-between">
          <div>
            <h3 class="text-lg font-semibold text-gray-800">{{ selectedTopic.title }}</h3>
            <div class="mt-2 flex gap-2">
              <el-tag v-for="tag in selectedTopic.tags" :key="tag" size="small" type="info">{{ tag }}</el-tag>
            </div>
          </div>
          <el-tag type="success">已选题</el-tag>
        </div>
      </div>
      <el-empty v-else description="请先选择一个选题开始创作" :image-size="100">
        <template #action>
          <el-button type="primary" @click="showTopicSelect = true">选择选题</el-button>
        </template>
      </el-empty>
    </el-card>

    <!-- 素材生成功能区 -->
    <div v-if="selectedTopic" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- 文案生成 -->
      <el-card class="h-full">
        <template #header>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <el-icon><Document /></el-icon>
              <span class="font-semibold">文案生成</span>
            </div>
            <el-select v-model="contentForm.platform" size="small" style="width: 100px">
              <el-option label="抖音" value="douyin" />
              <el-option label="小红书" value="xiaohongshu" />
              <el-option label="B站" value="bilibili" />
            </el-select>
          </div>
        </template>
        
        <div class="space-y-4">
          <el-form label-width="80px">
            <el-form-item label="文案风格">
              <el-radio-group v-model="contentForm.style">
                <el-radio label="informative">干货风</el-radio>
                <el-radio label="story">故事风</el-radio>
                <el-radio label="humor">幽默风</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="字数">
              <el-slider v-model="contentForm.wordCount" :min="100" :max="2000" show-input :step="100" />
            </el-form-item>
          </el-form>
          
          <el-button 
            type="primary" 
            block 
            :icon="MagicStick"
            :loading="generatingContent"
            @click="generateContent"
          >
            一键生成文案
          </el-button>
          
          <div v-if="generatedContent" class="mt-4">
            <div class="flex items-center justify-between mb-2">
              <span class="text-sm font-medium text-gray-700">生成结果</span>
              <div>
                <el-button size="small" :icon="CopyDocument" @click="copyContent">复制</el-button>
                <el-button size="small" :icon="Refresh" @click="generateContent">重新生成</el-button>
              </div>
            </div>
            <div class="p-4 bg-gray-50 rounded-lg max-h-64 overflow-auto">
              <pre class="whitespace-pre-wrap text-sm text-gray-700">{{ generatedContent }}</pre>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 封面配图 -->
      <el-card class="h-full">
        <template #header>
          <div class="flex items-center gap-2">
            <el-icon><Picture /></el-icon>
            <span class="font-semibold">封面配图生成</span>
          </div>
        </template>
        
        <div class="space-y-4">
          <el-form label-width="80px">
            <el-form-item label="图片风格">
              <el-select v-model="imageForm.style" style="width: 100%">
                <el-option label="简约科技风" value="minimal-tech" />
                <el-option label="3D插画" value="3d-illustration" />
                <el-option label="扁平插画" value="flat-illustration" />
                <el-option label="实拍风格" value="photorealistic" />
              </el-select>
            </el-form-item>
            <el-form-item label="尺寸">
              <el-radio-group v-model="imageForm.size">
                <el-radio label="9:16">竖版</el-radio>
                <el-radio label="16:9">横版</el-radio>
                <el-radio label="1:1">方形</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="提示词">
              <el-input 
                v-model="imageForm.prompt" 
                type="textarea" 
                :rows="2" 
                placeholder="描述你想要的图片效果，留空则自动根据选题生成"
              />
            </el-form-item>
          </el-form>
          
          <el-button 
            type="success" 
            block 
            :icon="MagicStick"
            :loading="generatingImage"
            @click="generateImage"
          >
            生成封面图
          </el-button>
          
          <div v-if="generatedImage" class="mt-4">
            <div class="flex items-center justify-between mb-2">
              <span class="text-sm font-medium text-gray-700">生成结果</span>
              <div>
                <el-button size="small" :icon="Download">下载</el-button>
                <el-button size="small" :icon="Refresh" @click="generateImage">重新生成</el-button>
              </div>
            </div>
            <div class="aspect-[9/16] bg-gray-100 rounded-lg overflow-hidden">
              <img :src="generatedImage" class="w-full h-full object-cover" alt="生成的封面图" />
            </div>
          </div>
          <div v-else class="mt-4 aspect-[9/16] bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center">
            <div class="text-center">
              <el-icon :size="48" class="text-blue-400"><Picture /></el-icon>
              <p class="text-gray-500 mt-2 text-sm">点击上方按钮生成封面</p>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 脚本生成 -->
      <el-card class="h-full">
        <template #header>
          <div class="flex items-center gap-2">
            <el-icon><VideoPlay /></el-icon>
            <span class="font-semibold">短视频脚本</span>
          </div>
        </template>
        
        <div class="space-y-4">
          <el-form label-width="80px">
            <el-form-item label="视频时长">
              <el-select v-model="scriptForm.duration" style="width: 100%">
                <el-option label="30秒" value="30s" />
                <el-option label="60秒" value="60s" />
                <el-option label="90秒" value="90s" />
                <el-option label="3分钟" value="3min" />
              </el-select>
            </el-form-item>
            <el-form-item label="结构模板">
              <el-select v-model="scriptForm.template" style="width: 100%">
                <el-option label="钩子-定义-案例-总结" value="standard" />
                <el-option label="痛点-方案-证据-行动" value="pain" />
                <el-option label="提问-回答-干货-引导" value="qa" />
              </el-select>
            </el-form-item>
          </el-form>
          
          <el-button 
            type="warning" 
            block 
            :icon="MagicStick"
            :loading="generatingScript"
            @click="generateScript"
          >
            生成拍摄脚本
          </el-button>
          
          <div v-if="generatedScript" class="mt-4 max-h-64 overflow-auto">
            <div class="flex items-center justify-between mb-2">
              <span class="text-sm font-medium text-gray-700">分镜脚本</span>
              <div>
                <el-button size="small" :icon="CopyDocument" @click="copyScript">复制</el-button>
              </div>
            </div>
            <div class="space-y-2">
              <div v-for="(shot, index) in generatedScript" :key="index" class="p-3 bg-gray-50 rounded-lg">
                <div class="flex items-center gap-2 mb-1">
                  <el-tag type="info" size="small">镜头 {{ index + 1 }}</el-tag>
                  <span class="text-xs text-gray-500">{{ shot.time }}</span>
                </div>
                <p class="text-sm text-gray-700">{{ shot.content }}</p>
              </div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 素材库 -->
    <el-card v-if="selectedTopic">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="font-semibold text-gray-800">我的素材库</span>
          <el-button type="primary" size="small" :icon="Upload">上传素材</el-button>
        </div>
      </template>
      
      <el-tabs v-model="activeTab">
        <el-tab-pane label="全部素材" name="all" />
        <el-tab-pane label="图片" name="images" />
        <el-tab-pane label="视频" name="videos" />
        <el-tab-pane label="文案" name="texts" />
      </el-tabs>
      
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mt-4">
        <div v-for="item in materials" :key="item.id" class="group relative">
          <div class="aspect-square bg-gray-100 rounded-lg overflow-hidden">
            <img v-if="item.type === 'image'" :src="item.url" class="w-full h-full object-cover" />
            <div v-else class="w-full h-full flex items-center justify-center bg-blue-50">
              <el-icon :size="32" class="text-blue-400">
                <Document v-if="item.type === 'text'" />
                <VideoPlay v-else />
              </el-icon>
            </div>
          </div>
          <p class="mt-2 text-sm text-gray-700 truncate">{{ item.name }}</p>
          <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
            <el-button size="small" type="primary" :icon="View">预览</el-button>
            <el-button size="small" type="danger" :icon="Delete">删除</el-button>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 选题选择弹窗 -->
    <el-dialog v-model="showTopicSelect" title="选择选题" width="800px">
      <el-input v-model="topicSearch" placeholder="搜索选题" class="mb-4" clearable>
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-table :data="availableTopics" height="400" @row-click="selectTopic">
        <el-table-column prop="title" label="选题标题" min-width="300" show-overflow-tooltip />
        <el-table-column prop="tags" label="标签" width="180">
          <template #default="{ row }">
            <el-tag v-for="tag in row.tags?.slice(0, 2)" :key="tag" size="small" class="mr-1">{{ tag }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="80">
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="selectTopic(row)">选择</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  Document, Picture, VideoPlay, MagicStick, CopyDocument, Refresh, 
  Download, Upload, Search, View, Delete 
} from '@element-plus/icons-vue'

const showTopicSelect = ref(false)
const topicSearch = ref('')
const selectedTopic = ref(null)
const activeTab = ref('all')

const contentForm = ref({
  platform: 'douyin',
  style: 'informative',
  wordCount: 500
})
const generatingContent = ref(false)
const generatedContent = ref('')

const imageForm = ref({
  style: 'minimal-tech',
  size: '9:16',
  prompt: ''
})
const generatingImage = ref(false)
const generatedImage = ref('')

const scriptForm = ref({
  duration: '60s',
  template: 'standard'
})
const generatingScript = ref(false)
const generatedScript = ref([])

const availableTopics = ref([
  { id: 1, title: 'AI文案生成工具对比：哪款最适合自媒体人？', tags: ['AI工具', '文案', '对比'] },
  { id: 2, title: 'ChatGPT+剪映：AI短视频制作全流程', tags: ['ChatGPT', '短视频', '剪映'] },
  { id: 3, title: '小红书爆款笔记的3个AI写作技巧', tags: ['小红书', '运营技巧', 'AI'] },
  { id: 4, title: '普通人用AI做副业的5个真实案例', tags: ['副业赚钱', 'AI', '实战'] }
])

const materials = ref([
  { id: 1, name: '封面图-20240115', type: 'image', url: 'https://picsum.photos/300/300?random=1' },
  { id: 2, name: '抖音口播文案', type: 'text', url: '' },
  { id: 3, name: 'BGM-轻快节奏', type: 'video', url: '' },
  { id: 4, name: '产品展示图', type: 'image', url: 'https://picsum.photos/300/300?random=2' }
])

function selectTopic(topic) {
  selectedTopic.value = topic
  showTopicSelect.value = false
  ElMessage.success('已选择选题：' + topic.title.slice(0, 20) + '...')
}

function generateContent() {
  generatingContent.value = true
  setTimeout(() => {
    generatingContent.value = false
    generatedContent.value = `大家好，今天给大家分享一个超级实用的AI工具对比测评！

作为一名自媒体人，我测试过市面上几乎所有的AI文案工具，今天就来给大家说说哪款最值得用。

第一款：ChatGPT 4.0
优点：逻辑清晰、深度足够、适合长内容
缺点：需要魔法上网、价格偏高、对国内平台优化不够

第二款：豆包
优点：中文理解好、国内可直接用、免费额度充足
缺点：创意性一般、有时候会啰嗦

第三款：Claude
优点：长文本处理能力强、上下文理解好
缺点：速度慢、国内访问不稳定

总结：如果你是做短视频文案，豆包就够了；如果你需要深度长文，预算充足的话上ChatGPT 4.0。

你平时用哪款AI工具呢？评论区聊聊吧！`
  }, 2000)
}

function generateImage() {
  generatingImage.value = true
  setTimeout(() => {
    generatingImage.value = false
    generatedImage.value = 'https://picsum.photos/1080/1920?random=10'
  }, 3000)
}

function generateScript() {
  generatingScript.value = true
  setTimeout(() => {
    generatingScript.value = false
    generatedScript.value = [
      { time: '0-3s', content: '画面：手持手机展示AI界面，配震惊表情\n口播：千万别再盲目用AI写文案了！' },
      { time: '3-10s', content: '画面：三款工具logo并排展示\n口播：测评了市面上10款AI文案工具，这三款才是真的好用。' },
      { time: '10-25s', content: '画面：分屏展示三款工具的实际使用画面\n口播：第一款ChatGPT，逻辑最强，适合长内容；第二款豆包，中文最好，免费够用；第三款Claude，长文本处理王者。' },
      { time: '25-35s', content: '画面：总结表格展示\n口播：最后给大家整理了一张对比表，截图保存吧。' },
      { time: '35-40s', content: '画面：引导关注手势\n口播：关注我，分享更多实用AI技巧！' }
    ]
  }, 2500)
}

function copyContent() {
  navigator.clipboard.writeText(generatedContent.value)
  ElMessage.success('已复制到剪贴板')
}

function copyScript() {
  const text = generatedScript.value.map(s => `[${s.time}]\n${s.content}`).join('\n\n')
  navigator.clipboard.writeText(text)
  ElMessage.success('已复制到剪贴板')
}
</script>

<style scoped>
</style>

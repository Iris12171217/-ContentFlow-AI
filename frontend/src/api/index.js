import request from './request'

// 统计数据
export function getStats() {
  return request({ url: '/stats' })
}

// 图表数据
export function getChartData() {
  return request({ url: '/stats/charts' })
}

// 选题管理
export function getTopics(params) {
  return request({ url: '/topics', params })
}

export function createTopic(data) {
  return request({ url: '/topics', method: 'post', data })
}

export function updateTopic(id, data) {
  return request({ url: `/topics/${id}`, method: 'put', data })
}

export function deleteTopic(id) {
  return request({ url: `/topics/${id}`, method: 'delete' })
}

export function batchGenerateTopics(data) {
  return request({ url: '/ai/generate-topics', method: 'post', data })
}

export function expandTopic(id) {
  return request({ url: `/ai/expand-topic/${id}`, method: 'post' })
}

export function optimizeTitle(id) {
  return request({ url: `/ai/optimize-title/${id}`, method: 'post' })
}

// 热点检索
export function searchHotTopics(data) {
  return request({ url: '/hot-topics/search', method: 'post', data })
}

// 素材生成
export function generateContent(data) {
  return request({ url: '/ai/generate-content', method: 'post', data })
}

export function generateImage(data) {
  return request({ url: '/ai/generate-image', method: 'post', data })
}

// 数据复盘
export function getWorks(params) {
  return request({ url: '/works', params })
}

export function createWork(data) {
  return request({ url: '/works', method: 'post', data })
}

export function analyzeWorks() {
  return request({ url: '/ai/analyze-works', method: 'post' })
}

// 账号管理
export function getAccounts() {
  return request({ url: '/accounts' })
}

export function createAccount(data) {
  return request({ url: '/accounts', method: 'post', data })
}

export function updateAccount(id, data) {
  return request({ url: `/accounts/${id}`, method: 'put', data })
}

export function deleteAccount(id) {
  return request({ url: `/accounts/${id}`, method: 'delete' })
}

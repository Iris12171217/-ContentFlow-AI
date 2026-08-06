const express = require('express');
const router = express.Router();

// Mock data store
let mockTopics = [
  { id: '1', title: 'AI文案生成工具对比：哪款最适合自媒体人？', tags: ['AI工具', '文案', '对比'], status: 'pending', source: 'manual', createdAt: '2024-01-15 10:30' },
  { id: '2', title: 'ChatGPT+剪映：AI短视频制作全流程', tags: ['ChatGPT', '短视频', '剪映'], status: 'writing', source: 'manual', createdAt: '2024-01-15 09:20' },
  { id: '3', title: '小红书爆款笔记的3个AI写作技巧', tags: ['小红书', '运营技巧', 'AI'], status: 'completed', source: 'ai', createdAt: '2024-01-14 16:45' },
  { id: '4', title: '普通人用AI做副业的5个真实案例', tags: ['副业赚钱', 'AI', '实战'], status: 'pending', source: 'manual', createdAt: '2024-01-14 14:30' },
  { id: '5', title: 'AI工具避坑指南：这5款付费工具真的值得买吗？', tags: ['AI工具', '避坑', '评测'], status: 'pending', source: 'hot', createdAt: '2024-01-13 11:20' }
];

let mockWorks = [
  { id: '1', title: 'AI绘画真的太强大了！普通人也能一键生成专业画作', platform: '抖音', publishDate: '2024-01-15', views: 156000, likes: 23000, comments: 1560, shares: 3200, completionRate: 68 },
  { id: '2', title: '3个ChatGPT隐藏技巧，让你的效率提升10倍', platform: '小红书', publishDate: '2024-01-14', views: 89000, likes: 12500, comments: 890, shares: 2100, completionRate: 72 },
  { id: '3', title: '2024年最值得关注的AI工具TOP10', platform: 'B站', publishDate: '2024-01-13', views: 234000, likes: 45000, comments: 3200, shares: 5600, completionRate: 58 },
  { id: '4', title: '普通人如何利用AI做副业，月入过万的实战经验', platform: '抖音', publishDate: '2024-01-12', views: 198000, likes: 28500, comments: 2100, shares: 4500, completionRate: 65 },
  { id: '5', title: '小红书爆款标题公式，AI帮你一键生成', platform: '小红书', publishDate: '2024-01-11', views: 76000, likes: 9800, comments: 650, shares: 1800, completionRate: 75 }
];

let mockAccounts = [
  { id: '1', platform: '抖音', name: 'AI创作小助手', username: '@ai_creator', fans: 125600, status: 'active', lastSync: '2024-01-15 10:30' },
  { id: '2', platform: 'B站', name: 'AI技术分享', username: 'AI技术官', fans: 89500, status: 'active', lastSync: '2024-01-15 09:15' }
];

module.exports = {
  router,
  mockTopics,
  mockWorks,
  mockAccounts
};

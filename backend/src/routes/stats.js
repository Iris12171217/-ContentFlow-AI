const express = require('express');
const router = express.Router();
const { mockTopics, mockWorks } = require('../data');

// Get statistics overview
router.get('/', (req, res) => {
  try {
    const totalTopics = mockTopics.length;
    const completedWorks = mockWorks.length;
    const pendingTopics = mockTopics.filter(t => t.status === 'pending').length;
    
    const totalViews = mockWorks.reduce((sum, w) => sum + w.views, 0);
    const totalLikes = mockWorks.reduce((sum, w) => sum + w.likes, 0);
    const totalComments = mockWorks.reduce((sum, w) => sum + w.comments, 0);
    const totalShares = mockWorks.reduce((sum, w) => sum + w.shares, 0);
    const totalInteractions = totalLikes + totalComments + totalShares;

    const avgCompletionRate = mockWorks.length > 0 
      ? Math.round(mockWorks.reduce((sum, w) => sum + w.completionRate, 0) / mockWorks.length)
      : 0;

    const topicGrowth = Math.floor(Math.random() * 20) + 5;

    res.json({
      success: true,
      data: {
        totalTopics,
        topicGrowth,
        completedWorks,
        completionRate: totalTopics > 0 ? Math.round((completedWorks / totalTopics) * 100) : 0,
        pendingWorks: pendingTopics,
        weeklyPlan: 5,
        totalViews,
        totalInteractions,
        avgCompletionRate
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get chart data
router.get('/charts', (req, res) => {
  try {
    const trend = {
      dates: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      publishCounts: [2, 1, 3, 2, 1, 2, 1],
      viewsData: [120000, 85000, 210000, 156000, 98000, 185000, 112000]
    };

    const platform = {
      douyin: mockWorks.filter(w => w.platform === '抖音').length,
      xiaohongshu: mockWorks.filter(w => w.platform === '小红书').length,
      bilibili: mockWorks.filter(w => w.platform === 'B站').length
    };

    const hotWorks = [...mockWorks].sort((a, b) => b.views - a.views).slice(0, 5).map(w => ({
      title: w.title,
      platform: w.platform,
      views: w.views,
      likes: w.likes
    }));

    const todayTopics = mockTopics.filter(t => t.status === 'pending').slice(0, 5);

    res.json({
      success: true,
      data: {
        trend,
        platform,
        hotWorks,
        todayTopics
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;

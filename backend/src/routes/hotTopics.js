const express = require('express');
const router = express.Router();

// Search hot topics
router.post('/search', (req, res) => {
  const { platform = 'all', timeRange = '7days', keyword = '' } = req.body;

  // Mock hot topics data
  const hotTopics = [
    { 
      id: 'ht1',
      title: 'AI绘画真的太强大了！普通人也能一键生成专业画作', 
      platform: '抖音', 
      heat: 985000, 
      publishTime: '2小时前',
      url: 'https://douyin.com/xxx',
      tags: ['AI绘画', 'AIGC', '创作']
    },
    { 
      id: 'ht2',
      title: '3个ChatGPT隐藏技巧，让你的效率提升10倍', 
      platform: '小红书', 
      heat: 756000, 
      publishTime: '5小时前',
      url: 'https://xiaohongshu.com/xxx',
      tags: ['ChatGPT', '效率', '干货']
    },
    { 
      id: 'ht3',
      title: '2024年最值得关注的AI工具TOP10', 
      platform: 'B站', 
      heat: 1230000, 
      publishTime: '1天前',
      url: 'https://bilibili.com/xxx',
      tags: ['AI工具', '测评', '推荐']
    },
    { 
      id: 'ht4',
      title: '普通人如何利用AI做副业，月入过万的实战经验', 
      platform: '抖音', 
      heat: 892000, 
      publishTime: '3小时前',
      url: 'https://douyin.com/xxx',
      tags: ['AI副业', '赚钱', '实战']
    },
    { 
      id: 'ht5',
      title: '小红书爆款标题公式，AI帮你一键生成', 
      platform: '小红书', 
      heat: 645000, 
      publishTime: '6小时前',
      url: 'https://xiaohongshu.com/xxx',
      tags: ['小红书', '爆款', 'AI写作']
    }
  ];

  // Filter by platform
  let filteredTopics = hotTopics;
  if (platform !== 'all') {
    const platformMap = { 'douyin': '抖音', 'xiaohongshu': '小红书', 'bilibili': 'B站' };
    filteredTopics = hotTopics.filter(t => t.platform === platformMap[platform]);
  }

  // Filter by keyword
  if (keyword) {
    filteredTopics = filteredTopics.filter(t => 
      t.title.toLowerCase().includes(keyword.toLowerCase()) ||
      t.tags.some(tag => tag.toLowerCase().includes(keyword.toLowerCase()))
    );
  }

  setTimeout(() => {
    res.json({
      success: true,
      data: filteredTopics,
      total: filteredTopics.length,
      message: 'Hot topics search completed successfully'
    });
  }, 1500);
});

// Collect hot topic to local topics
router.post('/collect/:id', (req, res) => {
  const hotTopicId = req.params.id;
  
  setTimeout(() => {
    res.json({
      success: true,
      data: { hotTopicId, collected: true },
      message: 'Topic collected successfully'
    });
  }, 500);
});

module.exports = router;

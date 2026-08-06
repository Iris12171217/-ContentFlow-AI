const { createTables, dbAsync } = require('../src/models');
const { v4: uuidv4 } = require('uuid');

// Create tables
createTables().then(async () => {
  console.log('📝 Inserting sample data...');

  // Sample topics
  const topics = [
    { id: uuidv4(), title: 'AI文案生成工具对比：哪款最适合自媒体人？', tags: JSON.stringify(['AI工具', '文案', '对比']), status: 'pending', source: 'manual' },
    { id: uuidv4(), title: 'ChatGPT+剪映：AI短视频制作全流程', tags: JSON.stringify(['ChatGPT', '短视频', '剪映']), status: 'writing', source: 'manual' },
    { id: uuidv4(), title: '小红书爆款笔记的3个AI写作技巧', tags: JSON.stringify(['小红书', '运营技巧', 'AI']), status: 'completed', source: 'ai' },
    { id: uuidv4(), title: '普通人用AI做副业的5个真实案例', tags: JSON.stringify(['副业赚钱', 'AI', '实战']), status: 'pending', source: 'manual' },
    { id: uuidv4(), title: 'AI工具避坑指南：这5款付费工具真的值得买吗？', tags: JSON.stringify(['AI工具', '避坑', '评测']), status: 'pending', source: 'hot' }
  ];

  for (const topic of topics) {
    await dbAsync.run(
      'INSERT OR IGNORE INTO topics (id, title, tags, status, source, created_at, updated_at) VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)',
      [topic.id, topic.title, topic.tags, topic.status, topic.source]
    );
  }

  // Sample works
  const works = [
    { 
      id: uuidv4(), 
      title: 'AI绘画真的太强大了！普通人也能一键生成专业画作', 
      platform: '抖音', 
      publish_date: '2024-01-15',
      views: 156000,
      likes: 23000,
      comments: 1560,
      shares: 3200,
      completion_rate: 68
    },
    { 
      id: uuidv4(), 
      title: '3个ChatGPT隐藏技巧，让你的效率提升10倍', 
      platform: '小红书', 
      publish_date: '2024-01-14',
      views: 89000,
      likes: 12500,
      comments: 890,
      shares: 2100,
      completion_rate: 72
    },
    { 
      id: uuidv4(), 
      title: '2024年最值得关注的AI工具TOP10', 
      platform: 'B站', 
      publish_date: '2024-01-13',
      views: 234000,
      likes: 45000,
      comments: 3200,
      shares: 5600,
      completion_rate: 58
    },
    { 
      id: uuidv4(), 
      title: '普通人如何利用AI做副业，月入过万的实战经验', 
      platform: '抖音', 
      publish_date: '2024-01-12',
      views: 198000,
      likes: 28500,
      comments: 2100,
      shares: 4500,
      completion_rate: 65
    },
    { 
      id: uuidv4(), 
      title: '小红书爆款标题公式，AI帮你一键生成', 
      platform: '小红书', 
      publish_date: '2024-01-11',
      views: 76000,
      likes: 9800,
      comments: 650,
      shares: 1800,
      completion_rate: 75
    }
  ];

  for (const work of works) {
    await dbAsync.run(
      'INSERT OR IGNORE INTO works (id, title, platform, publish_date, views, likes, comments, shares, completion_rate, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)',
      [work.id, work.title, work.platform, work.publish_date, work.views, work.likes, work.comments, work.shares, work.completion_rate]
    );
  }

  // Sample accounts
  const accounts = [
    { id: uuidv4(), platform: '抖音', name: 'AI创作小助手', username: '@ai_creator', fans: 125600, status: 'active' },
    { id: uuidv4(), platform: 'B站', name: 'AI技术分享', username: 'AI技术官', fans: 89500, status: 'active' }
  ];

  for (const account of accounts) {
    await dbAsync.run(
      'INSERT OR IGNORE INTO accounts (id, platform, name, username, fans, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)',
      [account.id, account.platform, account.name, account.username, account.fans, account.status]
    );
  }

  console.log('✅ Sample data inserted successfully');
  console.log('\n🎉 Database initialization complete!');
  console.log(`📁 Database file: ${process.env.DB_PATH || './database/ai_media.db'}\n');
  
  process.exit(0);
}).catch(err => {
  console.error('❌ Database initialization failed:', err);
  process.exit(1);
});

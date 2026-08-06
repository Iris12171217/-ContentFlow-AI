const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { mockWorks } = require('../data');

// Get all works with pagination
router.get('/', (req, res) => {
  try {
    const { page = 1, limit = 20, platform, startDate, endDate } = req.query;
    
    let filteredWorks = [...mockWorks];
    
    if (platform && platform !== 'all') {
      filteredWorks = filteredWorks.filter(w => w.platform === platform);
    }
    
    if (startDate) {
      filteredWorks = filteredWorks.filter(w => w.publishDate >= startDate);
    }
    
    if (endDate) {
      filteredWorks = filteredWorks.filter(w => w.publishDate <= endDate);
    }

    const total = filteredWorks.length;
    const start = (page - 1) * limit;
    const paginatedWorks = filteredWorks.slice(start, start + parseInt(limit));

    res.json({
      success: true,
      data: paginatedWorks,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create new work
router.post('/', (req, res) => {
  try {
    const { title, platform, publishDate, views = 0, likes = 0, comments = 0, shares = 0, completionRate = 0, topicId, remark = '' } = req.body;

    if (!title || !platform) {
      return res.status(400).json({ success: false, message: 'Title and platform are required' });
    }

    const newWork = {
      id: uuidv4(),
      title,
      platform,
      publishDate,
      views,
      likes,
      comments,
      shares,
      completionRate,
      topicId,
      remark,
      createdAt: new Date().toISOString()
    };
    
    mockWorks.unshift(newWork);
    res.status(201).json({ success: true, data: newWork });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update work
router.put('/:id', (req, res) => {
  try {
    const index = mockWorks.findIndex(w => w.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Work not found' });
    }

    mockWorks[index] = { ...mockWorks[index], ...req.body, updatedAt: new Date().toISOString() };
    res.json({ success: true, message: 'Work updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete work
router.delete('/:id', (req, res) => {
  try {
    const index = mockWorks.findIndex(w => w.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Work not found' });
    }
    
    mockWorks.splice(index, 1);
    res.json({ success: true, message: 'Work deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;

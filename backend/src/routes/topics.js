const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { mockTopics } = require('../data');

// Get all topics with pagination
router.get('/', (req, res) => {
  try {
    const { page = 1, limit = 20, keyword, tag, status } = req.query;
    
    let filteredTopics = [...mockTopics];
    
    if (keyword) {
      filteredTopics = filteredTopics.filter(t => 
        t.title.toLowerCase().includes(keyword.toLowerCase())
      );
    }
    
    if (tag) {
      filteredTopics = filteredTopics.filter(t => 
        t.tags.some(tg => tg.toLowerCase().includes(tag.toLowerCase()))
      );
    }
    
    if (status) {
      filteredTopics = filteredTopics.filter(t => t.status === status);
    }

    const total = filteredTopics.length;
    const start = (page - 1) * limit;
    const paginatedTopics = filteredTopics.slice(start, start + parseInt(limit));

    res.json({
      success: true,
      data: paginatedTopics,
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

// Get single topic
router.get('/:id', (req, res) => {
  try {
    const topic = mockTopics.find(t => t.id === req.params.id);
    
    if (!topic) {
      return res.status(404).json({ success: false, message: 'Topic not found' });
    }

    res.json({ success: true, data: topic });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create new topic
router.post('/', (req, res) => {
  try {
    const { title, tags = [], status = 'pending', source = 'manual', remark = '' } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }

    const newTopic = {
      id: uuidv4(),
      title,
      tags,
      status,
      source,
      remark,
      createdAt: new Date().toISOString()
    };
    
    mockTopics.unshift(newTopic);

    res.status(201).json({ success: true, data: newTopic });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update topic
router.put('/:id', (req, res) => {
  try {
    const index = mockTopics.findIndex(t => t.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Topic not found' });
    }

    mockTopics[index] = { ...mockTopics[index], ...req.body, updatedAt: new Date().toISOString() };
    res.json({ success: true, message: 'Topic updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete topic
router.delete('/:id', (req, res) => {
  try {
    const index = mockTopics.findIndex(t => t.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Topic not found' });
    }
    
    mockTopics.splice(index, 1);
    res.json({ success: true, message: 'Topic deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;

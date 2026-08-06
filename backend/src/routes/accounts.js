const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { mockAccounts } = require('../data');

// Get all accounts
router.get('/', (req, res) => {
  try {
    res.json({ success: true, data: mockAccounts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create new account
router.post('/', (req, res) => {
  try {
    const { platform, name, username, fans = 0, status = 'inactive', remark = '' } = req.body;

    if (!platform || !name) {
      return res.status(400).json({ success: false, message: 'Platform and name are required' });
    }

    const newAccount = {
      id: uuidv4(),
      platform,
      name,
      username,
      fans,
      status,
      remark,
      lastSync: null,
      createdAt: new Date().toISOString()
    };
    
    mockAccounts.unshift(newAccount);
    res.status(201).json({ success: true, data: newAccount });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update account
router.put('/:id', (req, res) => {
  try {
    const index = mockAccounts.findIndex(a => a.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }

    mockAccounts[index] = { ...mockAccounts[index], ...req.body, updatedAt: new Date().toISOString() };
    res.json({ success: true, message: 'Account updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete account
router.delete('/:id', (req, res) => {
  try {
    const index = mockAccounts.findIndex(a => a.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }
    
    mockAccounts.splice(index, 1);
    res.json({ success: true, message: 'Account deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Sync account data
router.post('/:id/sync', (req, res) => {
  try {
    const now = new Date().toISOString();
    const index = mockAccounts.findIndex(a => a.id === req.params.id);
    if (index !== -1) {
      mockAccounts[index].lastSync = now;
    }
    
    res.json({ success: true, message: 'Sync triggered successfully', lastSync: now });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;

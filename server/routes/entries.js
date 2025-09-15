const express = require('express');
const router = express.Router();
const Entry = require('../models/Entry');
const auth = require('../Middlewares/auth');


router.post('/', auth, async (req, res) => {
  try {
    const { date, content } = req.body;
    const entry = new Entry({
      userId: req.user._id, 
      date,
      content
    });
    await entry.save();
    res.status(201).json(entry);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/:id', auth, async (req,res) => {
    try{
        const entry = await Entry.findOneAndDelete({ _id: req.params.id, userId: req.user._id })
        if (!entry) return res.status(404).json({ error: "Entry not found" });
        res.json({ message: "Entry deleted" });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
});

router.get('/', auth, async (req, res) => {
    try {
      const entries = await Entry.find({ userId: req.user._id }).sort({ date: -1 });
      res.json(entries.map(e => ({
        id: e._id,
        date: e.date.toISOString().split('T')[0],
        content: e.content
      })));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
});
  
  
router.patch('/:id', auth, async (req, res) => {
    try {
      const { content } = req.body;
      const entry = await Entry.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, { content }, { new: true });
      if (!entry) return res.status(404).json({ error: "Entry not found" });
      res.json(entry);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
});

module.exports = router;

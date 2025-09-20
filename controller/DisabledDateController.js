const DisabledDate = require('../models/DisabledDate');

// Save new disabled date
const saveDisabledDate = async (req, res) => {
  const { date } = req.body;
  if (!date) return res.status(400).json({ message: 'Date is required' });

  try {
    const existing = await DisabledDate.findOne({ date });
    if (existing) return res.status(400).json({ message: 'Date already disabled' });

    const newDate = new DisabledDate({ date });
    await newDate.save();
    res.json({ message: 'Date disabled successfully', date: newDate.date });
  } catch (err) {
    res.status(500).json({ message: 'Failed to save date' });
  }
};

// Get all disabled dates
const getDisabledDate = async (req, res) => {
  try {
    const dates = await DisabledDate.find({});
    res.json(dates.map(d => d.date));
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch disabled dates' });
  }
};

// Delete a disabled date
const deleteDisabledDate = async (req, res) => {
  const { date } = req.params;
  if (!date) return res.status(400).json({ message: 'Date is required' });

  try {
    const deleted = await DisabledDate.findOneAndDelete({ date: new Date(date) });
    if (!deleted) return res.status(404).json({ message: 'Date not found' });

    res.json({ message: 'Disabled date removed successfully', date: deleted.date });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete date' });
  }
};

module.exports = {
  saveDisabledDate,
  getDisabledDate,
  deleteDisabledDate,
};

const Workshop = require('../models/WorkshopSchema');

// Create new workshop
const createWorkshop = async (req, resp) => {
  try {
    const { title, subtitle, date, time, description, registrationLink } = req.body;
    const image = req.file?.filename;

    if (!title || !subtitle || !date || !time || !description || !registrationLink || !image) {
      return resp.status(400).json({ message: 'All fields are required' });
    }

    const workshop = new Workshop({ title, subtitle, date, time, description, registrationLink, image });
    await workshop.save();
    resp.status(201).json({ message: "Workshop Created", data: workshop });
  } catch (err) {
    resp.status(500).json({ message: 'Server Error', error: err.message });
  }
};

// Get paginated workshops with optional search
// In your getWorkshops controller (WorkshopController.js)
const getWorkshops = async (req, res) => {
  try {
    let { page = 1, limit = 5, search = "", isActive } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);

    const query = {};

    // Filter by isActive if present
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    // Add search logic if needed, example on title or subtitle
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { subtitle: { $regex: search, $options: 'i' } },
      ];
    }

    const workshops = await Workshop.find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    const totalCount = await Workshop.countDocuments(query);

    res.json({
      workshops,
      totalPages: Math.ceil(totalCount / limit),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
};


// Update workshop by ID
const editWorkshop = async (req, resp) => {
  try {
    const updateData = { ...req.body };
    if (req.file?.filename) {
      updateData.image = req.file.filename;
    }

    const updatedWorkshop = await Workshop.findByIdAndUpdate(req.params.id, updateData, { new: true });

    if (updatedWorkshop) {
      return resp.status(200).json({ message: "Workshop Updated!", data: updatedWorkshop });
    }
    resp.status(404).json({ message: "Workshop not found!" });
  } catch (err) {
    resp.status(500).json({ error: err.message });
  }
};

// Delete workshop by ID
const deleteWorkshop = async (req, resp) => {
  try {
    const deletedWorkshop = await Workshop.findByIdAndDelete(req.params.id);

    if (deletedWorkshop) {
      return resp.status(200).json({ message: "Workshop Deleted!", data: deletedWorkshop });
    }
    resp.status(404).json({ message: "Workshop not found!" });
  } catch (err) {
    resp.status(500).json({ error: err.message });
  }
};

const getWorkshopById = async (req, res) => {
  try {
    const workshop = await Workshop.findById(req.params.id);

    if (!workshop) {
      return res.status(404).json({ message: "Workshop not found" });
    }

    res.json(workshop);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

module.exports = {
  createWorkshop,
  getWorkshops,
  editWorkshop,
  deleteWorkshop,
  getWorkshopById,
};

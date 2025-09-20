const Resource = require('../models/ResourceSchema');

const createResources = async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const newResource = new Resource({ title, content });
    await newResource.save();

    res.status(201).json({
      message: 'Resource created successfully',
      resource: newResource
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getResources = async (req, res) => {
  try {
    let { page = 1, limit = 5, search = "" } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);

    const query = search
      ? { title: { $regex: search, $options: "i" } }
      : {};

    const total = await Resource.countDocuments(query);
    const resources = await Resource.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      resources,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching resources" });
  }
};

const editResources = async (req, res) => {
  try {
    const updatedResources = await Resource.findByIdAndUpdate(
      req.params.id,
      req.body, {
      new: true,
    }
    );

    if (updatedResources) {
      return res.status(200).json({ message: "Resources Updated!", data: updatedResources });
    }
    res.status(404).json({ message: "Resources not found!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

const deleteResources = async (req, res) => {
  try {
    const deletedResources = await Resource.findByIdAndDelete(req.params.id);

    if (deletedResources) {
      return res.status(200).json({ message: "Resources Deleted!", data: deletedResources });
    }

    res.status(404).json({ message: "Resources not found!" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

const getResourceById = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ message: "Resource not found!" });
    }
    res.status(200).json(resource);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching resource", error: err.message });
  }
};

module.exports = {
  createResources,
  getResources,
  getResourceById,
  editResources,
  deleteResources
};

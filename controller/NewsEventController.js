const NewsEvent = require("../models/NewsEventSchema");

// Create News/Event
const createNewsEvent = async (req, res) => {
  try {
    const { title, description } = req.body;
    const imageUrl = req.file?.filename;

    if (!title?.trim() || !description?.trim() || !imageUrl) {
      return res.status(400).json({
        success: false,
        message: "Title, description, and image are required."
      });
    }

    const news = new NewsEvent({
      title: title.trim(),
      description, // HTML allowed from Jodit editor
      imageUrl,
    });

    await news.save();

    return res.status(201).json({
      success: true,
      message: "News Event created successfully",
      data: news,
    });
  } catch (error) {
    console.error("Error creating news event:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// Get all News/Events (Search + Pagination)
const getNewsEvents = async (req, res) => {
  try {
    let { page = 1, limit = 5, title = "" } = req.query;
    page = Math.max(1, parseInt(page));
    limit = Math.max(1, parseInt(limit));
    title = title.trim();

    const query = title
      ? { title: { $regex: title, $options: "i" } } // search only in title, case-insensitive
      : {};

    const total = await NewsEvent.countDocuments(query);
    const news = await NewsEvent.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("title description imageUrl createdAt");

    res.json({
      news,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
    });
  } catch (err) {
    console.error("Error fetching news events:", err);
    res.status(500).json({ message: "Error fetching news events" });
  }
};



// Update News/Event
const updateNewsEvent = async (req, res) => {
  try {
    const { title, description } = req.body;
    const imageUrl = req.file?.filename;

    const updateData = {};
    if (title) updateData.title = title.trim();
    if (description) updateData.description = description;
    if (imageUrl) updateData.imageUrl = imageUrl;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one field (title, description, or image) must be provided to update."
      });
    }

    const updatedNews = await NewsEvent.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!updatedNews) {
      return res.status(404).json({
        success: false,
        message: "News Event not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "News Event updated successfully",
      data: updatedNews,
    });
  } catch (error) {
    console.error("Error updating news event:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// Delete News/Event
const deleteNewsEvent = async (req, res) => {
  try {
    const deletedNews = await NewsEvent.findByIdAndDelete(req.params.id);

    if (!deletedNews) {
      return res.status(404).json({
        success: false,
        message: "News Event not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "News Event deleted successfully",
      data: deletedNews,
    });
  } catch (error) {
    console.error("Error deleting news event:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  createNewsEvent,
  getNewsEvents,
  updateNewsEvent,
  deleteNewsEvent,
};

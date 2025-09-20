const Faq = require('../models/FaqSchema');

const saveFaqs = async (req, resp) => {
  try {
    const createdFaq = new Faq(req.body);
    const savedFaq = await createdFaq.save();
    resp.status(201).json({ message: "Faq Saved!", data: savedFaq });
  } catch (e) {
    resp.status(500).json({ error: e.message });
  }
}


const getFaqs = async (req, res) => {
  try {
    let { page = 1, limit = 5, search = "" } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);

    const query = search
      ? { title: { $regex: search, $options: "i" } }
      : {};

    const total = await Faq.countDocuments(query);
    const faqs = await Faq.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      faqs,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching FAQs" });
  }
};


const editFaq = async (req, res) => {
  try {
    const updatedFaq = await Faq.findByIdAndUpdate(
      req.params.id,
      req.body, {
      new: true,
    }
    );

    if (updatedFaq) {
      return res.status(200).json({ message: "Faq Updated!", data: updatedFaq });
    }
    res.status(404).json({ message: "Faq not found!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}


const deleteFaq = async (req, res) => {
  try {
    const deletedFaq = await Faq.findByIdAndDelete(req.params.id);

    if (deletedFaq) {
      return res.status(200).json({ message: "Faq Deleted!", data: deletedFaq });
    }

    res.status(404).json({ message: "Faq not found!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


module.exports = {
  saveFaqs,
  getFaqs,
  editFaq,
  deleteFaq,
}
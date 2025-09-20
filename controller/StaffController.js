const Staff = require('../models/StaffSchema');

const createStaff = async (req, res) => {
    try {
        const { name, position, email, expertise, description } = req.body;
        const imageUrl = req.file?.filename;

        if (!name || !position || !email || !expertise || !description || !imageUrl) {
            return res.status(400).json({ message: 'Required fields are missing' });
        }

        const staff = new Staff({
            name,
            position,
            email,
            expertise,
            description,
            imageUrl
        });

        await staff.save();
        res.status(201).json({ message: 'Staff Saved!', data: staff });

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getStaff = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 5;
        const skip = (page - 1) * limit;

        const search = req.query.search ? req.query.search.trim() : "";

        // Search filter
        const searchFilter = search
            ? {
                $or: [
                    { name: { $regex: search, $options: "i" } },
                    { position: { $regex: search, $options: "i" } },
                    { email: { $regex: search, $options: "i" } },
                    { expertise: { $regex: search, $options: "i" } },
                ],
            }
            : {};

        const totalStaff = await Staff.countDocuments(searchFilter);
        const staff = await Staff.find(searchFilter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.json({
            staff,
            totalPages: Math.ceil(totalStaff / limit),
            currentPage: page,
        });
    } catch (err) {
        console.error("Error fetching staff:", err);
        res.status(500).json({ message: "Server error" });
    }
}

const editStaff = async (req, res) => {
    try {
        const staffId = req.params.id;
        const { name, position, email, expertise, description } = req.body;
        const imageUrl = req.file?.filename;

        // Build update data object
        const updateData = {
            name,
            position,
            email,
            expertise,
            description,
        };

        if (imageUrl) {
            updateData.imageUrl = imageUrl;
        }

        // Update staff by ID
        const updatedStaff = await Staff.findByIdAndUpdate(staffId, updateData, { new: true });

        if (!updatedStaff) {
            return res.status(404).json({ message: 'Staff not found' });
        }

        res.status(200).json({ message: 'Staff updated successfully', data: updatedStaff });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const deleteStaff = async (req, res) => {
    try {
        const staffId = req.params.id;

        const deletedStaff = await Staff.findByIdAndDelete(staffId);

        if (!deletedStaff) {
            return res.status(404).json({ message: 'Staff not found' });
        }

        res.status(200).json({ message: 'Staff deleted successfully', data: deletedStaff });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    createStaff,
    getStaff,
    editStaff,
    deleteStaff,
}
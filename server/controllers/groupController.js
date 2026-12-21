const Group = require('../models/Group');

// Create Group
exports.createGroup = async (req, res) => {
    try {
        const { name, members } = req.body;

        if (!name || !Array.isArray(members)) {
            return res.status(400).json({
                message: 'Group name and members are required.'
            });
        }

        const cleanedMembers = members
            .map(member => String(member).trim())
            .filter(member => member.length > 0);

        if (cleanedMembers.length < 2 || cleanedMembers.length > 6) {
            return res.status(400).json({
                message: 'Group must have 2 to 6 members.'
            });
        }

        const uniqueMembers = new Set(
            cleanedMembers.map(member => member.toLowerCase())
        );

        if (uniqueMembers.size !== cleanedMembers.length) {
            return res.status(400).json({
                message: 'Duplicate members are not allowed.'
            });
        }

        const group = await Group.create({
            name: name.trim(),
            owner: req.user._id,
            members: cleanedMembers
        });

        res.status(201).json({
            message: 'Group created successfully.',
            group
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to create group.',
            error: error.message
        });
    }
};

// Get Logged-in User's Groups
exports.getGroups = async (req, res) => {
    try {
        const groups = await Group.find({
            owner: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json({ groups });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch groups.'
        });
    }
};

// Delete Group
exports.deleteGroup = async (req, res) => {
    try {
        const group = await Group.findOneAndDelete({
            _id: req.params.id,
            owner: req.user._id
        });

        if (!group) {
            return res.status(404).json({
                message: 'Group not found.'
            });
        }

        res.status(200).json({
            message: 'Group deleted successfully.'
        });

    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(404).json({
                message: 'Group not found.'
            });
        }

        res.status(500).json({
            message: 'Failed to delete group.'
        });
    }
};
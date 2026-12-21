const express = require('express');
const router = express.Router();

const {
    createGroup,
    getGroups,
    deleteGroup
} = require('../controllers/groupController');

const authMiddleware = require('../middleware/authMiddleware');

// All group routes are protected
router.use(authMiddleware);

router.post('/', createGroup);
router.get('/', getGroups);
router.delete('/:id', deleteGroup);

module.exports = router;
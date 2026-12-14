const express = require('express');
const auth = require('../middlewares/Auth.js');
const { updateProfileValidation } = require('../middlewares/AuthValidation.js');
const { updateProfile } = require('../controllers/AuthController.js');
const router = express.Router();

router.put('/update/:id', auth, updateProfileValidation, updateProfile);

module.exports = router;

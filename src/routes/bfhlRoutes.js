/**
 * Route definitions for BFHL assessment. Only POST /bfhl.
 */

const { postBfhl } = require('../controllers/bfhlController');
const express = require('express');
const router = express.Router();

router.post('/', postBfhl);

module.exports = router;

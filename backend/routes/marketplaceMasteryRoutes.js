const router = require('express').Router();
const auth = require('../middleware/auth');
const {generate} = require('../controllers/marketplaceMasteryController');
router.post('/generate', auth, generate);
module.exports = router;

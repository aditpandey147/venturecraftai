const router = require('express').Router();
const auth = require('../middleware/auth');
const {generate} = require('../controllers/clientProfitFinderController');
// Mount AFTER your existing server-side Client Profit Finder entitlement middleware.
router.post('/:mode', auth, generate);
module.exports = router;

const router = require('express').Router();
const auth = require('../middleware/auth');
const {generate} = require('../controllers/trafficMarketingSilverController');
// Mount with the existing server-side TrafficMarketingSilver entitlement guard.
router.post('/generate', auth, generate);
module.exports = router;

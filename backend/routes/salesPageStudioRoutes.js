const router=require('express').Router();
const auth=require('../middleware/auth');
const {generate}=require('../controllers/salesPageStudioController');
// Insert the existing server-side SalesPageStudio entitlement guard after auth.
router.post('/generate',auth,generate);
module.exports=router;

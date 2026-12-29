const express=require('express');
const c=require('../controllers/nicheController');
module.exports=function(auth){const r=express.Router();r.use(auth);r.post('/generate',c.generate);return r;};

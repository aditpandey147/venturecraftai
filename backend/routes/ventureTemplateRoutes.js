const router = require("express").Router();
const auth = require("../middleware/auth");
const {list} = require("../controllers/ventureTemplateController");
router.get("/",auth,list);
module.exports=router;

const VentureTemplate = require("../models/VentureTemplate");
exports.list = async (req,res) => { try {
 const rows = await VentureTemplate.find({active:true}).sort({createdAt:1,_id:1}).select("-_id -__v -active -createdAt -updatedAt").lean();
 res.json({success:true,data:rows});
} catch(e) { console.error("Template catalog:",e.message); res.status(500).json({success:false,message:"Unable to load templates"}); } };

const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  id: {type:String,required:true,unique:true}, title:{type:String,required:true}, templateTitle:String,
  categories:[String], category:String, subcategory:String, productType:String, description:String,
  imagePath:{type:String,required:true}, route:{type:String,default:null}, prefill:mongoose.Schema.Types.Mixed, warning:String,
  active:{type:Boolean,default:true}
}, {collection:"venture_templates", timestamps:true});
module.exports = mongoose.models.VentureTemplate || mongoose.model("VentureTemplate",schema);

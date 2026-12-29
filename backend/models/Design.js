const mongoose = require('mongoose');
const schema = new mongoose.Schema({userId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true}, title:{type:String,required:true}, type:String, prompt:String, brandName:String, aspectRatio:String, colors:[String], projectId:{type:mongoose.Schema.Types.ObjectId,ref:'BusinessKit'}, imageUrl:{type:String,required:true}},{timestamps:true,versionKey:false});
schema.index({userId:1,createdAt:-1});
module.exports = mongoose.models.Design || mongoose.model('Design',schema);

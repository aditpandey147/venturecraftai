const mongoose = require('mongoose');
const schema = new mongoose.Schema({userId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true}, title:{type:String,required:true}, type:String, prompt:String, language:String, content:String, imageUrl:String},{timestamps:true,versionKey:false});
schema.index({userId:1,createdAt:-1});
module.exports = mongoose.models.Product || mongoose.model('Product',schema);

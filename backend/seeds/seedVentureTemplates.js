const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({path:path.join(__dirname,"../.env")});
const Model = require("../models/VentureTemplate");
const rows = require("./templates-manifest.json");
(async()=>{try{
 const uri=process.env.MONGODB_URI || process.env.MONGO_URI || process.env.MONGO_URL;
 if(!uri) throw Error("Set MONGODB_URI, MONGO_URI or MONGO_URL in backend/.env");
 await mongoose.connect(uri); await Model.init();
 await Model.bulkWrite(rows.map(row=>({updateOne:{filter:{id:row.id},update:{$set:{...row,active:true}},upsert:true}})));
 console.log(`Seeded ${rows.length} templates (existing matching IDs updated).`);
}catch(e){console.error(e.message);process.exitCode=1;}finally{await mongoose.disconnect();}})();

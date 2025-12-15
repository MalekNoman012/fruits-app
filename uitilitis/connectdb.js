const mongoose = require("mongoose")
const {MONGODB_URL} = require("./confing") 

const connectdb = async ()=>{
    try{
      await mongoose.connect(MONGODB_URL)
      console.log("Database connection succefully")
      return true
    }
    catch(err){
      console.log("Failed connect:", err.message)
      return false
    }
}

module.exports = connectdb


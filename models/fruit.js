const mongoose = require("mongoose");

const fruitSchema= new mongoose.Schema({
    name:{
        type:String,
        require:true
    },
     image:{
        type:String,
        require:true
    },
     price:{
        type:Number,
        require:true
    },
    date:{
        type:Date,
        default:Date.now
    }
})

const post = mongoose.model("Product",fruitSchema);

module.exports=post;
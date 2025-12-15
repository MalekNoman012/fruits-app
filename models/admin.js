const monggose = require('mongoose')

const admin = monggose.Schema({
    name:String,
    email:String,
    password:String,
})

module.exports = monggose.model("user",admin)
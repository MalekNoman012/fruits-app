const express = require ("express")
const conn = require("./uitilitis/connectdb")
const FruitModel=require("./models/fruit")
const path = require("path")
const adminModel = require("./models/admin")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const cookieParser = require("cookie-parser")
let fruitarr =[]

const app= express()
app.use(express.urlencoded({ extended: true })) 
app.use(express.static(path.join(__dirname,"public")))
app.set("view engine","ejs")
app.use(express.json())
app.use(cookieParser())

const stardatabase = async () =>{
    try{
    const res = await conn()
    if (res){
        app.listen(3000,()=>{
            console.log(`server is start on port 3000`)
        })
    }
    else{
        console.log("Server is not connected")
    }
}
catch(err){
    console.log("Server start faild")
}}

stardatabase()

app.get("/",(req,res)=>{
    res.send("Hello")
})


// Admin


//Admin Registration

app.get("/admin",(req,res)=>{
    res.render("admin")
})

app.post("/admin",async(req,res)=>{
    const {name,email,password} = req.body

    let admin = await adminModel.findOne({email})
    if(admin){
        return res.redirect("/login")
    }
    const hashpassword =await bcrypt.hash(password,10)
    let newadmin = await adminModel.create({
        name,
        email,
        password:hashpassword
    })
    let jet = jwt.sign({adminid : newadmin._id},"secret123")
    res.cookie("token",jet)
    res.redirect("/adminshow")
})



// admin login
app.get("/adminlogin",async(req,res)=>{
    res.render("adminlogin")
})

app.post("/adminlogin",async (req,res)=>{
    const {email,password} = req.body
    const admin = await adminModel.findOne({email:email})
    if(!admin){
        
        res.redirect("/admin")
    }
    const result = await bcrypt.compare(password,admin.password)
    if(!result){
        return res.status(400).send("please valied password ")
    }
    let token = jwt.sign({adminid :admin._id,name:admin.name},"secret123")
    res.cookie("token",token)
    res.redirect("/adminshow")
})



// checklogin  function

function checklogin(req,res,next){
    const token = req.cookies.token
    if (!token){
        res.redirect("/adminlogin")

    }
    try{
        const data = jwt.verify(req.cookies.token,"secret123")
        req.user = data;
        next();
    }
    catch(err){
        return res.send("plese login")
    }
    
}



//LogOut

app.get("/adminlogout",(req,res)=>{
    res.clearCookie("token")
    res.redirect("/adminlogin")
})




// Add fruits
app.get("/admin/new",(req,res)=>{
    res.render("adminnew")
})
app.post("/admin/new",async (req,res)=>{
    if (!req.body) {
        return res.status(400).send("No data received");
    }
    const {name, image, price} = req.body;
    const fruit = await FruitModel.create({
        name,
        image,
        price
    })
    console.log(fruit)
    res.redirect("/adminshow")
})


// Show fruits
app.get("/adminshow",checklogin,async(req,res)=>{
    const fruits = await FruitModel.find()
    res.render("adminshow",{fruits})
})


// Delete fruits
app.get("/admin/delete/:id",async(req,res)=>{
    const {id} = req.params
    await FruitModel.findByIdAndDelete(id)
    res.redirect("/adminshow")
})


// Edit fruits
app.post("/admin/edit/:id",checklogin,async(req,res)=>{
    const {id} = req.params
    console.log(id)
    const fruit = await FruitModel.findById(id)
    res.render("adminedit",{fruit})
})

app.post("/admin/edit/:id/fruit",async (req,res)=>{
    const {id} = req.params
    const {name,image,price}= req.body
    const editfruit = await FruitModel.findByIdAndUpdate(id,{
        name,
        image,
        price,
    },{new:true})
    res.redirect("/adminshow")
})



// USER


//User Home
app.get("/user",async(req,res)=>{
    const fruits = await FruitModel.find()
    res.render("user",{fruits})
})



// User Card

app.get("/card/:id",async (req,res)=>{
    const {id}=req.params
    const fruit = await FruitModel.findById(id)
    fruitarr.push(fruit)
    console.log(fruitarr)
    res.redirect("/user")
})

app.get("/card",async(req,res)=>{
    res.render("card",{fruitarr})
})


// User Remove Item In Crad
app.get("/remove/:id",async(req,res)=>{
    const {id}=req.params
    // console.log(id)
    fruitarr = fruitarr.filter(fruit => fruit._id.toString() !== id);
    res.redirect("/card")
}) 
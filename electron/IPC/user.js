const User = require("../models/user")
const Post=require("../models/post")
const bcrypt=require('bcrypt')
const jwt=require("jsonwebtoken")

const signup=async(event,data)=>{
    let { firstName, lastName, email, password, username } = data.user
    // console.log(data)
    if (!firstName || !lastName || !email || !password || !username) {
        return {success:false, status:400, error:"Please fill all fields"}
    }
    if (await User.findOne({ username }))
        return {status:400, error: "Username already exists" }
    if (await User.findOne({ email }))
        return {status:400, error: "Email already exists" }
    try {
        let hashed_pass = await bcrypt.hash(password, 10)
        const created_user = await User.create({
            firstName,
            lastName,
            email,
            password: hashed_pass,
            username
        })
        const sanitaized_user=JSON.parse(JSON.stringify(created_user))
        return {status:201,success: true, message: "User registered successfully", user: sanitaized_user }
    } catch (error) {
        console.error("Error in Signup:", err)
        return {success:false, status:500, error:"Internal Server Error"}
    }
}

const login=async(event,credentials)=>{

    const {username,password}=credentials
    if(!username || !password){
        return {success:false, status:400, error:"Please fill all fields"}
    }
    try {
        const user=await User.findOne({username})
        if(!user)
            return {success:false,status:404,error:"User not found"}
        const matched=await bcrypt.compare(password,user.password)
        if(!matched)
            return {success:false, status:401, error:"Invalid Credentials"}
        return {success:true, status:200, message:"Logged In!",token:await user.generateToken(),username:user.username} 
    } catch (err) {  
        console.error("Error in login:", err)
        return {success:false, status:500, error:"Internal Server Error"}
    }
}

const fchAllPost=async()=>{
    
    try {
        const posts = await Post.find()
        let result=JSON.parse(JSON.stringify(posts))
        // for(let i=0;i<posts.length;i++)
        //     result.push(JSON.parse(JSON.stringify(posts[i])))
        return {success:true,status:200,data:result}
    } catch (err) {
        return {success:false, status:500, error:"Internal Server Error"}
    }

}

const fchUser=async(event,data)=>{
    const {username}=data
    try {
        const user=await User.findOne({username})
        if(!user)
            return {success:false,status:404,msg:"No User Found!"}
        // console.log("Fetched user from database:", user)
        const sanitaized_user={
            firstName:user.firstName,
            lastName:user.lastName,
            contact:user.contact,
            avlVehicle:JSON.parse(JSON.stringify(user.avlVehicle)),
            username:user.username,
            email:user.email,
            currentAdd:user.currentAdd,
            created:user.created,
            isAdmin: user.isAdmin,
            isBlocked: user.isBlocked
        }
        // console.log("Sanitized user object:", sanitaized_user)
        // console.log("Final response sent to frontend:", {success:true,status:200,user:sanitaized_user});
        // const avlVehicle=JSON.parse(JSON.stringify(user.avlVehicle))
        return {success:true,status:200,user:sanitaized_user}
        
    } catch (err) {
        console.error("Error in login:", err)
        return {success:false, status:500, error:"Internal Server Error"}
    }
}

const fchAllUser=async(event,data)=>{
    try {
        const users = await User.find()
        const sanitaized_user=JSON.parse(JSON.stringify(users))
        return {success:true,status:200,users:sanitaized_user}
    } catch (error) {
        console.log("Internal Server Error", error)
        return {success:false, status:500, error:"Internal Server Error"}
    }
}

const getbookedrides=async(event,data)=>{
    const {username}=data
    try {
        const user=await User.findOne({username})
        if(!user)
            return {success:false,status:404,msg:"User not found"}
        const bookedRides=user.bookedRides
        const detailedRides=[]
        for(const ride of bookedRides){
            const rideDetails=await Post.findById(ride._id)
            const seats=ride.bookedSeats
            detailedRides.push({rideDetails,seats})
        }
        const sanitized_rides=JSON.parse(JSON.stringify(detailedRides))
        return {status:200,success:true,bookedRides:sanitized_rides}
    } catch (err) {
        console.error("Error in fetching booked rides:", err)
        return {success:false, status:500, error:"Internal Server Error"}
    }
}

const getpostedrides=async(event,data)=>{
    const {username}=data
    try {
        const user=await User.findOne({username})
        if(!user)
            return {success:false,status:404,msg:"User not found"}
        const postedRides=user.postedRides
        const detailedRides=[]
        for(const rideId of postedRides){
            const rideDetails=await Post.findById(rideId)
            detailedRides.push(rideDetails)
        }
        const sanitized_rides=JSON.parse(JSON.stringify(detailedRides))
        return {status:200,success:true,postedRides:sanitized_rides}
    } catch (err) {
        console.error("Error in fetching posted rides:", err)
        return {success:false, status:500, error:"Internal Server Error"}
    }
}

const updateprofile=async(event,data)=>{
    // console.log(data)
    const {username,firstName,lastName,email,contact,currentAdd,vehicle}=data
    const avlVehicle=vehicle
    try {
        // console.log("Update profile request body:", req.body);
        const user=await User.findOne({username:username})
        // console.log(user)
        const updatedUser=await User.findByIdAndUpdate(
            user._id,
                {
                $set:{
                    firstName,lastName,email,contact,currentAdd,avlVehicle
                }
                },
            {new:true}
        )
        return {status:200,success:true,msg:"Profile updated successfully"}
    } catch (err) {
        console.error("Error in fetching posted rides:", err)
        return {success:false, status:500, error:"Internal Server Error"}
    }
}

const checkAuth=async(event,data)=>{
    const {token}=data
    try {
        const decoded=jwt.verify(token,process.env.JWT_SECRET)
        // console.log(decoded)
        return {status:200,success:true,msg:"token verified"}
    } catch (error) {
        console.log(error)
        return {success:false, status:500, error:"Error Decoding Token"}
    }

}

const getBookedRides=async(event,data)=>{
    const { username } = data
    try {
        const user = await User.findOne({ username })
        if (!user)
            return {status:404,success:false, msg: "User not found" }
        const bookedRides = user.bookedRides
        const detailedRides = []
        for (const ride of bookedRides) {
            const rideDetails = await Post.findById(ride._id)
            const seats = ride.bookedSeats
            detailedRides.push({ rideDetails, seats })
        }
        const sanitized_rides=JSON.parse(JSON.stringify(detailedRides))
        return {status:200 ,success: true, bookedRides: sanitized_rides }
    } catch (err) {
        console.error("Internal Server Error:", err)
        return {success:false, status:500, error:"Internal Server Error"}
    }
}

const getPostedRides=async(event,data)=>{
    const { username } = data
    try {
        const user = await User.findOne({ username })
        if (!user)
            return {status:404,success:false, msg: "User not found" }
        const postedRides = user.postedRides
        const detailedRides = []
        for (const rideId of postedRides) {
            const rideDetails = await Post.findById(rideId)
            detailedRides.push(rideDetails)
        }
        const sanitized_rides=JSON.parse(JSON.stringify(detailedRides))
        return {status:200 ,success: true, postedRides: sanitized_rides }
    } catch (err) {
        console.error("Error in fetching posted rides:", err)
        return {success:false, status:500, error:"Internal Server Error"}
    }
}

const blacklist=async(event,data)=>{
    const { _id } = data
    const isBlocked = true
    try {
        const updatedUser = await User.findByIdAndUpdate(
            _id,
            {
                $set: { isBlocked }
            },
            { new: true }
        )
        const sanitaized_user=JSON.parse(JSON.stringify(updatedUser))
        return {status:200, msg: "user blocked successfully", sanitaized_user }
    } catch (error) {
        return {success:false, status:500, error:"Internal Server Error"}
    }
}

const unblock=async(event,data)=>{
    const { _id } = data
    const isBlocked = false
    try {
        const updatedUser = await User.findByIdAndUpdate(
            _id,
            {
                $set: { isBlocked }
            },
            { new: true }
        )
        const sanitaized_user=JSON.parse(JSON.stringify(updatedUser))
        return {status:200, msg: "user unblocked successfully", sanitaized_user }
    } catch (error) {
        return {success:false, status:500, error:"Internal Server Error"}
    }
}

module.exports={signup,login,fchAllPost,fchUser,getbookedrides,getpostedrides,updateprofile,checkAuth,fchAllUser,getBookedRides,getPostedRides,blacklist,unblock}
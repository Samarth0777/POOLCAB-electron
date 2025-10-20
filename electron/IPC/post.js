const Post = require('../models/post')
const User = require('../models/user')

const bookRide=async(event,data)=>{
    const { username, bookedSeats, _id } = data;
    // console.log(data)

    try {
        const post = await Post.findOne({ _id });
        const user = await User.findOne({ username });
        if (!post) {
            return {success:false,status:404,msg:"Post Not Found!"}
        }
        if (!user) {
            return {success:false,status:404,msg:"User Not Found!"}
        }
        const { firstName, lastName } = user;

        if (post.seats < bookedSeats || bookedSeats <= 0) {
            return {success:false,status:406,msg:"Invalid Number of Seats Selected"}
        }

        post.seats -= bookedSeats;

        if (!post.bookedBy) post.bookedBy = [];
        if (!user.bookedRides) user.bookedRides = [];

        let postfound = false;
        const x = Number(bookedSeats);
        for (let i = 0; i < post.bookedBy.length; i++) {
            if (post.bookedBy[i].username === username) {
                post.bookedBy[i].bookedSeats += x;
                postfound = true;
                break;
            }
        }
        let userfound = false;
        for (let i = 0; i < user.bookedRides.length; i++) {
            if (user.bookedRides[i]._id.toString() === _id) {
                user.bookedRides[i].bookedSeats += x;
                userfound = true;
                break;
            }
        }
        if (!postfound)
            post.bookedBy.push({ username, firstName, lastName, bookedSeats: x });
        if (!userfound)
            user.bookedRides.push({ _id, bookedSeats: x });

        await post.save();
        await user.save();

        const sanitized_post=JSON.parse(JSON.stringify(post))


        return {success:true,status:200,msg:'Ride Booked Successfully',post:sanitized_post}
        // res.status(200).json({ message: "Ride booked successfully", post, user });
    } catch (error) {
        console.error(error);
        return {success:false,status:500,msg:"Internal Server Error!"}
    }
}

const postRide=async(event,data)=>{
    console.log("REQ BODY:", data); 
    // res.status(200).json({ message: "Not implemented yet" });
    const {username} = data.post
    // if (!username|| !firstName || !lastName || !contact || !vehicle || !to || !from || !seats || !date_time) {
    //     return {success:false,status:400,msg:"All Fields are Required!"}
    // }
    const user = await User.findOne({username})
    // console.warn(user)
    if (!user) {
        return {success:false,status:404,msg:"User Not Found!"}
    }
    try {
        const newPost = new Post({
            firstName:data.post.firstName,
            lastName:data.post.lastName,
            contact:data.post.contact,
            vehicle:data.post.vehicle,
            to:data.post.to,
            from:data.post.from,
            totalSeats:data.post.totalSeats,
            seats:data.post.seats,
            date_time:data.post.date_time
        })
        await newPost.save()
        user.postedRides.push(newPost._id)
        await user.save()
        const sanitized_post=JSON.parse(JSON.stringify(newPost))
        return {success:true,status:201,msg:"Post Created Successfully",post:sanitized_post}
    } catch (error) {
        console.error(error)
        return {success:false,status:500,msg:"Internal Server Error!"}
    }
}

const updateRide=async(event,data)=>{
    const {_id,firstName,lastName,contact,to,from,date_time,seats}=data
    try {
        const post=await Post.findById(_id)
        // return res.status(200).json(post)
        const updatedPost=await Post.findByIdAndUpdate(
            _id,
            {
                $set:{firstName,lastName,contact,to,from,date_time,seats}
            },
            {new:true}
        )
        const sanitized_post=JSON.parse(JSON.stringify(updatedPost))
        return {success:true,status:201,msg:"Post Updated Successfully",post:sanitized_post}
    } catch (error) {
        console.log("Internal Server Error")
        return {success:false,status:500,msg:"Internal Server Error!"}
    }
}

module.exports={bookRide,postRide,updateRide}
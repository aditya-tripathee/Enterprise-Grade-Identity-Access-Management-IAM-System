import mongoose from "mongoose";


const userModel = new mongoose.Schema({
      name:{
        type:String,
        required:true,
        trim:true
      },
      email:{
        type:String,
        required:true,
        lowercase:true,
        unique:true
      },
      password:{
        type:String,
        required:true,
        minLength:6
      },
      role:{
        type:String,
        enum: ["user"],
        default: "user"
      },
},{
    timestamps:true
});


const User = mongoose.model("User",userModel);
export default User;


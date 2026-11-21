import mongoose from "mongoose";
import { GenderEnum, ProviderEnum, RoleEnum } from "../../common/enum/user.enum.js";

export const userSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        unique:true,
        required:true,
        lowercase:true,
        trim:true
    },
    password:{
        type:String,
        required:function(){
            return this.provider == ProviderEnum.SYSTEM? true:false;
        }
    },
    phone:{
        type:String,
        required:true
    },
    // age:{
    //     type:Number,
    //     min:16,
    //     max:60
    // },
    picture:[String],
    confirmEmail:Date,
    gender:{
        type:Number,
        enum:Object.values(GenderEnum),
        default:GenderEnum.MALE
    },
    role:{
        type:Number,
        default:RoleEnum.USER,
        enum:Object.values(RoleEnum )
    },
    provider:{
        type:Number,
        default:ProviderEnum.SYSTEM,
        enum:Object.values(ProviderEnum)
    },
    changeCredentialsTime:Date

},
{
    timestamps:true,
    autoIndex:true,
    toObject:{virtuals:true},
    toJSON:{virtuals:true},
    strict:true,
    strictQuery:true,
    collection:"users",
    optimisticConcurrency:true,
})

export const UserModel = mongoose.models.User || mongoose.model("User",userSchema)
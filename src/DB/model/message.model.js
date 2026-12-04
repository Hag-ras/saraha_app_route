import mongoose from "mongoose";

export const messageSchema = mongoose.Schema({
    content:{
        type:String,
        required:function(){return this.attachments?.length > 0 ? false : true},
        minLength:2,
        maxLength:50000
    },
    attachments:[String],
    senderId:{type:mongoose.Types.ObjectId, ref:"User"},
    receiverId:{type:mongoose.Types.ObjectId, ref:"User", required:true},

})

export const MessageModel = mongoose.models.message || mongoose.model("message", messageSchema)  
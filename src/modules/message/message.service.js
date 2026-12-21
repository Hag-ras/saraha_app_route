import { unlink } from "node:fs/promises";
import { resolve } from "node:path";
import { isValidObjectId, model } from "mongoose";
import { BadRequestException, NotFoundException } from "../../common/exceptions/error.exception.js";
import { create, deleteOne, find, findById, paginate } from "../../common/repository/base.repository.js";
import { MessageModel } from "../../DB/model/message.model.js";
import { UserModel } from "../../DB/model/user.model.js";

export const createMessage = async({content, receiverId}={}, files = [],user=undefined)=>{
    const attachments = files.map(file => file.path)

    try {
        if(!content && !attachments.length) throw BadRequestException({message: 'Message content or attachments are required'})

        const receiver = isValidObjectId(receiverId) && await findById({
            id: receiverId,
            model: UserModel
        })
        if(!receiver) throw NotFoundException({message: 'Receiver not found!'})

        return await create({
            model: MessageModel,
            data: {receiverId, content, attachments,
                ...(user? {senderId : user._id}:{})
            }
        })
    } catch (error) {
        // the files are already on disk at this point, so remove them if no message was created
        await Promise.allSettled(attachments.map(path => unlink(resolve(`./${path}`))))
        throw error
    }
}
export const getAllMessages = async({type, page,limit}={}, user=undefined)=>{
    let filter ={}
    if(type=='0'){
        filter ={receiverId: user._id}}
    else if(type=='1'){
        filter= {senderid: user._id}
    }
    else{
        filter={
            $or:[
                {receiverId: user._id},
                {senderid: user._id}
            ]
        }
    }
    const messages = await paginate({
        model:MessageModel,
        filter,
        page,
        limit,
        options:{
            sort:{createdAt: -1}
        }
    })
    return messages
}
export const deleteMessage = async({messageId}={}, user=undefined)=>{
    const data= await deleteOne({
        model:MessageModel,
        filter:{
            messageId,
            recevierId:user._id
        }
    })
    if(!data.deletedCount){
        throw NotFoundException("The message was already deleted!")
    }
}
export const getMessage = async({messageId}={}, user=undefined)=>{
    const message = await findById({
        model:MessageModel,
        id:messageId
    })
    return message
}

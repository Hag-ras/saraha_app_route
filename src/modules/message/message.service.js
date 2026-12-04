import { unlink } from "node:fs/promises";
import { resolve } from "node:path";
import { isValidObjectId } from "mongoose";
import { BadRequestException, NotFoundException } from "../../common/exceptions/error.exception.js";
import { create, findById } from "../../common/repository/base.repository.js";
import { MessageModel } from "../../DB/model/message.model.js";
import { UserModel } from "../../DB/model/user.model.js";

export const createMessage = async({content, receiverId}={}, files = [])=>{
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
            data: {receiverId, content, attachments}
        })
    } catch (error) {
        // the files are already on disk at this point, so remove them if no message was created
        await Promise.allSettled(attachments.map(path => unlink(resolve(`./${path}`))))
        throw error
    }
}

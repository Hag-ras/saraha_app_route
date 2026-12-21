import { Router } from "express";
import { successResponse } from "../../common/utils/succuess.response.js";
import { createMessage, getAllMessages } from "./message.service.js";
import { uploadMiddleware } from "../../middleware/multer.middleware.js";
import { fileValidation, localFileUpload } from "../../common/utils/index.js";
import { validation } from "../../middleware/validation.middleware.js";
import * as validate from './message.validation.js'
import { authentication, bearerAuth } from "../../middleware/authentication.middleware.js";

const router = Router()
const messageFolder = 'messages'

router.get('/',
    authentication(),
    validation(validate.allMessages),
    async(req, res, next)=>{
        const data = await getAllMessages(req.query, req.user)
        return successResponse({res, data})
    }
)
router.delete('/:messageId',
    authentication(),
    validation(validate.deleteMessage),
    async(req, res, next)=>{
        
        const data = await createMessage(req.validate.params,req.user)
        return successResponse({res,status:201, data})
    }
)
router.get('/:messageId',
    authentication(),
    validation(validate.deleteMessage),
    async(req, res, next)=>{
        
        const data = await createMessage(req.validate.params,req.user)
        return successResponse({res,status:201, data})
    }
)
router.post('/',
    async(req,res,next)=>{
        if(req.headers['Authorization']){
            await bearerAuth({req})
        }
        next()
    },
    uploadMiddleware({
        isRequired:false,
        multerMiddleware: localFileUpload().array('attachments', 3),
        customPath: messageFolder,
        validation: fileValidation.image
    }),
    validation(validate.createMessage),
    async(req, res, next)=>{
        
        const data = await createMessage(req.body,req.files,req.user)
        return successResponse({res,status:201, data})
    }
)

export default router
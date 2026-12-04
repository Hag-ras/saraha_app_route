import { Router } from "express";
import { successResponse } from "../../common/utils/succuess.response.js";
import { createMessage } from "./message.service.js";
import { uploadMiddleware } from "../../middleware/multer.middleware.js";
import { fileValidation, localFileUpload } from "../../common/utils/index.js";

const router = Router()
const messageFolder = 'messages'

router.post('/',
    uploadMiddleware({
        isRequired:false,
        multerMiddleware: localFileUpload().array('attachments', 3),
        customPath: messageFolder,
        validation: fileValidation.image
    }),
    async(req, res, next)=>{
        const data = await createMessage(req.body,req.files)
        return successResponse({res,status:201, data})
    }
)

export default router
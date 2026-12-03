import { Router } from "express";
import { fileValidation, localFileUpload, successResponse } from "../../common/utils/index.js";
import { profile, rotate, update } from "./user.service.js";
import { authentication, authorization } from "../../middleware/authentication.middleware.js";
import { tokenTypeEnum } from "../../common/enum/token.enum.js";
import { uploadMiddleware } from "../../middleware/multer.middleware.js";
import { RoleEnum } from "../../common/enum/user.enum.js";

const router = Router()
// noon.com/
router.post('/profile-image',
    authentication(),
    uploadMiddleware({
        multerMiddleware: localFileUpload().single('attachment'),
        customPath: 'profile',
        validation: fileValidation.image
    }),
     async(req, res, next)=>{
    req.user.picture = [req.file.finalPath]
    await req.user.save()
    return successResponse({res,data:{user: req.user}})
})
router.get('/',authentication(), async(req, res, next)=>{
    const data = await profile(req.account)
    return successResponse({res,data})
})

router.patch('/:id', authentication(),authorization(RoleEnum.USER), async(req, res, next)=>{
    const data = await update(req.params, req.body)
    return successResponse({res,data})
})

router.post('/rotate-token', authentication(tokenTypeEnum.REFRESH), async(req, res, next)=>{
    const data = await rotate(req.payload, req.account,`${req.protocol}://${req.host}`)
    return successResponse({res,data})
})

export default router
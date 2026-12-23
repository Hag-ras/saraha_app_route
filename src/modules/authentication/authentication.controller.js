import {Router} from 'express'
import { signup, login, signupWithGmail, logout, confirmEmail, resendConfirmEmail, requestForgotPasswordCode, resetForgotPassword, verifyForgotPasswordCode } from './authentication.service.js'
import { generateLimiter, successResponse } from '../../common/utils/index.js'
import { del } from '../../common/services/index.js'
import * as validators from './authentication.validation.js'
import { validation } from '../../middleware/validation.middleware.js'
import { authentication } from '../../middleware/authentication.middleware.js'

const router = Router({caseSensitive:true, strict:true})
router.post('/signup',validation(validators.signup), async (req, res, next)=>{

    const data = await signup(req.validate.body)
    return successResponse({res,status:201,message:"account created successfully!",data})
})

router.patch('/confirm-email',validation(validators.confirmEmail), async (req, res, next)=>{

    const data = await confirmEmail(req.body)
    return successResponse({res,status:200,message:"account confirmed successfully!",data})
})
router.patch('/resend-confirm-email',validation(validators.resendConfirmEmail), async (req, res, next)=>{

    const data = await resendConfirmEmail(req.validate.body)
    return successResponse({res,status:200,message:"Confirm-email code sent successfully!",data})
})
router.post('/request-forgot-password-code',validation(validators.requestForgotPassword), async (req, res, next)=>{

    const data = await requestForgotPasswordCode(req.validate.body)
    return successResponse({res,status:201,message:"Forgot-password code sent successfully!",data})
})
router.post('/verify-forgot-password-code',validation(validators.confirmEmail), async (req, res, next)=>{

    const data = await verifyForgotPasswordCode(req.body)
    return successResponse({res,status:200,message:"Forgot-password code verified successfully!",data})
})

router.patch('/reset-forgot-password',validation(validators.resetForgotPassword), async (req, res, next)=>{

    const data = await resetForgotPassword(req.validate.body)
    return successResponse({res,status:201,message:"Password reset successfully!",data})
})
router.post('/signup-with-gmail', async (req, res, next)=>{
    const {status,data} = await signupWithGmail(req.body,`${req.protocol}://${req.host}` )
    return successResponse({res,status,message:"account created successfully!",data})
})

const loginLimiter = generateLimiter({limit:5, ttl:5, skipSuccessfulRequests:true})
router.post('/login',loginLimiter,validation(validators.login), async(req, res, next)=>{
    const data = await login(req.validate.body,`${req.protocol}://${req.host}`)
    await del({key:req.rateLimit.key})

    return res.status(200).json({message: "Done", data})
})
router.post('/logout',authentication(), async(req, res, next)=>{
    const data = await logout(req.payload, req.user, req.body)

    return res.status(200).json({message: "Done", data})
})

export default router
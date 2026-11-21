import { email, z} from 'zod'
import { generalValidationFeilds } from '../../common/utils/validation.js'

export const loginSchema = (lang) => z.object({
    email: generalValidationFeilds.email(lang),
    password: generalValidationFeilds.password(lang)
})

export const login = (lang) => z.object({
    body: loginSchema(lang),
    query: z.strictObject({
        lang: z.enum(['ar','en']).default("ar"),
    })
})
export const confirmEmail = (lang) => z.object({
    body: z.strictObject({
        email: generalValidationFeilds.email(lang),
        otp: generalValidationFeilds.otp(lang)
    })
})
export const resendConfirmEmail = (lang) => z.object({
    body: z.strictObject({
        email: generalValidationFeilds.email(lang)
    })
})
export const requestForgotPassword = (lang) => z.object({
    body: z.strictObject({
        email: generalValidationFeilds.email(lang)
    })
})
export const resetForgotPassword = (lang) => z.object({
    body: z.strictObject({
        email: generalValidationFeilds.email(lang),
        otp: generalValidationFeilds.otp(lang),
        password: generalValidationFeilds.password(lang),
        confirmPassword: generalValidationFeilds.password(lang)
    }).superRefine((data,ctx)=>{
    generalValidationFeilds.matchField({original:"password",copy:"confirmPassword",data,ctx,lang})
})
})

export const signup = (lang)=>{
    return z.object({
    body:loginSchema(lang).extend({
        name:generalValidationFeilds.name(lang),
        phone:generalValidationFeilds.phone(lang),
        confirmPassword: generalValidationFeilds.password(lang),
        // gender:z.union([z.literal(GenderEnum.MALE),z.literal(GenderEnum.FEMALE)])
        gender: generalValidationFeilds.gender(lang)
}).superRefine((data,ctx)=>{
    generalValidationFeilds.matchField({original:"password",copy:"confirmPassword",data,ctx,lang})
})
})
}



// refine(data=> data.password === data.confirmPassword,{
//     message:"Password mismatch"
// })
import { z } from 'zod'
import { GenderEnum, languageEnum } from '../enum/user.enum.js'
import mongoose from 'mongoose'

const validationMessages = {
    102: {
        ar: 'يرجى إدخال بريد إلكتروني صالح',
        en: 'Please enter a valid email address.'
    },
    103: {
        ar: 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل',
        en: 'Password must be at least 8 characters long.'
    },
    104: {
        ar: 'يجب ألا تتجاوز كلمة المرور 16 حرفًا',
        en: 'Password must be no more than 16 characters long.'
    },
    105: {
        ar: 'يجب أن تكون هذه القيمة نصًا',
        en: 'This value must be text.'
    },
    106: {
        ar: 'يرجى إدخال رقم هاتف صالح بصيغة دولية',
        en: 'Please enter a valid phone number in international format.'
    },
    107: {
        ar: 'يرجى اختيار النوع من الخيارات المتاحة',
        en: 'Please select a valid gender.'
    },
    108: {
        ar: 'كلمة المرور وتأكيدها غير متطابقين',
        en: 'Password and confirmation do not match.'
    }
}

const getValidationMessage = (lang, code)=>{
    return lang == languageEnum.AR?
        validationMessages[code].ar : validationMessages[code].en
}


const matchField = ({original, copy, data, ctx,lang})=>{
    if(data[original] != data[copy]){
        ctx.addIssue({
            code:"custom",
            path:[copy],
            message: getValidationMessage(lang, 108)
        })
    }
}

export const generalValidationFeilds = {
    email: (lang) => z.email({ message: getValidationMessage(lang, 102) }),
    otp:(lang) => z.string().regex(/^\d{6}$/,{error:"Invalid code"}),
    password: (lang) => z.string({ message: getValidationMessage(lang, 105) })
        .min(8, { message: getValidationMessage(lang, 103) })
        .max(16, { message: getValidationMessage(lang, 104) }),
    name: (lang) => z.string({ message: getValidationMessage(lang, 105) }),
    phone: (lang) => z.e164({ message: getValidationMessage(lang, 106) }),
    gender: (lang) => z.enum(GenderEnum, { message: getValidationMessage(lang, 107) }),
    id: (lang )=> z.string().refine((id)=> mongoose.Types.ObjectId.isValid(id),{message: "Invalid format!"}),
    content: (lang )=> z.string().min(2).max(50000),
    file: (lang)=> z.strictObject({
            fieldname: z.string(),
            originalname: z.string(),
            encoding: z.string(),
            mimetype: z.string(),
            buffer: z.instanceof(Buffer),
            size: z.number(),
            ext: z.string(),
            path: z.string()

    }),
    matchField,
}
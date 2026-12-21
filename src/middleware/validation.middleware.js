import { languageEnum } from "../common/enum/user.enum.js"
import { BadRequestException } from "../common/exceptions/error.exception.js"

export const validation = (schema)=>{
    return (req,res,next)=>{

    const requestedLanguage = req.query?.lang ?? req.headers['accept-language'] ?? 'en'
    const language = String(requestedLanguage).split(',')[0].split('-')[0].toLowerCase()
    const lang = language === 'ar' ? languageEnum.AR : languageEnum.EN
    const validationResult = schema(lang).safeParse({
        body:req.body,
        query:req.query,
        params:req.params,
        files:req.files,
        file:req.file
    })
        
        if(!validationResult.success){
            throw BadRequestException({message:"Validation Error", extra:validationResult.error.issues})
        }
    req.validate = validationResult.data
    next()
    }
}
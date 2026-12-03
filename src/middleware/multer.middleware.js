import { BadRequestException } from '../common/exceptions/error.exception.js'
import { processMulterUpload } from '../common/utils/multer/index.js'

export const uploadMiddleware = ({isRequired = true, multerMiddleware, customPath = 'general', validation = []} = {})=>{
    return (req, res, next)=>{
        multerMiddleware(req, res, async(error)=>{
            if(error){
                return next(new Error(error.message, {cause:{status:400}}))
            }

            try {
                const hasFiles = req.file || Object.keys(req.files ?? {}).length
                if(isRequired && !hasFiles){
                    BadRequestException({message:'File is required'})
                }

                await processMulterUpload({req, customPath, validation})
                next()
            } catch (error) {
                next(error)
            }
        })
    }
}

import { tokenTypeEnum } from "../common/enum/token.enum.js"
import { ForbiddenException, UnauthorizedException } from "../common/exceptions/error.exception.js"
import { authBasic, decodeToken } from "../common/security/token.security.js"

export const authentication = (tokenType= tokenTypeEnum.ACCESS)=>{
    return async(req,res,next)=>{
        const {authorization} = req.headers
        if(!authorization) throw UnauthorizedException({message:'Unauthorized user'})

        const [key, credential] = authorization.split(' ')
        console.log('key andd credintals', key,credential);
        
        switch (key) {
            case "Basic":
                const [email, password] = Buffer.from(credential, 'base64').toString().split(':')
                req.user = await authBasic({email, password})
                break;
            case "Bearer":
                const {user, payload} = await decodeToken({authorization:credential, tokenType})
                req.user = user
                req.payload = payload
                console.log("user and payload:",{user , payload});
                
                break;
            default:
                throw new Error("invalid auth schema",{cause:{status:400}})
        }
        next()
}   
} 

export const authorization = (accessRole)=>{
    return async(req,res,next)=>{
        if(req.user.role < accessRole){
            throw ForbiddenException('forbidden user')
        }
        next()
    }
}
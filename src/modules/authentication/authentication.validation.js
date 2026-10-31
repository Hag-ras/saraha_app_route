import { z} from 'zod'

export const login = z.object({
    email:z.email(),
    password: z.string().min(8).max(16)
}).catchall(z.number())

export const signup = login.extend({
    name:z.string(),
    phone:z.e164(),
    confirmPassword: z.string().min(8).max(16)
}).superRefine((data,ctx)=>{
    if(data.password!== data.confirmPassword){
        ctx.addIssue({
            code:"custom",
            path:['confirmPassword'],
            message:"Password mismatch"
        })
    }
})



// refine(data=> data.password === data.confirmPassword,{
//     message:"Password mismatch"
// })
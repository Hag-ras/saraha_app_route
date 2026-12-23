import { decryption, encryption } from './common/security/encryption.security.js'

import {bootStrapDB} from './DB/connection.db.js'
import { globalErrorHandling } from './middleware/index.js'
import { authenticationController, messageController, userController} from './modules/index.js'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { generateLimiter } from './common/utils/index.js'
import morgan from 'morgan'
const app = express()

app.set('trust proxy', true)
const limiter = generateLimiter({limit:10})
app.use(helmet(),cors(),morgan("common"), limiter, express.json())
app.use('/assets', express.static('./assets'))

await bootStrapDB(app)

// client.set("name", "Ahmed", {expiration:{type:'EX',value:22}})
// client.set("name", "Ahmed", {EX:25})


// await set({key:"userName",value:"Mohamed", ttl:50})
// await set({key:"userGender",value:{type:"male"}})

// await del({key:await keys({prefix:'user'}) })




app.use("/auth",authenticationController)
app.use('/message',messageController)
app.use('/user',userController)

app.get('/', (req, res) => res.send('Hello World!'))


app.use((req,res,next)=>{
    return res.status(404).json({message: "Not Found!"})
})

app.use(globalErrorHandling)

const cipher = await encryption("Hello")
const text  = await decryption(cipher)


// await sendEmail({subject:'Test',
//     to:'mohamedhagras14@gmail.com',
//     html:`<h1>Hi Hagras</h1>`,
//     attachments:[{
//         filename:'test.jpg',
//         contentType:'image/jpeg',
//         path:`${resolve('./test.jpg')}`
//     },{
//         filename:'test.txt',
//         contentType:'txt/plain',
//         content:`lol lol lol `
//     }

// ]
// })
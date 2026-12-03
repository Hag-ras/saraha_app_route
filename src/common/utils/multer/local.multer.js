import multer from 'multer'
import { randomUUID } from 'node:crypto'
import {writeFile, mkdir, unlink} from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileTypeFromBuffer } from 'file-type'
import { BadRequestException } from '../../exceptions/error.exception.js'

export const  fileValidation ={
    image: ['image/jpeg', 'image/png', 'image/gif'],
    files: ['application/pdf', 'application/json']
}

export const localFileUpload = ({maxFileSize = 5, validation=[]}={})=>{
    // const storage = multer.diskStorage({
    //         destination:function(req, file, cb){
    //         cb(null, './assets')
    //     },
    //     filename: function(req, file, cb){
    //         console.log(file);
            
    //         cb(null, randomUUID() + file.originalname)
    //     }
        
    // })

    const storage = multer.memoryStorage()

    function filterFiles(req, file, cb){
        if(validation.includes(fileValidation)){
            cb(null,true)
        }
        else{
            cb(new Error('Invalid Format!', {cause:{status:400}}),false)
        }
    }
    return multer({filterFiles, storage, limits:{fileSize: maxFileSize*1024*1024}})
}


export const processFile = async({file, validation=[]}={})=>{

    const result = await fileTypeFromBuffer(file.buffer)

    if(!result || !validation.includes(result.mime)){
        throw BadRequestException({message: `Invalid file format: ${file.originalname}`})
    }

    file.ext = result.ext
    return file
}

export const processFiles = async({files=[], validation=[], customPath='general'}={})=>{
    // Phase 1: validate every file before writing anything
    for (const file of files) {
        await processFile({file, validation})
    }

    // Phase 2: write to disk, rolling back on failure
    await mkdir(resolve(`./assets/${customPath}`), {recursive:true})
    const written = []
    try {
        for (const file of files) {
            const finalPath = `assets/${customPath}/${randomUUID()}.${file.ext}`
            await writeFile(resolve(`./${finalPath}`), file.buffer)
            written.push(finalPath)
            file.finalPath = finalPath
        }
    } catch (error) {
        await Promise.allSettled(written.map(path => unlink(resolve(`./${path}`))))
        throw error
    }

    return files
}


export const processMulterUpload = async({req, validation=[], customPath='general'}={})=>{
    // .single() fills req.file, .array()/.any() give an array, .fields() gives an object of arrays
    const files = req.file ? [req.file] : Object.values(req.files ?? {}).flat()

    // all files go through processFiles together, so one invalid file means nothing is saved
    if(files.length){
        await processFiles({files, validation, customPath})
    }
}


// export const processFile =({validation=[]}={})=>{
//     return async(req, res, next)=>{
//         const filePath = resolve(`./${req.file.path}`)
//         console.log({f: req.file, filePath});
        
//         const fileBuffer = await readFile(filePath)
//         console.log(fileBuffer);

//         const result = await fileTypeFromBuffer(fileBuffer)
//         console.log(result);
        
//         if(!result || !validation.includes(result.mime)){
//             await unlink(filePath)
//             next(new Error(`Invalid File Format!`, {cause:{status:400}}))
//         }
        

//         next()
//     }
// }
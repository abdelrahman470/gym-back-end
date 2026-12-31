import multer from "multer"

export const multer_local = ( costume_types )=>{
    
    const storage = multer.memoryStorage()
    
    function fileFilter (req, file, cb) {
        if(!costume_types.includes(file.mimetype)){
            return cb(new Error("inValid file type"))
        }
        cb(null,true)
    }

    const upload = multer({ fileFilter,storage })
    return upload
}


export default multer_local

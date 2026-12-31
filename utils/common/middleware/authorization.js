import { AppError } from "./errorHandling.js"


export const authorization = (roles)=>{
    return (req,res,next)=>{
        if (!roles.includes(req.role)) {
            throw new AppError("unAuthorized",401)
        }
        next()
    }
}

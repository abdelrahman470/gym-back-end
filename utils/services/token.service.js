import jwt from "jsonwebtoken"
import mongoose from "mongoose";



export const GenerateToken = ({payload,secretOrPrivateKey,options={}})=>{
    return jwt.sign(payload,secretOrPrivateKey,options)
}

export const VerfiyToken = (
    {
    token,
    secretOrPublicKey,
    options={}
})=>{
    return jwt.verify(token,secretOrPublicKey,options) 
}
import userModel from "../models/user.model.js"
import { AppError } from "../utils/common/middleware/errorHandling.js"
import { block_password_key, del, get, Incr, keys, max_pass_key, otp_key, revoked_id_token, revoked_token, setValue } from "../utils/common/redis/redis.service.js"
import bcyrpt from "bcrypt"
import { randomUUID } from "node:crypto";
import { GenerateToken, VerfiyToken } from "../utils/services/token.service.js";
import { genderEnum, roleEnum } from "../utils/common/enums/enum.js";
import { sendEmailOtp } from "../utils/email/sendEmailOtp.js";

const strongPasswordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

export  let register =async (req,res)=>{

    const {firstName,lastName,email ,password  ,phone , gender} = req.body

    if(!firstName){ throw new AppError("firstName required", 400); }
    if(!lastName){ throw new AppError("lastName required", 400); }
    if (!Object.values(genderEnum).includes(gender)) { throw new AppError("Invalid gender", 400); }
    if(!email){ throw new AppError("email required", 400); }
    if(!password  ){ throw new AppError("password required", 400); }
    if(!phone  ){ throw new AppError("phone required", 400); }
    if (!strongPasswordRegex.test(password)) {
            throw new AppError(
                "Password must contain at least 8 characters, uppercase, lowercase, number, and special character."
            );
    }



    if (await userModel.findOne({email})) {
        throw new AppError("Email already Exists",409)
    }
    
    const client = await userModel.create({
        firstName , lastName , email , password  , phone , gender
    })

    return res.status(201).json({message:"Created",data:{client}})

}

export  let signIn = async (req, res, next) => {
        const {email,password} = req.body

        if(!email){ throw new AppError("email required", 400); }
        if(!password  ){ throw new AppError("password required", 400); }
        
        const user = await userModel.findOne({
            email,isActive:true
        })    
        if (!user) {
            throw new AppError("Invalid Password or Email",401)
        }

        const block_password = await get(block_password_key({email}))
        if (block_password !== null) {
            throw new AppError("Blocked try again after 5 minutes")
        }

        if ( !await bcyrpt.compare(password,user.password  ) )  {
            const max_tries_password =await Incr(max_pass_key({email}))
            console.log(max_tries_password);
            
            if (Number(max_tries_password) >= 5) {
                await setValue({key:block_password_key({email}),value:1,ttl:5*60})
                throw new AppError("you have exceeded the maximum number of tries")                
            }
            throw new AppError("inValid Password",409)
        }

        const jwtid =  randomUUID()

        const access_token = GenerateToken({
            payload:{id:user._id ,email,role:user.role},
            secretOrPrivateKey:user.role == roleEnum.client ? process.env.ACCESS_TOKEN_KEY_USER : process.env.ACCESS_TOKEN_KEY_ADMIN,
            options:{
                expiresIn:"1d",
                jwtid
            }
        })

        const refresh_token = GenerateToken({
            payload:{id:user._id ,email,role:user.role},
            secretOrPrivateKey:user.role == roleEnum.client ? process.env.REFRESH_TOKEN_KEY_USER : process.env.REFRESH_TOKEN_KEY_ADMIN,
            options:{
                expiresIn:"1day",
                jwtid
            }
        })

        
        return res.status(200).json({message:"Login Successfully",data:{access_token,refresh_token}})

}

export let  refreshToken = async (req,res)=>{
        const {authorization} = req.headers

        if (!authorization) {
            throw new AppError("Token Not Found",401)
        }
        const [prefix,token] = authorization.split(" ")
            
        if (!token) {
            throw new AppError("token Not Found",401)
        }
        
        let ACCESS_TOKEN_KEY  = ""
        let REFRESH_TOKEN_KEY = ""
        
        if (prefix == process.env.PREFIX_USER) {            
            ACCESS_TOKEN_KEY = process.env.ACCESS_TOKEN_KEY_USER
            REFRESH_TOKEN_KEY = process.env.REFRESH_TOKEN_KEY_USER
        } else if (prefix == process.env.PREFIX_ADMIN) {
            ACCESS_TOKEN_KEY = process.env.ACCESS_TOKEN_KEY_ADMIN
            REFRESH_TOKEN_KEY = process.env.REFRESH_TOKEN_KEY_ADMIN
        }else {
            throw new AppError("inValid Prefix")
        }



        const decoded  = VerfiyToken ({token,secretOrPublicKey:REFRESH_TOKEN_KEY})
        if (!decoded?.id) {
            throw new AppError("inValid token payload")
        }
        
        const user =  await  userModel.findOne({ _id:decoded.id , isActive:true })
        if (!user) {
            throw new AppError("User Not Found or Account is deactivated",409)
        }
        
        
           if (user?.changeCredential && user?.changeCredential.getTime() > decoded.iat * 1000) {
                    throw new AppError("inValid Token")
            }

            let revoked_token_value = await get(revoked_token({userId:user._id,jti:decoded.jti}))
            if (revoked_token_value) {
                throw new AppError("Invalid Token")
            }
        const jwtid  = randomUUID()
        const tokenKeys = {
            [roleEnum.client]: {
                access: process.env.ACCESS_TOKEN_KEY_USER,
                refresh: process.env.REFRESH_TOKEN_KEY_USER
            },
            [roleEnum.coach]: {
                access: process.env.ACCESS_TOKEN_KEY_ADMIN,
                refresh: process.env.REFRESH_TOKEN_KEY_ADMIN
            }
        }

        const keys = tokenKeys[user.role]
        if (!keys) throw new AppError("Invalid Role", 403)

        const access_token = GenerateToken({
            payload: { email:user.email, id: user._id ,role:user.role},
            secretOrPrivateKey: keys.access,
            options: { expiresIn: "1d", jwtid }
        })

        return res.status(200).json({message : "Done" , data: {access_token} })
}

export let forgotPassword = async (req,res)=>{

        const { email }  = req.body

        if(!email){ throw new AppError("email required", 400); }

        const userExist = await userModel.findOne(
            { email , isActive:true}
        )
  
        if (!userExist) {
            throw new AppError("user Not Found",409)
        }

        await sendEmailOtp({email})

        return res.status(200).json({message : "Otp sent" })
   
}
    
export let resetPassword = async (req,res)=>{

        const {email,code,nPassword}  = req.body

        if(!email){ throw new AppError("email required", 400); }
        if (!strongPasswordRegex.test(nPassword)) {
            throw new AppError(
                "Password must contain at least 8 characters, uppercase, lowercase, number, and special character."
            );
        }
        if (!code) {
            throw new AppError("otp is required",400)
        }


        if(!await userModel.findOne({email})) {throw new AppError("user Not Found")}
        const otpValue = await get( await otp_key({email}))
        if (!otpValue) {
            throw new AppError("Otp Expired")
        }


        if (!await bcyrpt.compare(  `${code}`,otpValue  )) {
            throw new AppError("inValid Otp")
        }



        const member = await userModel.findOneAndUpdate(
            { email , isActive : true } ,
            {
                password :await bcyrpt.hash (   nPassword , Number(process.env.SALTROUNDS) ) ,
                changeCredential : new Date()
            },
            {new:true}
        )

        if (!member) {
            throw new AppError("user Not Found or Account is deactivated",409)
        }

        await del(await otp_key({email}))

        return res.status(200).json({message:"password changed successfully"})
}

export let resendOtp = async  (req, res, next)=>{
        const {email}   = req.body

        if (!email) {
            throw new AppError("email is required",400)
        }

        const user = await userModel.findOne(
            {email}
        )

        if (!user) {
            throw new AppError("user Not Exist",409)
        }

        await sendEmailOtp({email})

        return res.status(200).json({message:"Otp Sent"})

}

export let logOut = async (req,res)=>{ 


    const {flag} = req.query

        if (flag === "All") {
            req.user.changeCredential=new Date() 
            await req.user.save()
            const revoked_tokens = await keys( revoked_id_token( {userId: req.decoded.id } ) )
            if (revoked_tokens && revoked_tokens.length >0) {
                await Promise.all(revoked_tokens.map(key => del(key)))
            }
        }else{
            await setValue({
                key:revoked_token({userId:req.decoded.id , jti:req.decoded.jti }),
                value:`${req.decoded.jti}`,
                ttl: req.decoded.exp - Math.floor(Date.now()/1000)
            })
        }
        await req.user.save()

        return res.status(200).json({message:"Log Out successfully"})
}
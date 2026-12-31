import jwt from "jsonwebtoken";
import { AppError } from "./errorHandling.js";
import userModel from "../../../models/user.model.js";
import { get, revoked_id_token, revoked_token } from "../redis/redis.service.js";




export const authentication = async (req, res, next) => {
  const { authorization } = req.headers;

  if (!authorization) {
    throw new AppError("Token Not Found");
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


  
   

  
  const decoded =await jwt.verify( token , ACCESS_TOKEN_KEY );
  
  if (!decoded || !decoded?.id) {
    throw new AppError("inValid Token");
  }

  
  const user = await userModel.findOne( {email: decoded.email},{password:0} );

  
  
  if (!user) {
    throw new AppError("User Not Found", 409 );
  }

   if (user?.changeCredential && user?.changeCredential.getTime() > decoded.iat * 1000) {
        throw new AppError("inValid Token")
  }

   let revoked_token_value = await get(revoked_token({userId:user._id,jti:decoded.jti}))
   if (revoked_token_value) {
    throw new AppError("Invalid Token")
   }

  
  req.user= user
  req.decoded = decoded
  req.role = user.role;
  req.email = user.email
  req.userId = user._id
  next();
};

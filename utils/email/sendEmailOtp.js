

import { generateOtp, sendEmail } from "./sendEmail.js";
import { emailTemplateOtp } from "./email.TemplateOtp.js";
import { block_otp_key, get, Incr, max_otp_key, otp_key, setValue, ttl } from "../common/redis/redis.service.js";
import bcrypt from "bcrypt"
import { AppError } from "../common/middleware/errorHandling.js";


export const sendEmailOtp =async (
    {email}
)=>{


        const is_Blocked = await get(await block_otp_key({email}))
        if (is_Blocked !== null) {
            throw new AppError(`Blocked try again after 3 minutes`)
        }
    
        const TTlValue = await ttl(await otp_key({email}))
        if ( Number(TTlValue) > 0 && TTlValue !== undefined) {
            throw new AppError(`Can't send otp after ${TTlValue} seconds`);
        }
    
        const max_tries  = await get(max_otp_key({email}))
        if (Number(max_tries) >=3 ) {
            await setValue({key:block_otp_key({email}),value:1,ttl:3*60})
            throw new AppError("you have exceeded the maximum number of tries")
        }
    
    
        const otp  = await generateOtp()

        await sendEmail({mailOptions:{to:email,html:emailTemplateOtp(otp),subject:"Welcome in Out Platform"}  })
    
    
        await setValue({key:otp_key({email}),value:await bcrypt.hash(`${otp}`,Number(process.env.SALTROUNDS)),ttl:10*60})
        await Incr(max_otp_key({email}))


}
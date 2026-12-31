import { Router } from "express"
import * as AS from "../controller/auth.js";
import { authentication } from "../utils/common/middleware/authentication.js";

const authRouter = Router()


authRouter.post("/register",
    AS.register) //done

authRouter.post("/login",
    AS.signIn) //done


authRouter.post("/refresh-token",
    AS.refreshToken
) //done

authRouter.post("/forgot-password",
    AS.forgotPassword
) //done

authRouter.patch("/reset-password",
    AS.resetPassword
) //done

authRouter.post("/resendOtp", 
    AS.resendOtp
) //done


authRouter.post("/logout",
    authentication,
    AS.logOut
) //done



export default authRouter;
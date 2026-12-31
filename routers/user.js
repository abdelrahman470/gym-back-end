import { Router } from "express"
import { authentication } from "../utils/common/middleware/authentication.js"
import { authorization } from "../utils/common/middleware/authorization.js"
import { multer_enum, roleEnum } from "../utils/common/enums/enum.js"
import * as US from "../controller/user.js"
import multer_local from "../utils/common/middleware/multer.cloud.js"


const userRouter = Router()


userRouter.use("/",authentication)



userRouter.post("/onboarding",
    authorization([roleEnum.client]),
    multer_local([...multer_enum.image]).single("image"),
    US.onboarding
) //done

userRouter.patch("/update-password",
    authorization([roleEnum.coach,roleEnum.client]),
    US.updatePassword
) //done

userRouter.get("/me",
    authorization([roleEnum.client]),
    US.getUser
) //done

userRouter.patch("/me",
    authorization([roleEnum.client]),
    US.updateUser
) //done

userRouter.get("/:id",
    authorization([roleEnum.coach]),
    US.getUserById
) // DONE


export default userRouter
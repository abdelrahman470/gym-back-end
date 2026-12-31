import { Router } from "express";

import * as SS from "../controller/Subscription.js"
import { authentication } from "../utils/common/middleware/authentication.js";
import { authorization } from "../utils/common/middleware/authorization.js";
import { roleEnum } from "../utils/common/enums/enum.js";

const SubscriptionRouter = Router()

SubscriptionRouter.get("/me",
    authentication,
    authorization([roleEnum.client]),
    SS.getAllMySubs
)

SubscriptionRouter.get("/coach",
    authentication,
    authorization([roleEnum.coach]),
    SS.getAllSubsByCoach
)

SubscriptionRouter.get("/:id",
    authentication,
    SS.getMySubById
)




export default SubscriptionRouter
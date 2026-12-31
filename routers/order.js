import { Router } from "express";
import * as OS from "../controller/order.js"
import { authentication } from "../utils/common/middleware/authentication.js";
import { authorization } from "../utils/common/middleware/authorization.js";
import { roleEnum } from "../utils/common/enums/enum.js";




const OrderRouter = Router()


OrderRouter.post("/",
    authentication,
    authorization([roleEnum.client]),
    OS.createOrder
) //done 


OrderRouter.get("/me",
    authentication,
    authorization([roleEnum.client]),
    OS.getMyOrder
) //done

OrderRouter.get("/coach",
    authentication,
    authorization([roleEnum.coach]),
    OS.getAllOrders
)  //done

OrderRouter.get("/:id",
    authentication,
    authorization([roleEnum.client]),
    OS.getMyOrderById
) //done



export default OrderRouter
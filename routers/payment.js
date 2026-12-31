import { Router } from "express";
import { authentication } from "../utils/common/middleware/authentication.js";
import { createPayment, getMyPayments, getPaymentById, paymobWebhook } from "../controller/payment.js";
import { roleEnum } from "../utils/common/enums/enum.js";
import { authorization } from "../utils/common/middleware/authorization.js";




const paymentRouter = Router()


paymentRouter.post("/checkout",authentication,authorization([roleEnum.client]), createPayment)
paymentRouter.post("/webhook", paymobWebhook)
paymentRouter.get("/me",authentication, getMyPayments)
paymentRouter.get("/:id",authentication, getPaymentById)




export default paymentRouter
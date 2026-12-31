import express from "express"
import cors from 'cors';
import dotenv from "dotenv";
import mongoose from "mongoose";
import planRoutes from "./routers/planRouter.js"
import exercisesRoutes from "./routers/exercisesRouter.js"
import packageRoutes from "./routers/packageRouter.js"
import authRouter from "./routers/auth.js";
import { redisConnection } from "./utils/common/redis/redisDb.js";
import userRouter from "./routers/user.js";
import NutritionPlanRouter from "./routers/NutritionPlan.js";
import OrderRouter from "./routers/order.js";
import SubscriptionRouter from "./routers/Subscription.js";
import paymentRouter from "./routers/payment.js";


dotenv.config()


const app = express()
const port = +process.env.PORT


app.use(cors())
app.use(express.json())


await mongoose.connect(process.env.DBURLLOCAL,{serverSelectionTimeoutMS:5000}).
then(()=>{
    console.log(`DB Connection ${process.env.DBURLLOCAL}`);
}).catch((error)=>{
    console.log(`Failed to connect DB`,error);
})
// redis connect
await redisConnection()


app.listen(port,()=>{
    console.log(`server is running at port ${port}`);
})

// routes 
app.use("/api/auth",authRouter) //done
app.use("/api/users",userRouter) //done
app.use("/api/NutritionPlans",NutritionPlanRouter) //done
app.use("/api/Orders",OrderRouter) //done
app.use("/api/Subscriptions",SubscriptionRouter) //done
app.use("/api/payments",paymentRouter)  //done
// plans & exercises end-points
app.use("/api/plans", planRoutes) ; //done
app.use("/api/exercises",exercisesRoutes)  //done
app.use("/api/packages", packageRoutes) //done


app.get("/",(req,res,next)=>{
    return res.json({message:"Welcome in Our Server....🤞🤞🤞"})
})



app.use("{/*demo}",(req,res,next)=>{
    throw new Error(`404 this url ${req.originalUrl} not Found `,{cause:404})
})


app.use((err,req,res,next)=>{
    const statusCode = err.cause || 500
    return res.status(statusCode).json({message:err.message,stack:err.stack}) 
})


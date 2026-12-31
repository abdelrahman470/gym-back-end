import { Types } from "mongoose"
import subscriptionModel from "../models/subscription.model.js"
import { AppError } from "../utils/common/middleware/errorHandling.js"









export let getMySubById = async(req,res)=>{

    const {id}=req.params


    if (!Types.ObjectId.isValid(id)) {
        throw new AppError("Invalid Subscription ID", 400);
    }


    let Subscription = await subscriptionModel.findOne(
        { memberId:req.userId , _id:id },
        {packageId:0,orderId:0}
    )

    if (!Subscription) {
        throw new AppError("Subscription not found", 404);
    }


    return res.status(200).json({message:"Done",data:{Subscription}})

}

export let getAllSubsByCoach = async(req,res)=>{


    let Subscriptions= await subscriptionModel.find(
        { },
        {packageId:0,orderId:0}
    )



    return res.status(200).json({message:"Done",data:{Subscriptions}})

}

export let getAllMySubs = async(req,res)=>{


    let Subscriptions= await subscriptionModel.find(
        { memberId:req.userId},
        {packageId:0,orderId:0}
    )



    return res.status(200).json({message:"Done",data:{Subscriptions}})

}
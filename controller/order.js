import { Types } from "mongoose"
import { PlanStatusEnum } from "../utils/common/enums/enum.js"
import { AppError } from "../utils/common/middleware/errorHandling.js"
import OrderModel from "../models/order.model.js"
import { randomUUID } from "node:crypto";
import packageModel from "../models/package.model.js";




export let createOrder = async(req,res)=>{

    const {packageId} = req.body

    if (!Types.ObjectId.isValid(packageId)) {
        throw new AppError("Invalid package ID", 400);
    }

    const Package = await packageModel.findOne({ _id : new Types.ObjectId(packageId) })

    if (!Package) {
        throw new AppError("Package not found Or Not Published yet",409)
    }

    const order = await OrderModel.create({
        coachId:Package.coachId,
        packageId:new Types.ObjectId(packageId),
        memberId : req.userId ,
        amount: Package.price,
        merchantOrderId : randomUUID()
    })

    return res.status(201).json({message:"Order created successfully",data:{order}})
}

export let getMyOrder = async(req,res)=>{


    const orders = await OrderModel.find(
        { memberId : req.userId },
        {merchantOrderId:0,coachId:0},
    ).populate("packageId"," name price durationInDays")

    return res.status(200).json({message:"Done",data:{orders}})
}

export let getMyOrderById = async(req,res)=>{

    const {id} = req.params


    if (!Types.ObjectId.isValid(id)) {
        throw new AppError("Invalid package ID", 400);
    }


    const order = await OrderModel.findOne(
        { memberId : req.userId , _id:id },
        {merchantOrderId:0,coachId:0},
    ).populate("packageId","name price durationInDays")

    if (!order) {
        throw new AppError("Order Not Found",404)
    }

    return res.status(200).json({message:"Done",data:{order}})
}

export let getAllOrders = async(req,res)=>{

    const orders = await OrderModel.find(
        {coachId:req.userId},
        {merchantOrderId:0}
    ).populate("packageId").populate("memberId" , " firstName lastName email phone")


    return res.status(200).json({message:"Done",data:{orders}})
}
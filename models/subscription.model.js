import mongoose, { Types } from "mongoose";
import { SubscriptionStatusEnum } from "../utils/common/enums/enum.js";





const SubscriptionSchema = new mongoose.Schema({
    memberId: { type: Types.ObjectId, ref: "User" , required:true },
    packageId: { type: Types.ObjectId, ref: "Package" , required:true },
    orderId: { type: Types.ObjectId, ref: "Order" , required:true },
    durationInDays: Number,
    price: Number,
    start: Date,
    end: Date,


    status:{type:String,enum:Object.values(SubscriptionStatusEnum),default:SubscriptionStatusEnum.pending}


}, { timestamps: true })


const subscriptionModel = mongoose.models.Subscription || mongoose.model("Subscription", SubscriptionSchema)  

export default subscriptionModel;
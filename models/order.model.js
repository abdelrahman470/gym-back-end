import mongoose, { Types } from "mongoose";
import { OrderStatusEnum } from "../utils/common/enums/enum.js";




const OrderSchema = new mongoose.Schema({
  coachId : {
    type : Types.ObjectId ,
    ref :"User",
    required:true
  },
  packageId : {
    type : Types.ObjectId ,
    ref :"Package",
    required:true
  },
  memberId: {
    type : Types.ObjectId ,
    ref :"User",
    required:true
  },
  amount: Number,
  status: { type: String, enum: Object.values(OrderStatusEnum) ,default:OrderStatusEnum.pending },
  merchantOrderId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    }

},{    
    timestamps : true,
    toJSON : {virtuals : true},
    toObject : {virtuals : true},
    strictQuery: true,
    strict: true
})




const OrderModel = mongoose.models.Order || mongoose.model("Order", OrderSchema)  

export default OrderModel;


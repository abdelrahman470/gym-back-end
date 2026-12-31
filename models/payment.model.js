import mongoose, { Types } from "mongoose";
import { CurrencyEnum, PaymentStatusEnum } from "../utils/common/enums/enum.js";



const paymentSchema = new mongoose.Schema({

    orderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Order",
            required: true
    },
    memberId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
    },
  provider: { type: String, default: "paymob" },
  providerOrderId: {
        type: String,
        unique: true,
        sparse: true
    },
    providerIntentionId: {
    type: String,
    unique: true,
    sparse: true
},
  providerTransactionId: { type: String, unique: true, sparse: true }, // مهم جداً للـ idempotency
  amount: {type:Number,required:true},
  currency: { type: String ,enum:Object.values(CurrencyEnum), default: "EGP" },
  status: { type: String, enum: Object.values(PaymentStatusEnum), default: PaymentStatusEnum.pending },
  paidAt: Date,

    failureReason: String,
    // في الـ schema
    checkoutUrl: { type: String, select: false },
    expiresAt: Date,


},{
    timestamps : true,
    toJSON : {virtuals : true},
    toObject : {virtuals : true},
    strictQuery: true,
    strict: true
})


paymentSchema.index(
  { orderId: 1 },
  { unique: true, partialFilterExpression: { status: PaymentStatusEnum.pending } }
);




const PaymentModel = mongoose.models.Payment || mongoose.model("Payment", paymentSchema)  

export default PaymentModel;



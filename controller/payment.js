




import axios from "axios";
import { Types } from "mongoose";
import OrderModel from "../models/order.model.js";
import PaymentModel from "../models/payment.model.js";
import { CurrencyEnum, OrderStatusEnum, PaymentStatusEnum, SubscriptionStatusEnum } from "../utils/common/enums/enum.js";
import { AppError } from "../utils/common/middleware/errorHandling.js";
import crypto from "node:crypto";
import mongoose from "mongoose";
import subscriptionModel from "../models/subscription.model.js";
import packageModel from "../models/package.model.js";
import userModel from "../models/user.model.js";


const activateSubscription = async (order, session) => { 
  const existing = await subscriptionModel.findOne({ orderId: order._id }).session(session);
  if (existing) return existing;

  const packageData = await packageModel.findById(order.packageId).session(session);
  if (!packageData) throw new AppError("Package not found", 404);

  const now = new Date();
  const current = await subscriptionModel.findOne({
    memberId: order.memberId,
    status: SubscriptionStatusEnum.active,
    end: { $gt: now },
  })
    .sort({ end: -1 })
    .session(session);

  const start = current ? current.end : now;
  const end = new Date(start.getTime() + packageData.durationInDays * 24 * 60 * 60 * 1000);

  const [subscription] = await subscriptionModel.create(
    [{
      memberId: order.memberId,
      packageId: order.packageId,
      orderId: order._id,
      durationInDays: packageData.durationInDays,
      price: order.amount,
      start,
      end,
      status: SubscriptionStatusEnum.active,
    }],
    { session }
  );

  // تجديد: سيب الخطة والتقدم زي ما هم
  if (!current) {
    const result = await userModel.updateOne(
      { _id: order.memberId },
      {
        $set: {
          planId: packageData.planId,
          nutritionPlanId: packageData.nutritionPlanId,
          currentDayNumber: 1,
          isActive:true
        },
      },
      { session }
    );
    if (result.matchedCount === 0) throw new AppError("Member not found", 404);
  }

  return subscription;
};


const INTENTION_TTL_SECONDS = 60 * 60;

export const createPayment = async (req, res) => {
  const { orderId } = req.body;

  if (!Types.ObjectId.isValid(orderId)) {
    throw new AppError("Invalid Order ID", 400);
  }

  const order = await OrderModel.findOne({
    _id: orderId,
    memberId: req.userId,
    status: "pending",
  })
    .populate("memberId", "firstName lastName email phone")
    .populate("packageId", "name");

  if (!order) {
    throw new AppError("Order not found or unavailable", 404);
  }

  const member = order.memberId;
  if (!member?.firstName || !member.lastName || !member.email || !member.phone) {
    throw new AppError("Complete your profile before payment", 400);
  }

  // لو فيه محاولة pending لسه صالحة، رجّعها بدل ما تعمل واحدة جديدة
  const existing = await PaymentModel.findOne({
    orderId: order._id,
    status: PaymentStatusEnum.pending,
  }).select("+checkoutUrl");

  if (existing) {
    if (existing.expiresAt > new Date()) {
      if (!existing.checkoutUrl) {
        throw new AppError("Payment is being initialized, try again shortly", 409);
      }

      return res.status(200).json({
        message: "Payment already pending",
        data: { paymentId: existing._id, checkoutUrl: existing.checkoutUrl },
      });
    }

    // status في الـ filter عشان ما نكتبش فوق payment الـ webhook لسه محدثها
    await PaymentModel.updateOne(
      { _id: existing._id, status: PaymentStatusEnum.pending },
      { $set: { status: PaymentStatusEnum.failed, failureReason: "Expired" } }
    );
  }

  const amountCents = Math.round(order.amount * 100);

  let payment;
  try {
    payment = await PaymentModel.create({
      orderId: order._id,
      memberId: member._id,
      amount: order.amount,
      currency: CurrencyEnum.EGP,
      status: PaymentStatusEnum.pending,
      expiresAt: new Date(Date.now() + INTENTION_TTL_SECONDS * 1000),
    });
  } catch (error) {
    // request تاني سبقنا (partial unique index)
    if (error.code === 11000) {
      throw new AppError("Payment is already in progress", 409);
    }
    throw error;
  }

  try {
    const { data: intention } = await axios.post(
      `${process.env.PAYMOB_BASE_URL}/v1/intention/`,
      {
        amount: amountCents,
        currency: payment.currency,
        payment_methods: [Number(process.env.PAYMOB_INTEGRATION_ID)],
        items: [
          {
            name: order.packageId?.name || "Coaching Package",
            amount: amountCents,
            description: "Online Coaching Subscription",
            quantity: 1,
          },
        ],
        billing_data: {
          first_name: member.firstName,
          last_name: member.lastName,
          email: member.email,
          phone_number: member.phone,
          apartment: "NA",
          floor: "NA",
          street: "NA",
          building: "NA",
          city: "Cairo",
          state: "Cairo",
          country: "EG",
        },
        special_reference: String(payment._id),
        expiration: INTENTION_TTL_SECONDS,
        notification_url: `${process.env.BACKEND_URL}/api/payments/webhook`,
        redirection_url: `${process.env.FRONTEND_URL}/payment/result`,
      },
      {
        headers: { Authorization: `Token ${process.env.PAYMOB_SECRET_KEY}` },
        timeout: 10_000,
      }
    );

    if (!intention?.id || !intention.intention_order_id || !intention.client_secret) {
      throw new Error("Invalid Paymob response");
    }

    const params = new URLSearchParams({
      publicKey: process.env.PAYMOB_PUBLIC_KEY,
      clientSecret: intention.client_secret,
    });

    payment.providerIntentionId = intention.id;
    payment.providerOrderId = String(intention.intention_order_id);
    payment.checkoutUrl = `${process.env.PAYMOB_BASE_URL}/unifiedcheckout/?${params}`;
    await payment.save();
  } catch (error) {
    const reason = JSON.stringify(error.response?.data ?? error.message);
    console.error("Paymob intention failed:", payment._id, reason);

    await PaymentModel.updateOne(
      { _id: payment._id, status: PaymentStatusEnum.pending },
      { $set: { status: PaymentStatusEnum.failed, failureReason: reason } }
    );

    throw new AppError("Unable to initialize payment", 502);
  }

  return res.status(201).json({
    message: "Payment created successfully",
    data: { paymentId: payment._id, checkoutUrl: payment.checkoutUrl },
  });
};


const HMAC_FIELDS = [
  "amount_cents", "created_at", "currency", "error_occured",
  "has_parent_transaction", "id", "integration_id", "is_3d_secure",
  "is_auth", "is_capture", "is_refunded", "is_standalone_payment",
  "is_voided", "order.id", "owner", "pending", "source_data.pan",
  "source_data.sub_type", "source_data.type", "success",
];

const isValidHmac = (obj, received) => {
  if (!obj || typeof received !== "string") return false;

  const data = HMAC_FIELDS
    .map((path) => String(path.split(".").reduce((value, key) => value?.[key], obj)))
    .join("");

  const expected = crypto
    .createHmac("sha512", process.env.PAYMOB_HMAC_SECRET)
    .update(data)
    .digest("hex");

  const a = Buffer.from(expected);
  const b = Buffer.from(received);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

export const paymobWebhook = async (req, res) => {
  const { type, obj } = req.body;

  if (!isValidHmac(obj, req.query.hmac)) {
    throw new AppError("Invalid signature", 401);
  }

  if (type !== "TRANSACTION" || obj.pending || obj.is_auth ||
      obj.is_voided || obj.is_refunded || obj.has_parent_transaction) {
    return res.sendStatus(200);
  }

  // order.id داخل في الـ HMAC، لكن merchant_order_id مش داخل
  const payment = await PaymentModel.findOne({ providerOrderId: String(obj.order.id) });
  if (!payment) throw new AppError("Payment not found", 404);

  if (!obj.success) {
    // سيبها pending: اليوزر ممكن يحاول تاني على نفس الـ intention
    await PaymentModel.updateOne(
      { _id: payment._id, status: PaymentStatusEnum.pending },
      { $set: { failureReason: "Transaction declined" } }
    );
    return res.sendStatus(200);
  }

    if (
        Number(obj.amount_cents) !== Math.round(payment.amount * 100) ||
        obj.currency !== payment.currency
    ) {
        throw new AppError("Payment mismatch", 400);
    }

  await mongoose.connection.transaction(async (session) => {
    const paid = await PaymentModel.updateOne(
      { _id: payment._id, status: { $ne: PaymentStatusEnum.paid } },
      {
        $set: {
          status: PaymentStatusEnum.success,
          providerTransactionId: String(obj.id),
          paidAt: new Date(),
        },
        $unset: { failureReason: 1 },
      },
      { session }
    );
    if (paid.modifiedCount === 0) return; // callback متكرر

    const order = await OrderModel.findOneAndUpdate(
      { _id: payment.orderId, status: "pending" },
      { $set: { status: OrderStatusEnum.paid } }, // استخدم قيمة الـ enum بتاعتك
      { session, new: true }
    );

    if (!order) {
      console.error("Paid payment needs review/refund:", payment._id);
      return;
    }

    await activateSubscription(order,session)
  });

  return res.sendStatus(200);
};

export const getMyPayments = async (req, res) => {

    const payments = await PaymentModel.find(
        {memberId:req.userId}
    ).select("orderId amount currency status paidAt createdAt")
    .sort({ createdAt: -1 })

    const total = await PaymentModel.countDocuments({memberId:req.userId})


    return res.status(200).json({
        message: "Payments fetched",
        data: { payments, total },
    });
  
};

export const getPaymentById = async (req, res) => {
  const { id } = req.params;
  if (!Types.ObjectId.isValid(id)) throw new AppError("Invalid Payment ID", 400);

  const payment = await PaymentModel.findOne({ _id: id, memberId: req.userId })
    .select("orderId amount currency status paidAt createdAt");
  if (!payment) throw new AppError("Payment not found", 404);

  return res.status(200).json({ message: "Payment fetched", data: {payment} });
};


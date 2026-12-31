import mongoose from "mongoose";
import packageModel from "../models/package.model.js";
import planModel from "../models/plan.model.js";
import { AppError } from "../utils/common/middleware/errorHandling.js";
import { PlanStatusEnum, roleEnum } from "../utils/common/enums/enum.js";
import NutritionPlanModel from "../models/NutritionPlan.model.js";
import OrderModel from "../models/order.model.js"
import SubscriptionModel from "../models/subscription.model.js"


const editableFields = ["name", "price", "durationInDays", "planId", "nutritionPlanId"];

let findPackage = async (id) => {
    if (!mongoose.isValidObjectId(id)) throw new AppError("invalid package id", 400);

    let item = await packageModel.findById(id);
    if (!item) throw new AppError("package not found", 404);

    return item;
};

let findMyPackage = async (id, req) => {
    let item = await findPackage(id);
    if (req.role !== roleEnum.coach || !item.coachId.equals(req.userId)) {
        throw new AppError("you do not have permission", 403);
    }

    return item;
};

let validateTemplates = async (planId, nutritionPlanId, coachId) => {
    if (!mongoose.isValidObjectId(planId)) throw new AppError("invalid planId", 400);
    if (!mongoose.isValidObjectId(nutritionPlanId)) throw new AppError("invalid nutritionPlanId", 400);

    let plan = await planModel.findById(planId);
    if (!plan) throw new AppError("plan not found", 404);
    if (plan.status !== PlanStatusEnum.published) throw new AppError("plan must be published", 400);
    if (!plan.coachId.equals(coachId)) throw new AppError("plan must belong to the package coach", 400);

    let nutritionPlan = await NutritionPlanModel.findById(nutritionPlanId);
    if (!nutritionPlan) throw new AppError("nutrition plan not found", 404);
    if (nutritionPlan.status !== PlanStatusEnum.published) throw new AppError("nutrition plan must be published", 400);
    if (!nutritionPlan.coachId.equals(coachId)) throw new AppError("nutrition plan must belong to the package coach", 400);
};

let createPackage = async (req, res) => {
    let body = req.body || {};
    if (!body?.name.trim()) throw new AppError("name is required", 400);
    if (body.price === undefined || body.price <= 0) throw new AppError("price must be greater than zero", 400);
    if (body.durationInDays === undefined || body.durationInDays <= 0) throw new AppError("durationInDays must be positive", 400);
    if (!body.planId) throw new AppError("planId is required", 400);
    if (!body.nutritionPlanId) throw new AppError("nutritionPlanId is required", 400);

    await validateTemplates(body.planId, body.nutritionPlanId, req.userId);

    let item = await packageModel.create({
        name: body.name,
        price: body.price,
        durationInDays: body.durationInDays,
        coachId: req.userId,
        planId: body.planId,
        nutritionPlanId: body.nutritionPlanId
    });

    return res.status(201).json({ message: "package was created successfully", package: item });
};

let getAllPackages = async (req, res) => {
    let packages = await packageModel.find({ isArchived: false });
   return res.status(200).json(packages);
};

let getPackageById = async (req, res) => {
    let item = await findPackage(req.params.id);
    if (item.isArchived) throw new AppError("package not found", 404);
    return res.status(200).json(item);
};

let editPackage = async (req, res) => {
    let item = await findMyPackage(req.params.id, req);
    let body = req.body || {};

    for (let field of editableFields) {
        if (body[field] !== undefined) item.set(field, body[field]);
    }

    await item.validate();
    await validateTemplates(item.planId, item.nutritionPlanId, req.userId);
    await item.save();

    return res.status(200).json({ message: "package was edited successfully", package: item });
};

let deletePackage = async (req, res) => {
    let item = await findMyPackage(req.params.id, req);
        let hasOrders = await OrderModel.exists({
            packageId: item._id
        });

        let hasSubscriptions = await SubscriptionModel.exists({
            packageId: item._id
        });
    if (hasOrders || hasSubscriptions) {
        item.isArchived = true;
        await item.save();
        return res.status(200).json({ message: "package was archived successfully", package: item });
        
    }

    await item.deleteOne();
    return res.status(200).json({ message: "package was deleted successfully", package: item });
};

export {
    createPackage, getAllPackages, getPackageById,
    editPackage, deletePackage
};

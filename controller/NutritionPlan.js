// createNutritionPlan, getPublishedNutritionPlans, getPlanById, editPlan, editPlanStatus, deletePlanId, getClientNutritionPlans


import  NutritionPlanModel  from "../models/NutritionPlan.model.js"
import { AppError } from "../utils/common/middleware/errorHandling.js"
import UserModel from "../models/user.model.js"
import { PlanStatusEnum } from "../utils/common/enums/enum.js"
import mongoose from "mongoose";
import userModel from "../models/user.model.js";
import packageModel from "../models/package.model.js";



let validateNutritionPlan = (plan) => {

    if (
        !Number.isFinite(plan.targetCalories) ||
        plan.targetCalories <= 0
    ) {
        throw new AppError("Invalid target calories", 400)
    }

    const macros = [
        plan.targetProtein,
        plan.targetCarbs,
        plan.targetFats
    ]

    if (macros.some(value =>
        !Number.isFinite(value) || value < 0
    )) {
        throw new AppError("Invalid nutrition macros", 400)
    }

    if (!Array.isArray(plan.meals) || plan.meals.length === 0) {
        throw new AppError("At least one meal is required", 400)
    }

    for (const meal of plan.meals) {

        if (
            !meal.MealName?.trim() ||
            !meal.Description?.trim() ||
            !meal.mealTime
        ) {
            throw new AppError("All meal fields are required", 400)
        }

    }

}

let getPublishedNutritionPlans = async function (req, res) {
    let plans = await NutritionPlanModel.find({ status: PlanStatusEnum.published })
    return res.status(200).json(plans)
}

let getPlanById = async function (req, res) {
    let { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
        throw new AppError("Invalid Plan Id", 400)
    }
    let plan = await NutritionPlanModel.findOne({ _id: id, status: PlanStatusEnum.published })
    if (!plan) {
        throw new AppError("Plan is not found", 404)
    }
    return res.status(200).json({ data: plan })
}

let createNutritionPlan = async function (req, res) {
    let {targetCalories,targetProtein,targetCarbs,targetFats,meals} = req.body
    if (!Array.isArray(meals) || meals.length === 0) {
        throw new AppError("At least one meal is required", 400)
    }
    let plan = await NutritionPlanModel.create({
        targetCalories,targetProtein,targetCarbs,targetFats,meals,coachId:req.userId,status: PlanStatusEnum.draft
    })
    return res.status(201).json({ message: "success", data: {plan} })
}

let editPlan = async function (req, res) {

    let { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
        throw new AppError("Invalid Plan Id", 400)
    }

    let planEdit = await NutritionPlanModel.findOne({
        _id: id,
        coachId: req.userId,
        status : PlanStatusEnum.draft
    })

    if (!planEdit) {
        throw new AppError("Plan is not found or somebody used It", 404)
    }

    let {
        targetCalories,
        targetProtein,
        targetCarbs,
        targetFats,
        meals
    } = req.body

    const updatedData = {}

    if (targetCalories !== undefined) {
        updatedData.targetCalories = targetCalories
    }

    if (targetProtein !== undefined) {
        updatedData.targetProtein = targetProtein
    }

    if (targetFats !== undefined) {
        updatedData.targetFats = targetFats
    }

    if (targetCarbs !== undefined) {
        updatedData.targetCarbs = targetCarbs
    }

    if (meals !== undefined) {
        if (!Array.isArray(meals) || meals.length === 0) {
            throw new AppError("At least one meal is required", 400)
        }

        updatedData.meals = meals
    }

    if (Object.keys(updatedData).length === 0) {
        throw new AppError("No data provided for update", 400)
    }

    let updatedPlan = await NutritionPlanModel.findOneAndUpdate(
        { _id: id, coachId: req.userId },
        { $set: updatedData },
        { new: true, runValidators: true }
    )

    return res.status(200).json({
        message: "Plan updated",
        data: { updatedPlan }
    })
}

// let editPlanStatus = async function (req, res) {
//     let { id } = req.params
//     if (!mongoose.isValidObjectId(id)) {
//         throw new AppError("Invalid Plan Id", 400)
//     }
//     let { status } = req.body
//     if (!Object.values(PlanStatusEnum).includes(status)) {
//         throw new AppError("Invalid Status", 400)
//     }
//     let planEdit = await NutritionPlanModel.findOne({ _id: id, coachId: req.userId })
//     if (!planEdit) {
//         throw new AppError("Plan is not Found", 404)
//     }
//     planEdit.status = status
//     if (status === PlanStatusEnum.published && !planEdit.publishedAt) {
//         planEdit.publishedAt = new Date()
//     }

//     await planEdit.save()
//     return res.status(200).json({ message: "plan updated", data: planEdit })

// }


let publishNutritionPlan = async (req, res) => {

    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
        throw new AppError("Invalid Plan Id", 400)
    }

    const plan = await NutritionPlanModel.findOne({
        _id: id,
        coachId: req.userId
    })

    if (!plan) {
        throw new AppError("Plan not found", 404)
    }

    if (plan.status !== PlanStatusEnum.draft) {
        throw new AppError("Only draft plans can be published", 409)
    }

    validateNutritionPlan(plan)

    plan.status = PlanStatusEnum.published
    plan.publishedAt = new Date()

    await plan.save()

    return res.status(200).json({
        message: "Nutrition plan published successfully",
        data: {plan}
    })
}

let unpublishNutritionPlan = async (req, res) => {

    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
        throw new AppError("Invalid Plan Id", 400)
    }

    const plan = await NutritionPlanModel.findOne({
        _id: id,
        coachId: req.userId
    })

    if (!plan) {
        throw new AppError("Plan not found", 404)
    }

    if (plan.status !== PlanStatusEnum.published) {
        throw new AppError("Only published plans can be unpublished", 409)
    }

    const usedByPackage = await Package.exists({
        nutritionPlanId: id
    })

    const usedByUser = await UserModel.exists({
        nutritionPlanId: id
    })

    if (usedByPackage || usedByUser) {
        throw new AppError(
            "Cannot unpublish a nutrition plan currently in use",
            409
        )
    }

    plan.status = PlanStatusEnum.draft

    await plan.save()

    return res.status(200).json({
        message: "Nutrition plan unpublished successfully",
        data: plan
    })
}


let deletePlanId = async function (req, res) {
    let { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
        throw new AppError("Invalid Plan Id", 400)
    }
    let planDelete = await NutritionPlanModel.findOne({ _id: id, coachId: req.userId })
    if (!planDelete) {
        throw new AppError("Plan is not Found", 404)
    }

    if (await userModel.exists({nutritionPlanId:id})  || await packageModel.exists({nutritionPlanId: id})) {
        throw new AppError("Cannot delete a nutrition plan that is currently in use", 409)
    }
    
    await planDelete.deleteOne()
    return res.status(204).json()
}

let getClientNutritionPlans = async function (req, res) {
    let currentUser = await UserModel.findById(req.userId)
    if (!currentUser) {
        throw new AppError("User is not found", 404)
    }
    let plan = await NutritionPlanModel.findById(currentUser.nutritionPlanId)
    if (!plan) {
        throw new AppError("No Nutrition Plans found", 404)
    }
    return res.status(200).json({ message: "success", data: {plan} })
}

export { createNutritionPlan, getPublishedNutritionPlans,unpublishNutritionPlan, getPlanById, editPlan, publishNutritionPlan, deletePlanId, getClientNutritionPlans }
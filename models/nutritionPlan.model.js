import mongoose from "mongoose";
import { MealTimeEnum, PlanStatusEnum } from '../utils/common/enums/enum.js'

let mealSchema = mongoose.Schema(
    {
        MealName: {
            type: String,
            required: true
        },
        Description: {
            type: String,
            required: true
        },
        mealTime: {
            type: String,
            enum: Object.values(MealTimeEnum),
            required: true
        }
    }
)

let NutritionPlanSchema = mongoose.Schema(
    {
        coachId: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true
        },
        targetCalories: {
            type: Number,
            required: true,
            min: 0
        },
        targetProtein: {
            type: Number,
            required: true,
            min: 0
        },
        targetCarbs: {
            type: Number,
            required: true,
            min: 0
        },
        targetFats: {
            type: Number,
            required: true,
            min: 0
        },
        meals: {
            type: [mealSchema],
            required: true,
            validate: [meals => meals.length > 0, "At least one meal"]
        },
        status: {
            type: String,
            enum: Object.values(PlanStatusEnum),
            default: 'draft',
            required: true
        },
        publishedAt: {
            type: Date,
            required: false
        }
    }, { timestamps: true }
)

let NutritionPlanModel =mongoose.models.NutritionPlan || mongoose.model('NutritionPlan', NutritionPlanSchema)

export default NutritionPlanModel 
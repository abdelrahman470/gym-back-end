import express from "express"
import { authentication } from "../utils/common/middleware/authentication.js"
import { authorization } from "../utils/common/middleware/authorization.js"
import { roleEnum } from "../utils/common/enums/enum.js"
import { createNutritionPlan, getPublishedNutritionPlans, getPlanById, editPlan, unpublishNutritionPlan, publishNutritionPlan, deletePlanId, getClientNutritionPlans } from "../controller/NutritionPlan.js"

let NutritionPlanRouter = express.Router()

// Create Nutrition Plan by "Coach"
NutritionPlanRouter.post('/', authentication, authorization([roleEnum.coach]), createNutritionPlan) // done

// Get Client Nutrition Plans
NutritionPlanRouter.get('/me', authentication, authorization([roleEnum.client]), getClientNutritionPlans) //done 

// Get Published Nutrition Plans    "PUBLIC"
NutritionPlanRouter.get('/', getPublishedNutritionPlans) // done

// Get Plan by id                   "PUBLIC"
NutritionPlanRouter.get('/:id', getPlanById)   // done

// Edit Plan By Id
NutritionPlanRouter.patch('/:id', authentication, authorization([roleEnum.coach]), editPlan) // done

// Publish Nutrition Plan
NutritionPlanRouter.patch(
    '/:id/publish',
    authentication,
    authorization([roleEnum.coach]),
    publishNutritionPlan
) //done

// Unpublish Nutrition Plan
NutritionPlanRouter.patch(
    '/:id/unpublish',
    authentication,
    authorization([roleEnum.coach]),
    unpublishNutritionPlan
) //done



// Delete Plan By Id
NutritionPlanRouter.delete('/:id', authentication, authorization([roleEnum.coach]), deletePlanId) // done

export default NutritionPlanRouter

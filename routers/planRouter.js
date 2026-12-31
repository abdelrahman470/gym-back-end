import express from "express";
import { authentication } from "../utils/common/middleware/authentication.js";
import { authorization } from "../utils/common/middleware/authorization.js";
import { roleEnum } from "../utils/common/enums/enum.js";
import {
    createPlan, getAllPlans, getCoachPlans, getPlanById, editPlan,
     deletePlan, getMyPlan,
     publishPlan,
     unpublishPlan
} from "../controller/planController.js";

const router = express.Router();
const coachOnly = [authentication, authorization([roleEnum.coach])];

const optionalAuth = (req, res, next) =>
    req.headers.authorization ? authentication(req, res, next) : next();


router.get("/", getAllPlans); //done
router.post("/", coachOnly, createPlan); // done

router.get("/me", authentication, authorization([roleEnum.client]), getMyPlan); //done
router.get("/coach", coachOnly, getCoachPlans); //done

router.get("/:id", optionalAuth, getPlanById); //done
router.patch("/:id", coachOnly, editPlan);  
router.patch("/:id/publish", coachOnly, publishPlan); //done
router.patch("/:id/unpublish", coachOnly, unpublishPlan); //done
router.delete("/:id", coachOnly, deletePlan); //done

export default router;

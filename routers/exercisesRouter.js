import express from "express";
import { authentication } from "../utils/common/middleware/authentication.js";
import { authorization } from "../utils/common/middleware/authorization.js";
import { roleEnum } from "../utils/common/enums/enum.js";
import {
    createExercise, getPlanExercises, getExerciseById,
    editExercise, changeExerciseOrder, deleteExercise
} from "../controller/exercisesController.js";

const router = express.Router();
const coachOnly = [authentication, authorization([roleEnum.coach])];


router.post("/", coachOnly, createExercise); //done
router.get("/plan/:planId", authentication, getPlanExercises); //done

router.get("/:id", authentication, getExerciseById); //done
router.patch("/:id", coachOnly, editExercise); // done
router.patch("/:id/order", coachOnly, changeExerciseOrder); //done
router.delete("/:id", coachOnly, deleteExercise); //done

export default router;

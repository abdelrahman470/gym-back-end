import express from "express";
import { authentication } from "../utils/common/middleware/authentication.js";
import { authorization } from "../utils/common/middleware/authorization.js";
import { roleEnum } from "../utils/common/enums/enum.js";
import {
    createPackage, getAllPackages, getPackageById,
    editPackage, deletePackage
} from "../controller/packageController.js";

const router = express.Router();
const coachOnly = [authentication, authorization([roleEnum.coach])];

router.post("/", coachOnly, createPackage);  //done
router.get("/", getAllPackages);  //done
router.get("/:id", getPackageById); //done
router.patch("/:id", coachOnly, editPackage); //done
router.delete("/:id", coachOnly, deletePackage);

export default router;

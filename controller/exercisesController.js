import mongoose from "mongoose";
import exerciseModel from "../models/exercise.model.js";
import { findPlan, findMyPlan, isOwner } from "./planController.js";
import { AppError } from "../utils/common/middleware/errorHandling.js";
import { PlanStatusEnum } from "../utils/common/enums/enum.js";
import userModel from "../models/user.model.js";

const editableFields = [
    "ExerciseName",
    "dayNumber",
    "video",
    "sets",
    "reps",
    "restTimeInSec"
];

let pickExerciseFields = (body = {}) =>
    Object.fromEntries(
        Object.entries(body).filter(([key]) => editableFields.includes(key))
    );

let findExercise = async (id) => {
    if (!mongoose.isValidObjectId(id)) throw new AppError("invalid exercise id", 400);

    let exercise = await exerciseModel.findById(id);
    if (!exercise) throw new AppError("exercise not found", 404);

    return exercise;
};

let checkAccess = async (req, plan) => {
    if (isOwner(req, plan)) return;

    let hasPlan = await userModel.exists({
        _id: req.userId,
        planId: plan._id
    });

    if (!hasPlan) {
        throw new AppError("you do not have permission", 403);
    }
};

let checkDayAndOrder = async (exercise, plan) => {
    if (plan.durationInWeeks && exercise.dayNumber > plan.durationInWeeks * 7) {
        throw new AppError("dayNumber is outside the plan duration", 400);
    }

    let taken = await exerciseModel.exists({
        _id: { $ne: exercise._id },
        planId: plan._id,
        dayNumber: exercise.dayNumber,
        order: exercise.order
    });
    if (taken) throw new AppError("this order is already used in this day", 409);
};


let createExercise = async (req, res) => {
    let { planId } = req.body || {};

    if (!planId) {
        throw new AppError("planId is required", 400);
    }

    let plan = await findMyPlan(planId, req);

    let exercise = new exerciseModel({
        ...pickExerciseFields(req.body),
        planId: plan._id
    });

    let last = await exerciseModel
        .findOne({
            planId: plan._id,
            dayNumber: exercise.dayNumber
        })
        .sort({ order: -1 });

    exercise.order = last ? last.order + 1 : 1;

    if (
        exercise.dayNumber < 1 ||
        exercise.dayNumber > plan.workoutDaysPerCycle
    ) {
        throw new AppError("invalid workout day", 400);
    }

    await exercise.validate();
    await checkDayAndOrder(exercise, plan);
    await exercise.save();

    return res.status(201).json({
        message: "exercise was added successfully",
        exercise
    });
};

let getPlanExercises = async (req, res) => {
    let plan = await findPlan(req.params.planId);
    await checkAccess(req, plan);

    let exercises = await exerciseModel.find({ planId: plan._id }).sort({ dayNumber: 1, order: 1 });

    res.status(200).json(exercises);
};

let getExerciseById = async (req, res) => {
    let exercise = await findExercise(req.params.id);
    let plan = await findPlan(exercise.planId);
    await checkAccess(req, plan);

    res.status(200).json(exercise);
};

let editExercise = async (req, res) => {
    let exercise = await findExercise(req.params.id);
    let plan = await findMyPlan(exercise.planId, req);

    let updates = pickExerciseFields(req.body);

    if (Object.keys(updates).length === 0) {
        throw new AppError("no valid fields provided", 400);
    }

    let oldDay = exercise.dayNumber;

    exercise.set(updates);

    await exercise.validate();

    if (exercise.dayNumber !== oldDay) {
        let last = await exerciseModel
            .findOne({
                planId: plan._id,
                dayNumber: exercise.dayNumber
            })
            .sort({ order: -1 });

        exercise.order = last ? last.order + 1 : 1;
    }

    if (
        exercise.dayNumber < 1 ||
        exercise.dayNumber > plan.workoutDaysPerCycle
    ) {
        throw new AppError("invalid workout day", 400);
    }

    await checkDayAndOrder(exercise, plan);
    await exercise.save();

    return res.status(200).json({
        message: "exercise was edited successfully",
        exercise
    });
};

let changeExerciseOrder = async (req, res) => {
    let { order } = req.body || {};
    if (!Number.isInteger(order) || order < 1) {
        throw new AppError("order must be a positive integer", 400);
    }

    let exercise = await findExercise(req.params.id);
    await findMyPlan(exercise.planId, req);

    let others = await exerciseModel
        .find({ planId: exercise.planId, dayNumber: exercise.dayNumber, _id: { $ne: exercise._id } })
        .sort({ order: 1 });


    if (order > others.length + 1) {
        throw new AppError("invalid order position", 400);
    }
    others.splice(order - 1, 0, exercise);

    await exerciseModel.bulkWrite(others.map((item, index) => ({
        updateOne: { filter: { _id: item._id }, update: { order: index + 1 } }
    })));

    let exercises = await exerciseModel
        .find({ planId: exercise.planId, dayNumber: exercise.dayNumber })
        .sort({ order: 1 });

    res.status(200).json({ message: "order was updated successfully", exercises });
};

let deleteExercise = async (req, res) => {
    let exercise = await findExercise(req.params.id);
    let plan = await findMyPlan(exercise.planId, req);

    let clients = await userModel.countDocuments({
        planId: plan._id
    });

    if (clients > 0) {
        throw new AppError(
            `${clients} client(s) are using this plan. Exercise cannot be deleted`,
            409
        );
    }

    await exercise.deleteOne();

    return res.status(200).json({
        message: "exercise was deleted successfully"
    });
};

export {
    createExercise, getPlanExercises, getExerciseById,
    editExercise, changeExerciseOrder, deleteExercise
};

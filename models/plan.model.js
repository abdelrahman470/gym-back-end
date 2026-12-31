import mongoose from "mongoose";
import { PlanStatusEnum, goalEnum, levelEnum } from "../utils/common/enums/enum.js";

const { Schema } = mongoose;

let planSchema = new Schema({
    PlanName: {
        type: String,
        required: [true, "PlanName is required"],
        trim: true
    },
    description: String,
    goal: { type: String, enum: Object.values(goalEnum) },
    level: { type: String, enum: Object.values(levelEnum) },
    durationInWeeks: {
        type: Number,
        min: [1, "durationInWeeks must be at least 1"]
    },
    image: {
        secure_url: String,
        public_id: String
    },
    coachId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: [true, "coachId is required"]
    },
    status: {
        type: String,
        required: true,
        default: PlanStatusEnum.draft,
        enum: {
            values: Object.values(PlanStatusEnum),
            message: "{VALUE} isn't included in list"
        }
    },
    workoutDaysPerCycle: {
        type: Number,
        required: true,
        min: 1,
        max: 7
    }
},
    {
        collection: "plans",
        timestamps: true
    }
);

let planModel =mongoose.models.Plan || mongoose.model("Plan", planSchema)

export default planModel;

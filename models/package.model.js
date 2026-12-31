import mongoose from "mongoose";

const { Schema } = mongoose;

let packageSchema = new Schema({
    name: {
        type: String,
        required: [true, "name is required"],
        trim: true
    },
    price: {
        type: Number,
        required: [true, "price is required"],
        min: [0.01, "price must be greater than zero"]
    },
    durationInDays: {
        type: Number,
        required: [true, "durationInDays is required"],
        min: [1, "durationInDays must be positive"]
    },
    coachId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: [true, "coachId is required"]
    },
    planId: {
        type: Schema.Types.ObjectId,
        ref: "Plan",
        required: [true, "planId is required"]
    },
    nutritionPlanId: {
        type: Schema.Types.ObjectId,
        ref: "NutritionPlan",
        required: [true, "nutritionPlanId is required"]
    },
    isArchived: {
        type: Boolean,
        default: false
    }
},
    {
        collection: "packages",
        timestamps: true
    }
);

let packageModel =mongoose.models.Package || mongoose.model("Package", packageSchema);

export default packageModel;

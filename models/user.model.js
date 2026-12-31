import mongoose, { Schema } from "mongoose";
import { activityLevelEnum, genderEnum, goalEnum, levelEnum, roleEnum } from "../utils/common/enums/enum.js";
import bcrypt from "bcrypt"

const userSchema = new Schema({
  firstName :{
        type : String,
        required : [true, "first name is required"],
        trim : true,
        minLength : [3, "first name must be at least 3 characters"],
        maxLength : [10, "first name must be at most 10 characters"]
    }, 

  lastName :{
        type : String,
        required : [true, "first name is required"],
        trim : true,
        minLength : [3, "first name must be at least 3 characters"],
        maxLength : [20, "first name must be at most 10 characters"]
    },

  email: {
    type: String,
    required: [true, "email is required"],
    unique: true,
    trim: true,
  },

  password :{
        type : String,
        required  :true,
        minLength : [8, "password must be at least 8 characters"],
        match: [
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
          "Password must be at least 8 characters and contain uppercase, lowercase, number, and special character."
        ]
    },

  phone: {
  type: String,
  required: [true, "Phone number is required"],
  match: [
    /^01[0125][0-9]{8}$/,
    "Invalid Egyptian phone number"
  ]
},

  gender: {
    type: String,
    enum:Object.values(genderEnum),
  },

  role: {
    type: String,
    enum:Object.values(roleEnum),
    default: roleEnum.client,
  },

  age: Number,
  weight: Number,
  height: Number,

  goal: {
    type: String,
    enum:Object.values(goalEnum),
  },

  isActive: {
    type: Boolean,
    default: false,
  },

  isOnBoarded: {
    type: Boolean,
    default: false,
  },

  changeCredential: Date,

  activityLevel: {
    type: String,
    enum:Object.values(activityLevelEnum),
  },

  planId: {
    type: Schema.Types.ObjectId,
    ref: "Plan",
    default: null,
  },

  nutritionPlanId: {
    type: Schema.Types.ObjectId,
    ref: "NutritionPlan",
    default: null,
  },

  currentDayNumber: {
    type: Number,
    default: 1,
    min: 1,
  },

  FCMTOKEN: {
    type: [String],
    default: [],
  },

  experience: {
    type: String,
    enum:Object.values(levelEnum),
  },

  image: {
    secure_url: String,
    public_id: String,
  },

  Injury: String,

  coachId: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },

  lastWeight: Number,
  lastCheckinAt: Date,
  nutritionTargets: {
    targetCalories: {
        type: Number,
        min: 0
    },
    targetProtein: {
        type: Number,
        min: 0
    },
    targetCarbs: {
        type: Number,
        min: 0
    },
    targetFats: {
        type: Number,
        min: 0
    }
}
}, {
    timestamps : true,
    toJSON : {virtuals : true},
    toObject : {virtuals : true},
    strictQuery: true,
    strict: true
});



userSchema.pre("save",async function (){
  if (!this.isModified("password")) return;
    const hashedPassword =await bcrypt.hash(this.password,Number(process.env.SALTROUNDS))
    this.password = hashedPassword
})

const userModel = mongoose.models.User || mongoose.model("User", userSchema)  

export default userModel;
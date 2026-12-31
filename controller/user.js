import userModel from "../models/user.model.js"
import bcrypt from "bcrypt"
import { AppError } from "../utils/common/middleware/errorHandling.js"
import cloudinary from "../utils/cloudinary/cloudinary.js";
import { Types } from "mongoose";
import { activityLevelEnum, genderEnum, goalEnum } from "../utils/common/enums/enum.js";



const activityMultiplier  = {
    [activityLevelEnum.sedentary] : 1.2,
    [activityLevelEnum.light] : 1.375,
    [activityLevelEnum.moderate] : 1.55,
    [activityLevelEnum.active] : 1.725,
    [activityLevelEnum.very_active] : 1.9,
} 


const goalMultiplier  = {
    [goalEnum.gain] : 1.15,
    [goalEnum.lose] : 0.8,
    [goalEnum.maintain] : 1
} 

const calculateNutritionTargets = (gender,weight,height,age,activityLevel,goal) => {

    const BMR = gender === genderEnum.male ?
        10 * weight + 6.25 * height - 5 * age + 5 :
        10 * weight + 6.25 * height - 5 * age - 161;


    const TDEE = BMR * activityMultiplier[activityLevel]

    const targetCalories = TDEE * goalMultiplier[goal]

    const targetProtein = weight * 2; // جرام بروتين
    const proteinCalories = targetProtein * 4;

    const fatCalories = targetCalories * 0.25;
    const targetFats = fatCalories / 9; // جرام دهون

    const carbCalories = targetCalories - proteinCalories - fatCalories;
    const targetCarbs = carbCalories / 4; // جرام كارب


    return {
        targetCalories: Math.round(targetCalories),
        targetFats: Math.round(targetFats),
        targetCarbs: Math.round(targetCarbs),
        targetProtein: Math.round(targetProtein)
    }
}

const strongPasswordRegex =/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;


export let updatePassword = async (req, res) => {
        const { oldPassword, newPassword } = req.body

        if (!strongPasswordRegex.test(newPassword)) {
            throw new AppError(
                "Password must contain at least 8 characters, uppercase, lowercase, number, and special character."
            );
        }

        const userExist = await userModel.findOne({ _id: req.userId } )
        if (userExist) {
            if (!await bcrypt.compare( oldPassword,  userExist?.password )) {
                throw new AppError("inValid Password")
            }
        }

        const user = await userModel.findOneAndUpdate(
            { _id: req.userId },
            { password: await bcrypt.hash( newPassword, Number(process.env.SALTROUNDS) ), changeCredential: new Date() },
            {new :true}
        )
        if (!user) {
            throw new AppError("usser Not Found")
        }

        return res.status(200).json({message:"Password changed successfully"})
}

export let getUser = async (req, res) => {

        const user = await userModel.findOne(
            { _id: req.user._id },
            { password: 0, isActive: 0, isOnBoarded: 0, trainingPlanId: 0, createdAt: 0, updatedAt: 0, changeCredential: 0 },
        ).populate({
            path: "planId",
            select: "description durationInWeeks level goal PlanName"
        });
        
        if (!user) {
            throw new AppError("usser Not Found")
        }

        return res.status(200).json({message: "Done", data: { user }})
}

export let updateUser = async (req, res) => {
        const {  phone, firstName,lastName } = req.body


        const updateDate = {}

        if (lastName) {
            updateDate.lastName = lastName
        }
        if (firstName) {
            updateDate.firstName = firstName
        }

        if (phone) {
            updateDate.phone = phone
        }
        if (Object.keys(updateDate).length === 0) {
            throw new AppError("No data to update")
        }


        const user = await userModel.findOneAndUpdate(
            { _id: req.userId },
            {...updateDate} 
        )
        if (!user) {
            throw new AppError("usser Not Found")
        }
        return res.status(200).json({message:"updated"})
}

export let getUserById = async (req, res) => {
        const {id} = req.params

        if (!Types.ObjectId.isValid(id)) {
            throw new AppError("Invalid ID", 400);
        }

        const user = await userModel.findOne(
            { _id: id },{password:0,role:0,id:0,updatedAt:0,createdAt:0,changeCredential:0,FCMTOKEN:0,__v:0,_id:0}
        )
        if (!user) {
            throw new AppError("usser Not Found")
        }
        return res.status(200).json({message:"Done",data:{user}})
}

export let onboarding = async (req, res) => {
        const {  goal, age, weight, height, gender, activityLevel ,experience , Injury } = req.body

        if (!Object.values(goalEnum).includes(goal)) { throw new AppError("Invalid goal", 400); }
        if (!Object.values(activityLevelEnum).includes(activityLevel)) { throw new AppError("Invalid activityLevel", 400); }
        if (!Object.values(genderEnum).includes(gender)) { throw new AppError("Invalid gender", 400); }
        if (!Number.isInteger(Number(age) ) || age < 15 || age > 100) { throw new AppError("Invalid age", 400); }
        if (!Number.isInteger(Number(weight)) ) { throw new AppError("Invalid weight", 400); }
        if (!Number.isInteger(Number(height)) ) { throw new AppError("Invalid height", 400); }
        if (!experience ) { throw new AppError("experience required", 400); }
        if (!Injury ) { throw new AppError("experience required", 400); }

        if (req?.user.isOnBoarded) {
            throw new AppError("already onBoarded", 400)
        }

        if (req?.file) {
            const base64 = `data:${req.file?.mimetype};base64,${req.file?.buffer.toString("base64")}`

            const { secure_url, public_id } = await cloudinary.uploader.upload(base64, {
                folder: `onlineCoachPlatform/client/${req.userId}`,
                resource_type: "image"
            })

            req.user.image = { secure_url, public_id }

            await req.user.save()
        }

        let nutritionTargets = calculateNutritionTargets(gender,weight,height,age,activityLevel,goal)

        const member = await userModel.findOneAndUpdate(
            { _id: req.userId },
            {
                goal,
                age:Number(age), weight:Number(weight), height:Number(height), gender,
                isOnBoarded: true,
                activityLevel,
                changeCredential: new Date() ,
                experience,
                Injury,
                nutritionTargets
            },
            { projection: { password: 0 } , runValidators:true }
        )


        return res.status(200).json({message: "Onboarding completed", data: { member }})

}
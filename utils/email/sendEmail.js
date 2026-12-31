import nodemailer from "nodemailer";


export const sendEmail = async (
    {mailOptions} 
)=>{
    const transporter = nodemailer.createTransport({
    service:"gmail",
    tls:{
        rejectUnauthorized:false
    },
    auth: {
        user:process.env.EMAIL ,
        pass:process.env.PASSWORD,
    },
    });
    const info = await transporter.sendMail({
        ...mailOptions
    });

    console.log("Message sent:", info.messageId);
    return info.accepted.length > 0 ? true : false  
}


export const generateOtp = async()=>{
    return Math.floor(Math.random()*900000+100000)
}




import userSchema from "../model/userSchema.js";
import { verifyEmail } from "../emailVerify/verifyMail.js";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken";
import dotenv from "dotenv/config"
import sessionSchema from "../middleware/sessionSchema.js";


// Register code
export const register = async (req, res) => {
  try {
    const { userName, email, password } = req.body;

    //email check valid user
    const existing = await userSchema.findOne({ email })

    if (existing) {
      return res.status(400).json({
        success: true,
        message: "User already Register",
      });
    }

    const hasPassword = await bcrypt.hash(password, 10) // hasPassword - bcrypt
    const user = await userSchema.create({ userName, email, password: hasPassword });

    // Token jwt
    const token = jwt.sign({ id: user._id }, process.env.secretKey, {
      expiresIn: "5m" // Token limit time
    })

    verifyEmail(token, email) //verify mail
    user.token = token
    await user.save()

    return res.status(201).json({
      success: true,
      message: "User Register Successfully",
      data: user,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Login code
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await userSchema.findOne({ email: email });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "unauthorized access",
      });
    }

    const passwordCheck = await bcrypt.compare(password, user.password);

    if (!passwordCheck) {
      return res.status(401).json({
        success: false,
        message: "invalid credintials",
      });
    }

    if (passwordCheck && user.isVerified === true) {


      //sessionSchema
      await sessionSchema.findOneAndDelete({ userId: user._id })
      await sessionSchema.create({ userId: user._id }) 

      // accessToken
      const accessToken = jwt.sign({ id: user._id }, process.env.secretKey, {
        expiresIn: "10days",
      });

      //refreshToken
      const refreshToken = jwt.sign({ id: user._id }, process.env.secretKey, {
        expiresIn: "30days",
      });

      user.isLogin = true;
      await user.save()

      return res.status(200).json({
        success: true,
        message: "Login Successfully",
        accessToken: accessToken,
        refreshToken: refreshToken,
        data: user,
      });
    }

    // verify 
    else {
      return res.status(400).json({
        success: false,
        message: "First complete verify",
      });
    }

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};




export const logout = async (req, res) => {
  try {
    const existing = await sessionSchema.findOne({ userId: req.userId });
    const user = await userSchema.findById({ _id: req.userId });
    if (existing) {
      await sessionSchema.findOneAndDelete({ userId: req.userId });
      user.isLogin = false;
      await user.save();
      return res.status(200).json({
        success: true,
        message: "Session successfully ended",
      });
    } else {
      return res.status(404).json({
        success: false,
        message: "User had no session",
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

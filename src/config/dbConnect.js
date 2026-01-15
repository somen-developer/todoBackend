import mongoose, { connect } from "mongoose";
import dotenv from "dotenv/config";

const url = process.env.URL;

export async function dbconnect() {
  try {
    await mongoose.connect(url)
    console.log("Mongo DB Connect")
  } catch (error) {
    console.log("Mongo DB not Connect")
  }
}


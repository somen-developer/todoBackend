import express from "express";
import { dbconnect } from "./src/config/dbConnect.js";
import dotenv from "dotenv/config";
import userRoute from "./src/route/userRoute.js";
import todoRoute from "./src/route/todoRoute.js";
import multerRoute from "./src/route/multerRoute.js";

const app = express();
const port = process.env.PORT || 4002;

app.use(express.json());
app.use("/upload", express.static("upload"));
app.use("/user", userRoute);
app.use("/todo", todoRoute);
app.use("/picture", multerRoute);

dbconnect();

app.listen(port, () => {
  console.log(`server running ${port}`);
})
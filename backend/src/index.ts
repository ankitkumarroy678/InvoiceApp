import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import userRoute from "./route/userRoute";
import { connectDB } from "./config/db";
import invoiceRoute from "./route/invoiceRoute";

const app = express();
dotenv.config();

app.use(express.json());
app.use(cors());

app.use("/api/user", userRoute);
app.use("/api/invoice", invoiceRoute);
connectDB().then(() => {
  app.listen(process.env.PORT, () => {
    console.log("Server is running in PORT:", process.env.PORT);
  });
});

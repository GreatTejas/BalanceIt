import express from "express";
import cors from "cors";
import itemsRouter from "./Routes/itemsRoutes.js";
import userRouter from "./Routes/usersRoutes.js";
import dailyStatsRouter from "./Routes/dailyStatsRoutes.js";
import dotenv from "dotenv";
import {connectDB} from "./Config/db.js";

dotenv.config();

const app=express();

connectDB();

app.use(express.json())
app.use(cors())

app.use("/api/items",itemsRouter);
app.use("/api/user",userRouter);
app.use("/api/daily-stats",dailyStatsRouter)

app.listen(5001, ()=>{
    console.log("Server has started on port 5001");
});

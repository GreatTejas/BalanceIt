import express from "express";
import cors from "cors";
import itemsRouter from "./Routes/itemsRoutes.js";
import userRouter from "./Routes/usersRoutes.js";
import dailyStatsRouter from "./Routes/dailyStatsRoutes.js";
import geminiRouter from "./Routes/geminiRoutes.js";
import dotenv from "dotenv";
import {connectDB} from "./Config/db.js";
import path from "path";

dotenv.config();

const app=express();
const __dirname = path.resolve();

connectDB();

app.use(express.json())
if(process.env.NODE_ENV!=="production"){
    app.use(cors())
}

app.use("/api/items",itemsRouter);
app.use("/api/user",userRouter);
app.use("/api/daily-stats",dailyStatsRouter)
app.use("/api/gemini", geminiRouter);    

if(process.env.NODE_ENV==="production"){
    app.use(express.static(path.join(__dirname, "../frontend/dist")));
    app.get("/*splat", (req, res) => {
        res.sendFile(
          path.join(__dirname, "../frontend", "dist", "index.html")
        );
    });
}

app.listen(5001, ()=>{
    console.log("Server has started on port 5001");
});

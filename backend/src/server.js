import express from "express";
import itemsRouter from "./Routes/itemsRoutes.js";
import dotenv from "dotenv";
import {connectDB} from "./Config/db.js";

dotenv.config();

const app=express();

connectDB();

app.use(express.json())

app.use("/api/items",itemsRouter);

app.listen(5001, ()=>{
    console.log("Server has started on port 5001");
});

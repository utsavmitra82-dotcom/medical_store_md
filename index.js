import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import connectDB from "../DB/connection.db.js";
import {registerMedicalOwner } from "../controller/medicalShopOwner.controller.js"; 
//import createMedicine from "../controller/MedData.contoller.js";
import {findvalue} from "./test.js"


const app = express();
app.use(cookieParser());
app.use(cors());
app.use(express.json());
const PORT = 5000;

connectDB();

app.get("/",(req,res)=>{
    res.send("Hello World");
});

app.post("/register", registerMedicalOwner);

//createMedicine("req", "res");
findvalue();

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
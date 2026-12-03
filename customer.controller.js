import Customer from "../module/customer.model.js";
import MedicalShopOwner from "../module/medicalShopOwner.module.js";
import chackingInventory from "./InvChacking.controller.js";


const customerInfromation = async(req,res)=>{
    // using array destachring geting medicin object ID 
     const medicinValue = req

     chackingInventory(medicinValue);
    // The first thing get owner id to understand owner of the medical shop that
    // come from the jwt Authentication 
    try {
    const ownerID = await MedicalShopOwner({ownerName:"Angad Sharma"});
    if(!ownerID) throw Error("Authntication is not complite");
    await Customer.create({
        name:req.name,
        phone:req.phone,
        owner:ownerID,
        purchaseDate:Date.now(),
        medicines:medicinValue,
        totalAmount:190 
    })
        
    } catch (error) {
        console.log(error.message);
    }



}


export default customerInfromation ;
import Inventory from "../module/inventory.model.js";
import customerInfromation from "../controller/customer.controller.js";
import checkAndReduceInventory from "../controller/InvChacking.controller.js";
const dummyData = [
    {
    ownerId: "6b0e96b1edfa1dab396c315f",
    medicineId: "6b0fc62f45a92e255d3761ca",
    quantity: 5,
    manufacturingDate: new Date("2015-10-09T18:30:00.000Z"),
    expiryDate: new Date("2023-09-08T18:30:00.000Z"),
    discount: 20,
    createdAt: new Date("2026-12-03T10:14:54.724Z"),
    updatedAt: new Date("2026-12-03T10:14:54.724Z"),
    },
    {
    ownerId: "6b0e96b1edfa1dab396c315f",
    medicineId: "6b0fce16baa13b1c0dce04f7",
    quantity: 10,
    manufacturingDate: new Date("2015-10-09T18:30:00.000Z"),
    expiryDate: new Date("2023-09-08T18:30:00.000Z"),
    discount: 20,
    createdAt: new Date("2026-12-03T10:16:51.191Z"),
    updatedAt: new Date("2026-12-03T10:16:51.191Z"),
    __v: 0
}
]

const findvalue = async () => {
//const userData = await MedicalShopOwner.findOne({ ownerName: "Angad Sharma" });
const userData = [
     '6b0fc62f45a92e255d3761ca',
     '6b0fce16baa13b1c0dce04f7'
]

checkAndReduceInventory(dummyData);

};

export { findvalue };



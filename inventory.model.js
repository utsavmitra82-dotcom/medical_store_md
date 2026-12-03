import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema({

    ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "MedicalShopOwner",
        required: true
    },

    medicineId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Medicine",
        required: true
    },

    quantity: {
        type: Number,
        required: true,
        default: 0
    },

    manufacturingDate: {
        type: Date
    },

    expiryDate: {
        type: Date,
        required: true
    },

    discount: {
        type: Number,
        default: 0
    }

}, { timestamps: true });

const Inventory = mongoose.model("Inventory", inventorySchema);

export default Inventory;

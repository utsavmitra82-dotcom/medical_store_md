import mongoose from "mongoose";

const medicineSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    strength: String,

    manufacturer: String,

    dosageForm: String
},

{ timestamps: true }

);

const Medicine = mongoose.model("Medicine", medicineSchema);

export default Medicine;
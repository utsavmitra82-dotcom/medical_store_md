import mongoose from "mongoose";

const customerSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "MedicalOwner",
        required: true
    },

    name: {
        type: String,
        required: true,
        trim: true
    },

    phone: {
        type: String,
        required: true,
        trim: true
    },

    purchaseDate: {
        type: Date,
        default: Date.now()
    },

    medicines: [
        {
            medicine: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Medicine"
            },
            quantity: {
                type: Number,
                required: true
            },
            Mfprice: {
                type: Number,
                require: true,
            },
            discount: {
                type: Number
            },
            manufacturingDate: {
                type: Date
            },
            expiryDate: {
                type: Date,
                required: true
            },
            gst: {
                type: Number
            },
            grosePrice: {
                type: Number
            }
        }
    ],

    totalAmount: {
        type: Number,
        required: true
    }
}, { timestamps: true });

const Customer = mongoose.model("Customer", customerSchema);

export default Customer;
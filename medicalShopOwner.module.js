import mongoose from "mongoose";
import bcrypt from "bcrypt";

const medicalShopOwnerSchema = new mongoose.Schema(
  {
    ownerName: {
      type: String,
      required: true,
      trim: true
    },

    ownerEmail: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true,
      select: false
    },

    medicalShopName: {
      type: String,
      required: true,
      trim: true
    },

    ownerPhone: {
      type: String,
      required: true,
      trim: true
    },

    GSTIN: {
      type: String,
      required: true,
      trim: true,
      uppercase: true
    }
  },
  {
    timestamps: true
  }
);

// Hash password before saving
medicalShopOwnerSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 12);
});

// Compare password
medicalShopOwnerSchema.methods.comparePassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

const MedicalShopOwner = mongoose.model(
  "MedicalShopOwner",
  medicalShopOwnerSchema
);

export default MedicalShopOwner;

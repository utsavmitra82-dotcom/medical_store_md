import MedicalShopOwner from "../module/medicalShopOwner.module.js";
import jwt from "jsonwebtoken";

const generateToken = (ownerId) => {
  return jwt.sign(
    { ownerId },
    "your-secret-key",
    { expiresIn: "1d" }
  );
};

const cookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  maxAge: 24 * 60 * 60 * 1000
};

export const loginMedicalOwner = async (req, res) => {
  try {
    const { ownerEmail, password } = req.body;

    const owner = await MedicalShopOwner
      .findOne({ ownerEmail })
      .select("+password");

    if (!owner) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const isPasswordMatch = await owner.comparePassword(password);

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const token = generateToken(owner._id);

    res.cookie("token", token, cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      owner: {
        id: owner._id,
        ownerName: owner.ownerName,
        ownerEmail: owner.ownerEmail,
        medicalShopName: owner.medicalShopName
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
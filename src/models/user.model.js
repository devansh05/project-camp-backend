import mongoose, { Schema } from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    avatar: {
      type: {
        url: String,
        localPath: String
      },
      default: {
        url: `https://placehold.co/200x200`,
        localPath: ""
      }
    },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true // dont give indexes everywhere only index the necessary fields
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    fullName: {
      type: String,
      trim: true
    },
    password: {
      type: String,
      //password is required and the next item is the error message if password is not present
      required: [true, "Password is required"]
    },
    isEmailVerified: {
      type: Boolean,
      default: false
    },
    refreshToken: {
      type: String
    },
    forgotPasswordToken: {
      type: String
    },
    forgotPasswordExpiry: {
      type: Date
    },
    emailVerificationToken: {
      type: String
    },
    emailVerificationExpiry: {
      type: Date
    }
  },
  {
    // this will add 2 more fields automatically CreatedAt and UpdatedAt by mongoose
    timestamps: true
  }
);

// pre hooks to encrypt password on save operation by mongoose with async function
// next is the same one from node middleware that takes the control to next step to continue the existing ongoing process
userSchema.pre("save", async function (next) {
  // only encrypt the password when the password is modified
  if (!this.isModified(this.password)) return next();

  // encrypt the password with 10 rounds of encryption
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// mongoose method here to compare the user entered password and the password already present in database
userSchema.methods.isPasswordCorrect = async function (password) {
  // password is the one coming from user entered field and this.password is coming from database
  return bcrypt.compare(password, this.password);
};

// create access token and refresh token for user authentication
userSchema.methods.generateAccessToken = async function () {
  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
      username: this.username
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY
    }
  );
};

userSchema.methods.generateRefreshToken = async function () {
  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
      username: this.username
    },
    process.env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRY
    }
  );
};

// Create a temporary short lived without data token for user to help with user verification and resetting password
userSchema.methods.generateTemporaryToken = async function () {
  const unHashedToken = crypto.randomBytes(20).toString("hex");
  const hashedToken = crypto
    .createHash("sha256")
    .update(unHashedToken)
    .digest("hex");

  const tokenExpiry = Date.now() + 20 * 60 * 1000; // Expiry in 20 minutes
  return { unHashedToken, hashedToken, tokenExpiry };
};

// 'User' schema name would be automatically converted to 'users' by mongo db
export const User = mongoose.model("User", userSchema);

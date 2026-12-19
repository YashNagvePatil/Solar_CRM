import mongoose from "mongoose";

const dealerProfileSchema = new mongoose.Schema(
  {
    // Common User reference
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    // Dealer business information
    businessName: {
      type: String,
      required: true,
      trim: true,
    },

    contactPerson: {
      type: String,
      trim: true,
    },

    businessType: {
      type: String,
      enum: ["INDIVIDUAL", "PROPRIETORSHIP", "PARTNERSHIP", "COMPANY"],
      default: "INDIVIDUAL",
    },

    // Business identification
    gstNumber: {
      type: String,
      trim: true,
      uppercase: true,
      sparse: true,
    },

    panNumber: {
      type: String,
      trim: true,
      uppercase: true,
      select: false,
    },

    // Business address
    address: {
      street: String,
      city: String,
      district: String,
      state: String,
      pincode: String,
      country: {
        type: String,
        default: "India",
      },
    },

    // Dealer verification
    verificationStatus: {
      type: String,
      enum: ["PENDING", "VERIFIED", "REJECTED"],
      default: "PENDING",
    },

    verifiedAt: {
      type: Date,
      default: null,
    },

    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    rejectionReason: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.panNumber;
        return ret;
      },
    },
    toObject: {
      transform(_doc, ret) {
        delete ret.panNumber;
        return ret;
      },
    },
  }
);

// Indexes
dealerProfileSchema.index({ verificationStatus: 1 });
dealerProfileSchema.index({ businessName: 1 });

const DealerProfile = mongoose.model(
  "DealerProfile",
  dealerProfileSchema
);

export default DealerProfile;

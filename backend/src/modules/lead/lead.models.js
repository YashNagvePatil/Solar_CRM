import mongoose from "mongoose";

const leadSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },

    dealerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "dealer",
      required: true,
    },

    leadNumber: {
      type: String,
      required: true,
    },

    customer: {
      fullName: { type: String, required: true },
      mobile: { type: String, required: true },
      email: String,
      address: String,
    },

    currentStatus: {
      type: String,
      enum: [
        "SUBMITTED",
        "PENDING_SBI",
        "PENDING_INSTALLMENT",
        "PENDING_MEBC",
        "PENDING_ADMIN",
        "RETURNED",
        "REJECTED",
        "APPROVED",
      ],
      default: "SUBMITTED",
    },

    currentTeamId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      default: null,
    },

    currentEmployeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    assignedAt: Date,
    receivedAt: Date,
    completedAt: Date,
  },
  { timestamps: true }
)

const Lead = mongoose.model("Lead", leadSchema);

export default Lead;

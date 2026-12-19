
import mongoose from "mongoose";

const invitationSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    role: {
      type: String,
      enum: ["EMPLOYEE"],
      default: "EMPLOYEE",
      required: true,
    },

    teamId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },

    invitedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    tokenHash: {
      type: String,
      required: true,
      select: false,
    },

    status: {
      type: String,
      enum: [
        "PENDING",
        "ACCEPTED",
        "EXPIRED",
        "REVOKED",
      ],
      default: "PENDING",
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    acceptedAt: {
      type: Date,
      default: null,
    },

    acceptedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.tokenHash;
        return ret;
      },
    },
    toObject: {
      transform(_doc, ret) {
        delete ret.tokenHash;
        return ret;
      },
    },
  }
);

invitationSchema.index({
  organizationId: 1,
  email: 1,
  status: 1,
});

invitationSchema.index(
  { tokenHash: 1 },
  { unique: true }
);

const Invitation = mongoose.model(
  "Invitation",
  invitationSchema
);

export default Invitation;

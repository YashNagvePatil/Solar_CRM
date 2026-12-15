
import mongoose from "mongoose";

const membershipSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    role: {
      type: String,
      enum: ["ADMIN", "EMPLOYEE", "DEALER"],
      required: true,
    },

    teamId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      default: null,
    },

    status: {
      type: String,
      enum: ["INVITED", "ACTIVE", "INACTIVE"],
      default: "INVITED",
    },

    permissions: {
      type: [String],
      default: [],
    },

    employeeCode: {
      type: String,
      trim: true,
    },

    dealerCode: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// One membership per user in an organization
membershipSchema.index(
  { organizationId: 1, userId: 1 },
  { unique: true }
);

// Organization-wise role filtering
membershipSchema.index({
  organizationId: 1,
  role: 1,
  status: 1,
});

// Team-wise employee filtering
membershipSchema.index({
  organizationId: 1,
  teamId: 1,
  role: 1,
});

const Membership = mongoose.model(
  "OrganizationMembership",
  membershipSchema
);

export default Membership;

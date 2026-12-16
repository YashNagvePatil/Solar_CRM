
import mongoose from "mongoose";

const teamSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },
    
   teamId:{
        type: mongoose.Schema.Types.ObjectId,    
   },

    employeeId: {
      type: mongoose.Schema.Types.ObjectId,      
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    code: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Team code unique within an organization
teamSchema.index(
  { organizationId: 1, code: 1 },
  { unique: true }
);

const Team = mongoose.model("Team", teamSchema);

export default Team;

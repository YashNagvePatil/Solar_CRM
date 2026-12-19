import mongoose from "mongoose";
import ApiError from "../../helpers/apiError.js";
import User from "../auth/auth.model.js";
import DealerProfile from "./dealer.model.js";

const VALID_BUSINESS_TYPES = [
  "INDIVIDUAL",
  "PROPRIETORSHIP",
  "PARTNERSHIP",
  "COMPANY",
];

const ALLOWED_ADDRESS_FIELDS = [
  "street",
  "city",
  "district",
  "state",
  "pincode",
  "country",
];

const isValidObjectId = (value) =>
  Boolean(value) &&
  mongoose.Types.ObjectId.isValid(value) &&
  (typeof value !== "string" || /^[0-9a-fA-F]{24}$/.test(value));

const sanitizeProfile = (doc) => {
  if (!doc) return doc;
  const plain = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  delete plain.panNumber;
  return plain;
};

const ensureDealerUser = async (actorUserId) => {
  if (!actorUserId || !isValidObjectId(actorUserId)) {
    throw new ApiError(401, "Authentication is required");
  }

  const user = await User.findById(actorUserId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (!user.isActive) {
    throw new ApiError(403, "Your account is deactivated");
  }

  if (user.role !== "dealer") {
    throw new ApiError(403, "Only dealer accounts can manage a dealer profile");
  }

  return user;
};

const sanitizeAddressObject = (address) => {
  if (!address || typeof address !== "object" || Array.isArray(address)) {
    throw new ApiError(400, "address must be an object");
  }

  const sanitized = {};
  for (const field of ALLOWED_ADDRESS_FIELDS) {
    if (address[field] !== undefined) {
      if (typeof address[field] !== "string") {
        throw new ApiError(400, `address.${field} must be a string`);
      }
      sanitized[field] = address[field].trim();
    }
  }

  return sanitized;
};

export const createDealerProfile = async (actorUserId, payload = {}) => {
  const user = await ensureDealerUser(actorUserId);

  const existingProfile = await DealerProfile.findOne({ userId: user._id });
  if (existingProfile) {
    throw new ApiError(409, "Dealer profile already exists");
  }

  const businessName =
    typeof payload.businessName === "string" ? payload.businessName.trim() : "";
  if (!businessName) {
    throw new ApiError(400, "businessName is required");
  }

  const docData = {
    userId: user._id,
    businessName,
  };

  if (payload.contactPerson !== undefined) {
    if (typeof payload.contactPerson !== "string") {
      throw new ApiError(400, "contactPerson must be a string");
    }
    docData.contactPerson = payload.contactPerson.trim();
  }

  if (payload.businessType !== undefined) {
    const normalizedType =
      typeof payload.businessType === "string"
        ? payload.businessType.trim().toUpperCase()
        : "";
    if (!VALID_BUSINESS_TYPES.includes(normalizedType)) {
      throw new ApiError(
        400,
        `Invalid businessType. Must be one of: ${VALID_BUSINESS_TYPES.join(", ")}`
      );
    }
    docData.businessType = normalizedType;
  }

  if (payload.gstNumber !== undefined) {
    if (typeof payload.gstNumber !== "string") {
      throw new ApiError(400, "gstNumber must be a string");
    }
    const trimmedGst = payload.gstNumber.trim().toUpperCase();
    if (trimmedGst) {
      docData.gstNumber = trimmedGst;
    }
  }

  if (payload.panNumber !== undefined) {
    if (typeof payload.panNumber !== "string") {
      throw new ApiError(400, "panNumber must be a string");
    }
    const trimmedPan = payload.panNumber.trim().toUpperCase();
    if (trimmedPan) {
      docData.panNumber = trimmedPan;
    }
  }

  if (payload.address !== undefined) {
    docData.address = sanitizeAddressObject(payload.address);
  }

  try {
    const profile = await DealerProfile.create(docData);
    await profile.populate("userId", "name email phone role isActive isVerified");
    return sanitizeProfile(profile);
  } catch (error) {
    if (error?.code === 11000) {
      throw new ApiError(409, "Dealer profile already exists");
    }
    throw error;
  }
};

export const getCurrentDealerProfile = async (actorUserId) => {
  const user = await ensureDealerUser(actorUserId);

  const profile = await DealerProfile.findOne({ userId: user._id }).populate(
    "userId",
    "name email phone role isActive isVerified"
  );

  if (!profile) {
    throw new ApiError(404, "Dealer profile not found");
  }

  return sanitizeProfile(profile);
};

export const updateDealerProfile = async (actorUserId, payload = {}) => {
  const user = await ensureDealerUser(actorUserId);

  const updates = {};

  if (payload.businessName !== undefined) {
    if (
      typeof payload.businessName !== "string" ||
      !payload.businessName.trim()
    ) {
      throw new ApiError(400, "businessName must be a non-empty string");
    }
    updates.businessName = payload.businessName.trim();
  }

  if (payload.contactPerson !== undefined) {
    if (typeof payload.contactPerson !== "string") {
      throw new ApiError(400, "contactPerson must be a string");
    }
    updates.contactPerson = payload.contactPerson.trim();
  }

  if (payload.businessType !== undefined) {
    const normalizedType =
      typeof payload.businessType === "string"
        ? payload.businessType.trim().toUpperCase()
        : "";
    if (!VALID_BUSINESS_TYPES.includes(normalizedType)) {
      throw new ApiError(
        400,
        `Invalid businessType. Must be one of: ${VALID_BUSINESS_TYPES.join(", ")}`
      );
    }
    updates.businessType = normalizedType;
  }

  if (payload.gstNumber !== undefined) {
    if (payload.gstNumber !== null && typeof payload.gstNumber !== "string") {
      throw new ApiError(400, "gstNumber must be a string or null");
    }
    updates.gstNumber =
      payload.gstNumber === null ? null : payload.gstNumber.trim().toUpperCase();
  }

  if (payload.panNumber !== undefined) {
    if (payload.panNumber !== null && typeof payload.panNumber !== "string") {
      throw new ApiError(400, "panNumber must be a string or null");
    }
    updates.panNumber =
      payload.panNumber === null ? null : payload.panNumber.trim().toUpperCase();
  }

  if (payload.address !== undefined) {
    const sanitizedAddress = sanitizeAddressObject(payload.address);
    for (const [key, value] of Object.entries(sanitizedAddress)) {
      updates[`address.${key}`] = value;
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(
      400,
      "No valid fields provided for dealer profile update"
    );
  }

  const updatedProfile = await DealerProfile.findOneAndUpdate(
    { userId: user._id },
    { $set: updates },
    { new: true, runValidators: true }
  ).populate("userId", "name email phone role isActive isVerified");

  if (!updatedProfile) {
    throw new ApiError(404, "Dealer profile not found");
  }

  return sanitizeProfile(updatedProfile);
};

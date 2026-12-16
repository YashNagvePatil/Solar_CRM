import * as leadService from "./lead.service.js";

const getOrganizationId = (req) =>
  req.params?.orgId ?? req.params?.organizationId;

const getActorUserId = (req) => req.user?.id ?? req.user?._id ?? null;

const handleControllerError = (error, res, next) => {
  if (error?.statusCode && error.statusCode < 500) {
    return next(error);
  }

  console.error(error);
  const statusCode =
    error?.statusCode >= 500 && error.statusCode < 600 ? error.statusCode : 500;

  return res.status(statusCode).json({
    success: false,
    message: error?.message || "Internal Server Error",
  });
};

export const createLead = async (req, res, next) => {
  try {
    const lead = await leadService.createLead(
      getOrganizationId(req),
      req.body ?? {},
      getActorUserId(req)
    );

    res.status(201).json({
      success: true,
      message: "Lead created successfully",
      lead,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
};

export const getLeads = async (req, res, next) => {
  try {
    const result = await leadService.getLeads(
      getOrganizationId(req),
      req.query ?? {},
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
};

export const getLeadById = async (req, res, next) => {
  try {
    const lead = await leadService.getLeadById(
      getOrganizationId(req),
      req.params?.leadId,
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      lead,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
};

export const updateLead = async (req, res, next) => {
  try {
    const lead = await leadService.updateLead(
      getOrganizationId(req),
      req.params?.leadId,
      req.body ?? {},
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      message: "Lead updated successfully",
      lead,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
};

export const deleteLead = async (req, res, next) => {
  try {
    const lead = await leadService.deleteLead(
      getOrganizationId(req),
      req.params?.leadId,
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      message: "Lead deleted successfully",
      lead,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
};

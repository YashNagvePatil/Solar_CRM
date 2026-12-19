import * as dealerService from "./dealer.service.js";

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

export const createDealerProfile = async (req, res, next) => {
  try {
    const dealer = await dealerService.createDealerProfile(
      getActorUserId(req),
      req.body ?? {}
    );

    res.status(201).json({
      success: true,
      message: "Dealer profile created successfully",
      dealer,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
};

export const getCurrentDealerProfile = async (req, res, next) => {
  try {
    const dealer = await dealerService.getCurrentDealerProfile(
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      dealer,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
};

export const updateDealerProfile = async (req, res, next) => {
  try {
    const dealer = await dealerService.updateDealerProfile(
      getActorUserId(req),
      req.body ?? {}
    );

    res.status(200).json({
      success: true,
      message: "Dealer profile updated successfully",
      dealer,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
};

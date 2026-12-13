import {
  REFRESH_TOKEN_COOKIE_NAME,
  getRefreshCookieOptions,
  getClearRefreshCookieOptions,
} from "../../helpers/token.helper.js";
import { extractBearerToken } from "../../middlewares/auth.middleware.js";
import * as authService from "./auth.service.js";

export const registerAdmin = async (req, res) => {
  const issueSession = !req.user;
  const { user, accessToken, refreshToken } = await authService.registerAdmin(
    req.body,
    { issueSession }
  );

  if (refreshToken) {
    res.cookie(REFRESH_TOKEN_COOKIE_NAME, refreshToken, getRefreshCookieOptions());
  }

  return res.status(201).json({
    success: true,
    message: "Admin registered successfully",
    data: {
      user,
      ...(accessToken && { accessToken }),
    },
  });
};

export const registerDealer = async (req, res) => {
  const { user } = await authService.registerDealer(req.body);

  return res.status(201).json({
    success: true,
    message: "Dealer registered successfully",
    data: {
      user,
    },
  });
};

export const login = async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.loginUser(req.body);

  res.cookie(REFRESH_TOKEN_COOKIE_NAME, refreshToken, getRefreshCookieOptions());

  return res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      user,
      accessToken,
    },
  });
};

export const refresh = async (req, res, next) => {
  const token = req.cookies?.[REFRESH_TOKEN_COOKIE_NAME];

  try {
    const { accessToken, refreshToken } = await authService.refreshUserTokens(token);

    res.cookie(REFRESH_TOKEN_COOKIE_NAME, refreshToken, getRefreshCookieOptions());

    return res.status(200).json({
      success: true,
      message: "Access token refreshed successfully",
      data: {
        accessToken,
      },
    });
  } catch (err) {
    res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, getClearRefreshCookieOptions());
    return next(err);
  }
};

export const logout = async (req, res, next) => {
  const accessToken = extractBearerToken(req);
  const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE_NAME];

  res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, getClearRefreshCookieOptions());

  try {
    await authService.logoutUser({ accessToken, refreshToken });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (err) {
    return next(err);
  }
};

export const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "User profile fetched successfully",
    data: {
      user: req.user,
    },
  });
};

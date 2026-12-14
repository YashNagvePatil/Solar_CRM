import * as authService from "./auth.service.js";
import User from "./auth.model.js";
import ApiError from "../../helpers/apiError.js";

const setRefreshCookie = (res, token) => {
  res.cookie("refreshToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/auth",
  });
};

const clearRefreshCookie = (res) => {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/auth",
  });
};

// POST /api/auth/admin/register
export const registerAdmin = async (req, res, next) => {
  try {
    // Only bootstrap the first Admin without an existing Admin.
    const adminExists = await User.exists({ role: "admin" });

    if (adminExists) {
      const authHeader = req.headers.authorization;
      if (!authHeader?.startsWith("Bearer ")) {
        throw new ApiError(401, "Admin authentication is required");
      }

      const { verifyAccessToken } = await import("../../helpers/token.helper.js");
      let decoded;

      try {
        decoded = verifyAccessToken(authHeader.slice(7));
      } catch {
        throw new ApiError(401, "Invalid or expired access token");
      }

      if (decoded.role !== "admin") {
        throw new ApiError(403, "Admin access required");
      }
    }

    const result = await authService.registerAdmin(req.body);

    res.status(201).json({
      success: true,
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/dealer/register
export const registerDealer = async (req, res, next) => {
  try {
    const result = await authService.registerDealer(req.body);

    res.status(201).json({
      success: true,
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
};

// Login
export const login = async (req, res, next) => {
  try {
    const result = await authService.loginUser(req.body);
    setRefreshCookie(res, result.refreshToken);

    const { refreshToken, ...response } = result;

    res.status(200).json({ success: true, ...response });
  } catch (error) {
    next(error);
  }
};

// Refresh token
// export const refresh = async (req, res, next) => {
//   try {
//     const result = await authService.refreshUserTokens(
//       req.cookies?.refreshToken
//     );

//     setRefreshCookie(res, result.refreshToken);

//     res.status(200).json({
//       success: true,
//       accessToken: result.accessToken,
//     });
//   } catch (error) {
//     next(error);
//   }
// };


export const refresh = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;

    if (!token || token === "undefined") {
      throw new ApiError(401, "Refresh token cookie is missing. Login again.");
    }

    const result = await authService.refreshUserTokens(token);

    setRefreshCookie(res, result.refreshToken);

    res.status(200).json({
      success: true,
      accessToken: result.accessToken,
    });
  } catch (error) {
    next(error);
  }
};

// Logout
export const logout = async (req, res, next) => {
  try {
    await authService.logoutUser({
      accessToken: req.headers.authorization?.startsWith("Bearer ")
        ? req.headers.authorization.slice(7)
        : undefined,
      refreshToken: req.cookies?.refreshToken,
    });

    clearRefreshCookie(res);

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Current logged-in user
export const me = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      user: req.user,
    });
  } catch (error) {
    next(error);
  }
};

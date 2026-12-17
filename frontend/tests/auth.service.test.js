import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { API_BASE_URL, AUTH_ENDPOINTS } from "../src/api/api.config.js";
import apiClient, { tokenStorage } from "../src/api/axios.js";
import authService, { extractApiError } from "../src/features/auth/services/auth.service.js";
import {
  validateLoginForm,
  validateRegisterForm,
} from "../src/features/auth/ui/auth.constants.js";

const restorers = [];
const stubMethod = (target, method, impl) => {
  const original = target[method];
  target[method] = impl;
  restorers.push(() => {
    target[method] = original;
  });
};

afterEach(() => {
  while (restorers.length > 0) {
    restorers.pop()();
  }
});

describe("frontend auth service & validation", () => {
  it("centralizes API base URL and auth endpoints", () => {
    assert.equal(API_BASE_URL, "http://localhost:5000/api");
    assert.equal(AUTH_ENDPOINTS.LOGIN, "/auth/login");
    assert.equal(AUTH_ENDPOINTS.ADMIN_REGISTER, "/auth/admin/register");
    assert.equal(AUTH_ENDPOINTS.DEALER_REGISTER, "/auth/dealer/register");
    assert.equal(AUTH_ENDPOINTS.LOGOUT, "/auth/logout");
    assert.equal(AUTH_ENDPOINTS.REFRESH, "/auth/refresh");
  });

  it("validates login and register forms accurately", () => {
    const loginErrors = validateLoginForm({ email: "bad", password: "" });
    assert.equal(loginErrors.email, "Enter a valid email address");
    assert.equal(loginErrors.password, "Password is required");

    assert.deepEqual(
      validateLoginForm({ email: "admin@solar.com", password: "secret" }),
      {}
    );

    const regErrors = validateRegisterForm({
      name: " ",
      email: "invalid",
      phone: "123",
      password: "123",
      confirmPassword: "456",
    });
    assert.equal(regErrors.name, "Full name is required");
    assert.equal(regErrors.email, "Enter a valid email address");
    assert.ok(regErrors.phone);
    assert.equal(regErrors.password, "Password must be at least 6 characters");
    assert.equal(regErrors.confirmPassword, "Passwords do not match");
  });

  it("normalizes payloads and persists tokens on login and clears on logout", async () => {
    let posted = null;
    stubMethod(apiClient, "post", async (url, body) => {
      posted = { url, body };
      return {
        data: {
          success: true,
          user: { _id: "u1", email: "admin@solar.com", role: "admin" },
          accessToken: "jwt-token-123",
        },
      };
    });

    let storedToken = null;
    let storedUser = null;
    stubMethod(tokenStorage, "setAccessToken", (t) => {
      storedToken = t;
    });
    stubMethod(tokenStorage, "setUser", (u) => {
      storedUser = u;
    });
    stubMethod(tokenStorage, "clear", () => {
      storedToken = null;
      storedUser = null;
    });

    const loginRes = await authService.loginAdmin({
      email: " ADMIN@Solar.com ",
      password: "password123",
    });

    assert.equal(posted.url, AUTH_ENDPOINTS.LOGIN);
    assert.equal(posted.body.email, "admin@solar.com");
    assert.equal(posted.body.role, "admin");
    assert.equal(storedToken, "jwt-token-123");
    assert.equal(storedUser.role, "admin");
    assert.equal(loginRes.success, true);

    await authService.logout();
    assert.equal(posted.url, AUTH_ENDPOINTS.LOGOUT);
    assert.equal(storedToken, null);
    assert.equal(storedUser, null);
  });

  it("extracts backend ApiError messages cleanly", () => {
    const err = {
      response: { data: { message: "Access denied for dealer login" } },
    };
    assert.equal(extractApiError(err), "Access denied for dealer login");
    assert.equal(
      extractApiError({ message: "Network Error" }),
      "Unable to reach the server. Please check your connection and try again."
    );
  });
});

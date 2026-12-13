import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const baseMongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/solar_crm";
process.env.MONGO_URI =
  process.env.TEST_MONGO_URI ||
  baseMongoUri.replace(
    /^(mongodb(?:\+srv)?:\/\/[^/]+)(?:\/[^?]*)?/,
    "$1/solar_crm_auth_test"
  );

const { default: app } = await import("../src/app.js");
const { JWT_SECRET } = await import("../src/config/config.js");

let server;
let baseUrl;

const parseSetCookie = (res) => {
  const raw = res.headers.getSetCookie?.() || [];
  const cookies = {};
  for (const entry of raw) {
    const [pair, ...attrs] = entry.split(";").map((s) => s.trim());
    const eqIdx = pair.indexOf("=");
    if (eqIdx === -1) continue;
    const name = pair.slice(0, eqIdx);
    const value = pair.slice(eqIdx + 1);
    cookies[name] = {
      value,
      raw: entry,
      attrs: attrs.map((a) => a.toLowerCase()),
    };
  }
  return cookies;
};

test.before(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await mongoose.connection.dropDatabase();

  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("Full Admin & Dealer Auth API flow", async (t) => {
  let adminAccessToken;
  let dealerAccessToken;
  let dealerRefreshCookie;

  await t.test("1. Initial Admin registration succeeds when no Admin exists", async () => {
    const res = await fetch(`${baseUrl}/api/auth/admin/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Primary Admin",
        email: "admin1@solarcrm.com",
        password: "Password123!",
        phone: "9876543210",
      }),
    });
    const body = await res.json();
    const cookies = parseSetCookie(res);

    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.data.user.role, "admin");
    assert.equal(body.data.user.password, undefined);
    assert.equal(body.data.user.refreshToken, undefined);
    assert.equal(body.data.refreshToken, undefined);
    assert.ok(body.data.accessToken);
    assert.ok(cookies.refreshToken?.value);
    assert.ok(cookies.refreshToken.attrs.includes("httponly"));
    assert.ok(cookies.refreshToken.attrs.includes("path=/api/auth"));
    assert.ok(cookies.refreshToken.attrs.some((a) => a.startsWith("samesite=")));
    adminAccessToken = body.data.accessToken;
  });

  await t.test("9. Admin registration after first Admin exists fails without auth", async () => {
    const res = await fetch(`${baseUrl}/api/auth/admin/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Rogue Admin",
        email: "rogue@solarcrm.com",
        password: "Password123!",
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 401);
    assert.equal(body.success, false);
  });

  await t.test("2. Admin login returns accessToken and httpOnly refreshToken cookie", async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin1@solarcrm.com",
        password: "Password123!",
      }),
    });
    const body = await res.json();
    const cookies = parseSetCookie(res);

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.user.role, "admin");
    assert.equal(body.data.refreshToken, undefined);
    assert.ok(body.data.accessToken);
    assert.ok(cookies.refreshToken?.value);
    assert.ok(cookies.refreshToken.attrs.includes("httponly"));
    adminAccessToken = body.data.accessToken;
  });

  await t.test("9b. Authenticated Admin can register a second Admin without overwriting cookie", async () => {
    const res = await fetch(`${baseUrl}/api/auth/admin/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminAccessToken}`,
      },
      body: JSON.stringify({
        name: "Secondary Admin",
        email: "admin2@solarcrm.com",
        password: "Password123!",
      }),
    });
    const body = await res.json();
    const cookies = parseSetCookie(res);

    assert.equal(res.status, 201);
    assert.equal(body.data.user.role, "admin");
    assert.equal(cookies.refreshToken, undefined);
  });

  await t.test("3a. Dealer registration without auth fails with 401", async () => {
    const res = await fetch(`${baseUrl}/api/auth/dealer/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Unauth Dealer",
        email: "unauthdealer@solarcrm.com",
        password: "Password123!",
      }),
    });
    assert.equal(res.status, 401);
  });

  await t.test("3b. Authenticated Admin can register a Dealer without overwriting Admin cookie", async () => {
    const res = await fetch(`${baseUrl}/api/auth/dealer/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminAccessToken}`,
      },
      body: JSON.stringify({
        name: "Solar Dealer One",
        email: "dealer1@solarcrm.com",
        password: "Password123!",
        phone: "9123456789",
      }),
    });
    const body = await res.json();
    const cookies = parseSetCookie(res);

    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.data.user.role, "dealer");
    assert.equal(body.data.user.password, undefined);
    assert.equal(cookies.refreshToken, undefined);
  });

  await t.test("4. Dealer login succeeds and sets httpOnly refreshToken cookie", async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "dealer1@solarcrm.com",
        password: "Password123!",
      }),
    });
    const body = await res.json();
    const cookies = parseSetCookie(res);

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.user.role, "dealer");
    assert.equal(body.data.refreshToken, undefined);
    assert.ok(body.data.accessToken);
    assert.ok(cookies.refreshToken?.value);
    assert.ok(cookies.refreshToken.attrs.includes("httponly"));
    dealerAccessToken = body.data.accessToken;
    dealerRefreshCookie = cookies.refreshToken.value;
  });

  await t.test("10. Dealer cannot register another Dealer or Admin (403 Forbidden)", async () => {
    const resDealer = await fetch(`${baseUrl}/api/auth/dealer/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${dealerAccessToken}`,
      },
      body: JSON.stringify({
        name: "Dealer Two",
        email: "dealer2@solarcrm.com",
        password: "Password123!",
      }),
    });
    assert.equal(resDealer.status, 403);

    const resAdmin = await fetch(`${baseUrl}/api/auth/admin/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${dealerAccessToken}`,
      },
      body: JSON.stringify({
        name: "Admin Two",
        email: "admin2@solarcrm.com",
        password: "Password123!",
      }),
    });
    assert.equal(resAdmin.status, 403);
  });

  await t.test("5. GET /api/auth/me returns authenticated profile", async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${dealerAccessToken}` },
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.data.user.email, "dealer1@solarcrm.com");
    assert.equal(body.data.user.role, "dealer");
    assert.equal(body.data.user.password, undefined);
  });

  await t.test("6. Refresh rotates tokens and invalidates previous refresh token", async () => {
    const oldCookie = dealerRefreshCookie;
    const res = await fetch(`${baseUrl}/api/auth/refresh`, {
      method: "POST",
      headers: { Cookie: `refreshToken=${oldCookie}` },
    });
    const body = await res.json();
    const cookies = parseSetCookie(res);

    assert.equal(res.status, 200);
    assert.ok(body.data.accessToken);
    assert.equal(body.data.refreshToken, undefined);
    assert.ok(cookies.refreshToken?.value);
    assert.notEqual(cookies.refreshToken.value, oldCookie);

    const rotatedCookie = cookies.refreshToken.value;

    // Reusing old token must fail with 401 AND revoke the active session
    const reuseRes = await fetch(`${baseUrl}/api/auth/refresh`, {
      method: "POST",
      headers: { Cookie: `refreshToken=${oldCookie}` },
    });
    assert.equal(reuseRes.status, 401);

    // After reuse detection, rotated token should also be revoked
    const afterReuseRes = await fetch(`${baseUrl}/api/auth/refresh`, {
      method: "POST",
      headers: { Cookie: `refreshToken=${rotatedCookie}` },
    });
    assert.equal(afterReuseRes.status, 401);
  });

  await t.test("7. Logout invalidates refresh session and clears cookie", async () => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "dealer1@solarcrm.com",
        password: "Password123!",
      }),
    });
    const loginBody = await loginRes.json();
    const loginCookies = parseSetCookie(loginRes);
    const freshAccess = loginBody.data.accessToken;
    const freshRefresh = loginCookies.refreshToken.value;

    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${freshAccess}`,
        Cookie: `refreshToken=${freshRefresh}`,
      },
    });
    const logoutCookies = parseSetCookie(logoutRes);
    assert.equal(logoutRes.status, 200);
    assert.equal(logoutCookies.refreshToken?.value, "");

    const refreshAfterLogout = await fetch(`${baseUrl}/api/auth/refresh`, {
      method: "POST",
      headers: { Cookie: `refreshToken=${freshRefresh}` },
    });
    assert.equal(refreshAfterLogout.status, 401);
  });

  await t.test("8. Invalid credentials, missing fields, expired token, and unauthorized requests", async () => {
    const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin1@solarcrm.com",
        password: "WrongPassword",
      }),
    });
    assert.equal(badLogin.status, 401);

    const missingFields = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "not-an-email" }),
    });
    const missingBody = await missingFields.json();
    assert.equal(missingFields.status, 400);
    assert.ok(Array.isArray(missingBody.errors));

    const expiredToken = jwt.sign(
      { id: "000000000000000000000001", role: "admin" },
      JWT_SECRET,
      { expiresIn: "-10s" }
    );
    const expiredRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${expiredToken}` },
    });
    assert.equal(expiredRes.status, 401);

    const noTokenRes = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(noTokenRes.status, 401);

    const dupEmailRes = await fetch(`${baseUrl}/api/auth/dealer/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminAccessToken}`,
      },
      body: JSON.stringify({
        name: "Duplicate Dealer",
        email: "dealer1@solarcrm.com",
        password: "Password123!",
      }),
    });
    assert.equal(dupEmailRes.status, 409);

    const roleMismatchLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "dealer1@solarcrm.com",
        password: "Password123!",
        role: "admin",
      }),
    });
    assert.equal(roleMismatchLogin.status, 403);
  });
});

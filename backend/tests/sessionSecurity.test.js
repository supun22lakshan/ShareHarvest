const test = require("node:test");
const assert = require("node:assert/strict");
const { setSessionCookie, clearSessionCookie, readSessionCookie, COOKIE_NAME } = require("../utils/sessionCookie");
const verifySameOrigin = require("../middleware/verifySameOrigin");

test("session cookie is HttpOnly, Secure in production, and SameSite Lax", () => {
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  let captured;
  setSessionCookie({ cookie: (name, value, options) => { captured = { name, value, options }; } }, "signed.session.token");
  assert.equal(captured.name, COOKIE_NAME);
  assert.equal(captured.value, "signed.session.token");
  assert.equal(captured.options.httpOnly, true);
  assert.equal(captured.options.secure, true);
  assert.equal(captured.options.sameSite, "lax");
  assert.equal(captured.options.path, "/api");
  if (previous === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = previous;
});

test("session cookie can be read and cleared with matching cookie scope", () => {
  const req = { headers: { cookie: `theme=dark; ${COOKIE_NAME}=signed.token.value` } };
  assert.equal(readSessionCookie(req), "signed.token.value");
  let cleared;
  clearSessionCookie({ clearCookie: (name, options) => { cleared = { name, options }; } });
  assert.equal(cleared.name, COOKIE_NAME);
  assert.equal(cleared.options.httpOnly, true);
  assert.equal(cleared.options.path, "/api");
});

test("state-changing requests accept configured origins and reject foreign origins", () => {
  const previous = process.env.CLIENT_URL;
  process.env.CLIENT_URL = "https://share-harvest.vercel.app";
  let passed = false;
  verifySameOrigin({ method: "POST", headers: { origin: "https://share-harvest.vercel.app" } }, {}, () => { passed = true; });
  assert.equal(passed, true);

  const res = {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
  verifySameOrigin({ method: "PATCH", headers: { origin: "https://attacker.example" } }, res, () => { passed = true; });
  assert.equal(res.statusCode, 403);
  if (previous === undefined) delete process.env.CLIENT_URL;
  else process.env.CLIENT_URL = previous;
});

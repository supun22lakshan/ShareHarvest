const COOKIE_NAME = "shareharvest_session";
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/api",
});

const setSessionCookie = (res, token) => {
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: MAX_AGE_MS });
};

const clearSessionCookie = (res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions());
};

const readSessionCookie = (req) => {
  const cookieHeader = req.headers.cookie || "";
  const item = cookieHeader.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE_NAME}=`));
  if (!item) return null;
  try { return decodeURIComponent(item.slice(COOKIE_NAME.length + 1)); }
  catch { return null; }
};

module.exports = { COOKIE_NAME, setSessionCookie, clearSessionCookie, readSessionCookie };

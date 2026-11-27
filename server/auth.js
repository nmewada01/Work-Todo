const jwt = require("jsonwebtoken");
const objectIdPattern = /^[a-f\d]{24}$/i;

const createAuthenticateToken = (jwtSecret) => (req, res, next) => {
  const authorization = req.get("authorization") || "";
  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ msg: "Authentication required" });
  }

  try {
    const payload = jwt.verify(token, jwtSecret);
    if (
      typeof payload.sub !== "string" ||
      !objectIdPattern.test(payload.sub)
    ) {
      return res.status(401).json({ msg: "Invalid authentication token" });
    }

    req.auth = { userId: payload.sub };
    return next();
  } catch {
    return res.status(401).json({ msg: "Invalid or expired authentication token" });
  }
};

module.exports = { createAuthenticateToken };

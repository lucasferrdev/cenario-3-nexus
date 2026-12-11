const jwt = require("jsonwebtoken");

function authenticateToken(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).json({ error: "Autenticação necessária" });
    return;
  }

  const token = header.slice("Bearer ".length).trim();

  if (!token || !process.env.JWT_SECRET) {
    res.status(401).json({ error: "Autenticação necessária" });
    return;
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.sub, email: payload.email };
    next();
  } catch {
    res.status(401).json({ error: "Token inválido" });
  }
}

module.exports = authenticateToken;

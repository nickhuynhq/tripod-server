import jwt from "jsonwebtoken";

// Every token, including Google sign-ins, is issued by this server, so every
// token is verified against SECRET_KEY.
const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) return res.status(401).json({ message: "Unauthenticated" });

  try {
    const decodedData = jwt.verify(token, process.env.SECRET_KEY);

    req.userId = decodedData.id;
    req.userName = decodedData.name;

    next();
  } catch {
    res.status(401).json({ message: "Unauthenticated" });
  }
};

export default auth;

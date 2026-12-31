export const USERS = ["alice", "bob", "carol"];

export const auth = (req, res, next) => {
  req.user = req.get("x-user"); // mocked auth
  if (!USERS.includes(req.user))
    return res.status(401).json({ error: "Unknown user" });
  next();
};

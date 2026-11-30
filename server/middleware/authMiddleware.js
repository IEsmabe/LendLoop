const jwt = require("jsonwebtoken");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const protect = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentication required."
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.user = decoded;

    next();

  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired authentication token."
    });
  }
};



const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {

        // Check if user is authenticated
        if (!req.user) {
            return res.status(401).json({
                message: "Authentication required."
            });
        }

        // Check user role
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "You are not authorized to perform this action."
            });
        }

        next();
    };
};


module.exports = {
  protect,
  authorizeRoles
};
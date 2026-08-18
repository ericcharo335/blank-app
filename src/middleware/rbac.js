export const authorizeRole = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized: Missing authentication context.' });
    }

    const { role } = req.user;
    if (!allowedRoles.includes(role)) {
      return res.status(403).json({ 
        error: 'Forbidden: Your enterprise role lacks permissions to execute this agent node.',
        requiredRoles: allowedRoles,
        currentRole: role 
      });
    }
    next();
  };
};

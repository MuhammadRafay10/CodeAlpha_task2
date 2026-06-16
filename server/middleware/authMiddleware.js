const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    let token;

    // Check 1: Kya request ke headers mein Authorization token bheja gaya hai?
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Token ko "Bearer <token_string>" mein se alag karna
            token = req.headers.authorization.split(' ')[1];

            // Token ko verify (decode) karna hamari secret key ke sath
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Token mein se user ki ID nikal kar database se user ka data dhoondna (password ke bina)
            req.user = await User.findById(decoded.id).select('-password');

            // Agar sab sahi hai, toh next() function ko call karna taake request agle controller par ja sake
            next();
        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    // Check 2: Agar token mila hi nahi
    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token provided' });
    }
};

module.exports = { protect };
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// ==========================================
// 1. USER REGISTRATION (NEW ACCOUNT)
// ==========================================
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check 1: Kya user ne saari fields fill ki hain?
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Please enter all fields' });
        }

        // Check 2: Kya yeh email pehle se register hai?
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }

        // Passwords Security: Plain password ko hash (encrypt) karna
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // New User create karna database mein
        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        if (user) {
            // Agar user successfully ban jaye, toh use response aur login token bhejna
            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                token: generateToken(user._id)
            });
        } else {
            res.status(400).json({ message: 'Invalid user data received' });
        }

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ==========================================
// 2. USER LOGIN (EXISTING ACCOUNT)
// ==========================================
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check 1: Kya dono fields entered hain?
        if (!email || !password) {
            return res.status(400).json({ message: 'Please enter all fields' });
        }

        // Check 2: User ko database mein dhoondna via Email
        const user = await User.findOne({ email });

        // Check 3: Agar user mil jaye toh password match karna
        if (user && (await bcrypt.compare(password, user.password))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                token: generateToken(user._id)
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// JWT Token Generate karne ka Helper Function
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d' // Token 30 din tak valid rahega
    });
};
// ==========================================
// 3. FOLLOW / UNFOLLOW A USER
// ==========================================
const followUser = async (req, res) => {
    try {
        // Jis bande ko follow karna hai uski ID URL se milegi
        const userToFollow = await User.findById(req.params.id);
        // Jo banda khud follow kar raha hai (logged-in user) uski ID authMiddleware se milegi
        const loggedInUser = await User.findById(req.user._id);

        if (!userToFollow) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check 1: Kahin user khud ko hi follow karne ki koshish toh nahi kar raha?
        if (req.params.id === req.user._id.toString()) {
            return res.status(400).json({ message: 'You cannot follow yourself' });
        }

        // Check 2: Kya pehle se follow kiya hua hai?
        const isFollowing = loggedInUser.following.includes(req.params.id);

        if (isFollowing) {
            // Agar pehle se following hai, toh UNFOLLOW kar dein
            // 1. Apni following list se uski ID nikalein
            loggedInUser.following = loggedInUser.following.filter(id => id.toString() !== req.params.id);
            // 2. Us bande ki followers list se apni ID nikalein
            userToFollow.followers = userToFollow.followers.filter(id => id.toString() !== req.user._id.toString());

            await loggedInUser.save();
            await userToFollow.save();

            return res.status(200).json({ message: 'User unfollowed successfully' });
        } else {
            // Agar follow nahi kiya hua, toh FOLLOW kar dein
            // 1. Apni following list mein uski ID daalein
            loggedInUser.following.push(req.params.id);
            // 2. Us bande ki followers list mein apni ID daalein
            userToFollow.followers.push(req.user._id);

            await loggedInUser.save();
            await userToFollow.save();

            return res.status(200).json({ message: 'User followed successfully' });
        }

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { registerUser, loginUser, followUser }; // <-- followUser add kiya
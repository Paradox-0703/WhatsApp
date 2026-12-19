const User = require('../models/User')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // checking required fields
        if (!username || !email || !password) {
            return res.status(400).json({
                message: 'All fields are required'
            })
        }
        // checking existing mails
        const existingUser = await User.findOne({
            email: email.toLowerCase().trim()
        })
        if (existingUser) {
            return res.status(409).json({
                message: 'email already exist'
            })
        }
        // hashshing pass
        const hashedPassword = await bcrypt.hash(password, 10);
        // creating user
        const user = await User.create({
            username,
            email,
            password: hashedPassword
        })
        res.status(201).json({
            message: 'registration successfull',
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        })
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Email already registered'
            })
        }
        res.status(500).json({
            message: 'server error'
        })
    }
}
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and pass are required'
            })
        }
        // finding user
        const user = await User.findOne({
            email: email.toLowerCase().trim()
        }).select('+password')
        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            })
        }
        // compare password
        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid email or password'
            })
        }
        // generate JWT
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' })
        res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

module.exports = { registerUser,loginUser };
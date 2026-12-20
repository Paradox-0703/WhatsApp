const User = require('../models/User')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const {
    createVerificationToken,
    hashVerificationToken,
    sendVerificationEmail
} = require('../services/emailService');

const buildAuthPayload = (user) => ({
    token: jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    ),
    user: {
        id: user._id,
        username: user.username,
        email: user.email
    }
});

const sendNewVerificationEmail = async (user) => {
    const { token, tokenHash, expiresAt } = createVerificationToken();

    user.emailVerificationToken = tokenHash;
    user.emailVerificationExpires = expiresAt;
    await user.save();

    await sendVerificationEmail({
        email: user.email,
        username: user.username,
        token
    });
};

const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // checking required fields
        if (!username || !email || !password) {
            return res.status(400).json({
                message: 'All fields are required'
            })
        }
        const normalizedEmail = email.toLowerCase().trim();

        // checking existing mails
        const existingUser = await User.findOne({
            email: normalizedEmail
        }).select('+emailVerificationExpires');
        if (existingUser) {
            if (!existingUser.isVerified) {
                const isExpired =
                    !existingUser.emailVerificationExpires ||
                    existingUser.emailVerificationExpires <= new Date();

                if (isExpired) {
                    await User.deleteOne({ _id: existingUser._id, isVerified: false });
                } else {
                    await sendNewVerificationEmail(existingUser);

                    return res.status(201).json({
                        message: 'A new verification email has been sent. Please verify your email within 5 minutes to activate your account.',
                        needsVerification: true,
                        email: existingUser.email
                    });
                }
            } else {
                return res.status(409).json({
                    message: 'Email already exists'
                });
            }
        }
        // hashshing pass
        const hashedPassword = await bcrypt.hash(password, 10);
        // creating user
        const user = await User.create({
            username,
            email: normalizedEmail,
            password: hashedPassword
        })

        await sendNewVerificationEmail(user);

        res.status(201).json({
            message: 'Registration successful. Check your email and verify your account within 5 minutes.',
            needsVerification: true,
            email: user.email
        })
    } catch (error) {
        console.error('Registration error:', error);
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Email already registered'
            })
        }
        res.status(503).json({
            message: 'Could not send verification email. Please try again later.'
        })
    }
}

const verifyEmail = async (req, res) => {
    try {
        const { token } = req.body;

        if (typeof token !== 'string' || !/^[a-f0-9]{64}$/i.test(token)) {
            return res.status(400).json({ message: 'Invalid verification link' });
        }

        const user = await User.findOne({
            emailVerificationToken: hashVerificationToken(token),
            emailVerificationExpires: { $gt: new Date() }
        }).select('+emailVerificationToken +emailVerificationExpires');

        if (!user) {
            return res.status(400).json({
                message: 'This verification link is invalid or has expired. Unverified accounts are removed after 5 minutes, so please register again.'
            });
        }

        user.isVerified = true;
        user.emailVerificationToken = null;
        user.emailVerificationExpires = null;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Email verified successfully. Redirecting to chat...',
            ...buildAuthPayload(user)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Could not verify email' });
    }
};

const resendVerificationEmail = async (req, res) => {
    try {
        const { email } = req.body;
        const normalizedEmail = typeof email === 'string' ? email.toLowerCase().trim() : '';

        if (!normalizedEmail) {
            return res.status(400).json({ message: 'Email is required' });
        }

        const user = await User.findOne({ email: normalizedEmail }).select('+emailVerificationExpires');

        if (user && !user.isVerified) {
            const isExpired =
                !user.emailVerificationExpires ||
                user.emailVerificationExpires <= new Date();

            if (isExpired) {
                await User.deleteOne({ _id: user._id, isVerified: false });
            } else {
                await sendNewVerificationEmail(user);
            }
        }

        res.status(200).json({
            message: 'If that email belongs to an unverified account, a verification link has been sent.'
        });
    } catch (error) {
        console.error(error);
        res.status(503).json({ message: 'Could not send verification email. Please try again later.' });
    }
};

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
        }).select('+password +emailVerificationExpires');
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
        if (!user.isVerified) {
            const isExpired =
                !user.emailVerificationExpires ||
                user.emailVerificationExpires <= new Date();

            if (isExpired) {
                await User.deleteOne({ _id: user._id, isVerified: false });
                return res.status(401).json({
                    message: 'Your verification window expired and your account was removed. Please register again.'
                });
            }

            return res.status(403).json({
                message: 'Please verify your email before logging in.',
                needsVerification: true,
                email: user.email
            });
        }
        res.status(200).json({
            message: 'Login successful',
            ...buildAuthPayload(user)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

module.exports = {
    registerUser,
    loginUser,
    verifyEmail,
    resendVerificationEmail
};

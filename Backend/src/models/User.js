const mongoose=require('mongoose')

const userSchema = new mongoose.Schema({

    username: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 30
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },

    password: {
        type: String,
        required: true,
        select: false
    },

    profilePicture: {
        type: String,
        default: ''
    },

    isVerified: {
        type: Boolean,
        default: false
    },

    emailVerificationToken: {
        type: String,
        select: false,
        default: null
    },

    emailVerificationExpires: {
        type: Date,
        select: false,
        default: null
    },

    isOnline: {
        type: Boolean,
        default: false
    },

    lastSeen: {
        type: Date,
        default: null
    }

}, {
    timestamps: true
});

userSchema.index(
    { emailVerificationExpires: 1 },
    {
        expireAfterSeconds: 0,
        partialFilterExpression: { isVerified: false }
    }
);

const User=mongoose.model('User',userSchema)
module.exports=User

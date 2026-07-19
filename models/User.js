import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
{
    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true,
        minlength: 6
    },

    phone: {
        type: String,
        required: function () {
            return this.userType === "service_provider";
        },
        default: ""
    },

    userType: {
        type: String,
        enum: ["customer", "service_provider", "admin"],
        default: "customer"
    },

    averageRating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },

    totalReviews: {
        type: Number,
        default: 0
    }

},
{
    timestamps: true
});


// Hash password before saving

userSchema.pre("save", async function (next) {

    if (!this.isModified("password")) {
        return next();
    }

    this.password = await bcrypt.hash(this.password, 10);

    next();

});


// Compare password helper

userSchema.methods.comparePassword = async function (password) {

    return bcrypt.compare(password, this.password);

};


export default mongoose.model("User", userSchema);
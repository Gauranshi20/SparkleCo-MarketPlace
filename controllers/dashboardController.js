import Service from '../models/Service.js';
import User from '../models/User.js';
import Booking from '../models/Booking.js';

export const showDashboard = async (req, res) => {
    try {

        const services = await Service.find()
            .populate("createdBy", "name email userType")
            .sort({ createdAt: -1 })
            .limit(10);

        let userServices = [];
        let bookings = [];

        if (req.user.userType === "service_provider") {

            userServices = await Service.find({
                createdBy: req.user._id
            }).sort({ createdAt: -1 });

        } else {

            bookings = await Booking.find({
                customer: req.user._id
            })
            .populate("service")
            .sort({ createdAt: -1 });

        }

        const categories = await Service.distinct("category");

        const topProviders = await User.find({
            userType: "service_provider"
        })
        .sort({
            averageRating: -1,
            totalReviews: -1
        })
        .limit(3);

        const trendingProviders = await User.find({
            userType: "service_provider",
            averageRating: { $gte: 4 }
        })
        .sort({
            totalReviews: -1
        })
        .limit(3);

        const mostReviewedProviders = await User.find({
            userType: "service_provider"
        })
        .sort({
            totalReviews: -1
        })
        .limit(3);

        res.render("dashboard/index", {
            title: "Dashboard",
            user: req.user,
            services,
            userServices,
            bookings,
            categories,
            topProviders,
            trendingProviders,
            mostReviewedProviders
        });

    } catch (error) {

        console.error("Dashboard error:", error);
        res.redirect("/auth/login");

    }
};

export const showProfile = async (req, res) => {
    try {

        res.render("dashboard/profile", {
            title: "Profile",
            user: req.user
        });

    } catch (error) {

        console.error("Profile error:", error);
        res.redirect("/dashboard");

    }
};
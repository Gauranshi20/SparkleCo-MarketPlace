import User from '../models/User.js';
import Service from '../models/Service.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';

export const getAdminDashboard = async (req, res) => {
    try {
        if (req.user.userType !== 'admin') {
            return res.redirect('/dashboard');
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

        // Get overall metrics
        const totalUsers = await User.countDocuments({ userType: 'customer' });
        const totalProviders = await User.countDocuments({ userType: 'service_provider' });
        const totalServices = await Service.countDocuments();
        const activeProviders = await User.countDocuments({ userType: 'service_provider' });

        // Get booking metrics (populating service to compute actual revenue)
        const allBookings = await Booking.find().populate('service', 'title price');
        const todayBookings = allBookings.filter(b => {
            const bookingDate = new Date(b.bookingDate);
            bookingDate.setHours(0, 0, 0, 0);
            return bookingDate.getTime() === today.getTime();
        }).length;

        const pendingBookings = allBookings.filter(b => b.status === 'Pending').length;
        const completedBookings = allBookings.filter(b => b.status === 'Completed').length;
        const cancelledBookings = allBookings.filter(b => b.status === 'Cancelled').length;

        // Calculate rates
        const totalBkCount = allBookings.length;
        const acceptedBk = allBookings.filter(b => ['Accepted', 'Provider On The Way', 'Service Started', 'Completed'].includes(b.status));
        const acceptanceRate = totalBkCount > 0 ? Math.round((acceptedBk.length / totalBkCount) * 100) : 0;
        const completionRate = acceptedBk.length > 0 ? Math.round((completedBookings / acceptedBk.length) * 100) : 0;
        const cancellationRate = totalBkCount > 0 ? Math.round((cancelledBookings / totalBkCount) * 100) : 0;

        // Calculate revenue (from actual service prices of completed bookings)
        const revenue = allBookings.reduce((sum, booking) => {
            if (booking.status === 'Completed') {
                return sum + (booking.service ? (booking.service.price || 0) : 0);
            }
            return sum;
        }, 0);

        // Monthly booking data for chart
        const monthlyBookingData = [];
        const monthlyRevenueData = [];
        for (let i = 5; i >= 0; i--) {
            const monthDate = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const monthEnd = new Date(today.getFullYear(), today.getMonth() - i + 1, 0);
            
            const monthBookings = allBookings.filter(b => {
                const bookingDate = new Date(b.createdAt);
                return bookingDate >= monthDate && bookingDate <= monthEnd;
            });
            
            const monthRevenue = monthBookings.reduce((sum, b) => {
                if (b.status === 'Completed') {
                    return sum + (b.service ? (b.service.price || 0) : 0);
                }
                return sum;
            }, 0);

            monthlyBookingData.push({
                month: monthDate.toLocaleString('default', { month: 'short' }),
                bookings: monthBookings.length
            });
            
            monthlyRevenueData.push({
                month: monthDate.toLocaleString('default', { month: 'short' }),
                revenue: monthRevenue
            });
        }

        // Get top categories
        const servicesByCategory = await Service.aggregate([
            { $group: { _id: '$category', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 5 }
        ]);

        // Get top providers
        const topProviders = await User.aggregate([
            { $match: { userType: 'service_provider' } },
            { $sort: { averageRating: -1 } },
            { $limit: 5 },
            { $project: { name: 1, averageRating: 1, totalReviews: 1 } }
        ]);

        // Get most booked services
        const mostBookedServices = await Booking.aggregate([
            { $match: { status: 'Completed' } },
            { $group: { _id: '$service', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 5 },
            { $lookup: { from: 'services', localField: '_id', foreignField: '_id', as: 'service' } },
            { $unwind: '$service' }
        ]);

        // Get recent users
        const recentUsers = await User.find()
            .sort({ createdAt: -1 })
            .limit(5);

        // Get recent providers
        const recentProviders = await User.find({ userType: 'service_provider' })
            .sort({ createdAt: -1 })
            .limit(5);

        // Get recent bookings
        const recentBookings = await Booking.find()
            .populate('service', 'title')
            .populate('customer', 'name')
            .populate('serviceProvider', 'name')
            .sort({ createdAt: -1 })
            .limit(5);

        // Upcoming bookings list for admin
        const upcomingBookingsList = allBookings.filter(b => {
            const bookingDate = new Date(b.bookingDate);
            return bookingDate >= today && ['Pending', 'Accepted', 'Provider On The Way', 'Service Started'].includes(b.status);
        });

        // Aggregate Recent Activity Feed for admin
        const recentActivities = [];
        allBookings.forEach(b => {
            b.statusHistory.forEach(history => {
                recentActivities.push({
                    bookingId: b._id,
                    serviceTitle: b.service ? b.service.title : 'Service',
                    customerName: b.customerName,
                    status: history.status,
                    updatedAt: history.updatedAt,
                    notes: history.notes || ''
                });
            });
        });
        recentActivities.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        const recentActivityFeed = recentActivities.slice(0, 5);

        res.render('dashboard/admin', {
            title: 'Admin Dashboard',
            user: req.user,
            metrics: {
                totalUsers,
                totalProviders,
                totalServices,
                activeProviders,
                todayBookings,
                pendingBookings,
                completedBookings,
                cancelledBookings,
                revenue,
                acceptanceRate,
                completionRate,
                cancellationRate
            },
            monthlyBookingData,
            monthlyRevenueData,
            servicesByCategory,
            topProviders,
            mostBookedServices,
            recentUsers,
            recentProviders,
            recentBookings,
            upcomingBookingsList: upcomingBookingsList.slice(0, 5),
            recentActivityFeed
        });
    } catch (error) {
        console.error('Admin dashboard error:', error);
        res.redirect('/dashboard');
    }
};

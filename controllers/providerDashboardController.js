import Booking from '../models/Booking.js';
import Service from '../models/Service.js';
import Review from '../models/Review.js';

export const getProviderDashboard = async (req, res) => {
    try {
        if (req.user.userType !== 'service_provider') {
            return res.redirect('/dashboard');
        }

        const providerId = req.user._id;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

        // Get all bookings for this provider
        const allBookings = await Booking.find({ serviceProvider: providerId })
            .populate('service', 'title price')
            .populate('customer', 'name email phone')
            .sort({ createdAt: -1 });

        // Calculate metrics
        const totalBookings = allBookings.length;
        const todayBookings = allBookings.filter(b => {
            const bookingDate = new Date(b.bookingDate);
            bookingDate.setHours(0, 0, 0, 0);
            return bookingDate.getTime() === today.getTime();
        }).length;

        // Upcoming bookings list
        const upcomingBookingsList = allBookings.filter(b => {
            const bookingDate = new Date(b.bookingDate);
            return bookingDate >= today && ['Pending', 'Accepted', 'Provider On The Way', 'Service Started'].includes(b.status);
        });
        const upcomingBookingsCount = upcomingBookingsList.length;

        const pendingRequests = allBookings.filter(b => b.status === 'Pending').length;
        const completedServices = allBookings.filter(b => b.status === 'Completed').length;
        const cancelledServices = allBookings.filter(b => b.status === 'Cancelled').length;

        // Calculate acceptance rate
        const acceptedBookings = allBookings.filter(b => b.status === 'Accepted' || b.status === 'Provider On The Way' || b.status === 'Service Started' || b.status === 'Completed');
        const acceptanceRate = totalBookings > 0 ? Math.round((acceptedBookings.length / totalBookings) * 100) : 0;

        // Calculate completion rate
        const completionRate = acceptedBookings.length > 0 ? Math.round((completedServices / acceptedBookings.length) * 100) : 0;

        // Calculate cancellation rate
        const cancellationRate = totalBookings > 0 ? Math.round((cancelledServices / totalBookings) * 100) : 0;

        // Calculate monthly earnings
        const monthlyBookings = allBookings.filter(b => {
            const bookingDate = new Date(b.createdAt);
            return bookingDate >= startOfMonth && bookingDate <= endOfMonth;
        });
        
        const monthlyEarnings = monthlyBookings.reduce((sum, booking) => {
            if (booking.service && booking.status === 'Completed') {
                return sum + (booking.service.price || 0);
            }
            return sum;
        }, 0);

        // Get reviews
        const reviews = await Review.find({ serviceProvider: providerId })
            .populate('customer', 'name')
            .populate('service', 'title')
            .sort({ createdAt: -1 })
            .limit(5);

        // Get provider's services
        const services = await Service.find({ createdBy: providerId })
            .sort({ createdAt: -1 });

        // Calculate service performance
        const servicesWithStats = await Promise.all(services.map(async (service) => {
            const serviceBookings = await Booking.countDocuments({ service: service._id, status: 'Completed' });
            return {
                ...service.toObject(),
                completedBookings: serviceBookings
            };
        }));

        // Recent bookings (last 5)
        const recentBookings = allBookings.slice(0, 5);

        // Aggregate Recent Activity Feed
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

        // Monthly booking data for chart
        const monthlyBookingData = [];
        for (let i = 5; i >= 0; i--) {
            const monthDate = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const monthEnd = new Date(today.getFullYear(), today.getMonth() - i + 1, 0);
            
            const monthBookings = allBookings.filter(b => {
                const bookingDate = new Date(b.createdAt);
                return bookingDate >= monthDate && bookingDate <= monthEnd;
            });
            
            const monthEarnings = monthBookings.reduce((sum, booking) => {
                if (booking.service && booking.status === 'Completed') {
                    return sum + (booking.service.price || 0);
                }
                return sum;
            }, 0);

            monthlyBookingData.push({
                month: monthDate.toLocaleString('default', { month: 'short' }),
                bookings: monthBookings.length,
                earnings: monthEarnings
            });
        }

        res.render('dashboard/provider', {
            title: 'Provider Dashboard',
            user: req.user,
            metrics: {
                totalBookings,
                todayBookings,
                upcomingBookings: upcomingBookingsCount,
                pendingRequests,
                completedServices,
                cancelledServices,
                monthlyEarnings,
                averageRating: req.user.averageRating || 0,
                totalReviews: req.user.totalReviews || 0,
                acceptanceRate,
                completionRate,
                cancellationRate
            },
            recentBookings,
            upcomingBookingsList: upcomingBookingsList.slice(0, 5),
            recentActivityFeed,
            reviews,
            services: servicesWithStats,
            monthlyBookingData
        });
    } catch (error) {
        console.error('Provider dashboard error:', error);
        res.redirect('/dashboard');
    }
};

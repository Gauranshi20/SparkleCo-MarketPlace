import Review from '../models/Review.js';
import Booking from '../models/Booking.js';
import Service from '../models/Service.js';
import User from '../models/User.js';

export const showReviewForm = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.bookingId)
            .populate('service')
            .populate('serviceProvider');

        if (!booking) {
            return res.redirect('/bookings');
        }

        // Check if user is the customer
        if (booking.customer.toString() !== req.user._id.toString()) {
            return res.redirect('/bookings');
        }

        // Check if booking is completed
        if (booking.status !== 'Completed') {
            return res.redirect('/bookings');
        }

        // Check if review already exists
        const existingReview = await Review.findOne({ booking: booking._id });
        if (existingReview) {
            return res.render('reviews/edit', {
                title: 'Edit Review',
                booking,
                review: existingReview,
                user: req.user
            });
        }

        res.render('reviews/create', {
            title: 'Write a Review',
            booking,
            user: req.user
        });
    } catch (error) {
        console.error('Error loading review form:', error);
        res.redirect('/bookings');
    }
};

export const createReview = async (req, res) => {
    try {
        const { bookingId, rating, comment } = req.body;
        const booking = await Booking.findById(bookingId);
        if (!booking) {
            return res.status(404).json({ success: false, error: 'Booking not found' });
        }
        if (booking.customer.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, error: 'You can only review your own bookings' });
        }
        if (booking.status !== 'Completed') {
            return res.status(400).json({ success: false, error: 'You can only review completed bookings' });
        }
        const existingReview = await Review.findOne({ booking: bookingId });
        if (existingReview) {
            return res.status(400).json({ success: false, error: 'You have already reviewed this booking' });
        }
        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ success: false, error: 'Rating must be between 1 and 5' });
        }
        if (!comment || comment.length < 10 || comment.length > 500) {
            return res.status(400).json({ success: false, error: 'Comment must be between 10 and 500 characters' });
        }
        const review = new Review({
            booking: bookingId,
            service: booking.service,
            serviceProvider: booking.serviceProvider,
            customer: req.user._id,
            rating: parseInt(rating),
            comment: comment.trim(),
            customerName: req.user.name
        });
        await review.save();
        await updateServiceRatings(booking.service);
        await updateProviderRatings(booking.serviceProvider);
        return res.json({ success: true, data: review, message: 'Review submitted successfully' });
    } catch (error) {
        console.error('Error creating review:', error);
        return res.status(500).json({ success: false, error: 'Failed to submit review' });
    }
};

export const updateReview = async (req, res) => {
    try {
        const { rating, comment } = req.body;
        const reviewId = req.params.id;
        const review = await Review.findById(reviewId);
        if (!review) {
            return res.status(404).json({ success: false, error: 'Review not found' });
        }
        if (review.customer.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, error: 'You can only edit your own reviews' });
        }
        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ success: false, error: 'Rating must be between 1 and 5' });
        }
        if (!comment || comment.length < 10 || comment.length > 500) {
            return res.status(400).json({ success: false, error: 'Comment must be between 10 and 500 characters' });
        }
        review.rating = parseInt(rating);
        review.comment = comment.trim();
        await review.save();
        await updateServiceRatings(review.service);
        await updateProviderRatings(review.serviceProvider);
        return res.json({ success: true, data: review, message: 'Review updated successfully' });
    } catch (error) {
        console.error('Error updating review:', error);
        return res.status(500).json({ success: false, error: 'Failed to update review' });
    }
};

export const deleteReview = async (req, res) => {
    try {
        const reviewId = req.params.id;
        const review = await Review.findById(reviewId);
        if (!review) {
            return res.status(404).json({ success: false, error: 'Review not found' });
        }
        if (review.customer.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, error: 'You can only delete your own reviews' });
        }
        const serviceId = review.service;
        const providerId = review.serviceProvider;
        await Review.findByIdAndDelete(reviewId);
        await updateServiceRatings(serviceId);
        await updateProviderRatings(providerId);
        return res.json({ success: true, message: 'Review deleted successfully' });
    } catch (error) {
        console.error('Error deleting review:', error);
        return res.status(500).json({ success: false, error: 'Failed to delete review' });
    }
};

export const getServiceReviews = async (req, res) => {
    try {
        const serviceId = req.params.serviceId;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const reviews = await Review.find({ service: serviceId })
            .populate('customer', 'name')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
        const total = await Review.countDocuments({ service: serviceId });
        return res.json({
            success: true,
            data: {
                reviews,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit)
                }
            }
        });
    } catch (error) {
        console.error('Error fetching service reviews:', error);
        return res.status(500).json({ success: false, error: 'Failed to fetch reviews' });
    }
};

export const getProviderReviews = async (req, res) => {
    try {
        const providerId = req.params.providerId;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const reviews = await Review.find({ serviceProvider: providerId })
            .populate('customer', 'name')
            .populate('service', 'title')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
        const total = await Review.countDocuments({ serviceProvider: providerId });
        return res.json({
            success: true,
            data: {
                reviews,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit)
                }
            }
        });
    } catch (error) {
        console.error('Error fetching provider reviews:', error);
        return res.status(500).json({ success: false, error: 'Failed to fetch reviews' });
    }
};

export const toggleHelpful = async (req, res) => {
    try {
        const reviewId = req.params.id;
        const userId = req.user._id;
        const review = await Review.findById(reviewId);
        if (!review) {
            return res.status(404).json({ success: false, error: 'Review not found' });
        }
        if (!review.helpfulBy) review.helpfulBy = [];
        const index = review.helpfulBy.indexOf(userId);
        if (index > -1) {
            review.helpfulBy.splice(index, 1);
        } else {
            review.helpfulBy.push(userId);
        }
        await review.save();
        return res.json({
            success: true,
            data: {
                helpfulCount: review.helpfulBy.length,
                isHelpful: index === -1
            }
        });
    } catch (error) {
        console.error('Error toggling helpful vote:', error);
        return res.status(500).json({ success: false, error: 'Failed to update helpful vote' });
    }
};

// Helper function to update service ratings
async function updateServiceRatings(serviceId) {
    const reviews = await Review.find({ service: serviceId });
    const service = await Service.findById(serviceId);

    if (reviews.length > 0) {
        const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
        service.averageRating = Math.round((totalRating / reviews.length) * 10) / 10;
        service.totalReviews = reviews.length;
    } else {
        service.averageRating = 0;
        service.totalReviews = 0;
    }

    await service.save();
}

// Helper function to update provider ratings
async function updateProviderRatings(providerId) {
    const reviews = await Review.find({ serviceProvider: providerId });
    const provider = await User.findById(providerId);

    if (reviews.length > 0) {
        const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
        provider.averageRating = Math.round((totalRating / reviews.length) * 10) / 10;
        provider.totalReviews = reviews.length;
    } else {
        provider.averageRating = 0;
        provider.totalReviews = 0;
    }

    await provider.save();
}






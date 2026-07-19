import express from 'express';
import { authenticateToken, requireCustomer } from '../middlewares/auth.js';
import { showReviewForm, createReview, updateReview, deleteReview, getServiceReviews, getProviderReviews, toggleHelpful } from '../controllers/reviewController.js';

const router = express.Router();

router.get('/create/:bookingId', authenticateToken, requireCustomer, showReviewForm);
router.post('/create', authenticateToken, requireCustomer, createReview);
router.put('/:id', authenticateToken, updateReview);
router.delete('/:id', authenticateToken, deleteReview);
router.get('/service/:serviceId', getServiceReviews);
router.get('/provider/:providerId', getProviderReviews);
router.post('/:id/helpful', authenticateToken, toggleHelpful);

export default router;

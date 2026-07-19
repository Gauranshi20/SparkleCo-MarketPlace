import express from 'express';
import { authenticateToken, requireCustomer } from '../middlewares/auth.js';
import { showCreateForm, createBooking, getBookings, getAvailableSlots, getBookingDetails, updateBookingStatus } from '../controllers/bookingController.js';
import { validateBookingCreation, validateMongoId } from '../middlewares/validation.js';

const router = express.Router();

router.get('/available-slots', authenticateToken, getAvailableSlots);
router.get('/create', authenticateToken, requireCustomer, showCreateForm);
router.post('/create', authenticateToken, requireCustomer, validateBookingCreation, createBooking);
router.get('/', authenticateToken, getBookings);
router.get('/:id', authenticateToken, validateMongoId('id'), getBookingDetails);
router.put('/:id/status', authenticateToken, validateMongoId('id'), updateBookingStatus);

export default router;


import express from 'express';
import { authenticateToken } from '../middlewares/auth.js';
import { showDashboard, showProfile } from '../controllers/dashboardController.js';
import { getProviderDashboard } from '../controllers/providerDashboardController.js';
import { getAdminDashboard } from '../controllers/adminDashboardController.js';

const router = express.Router();

router.get('/', authenticateToken, showDashboard);
router.get('/provider', authenticateToken, getProviderDashboard);
router.get('/admin', authenticateToken, getAdminDashboard);
router.get('/profile', authenticateToken, showProfile);

export default router;

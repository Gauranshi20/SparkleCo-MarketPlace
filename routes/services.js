import express from 'express';
import { authenticateToken, requireServiceProvider } from '../middlewares/auth.js';
import { upload } from '../middlewares/upload.js';
import {
    getAllServices,
    showCreateForm,
    createService,
    getService,
    showEditForm,
    updateService,
    deleteService
} from '../controllers/serviceController.js';
import { validateServiceCreation, validateMongoId } from '../middlewares/validation.js';

const router = express.Router();

router.get('/', authenticateToken, getAllServices);
router.get('/create', authenticateToken, requireServiceProvider, showCreateForm);
router.post('/create', authenticateToken, requireServiceProvider, upload.single('photo'), validateServiceCreation, createService);
router.get('/:id', authenticateToken, validateMongoId('id'), getService);
router.get('/:id/edit', authenticateToken, requireServiceProvider, validateMongoId('id'), showEditForm);
router.post('/:id/edit', authenticateToken, requireServiceProvider, upload.single('photo'), validateMongoId('id'), updateService);
router.post('/:id/delete', authenticateToken, requireServiceProvider, validateMongoId('id'), deleteService);

export default router;

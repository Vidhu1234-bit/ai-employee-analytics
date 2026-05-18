import express from 'express';
import { body } from 'express-validator';
import protect from '../middleware/authMiddleware.js';
import {
  createEmployee,
  getEmployees,
  updateEmployee,
  deleteEmployee,
} from '../controllers/employeeController.js';

const router = express.Router();

const employeeValidation = [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
  body('department').notEmpty().withMessage('Department is required'),
  body('skills').isArray({ min: 1 }).withMessage('At least one skill is required'),
  body('performanceScore').isFloat({ min: 0, max: 100 }).withMessage('Score must be between 0 and 100'),
  body('yearsOfExperience').isFloat({ min: 0 }).withMessage('Experience must be a non-negative number'),
];

router.route('/')
  .post(protect, employeeValidation, createEmployee)
  .get(protect, getEmployees);

router.route('/:id')
  .put(protect, employeeValidation, updateEmployee)
  .delete(protect, deleteEmployee);

export default router;
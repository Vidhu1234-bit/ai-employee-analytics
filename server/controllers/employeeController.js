import { validationResult } from 'express-validator';
import Employee from '../models/Employee.js';

// POST /api/employees
export const createEmployee = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { name, email, department, skills, performanceScore, yearsOfExperience } = req.body;

    const exists = await Employee.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: 'Employee with this email already exists' });
    }

    const employee = await Employee.create({
      name, email, department, skills, performanceScore, yearsOfExperience,
      createdBy: req.user._id,
    });

    res.status(201).json({ message: 'Employee created successfully', employee });
  } catch (error) {
    next(error);
  }
};

// GET /api/employees
export const getEmployees = async (req, res, next) => {
  try {
    const { search, department, minScore, maxScore, sortBy = 'createdAt', order = 'desc' } = req.query;

    const query = { createdBy: req.user._id };

    // Text search
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { skills: { $elemMatch: { $regex: search, $options: 'i' } } },
      ];
    }

    // Department filter
    if (department && department !== 'All') {
      query.department = department;
    }

    // Score range filter
    if (minScore || maxScore) {
      query.performanceScore = {};
      if (minScore) query.performanceScore.$gte = Number(minScore);
      if (maxScore) query.performanceScore.$lte = Number(maxScore);
    }

    const sortOrder = order === 'asc' ? 1 : -1;
    const employees = await Employee.find(query).sort({ [sortBy]: sortOrder });

    res.json({ count: employees.length, employees });
  } catch (error) {
    next(error);
  }
};

// PUT /api/employees/:id
export const updateEmployee = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const employee = await Employee.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const { name, email, department, skills, performanceScore, yearsOfExperience } = req.body;

    // Check email uniqueness if changed
    if (email && email !== employee.email) {
      const emailExists = await Employee.findOne({ email, _id: { $ne: req.params.id } });
      if (emailExists) {
        return res.status(400).json({ message: 'Email already in use by another employee' });
      }
    }

    Object.assign(employee, { name, email, department, skills, performanceScore, yearsOfExperience });
    await employee.save();

    res.json({ message: 'Employee updated successfully', employee });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/employees/:id
export const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findOneAndDelete({ _id: req.params.id, createdBy: req.user._id });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    next(error);
  }
};
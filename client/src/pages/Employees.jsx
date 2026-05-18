import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Plus, Users } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import EmployeeCard from '../components/EmployeeCard';
import LoadingSpinner from '../components/LoadingSpinner';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const DEPARTMENTS = ['All', 'Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Design', 'Operations'];

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');
  const navigate = useNavigate();

  const fetchEmployees = useCallback(async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (department !== 'All') params.department = department;
      const { data } = await API.get('/api/employees', { params });
      setEmployees(data.employees || []);
    } catch {
      toast.error('Failed to load employees');
    } finally {
      setLoading(false);
    }
  }, [search, department]);

  useEffect(() => {
    const debounce = setTimeout(fetchEmployees, 300);
    return () => clearTimeout(debounce);
  }, [fetchEmployees]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this employee?')) return;
    try {
      await API.delete(`/api/employees/${id}`);
      toast.success('Employee deleted');
      fetchEmployees();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="flex min-h-screen bg-[#0a0a0f]">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="Employees" />
        <main className="p-8">
          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
              <input
                type="text"
                placeholder="Search by name, email, or skill..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-11"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="input-field pl-11 pr-8 appearance-none cursor-pointer min-w-[180px]"
              >
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <button onClick={() => navigate('/add-employee')} className="btn-primary flex items-center gap-2 whitespace-nowrap">
              <Plus size={18} /> Add Employee
            </button>
          </div>

          {/* Results Count */}
          <div className="flex items-center gap-2 mb-6">
            <Users size={16} className="text-gray-500" />
            <span className="text-gray-400 text-sm">
              {loading ? 'Loading...' : `${employees.length} employee${employees.length !== 1 ? 's' : ''} found`}
            </span>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
          ) : employees.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
              <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-white text-lg font-semibold mb-2">No employees found</h3>
              <p className="text-gray-500 text-sm mb-6">Try adjusting your search or filters</p>
              <button onClick={() => navigate('/add-employee')} className="btn-primary inline-flex items-center gap-2">
                <Plus size={18} /> Add First Employee
              </button>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              <AnimatePresence>
                {employees.map((emp) => (
                  <EmployeeCard key={emp._id} employee={emp} onEdit={(e) => navigate(`/edit-employee/${e._id}`)} onDelete={handleDelete} />
                ))}
              </AnimatePresence>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Employees;
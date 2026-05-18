import { useState } from 'react';
import { motion } from 'framer-motion';
import { UserPlus, X, Plus } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const DEPARTMENTS = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Design', 'Operations'];

const AddEmployee = () => {
  const [form, setForm] = useState({
    name: '', email: '', department: 'Engineering',
    performanceScore: '', yearsOfExperience: '', skills: [],
  });
  const [skillInput, setSkillInput] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const addSkill = () => {
    const skill = skillInput.trim();
    if (skill && !form.skills.includes(skill)) {
      setForm({ ...form, skills: [...form.skills, skill] });
      setSkillInput('');
    }
  };

  const removeSkill = (skill) => setForm({ ...form, skills: form.skills.filter((s) => s !== skill) });

  const handleSkillKeyDown = (e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const score = Number(form.performanceScore);
    const exp = Number(form.yearsOfExperience);
    if (score < 0 || score > 100) { toast.error('Performance score must be 0-100'); return; }
    if (exp < 0) { toast.error('Experience cannot be negative'); return; }
    if (form.skills.length === 0) { toast.error('Add at least one skill'); return; }
    setLoading(true);
    try {
      await API.post('/api/employees', { ...form, performanceScore: score, yearsOfExperience: exp });
      toast.success('Employee added successfully!');
      navigate('/employees');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add employee');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#0a0a0f]">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="Add Employee" />
        <main className="p-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto">
            <div className="glass rounded-2xl p-8">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center">
                  <UserPlus className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-white font-bold text-lg">Employee Registration</h2>
                  <p className="text-gray-400 text-sm">Add a new employee to the system</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="text-gray-400 text-sm font-medium mb-2 block">Full Name *</label>
                    <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="John Doe" required className="input-field" />
                  </div>
                  <div>
                    <label className="text-gray-400 text-sm font-medium mb-2 block">Email Address *</label>
                    <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="john@company.com" required className="input-field" />
                  </div>
                  <div>
                    <label className="text-gray-400 text-sm font-medium mb-2 block">Department *</label>
                    <select name="department" value={form.department} onChange={handleChange} className="input-field cursor-pointer">
                      {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-gray-400 text-sm font-medium mb-2 block">Performance Score (0-100) *</label>
                    <input type="number" name="performanceScore" value={form.performanceScore} onChange={handleChange} placeholder="85" min="0" max="100" required className="input-field" />
                  </div>
                  <div>
                    <label className="text-gray-400 text-sm font-medium mb-2 block">Years of Experience *</label>
                    <input type="number" name="yearsOfExperience" value={form.yearsOfExperience} onChange={handleChange} placeholder="5" min="0" required className="input-field" />
                  </div>
                </div>

                {/* Skills Input */}
                <div>
                  <label className="text-gray-400 text-sm font-medium mb-2 block">Skills *</label>
                  <div className="flex gap-2 mb-3">
                    <input
                      type="text"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={handleSkillKeyDown}
                      placeholder="Type a skill and press Enter or Add"
                      className="input-field flex-1"
                    />
                    <button type="button" onClick={addSkill} className="btn-secondary flex items-center gap-1 whitespace-nowrap px-4">
                      <Plus size={16} /> Add
                    </button>
                  </div>
                  {form.skills.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {form.skills.map((skill) => (
                        <span key={skill} className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/10 border border-indigo-500/30 rounded-lg text-indigo-300 text-sm">
                          {skill}
                          <button type="button" onClick={() => removeSkill(skill)} className="text-indigo-400 hover:text-red-400 transition-colors">
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-4 pt-2">
                  <button type="button" onClick={() => navigate('/employees')} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
                    {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><UserPlus size={18} /> Add Employee</>}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default AddEmployee;
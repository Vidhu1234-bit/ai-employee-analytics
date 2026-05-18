import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, X, Plus } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';

const DEPARTMENTS = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Design', 'Operations'];

const EditEmployee = () => {
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [skillInput, setSkillInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const { data } = await API.get('/api/employees');
        const emp = data.employees?.find((e) => e._id === id);
        if (emp) setForm(emp);
        else { toast.error('Employee not found'); navigate('/employees'); }
      } catch {
        toast.error('Failed to load employee');
        navigate('/employees');
      } finally {
        setFetching(false);
      }
    };
    fetchEmployee();
  }, [id, navigate]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const addSkill = () => {
    const skill = skillInput.trim();
    if (skill && !form.skills.includes(skill)) {
      setForm({ ...form, skills: [...form.skills, skill] });
      setSkillInput('');
    }
  };

  const removeSkill = (skill) => setForm({ ...form, skills: form.skills.filter((s) => s !== skill) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.put(`/api/employees/${id}`, {
        ...form,
        performanceScore: Number(form.performanceScore),
        yearsOfExperience: Number(form.yearsOfExperience),
      });
      toast.success('Employee updated!');
      navigate('/employees');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#0a0a0f]">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="Edit Employee" />
        <main className="p-8">
          {fetching ? (
            <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
          ) : form ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto">
              <div className="glass rounded-2xl p-8">
                <h2 className="text-white font-bold text-lg mb-8">Edit Employee: {form.name}</h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="text-gray-400 text-sm font-medium mb-2 block">Full Name</label>
                      <input type="text" name="name" value={form.name} onChange={handleChange} required className="input-field" />
                    </div>
                    <div>
                      <label className="text-gray-400 text-sm font-medium mb-2 block">Email</label>
                      <input type="email" name="email" value={form.email} onChange={handleChange} required className="input-field" />
                    </div>
                    <div>
                      <label className="text-gray-400 text-sm font-medium mb-2 block">Department</label>
                      <select name="department" value={form.department} onChange={handleChange} className="input-field cursor-pointer">
                        {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-gray-400 text-sm font-medium mb-2 block">Performance Score</label>
                      <input type="number" name="performanceScore" value={form.performanceScore} onChange={handleChange} min="0" max="100" required className="input-field" />
                    </div>
                    <div>
                      <label className="text-gray-400 text-sm font-medium mb-2 block">Years of Experience</label>
                      <input type="number" name="yearsOfExperience" value={form.yearsOfExperience} onChange={handleChange} min="0" required className="input-field" />
                    </div>
                  </div>

                  <div>
                    <label className="text-gray-400 text-sm font-medium mb-2 block">Skills</label>
                    <div className="flex gap-2 mb-3">
                      <input type="text" value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }} placeholder="Add a skill" className="input-field flex-1" />
                      <button type="button" onClick={addSkill} className="btn-secondary flex items-center gap-1 px-4"><Plus size={16} /></button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {form.skills?.map((skill) => (
                        <span key={skill} className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/10 border border-indigo-500/30 rounded-lg text-indigo-300 text-sm">
                          {skill}
                          <button type="button" onClick={() => removeSkill(skill)} className="hover:text-red-400 transition-colors"><X size={12} /></button>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-4 pt-2">
                    <button type="button" onClick={() => navigate('/employees')} className="btn-secondary flex-1">Cancel</button>
                    <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
                      {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save size={18} /> Save Changes</>}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          ) : null}
        </main>
      </div>
    </div>
  );
};

export default EditEmployee;
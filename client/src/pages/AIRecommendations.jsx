import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Sparkles, TrendingUp, BookOpen, Award, ChevronDown, ChevronUp, Loader } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import API from '../api/axios';
import toast from 'react-hot-toast';

const AIRecommendations = () => {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchingEmployees, setFetchingEmployees] = useState(true);
  const [expandedSection, setExpandedSection] = useState(null);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const { data } = await API.get('/api/employees');
        setEmployees(data.employees || []);
      } catch {
        toast.error('Failed to load employees');
      } finally {
        setFetchingEmployees(false);
      }
    };
    fetchEmployees();
  }, []);

  const handleGetRecommendation = async () => {
    if (!selectedEmployee) { toast.error('Please select an employee'); return; }
    const emp = employees.find((e) => e._id === selectedEmployee);
    if (!emp) return;
    setLoading(true);
    setRecommendation(null);
    try {
      const { data } = await API.post('/api/ai/recommend', {
        employeeId: emp._id,
        name: emp.name,
        department: emp.department,
        skills: emp.skills,
        performanceScore: emp.performanceScore,
        yearsOfExperience: emp.yearsOfExperience,
      });
      setRecommendation(data);
      toast.success('AI analysis complete!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI recommendation failed');
    } finally {
      setLoading(false);
    }
  };

  const sections = recommendation ? [
    { id: 'promotion', title: 'Promotion Recommendation', icon: Award, color: 'text-yellow-400', bg: 'bg-yellow-400/10 border-yellow-400/20', content: recommendation.promotion },
    { id: 'training', title: 'Training Suggestions', icon: BookOpen, color: 'text-blue-400', bg: 'bg-blue-400/10 border-blue-400/20', content: recommendation.training },
    { id: 'skills', title: 'Skill Enhancement', icon: TrendingUp, color: 'text-green-400', bg: 'bg-green-400/10 border-green-400/20', content: recommendation.skillEnhancement },
    { id: 'feedback', title: 'AI Performance Feedback', icon: Brain, color: 'text-purple-400', bg: 'bg-purple-400/10 border-purple-400/20', content: recommendation.feedback },
  ] : [];

  return (
    <div className="flex min-h-screen bg-[#0a0a0f]">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="AI Insights" />
        <main className="p-8">
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Header Card */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-6 text-center">
              <div className="w-16 h-16 gradient-bg rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-white text-xl font-bold mb-2">AI-Powered Employee Analysis</h2>
              <p className="text-gray-400 text-sm">Get personalized recommendations powered by advanced AI for any employee</p>
            </motion.div>

            {/* Selection Card */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass rounded-2xl p-6">
              <h3 className="text-white font-semibold mb-4">Select Employee</h3>
              {fetchingEmployees ? (
                <LoadingSpinner />
              ) : (
                <div className="flex gap-3">
                  <select
                    value={selectedEmployee}
                    onChange={(e) => { setSelectedEmployee(e.target.value); setRecommendation(null); }}
                    className="input-field flex-1 cursor-pointer"
                  >
                    <option value="">Choose an employee...</option>
                    {employees.map((emp) => (
                      <option key={emp._id} value={emp._id}>
                        {emp.name} — {emp.department} (Score: {emp.performanceScore})
                      </option>
                    ))}
                  </select>
                  <button onClick={handleGetRecommendation} disabled={loading || !selectedEmployee} className="btn-primary flex items-center gap-2 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed">
                    {loading ? <Loader size={18} className="animate-spin" /> : <Sparkles size={18} />}
                    {loading ? 'Analyzing...' : 'Analyze'}
                  </button>
                </div>
              )}
            </motion.div>

            {/* Loading State */}
            {loading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-2xl p-12 text-center">
                <div className="w-16 h-16 gradient-bg rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                  <Brain className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-white font-semibold mb-2">AI is analyzing...</h3>
                <p className="text-gray-400 text-sm">Generating personalized insights and recommendations</p>
              </motion.div>
            )}

            {/* Results */}
            <AnimatePresence>
              {recommendation && !loading && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                  {sections.map((section, i) => (
                    <motion.div key={section.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                      className={`rounded-2xl border p-5 cursor-pointer transition-all duration-200 hover:brightness-110 ${section.bg}`}
                      onClick={() => setExpandedSection(expandedSection === section.id ? null : section.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <section.icon className={`w-5 h-5 ${section.color}`} />
                          <h4 className="text-white font-semibold text-sm">{section.title}</h4>
                        </div>
                        {expandedSection === section.id ? (
                          <ChevronUp className="w-4 h-4 text-gray-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-gray-400" />
                        )}
                      </div>
                      <AnimatePresence>
                        {expandedSection === section.id && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                            <div className="mt-4 pt-4 border-t border-white/10">
                              <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{section.content}</p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AIRecommendations;
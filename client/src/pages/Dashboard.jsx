import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, TrendingUp, Award, Brain, Star, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import API from '../api/axios';
import { useNavigate } from 'react-router-dom';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#06b6d4', '#10b981'];

const Dashboard = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const { data } = await API.get('/api/employees');
        setEmployees(data.employees || []);
      } catch {
        setEmployees([]);
      } finally {
        setLoading(false);
      }
    };
    fetchEmployees();
  }, []);

  // Compute stats
  const totalEmployees = employees.length;
  const avgScore = employees.length
    ? Math.round(employees.reduce((s, e) => s + e.performanceScore, 0) / employees.length)
    : 0;
  const topPerformers = employees.filter((e) => e.performanceScore >= 80).length;

  // Department data for bar chart
  const deptMap = {};
  employees.forEach((e) => {
    deptMap[e.department] = (deptMap[e.department] || 0) + 1;
  });
  const deptData = Object.entries(deptMap).map(([name, count]) => ({ name, count }));

  // Score distribution for pie
  const scoreDistribution = [
    { name: 'Excellent (80-100)', value: employees.filter((e) => e.performanceScore >= 80).length },
    { name: 'Good (60-79)', value: employees.filter((e) => e.performanceScore >= 60 && e.performanceScore < 80).length },
    { name: 'Average (40-59)', value: employees.filter((e) => e.performanceScore >= 40 && e.performanceScore < 60).length },
    { name: 'Poor (<40)', value: employees.filter((e) => e.performanceScore < 40).length },
  ].filter((d) => d.value > 0);

  // Top performers
  const topList = [...employees].sort((a, b) => b.performanceScore - a.performanceScore).slice(0, 5);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) {
      return (
        <div className="glass rounded-xl p-3 border border-white/10">
          <p className="text-white text-sm font-semibold">{label}</p>
          <p className="text-indigo-400 text-sm">{payload[0].value} employees</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="flex min-h-screen bg-[#0a0a0f]">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="Dashboard" />
        <main className="p-8">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <div className="space-y-8 animate-fade-in">
              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                <StatCard title="Total Employees" value={totalEmployees} icon={Users} gradient="gradient-bg" change={12} />
                <StatCard title="Average Score" value={`${avgScore}/100`} icon={TrendingUp} gradient="gradient-bg-3" change={5} />
                <StatCard title="Top Performers" value={topPerformers} icon={Award} gradient="gradient-bg-4" change={8} />
                <StatCard title="Departments" value={Object.keys(deptMap).length} icon={Brain} gradient="gradient-bg-2" />
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* Bar Chart */}
                <div className="glass rounded-2xl p-6 xl:col-span-2">
                  <h3 className="text-white font-semibold text-base mb-6">Employees by Department</h3>
                  {deptData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={deptData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="count" fill="url(#barGradient)" radius={[6, 6, 0, 0]} />
                        <defs>
                          <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#6366f1" />
                            <stop offset="100%" stopColor="#8b5cf6" />
                          </linearGradient>
                        </defs>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-48 flex items-center justify-center text-gray-500">No data yet. Add employees to see charts.</div>
                  )}
                </div>

                {/* Pie Chart */}
                <div className="glass rounded-2xl p-6">
                  <h3 className="text-white font-semibold text-base mb-6">Performance Distribution</h3>
                  {scoreDistribution.length > 0 ? (
                    <>
                      <ResponsiveContainer width="100%" height={160}>
                        <PieChart>
                          <Pie data={scoreDistribution} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                            {scoreDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                          </Pie>
                          <Tooltip contentStyle={{ background: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#fff' }} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="space-y-2 mt-3">
                        {scoreDistribution.map((d, i) => (
                          <div key={i} className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                              <span className="text-gray-400">{d.name}</span>
                            </div>
                            <span className="text-white font-semibold">{d.value}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="h-48 flex items-center justify-center text-gray-500 text-sm">Add employees to see distribution</div>
                  )}
                </div>
              </div>

              {/* Top Performers */}
              <div className="glass rounded-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-white font-semibold text-base">Top Performers</h3>
                  <button onClick={() => navigate('/employees')} className="text-indigo-400 text-sm hover:text-indigo-300 flex items-center gap-1 transition-colors">
                    View All <ArrowRight size={14} />
                  </button>
                </div>
                {topList.length > 0 ? (
                  <div className="space-y-3">
                    {topList.map((emp, i) => (
                      <motion.div key={emp._id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                        className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white flex-shrink-0 ${i === 0 ? 'bg-yellow-500' : i === 1 ? 'bg-gray-400' : i === 2 ? 'bg-amber-600' : 'gradient-bg'}`}>
                            {i + 1}
                          </div>
                          <div>
                            <p className="text-white text-sm font-medium">{emp.name}</p>
                            <p className="text-gray-500 text-xs">{emp.department}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Star className="w-3.5 h-3.5 text-yellow-400" />
                          <span className="text-white font-bold text-sm">{emp.performanceScore}</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm text-center py-8">No employees yet. Add some to see rankings.</p>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
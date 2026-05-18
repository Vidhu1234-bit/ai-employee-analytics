import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import API from '../api/axios';

const Analytics = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await API.get('/api/employees');
        setEmployees(data.employees || []);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  // Department avg scores
  const deptScores = {};
  const deptCounts = {};
  employees.forEach((e) => {
    deptScores[e.department] = (deptScores[e.department] || 0) + e.performanceScore;
    deptCounts[e.department] = (deptCounts[e.department] || 0) + 1;
  });
  const deptAvgData = Object.keys(deptScores).map((d) => ({
    department: d,
    avgScore: Math.round(deptScores[d] / deptCounts[d]),
    count: deptCounts[d],
  }));

  // Experience vs score
  const expScoreData = [...employees]
    .sort((a, b) => a.yearsOfExperience - b.yearsOfExperience)
    .map((e) => ({ name: e.name.split(' ')[0], exp: e.yearsOfExperience, score: e.performanceScore }));

  // Score ranges
  const rangeData = [
    { range: '0-20', count: employees.filter((e) => e.performanceScore <= 20).length },
    { range: '21-40', count: employees.filter((e) => e.performanceScore > 20 && e.performanceScore <= 40).length },
    { range: '41-60', count: employees.filter((e) => e.performanceScore > 40 && e.performanceScore <= 60).length },
    { range: '61-80', count: employees.filter((e) => e.performanceScore > 60 && e.performanceScore <= 80).length },
    { range: '81-100', count: employees.filter((e) => e.performanceScore > 80).length },
  ];

  const tooltipStyle = { background: 'rgba(0,0,0,0.85)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#fff', fontSize: 12 };

  return (
    <div className="flex min-h-screen bg-[#0a0a0f]">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="Analytics" />
        <main className="p-8">
          {loading ? (
            <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
          ) : (
            <div className="space-y-6 animate-fade-in">
              {/* Dept Avg Score */}
              <div className="glass rounded-2xl p-6">
                <h3 className="text-white font-semibold mb-6">Average Performance Score by Department</h3>
                {deptAvgData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={deptAvgData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="department" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="avgScore" name="Avg Score" fill="url(#grad1)" radius={[6, 6, 0, 0]} />
                      <defs>
                        <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#06b6d4" />
                          <stop offset="100%" stopColor="#6366f1" />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                ) : <p className="text-gray-500 text-center py-12 text-sm">No data available</p>}
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Experience vs Score */}
                <div className="glass rounded-2xl p-6">
                  <h3 className="text-white font-semibold mb-6">Experience vs Performance</h3>
                  {expScoreData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={220}>
                      <LineChart data={expScoreData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="exp" name="Experience" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} label={{ value: 'Years Exp', position: 'insideBottom', offset: -5, fill: '#6b7280', fontSize: 11 }} />
                        <YAxis domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Line type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: '#8b5cf6', strokeWidth: 0, r: 4 }} activeDot={{ r: 6 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : <p className="text-gray-500 text-center py-12 text-sm">No data available</p>}
                </div>

                {/* Score Range Distribution */}
                <div className="glass rounded-2xl p-6">
                  <h3 className="text-white font-semibold mb-6">Score Range Distribution</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={rangeData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="range" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="count" name="Employees" fill="url(#grad2)" radius={[6, 6, 0, 0]} />
                      <defs>
                        <linearGradient id="grad2" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#ec4899" />
                          <stop offset="100%" stopColor="#8b5cf6" />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Rankings Table */}
              <div className="glass rounded-2xl p-6">
                <h3 className="text-white font-semibold mb-6">Employee Rankings</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/10">
                        {['Rank', 'Name', 'Department', 'Score', 'Experience', 'Skills'].map((h) => (
                          <th key={h} className="text-gray-400 text-xs font-semibold text-left pb-4 pr-4">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[...employees].sort((a, b) => b.performanceScore - a.performanceScore).map((emp, i) => (
                        <tr key={emp._id} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                          <td className="py-3 pr-4">
                            <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white inline-flex ${i === 0 ? 'bg-yellow-500' : i === 1 ? 'bg-gray-400' : i === 2 ? 'bg-amber-600' : 'bg-indigo-500/30'}`}>
                              {i + 1}
                            </span>
                          </td>
                          <td className="py-3 pr-4 text-white text-sm font-medium">{emp.name}</td>
                          <td className="py-3 pr-4 text-gray-400 text-sm">{emp.department}</td>
                          <td className="py-3 pr-4">
                            <span className={`font-bold text-sm ${emp.performanceScore >= 80 ? 'text-green-400' : emp.performanceScore >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                              {emp.performanceScore}
                            </span>
                          </td>
                          <td className="py-3 pr-4 text-gray-400 text-sm">{emp.yearsOfExperience}y</td>
                          <td className="py-3">
                            <div className="flex flex-wrap gap-1">
                              {emp.skills?.slice(0, 2).map((s, si) => (
                                <span key={si} className="px-2 py-0.5 bg-indigo-500/10 border border-indigo-500/20 rounded text-indigo-300 text-xs">{s}</span>
                              ))}
                              {emp.skills?.length > 2 && <span className="text-gray-500 text-xs">+{emp.skills.length - 2}</span>}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {employees.length === 0 && <p className="text-gray-500 text-center py-8 text-sm">No employees to rank yet</p>}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Analytics;
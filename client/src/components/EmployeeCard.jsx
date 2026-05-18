import { motion } from 'framer-motion';
import { Edit2, Trash2, Star, Briefcase, Clock } from 'lucide-react';

const EmployeeCard = ({ employee, onEdit, onDelete }) => {
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getScoreBg = (score) => {
    if (score >= 80) return 'bg-green-400/10 border-green-400/20';
    if (score >= 60) return 'bg-yellow-400/10 border-yellow-400/20';
    return 'bg-red-400/10 border-red-400/20';
  };

  const getInitials = (name) =>
    name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  const gradients = [
    'from-purple-500 to-indigo-500',
    'from-pink-500 to-rose-500',
    'from-cyan-500 to-blue-500',
    'from-green-500 to-teal-500',
    'from-orange-500 to-amber-500',
  ];
  const gradientIndex = employee.name.charCodeAt(0) % gradients.length;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="glass rounded-2xl p-6 card-hover group"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradients[gradientIndex]} flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}>
            {getInitials(employee.name)}
          </div>
          <div>
            <h3 className="text-white font-semibold text-base leading-tight">{employee.name}</h3>
            <p className="text-gray-400 text-xs mt-0.5">{employee.email}</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            onClick={() => onEdit(employee)}
            className="p-2 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 transition-colors"
            title="Edit"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(employee._id)}
            className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
            title="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-gray-400 text-sm">
          <Briefcase className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{employee.department}</span>
        </div>
        <div className="flex items-center gap-2 text-gray-400 text-sm">
          <Clock className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{employee.yearsOfExperience} years experience</span>
        </div>
      </div>

      {/* Skills */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {employee.skills?.slice(0, 3).map((skill, i) => (
          <span key={i} className="px-2 py-0.5 bg-indigo-500/10 border border-indigo-500/20 rounded-md text-indigo-300 text-xs">
            {skill}
          </span>
        ))}
        {employee.skills?.length > 3 && (
          <span className="px-2 py-0.5 bg-white/5 border border-white/10 rounded-md text-gray-400 text-xs">
            +{employee.skills.length - 3}
          </span>
        )}
      </div>

      {/* Score */}
      <div className={`flex items-center justify-between p-3 rounded-xl border ${getScoreBg(employee.performanceScore)}`}>
        <div className="flex items-center gap-2">
          <Star className={`w-4 h-4 ${getScoreColor(employee.performanceScore)}`} />
          <span className="text-gray-300 text-sm">Performance Score</span>
        </div>
        <span className={`font-bold text-lg ${getScoreColor(employee.performanceScore)}`}>
          {employee.performanceScore}
        </span>
      </div>
    </motion.div>
  );
};

export default EmployeeCard;
import React from 'react';
import { motion } from 'framer-motion';
import { Check, Clock, DollarSign, Calendar } from 'lucide-react';

const BenefitCard = ({ benefit, onUse }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'expired': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getProgressPercentage = () => {
    if (!benefit.valueAmount || !benefit.valueUsed) return 0;
    return Math.min((benefit.valueUsed / benefit.valueAmount) * 100, 100);
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="bg-white rounded-lg p-4 shadow-sm border border-slate-200 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{benefit.subcategory?.emoji || '💳'}</span>
          <div>
            <h3 className="font-medium text-slate-900">{benefit.subcategory?.name}</h3>
            <p className="text-xs text-slate-600">{benefit.subcategory?.category?.name}</p>
          </div>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(benefit.status)}`}>
          {benefit.status || 'Active'}
        </span>
      </div>

      {benefit.benefitDetails && (
        <p className="text-sm text-slate-600 mb-3">{benefit.benefitDetails}</p>
      )}

      {/* Value/Usage tracking */}
      {benefit.valueAmount && (
        <div className="mb-3">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-slate-600">
              ${benefit.valueUsed || 0} / ${benefit.valueAmount} used
            </span>
            <span className="text-slate-900 font-medium">
              {Math.round(getProgressPercentage())}%
            </span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${getProgressPercentage()}%` }}
              transition={{ duration: 0.5 }}
              className="h-full bg-gradient-to-r from-primary-400 to-primary-600 rounded-full"
            />
          </div>
        </div>
      )}

      {/* Expiration info */}
      {benefit.expirationDate && (
        <div className="flex items-center gap-2 text-sm text-slate-600 mb-3">
          <Calendar className="w-4 h-4" />
          <span>Expires {new Date(benefit.expirationDate).toLocaleDateString()}</span>
        </div>
      )}

      {/* Frequency info */}
      {benefit.frequency && (
        <div className="flex items-center gap-2 text-sm text-slate-600 mb-3">
          <Clock className="w-4 h-4" />
          <span className="capitalize">{benefit.frequency.replace('_', ' ')}</span>
        </div>
      )}

      {/* Action button */}
      {onUse && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onUse(benefit)}
          className="w-full mt-3 bg-primary-50 hover:bg-primary-100 text-primary-700 py-2 px-4 rounded-md text-sm font-medium transition-colors flex items-center justify-center gap-2"
        >
          <Check className="w-4 h-4" />
          Mark as Used
        </motion.button>
      )}
    </motion.div>
  );
};

export default BenefitCard;
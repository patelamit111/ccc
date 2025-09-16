import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, DollarSign, Gift, CreditCard } from 'lucide-react';

const ExpirationAlert = ({ expiration }) => {
  const getIcon = () => {
    switch (expiration.type) {
      case 'annual_fee': return <DollarSign className="w-5 h-5" />;
      case 'signup_bonus': return <Gift className="w-5 h-5" />;
      case 'benefit': return <CreditCard className="w-5 h-5" />;
      default: return <AlertTriangle className="w-5 h-5" />;
    }
  };

  const getAlertColor = () => {
    if (expiration.daysUntil <= 7) return 'bg-red-50 border-red-200 text-red-900';
    if (expiration.daysUntil <= 14) return 'bg-amber-50 border-amber-200 text-amber-900';
    return 'bg-blue-50 border-blue-200 text-blue-900';
  };

  const getIconColor = () => {
    if (expiration.daysUntil <= 7) return 'text-red-600 bg-red-100';
    if (expiration.daysUntil <= 14) return 'text-amber-600 bg-amber-100';
    return 'text-blue-600 bg-blue-100';
  };

  const formatMessage = () => {
    switch (expiration.type) {
      case 'annual_fee':
        return (
          <>
            <span className="font-semibold">${expiration.amount} annual fee</span> for{' '}
            <span className="font-medium">{expiration.card}</span>
          </>
        );
      case 'signup_bonus':
        return (
          <>
            Signup bonus deadline for <span className="font-medium">{expiration.card}</span>
            {expiration.requirement && (
              <span className="block text-sm mt-1">
                Spend ${expiration.requirement} to earn bonus
              </span>
            )}
          </>
        );
      case 'benefit':
        return (
          <>
            <span className="font-medium">{expiration.name}</span> expires
          </>
        );
      default:
        return 'Unknown expiration';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{ x: 5 }}
      className={`flex items-start gap-3 p-4 rounded-lg border ${getAlertColor()} transition-all`}
    >
      <div className={`p-2 rounded-lg ${getIconColor()}`}>
        {getIcon()}
      </div>
      <div className="flex-1">
        <p className="text-sm">{formatMessage()}</p>
      </div>
      <div className="text-right">
        <p className="text-lg font-bold">
          {expiration.daysUntil === 0 ? 'Today' : `${expiration.daysUntil}d`}
        </p>
        <p className="text-xs opacity-75">
          {new Date(expiration.date).toLocaleDateString()}
        </p>
      </div>
    </motion.div>
  );
};

export default ExpirationAlert;
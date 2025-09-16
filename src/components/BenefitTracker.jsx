import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Clock, DollarSign, Calendar, MoreVertical, Edit2 } from 'lucide-react';
import useStore from '../stores/useStore';

const BenefitTracker = ({ benefit, userBenefit }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isUsed, setIsUsed] = useState(userBenefit?.isActivated || false);
  const [usageNotes, setUsageNotes] = useState(userBenefit?.notes || '');
  const [showEditModal, setShowEditModal] = useState(false);

  const { updateBenefitUsage } = useStore();

  const handleToggleUsed = async () => {
    const newStatus = !isUsed;
    setIsUsed(newStatus);

    // Update in backend
    if (updateBenefitUsage) {
      updateBenefitUsage(benefit.id, {
        isActivated: newStatus,
        lastUsedDate: newStatus ? new Date().toISOString() : null
      });
    }
  };

  const getFrequencyLabel = (frequency) => {
    const labels = {
      'annual': 'Annual',
      'monthly': 'Monthly',
      'quarterly': 'Quarterly',
      'per_purchase': 'Per Purchase',
      'per_trip': 'Per Trip',
      'per_rental': 'Per Rental',
      'per_4_years': 'Every 4 Years',
      'per_5_years': 'Every 5 Years',
      'one_time': 'One Time',
      'ongoing': 'Ongoing',
      'per_item': 'Per Item',
      'per_claim': 'Per Claim',
      'per_flight': 'Per Flight'
    };
    return labels[frequency] || frequency;
  };

  const getValueDisplay = () => {
    if (!benefit.valueAmount) return null;

    // Format value based on frequency
    if (benefit.frequency === 'annual') {
      return `$${benefit.valueAmount}/year`;
    } else if (benefit.frequency === 'monthly') {
      return `$${benefit.valueAmount}/month`;
    } else {
      return `$${benefit.valueAmount}`;
    }
  };

  return (
    <>
      <div className="p-4 hover:bg-slate-50 transition-colors">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-start gap-3">
              <button
                onClick={handleToggleUsed}
                className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                  isUsed
                    ? 'bg-green-500 border-green-500'
                    : 'border-slate-300 hover:border-slate-400'
                }`}
              >
                {isUsed && <Check className="w-3 h-3 text-white" />}
              </button>

              <div className="flex-1">
                <h4 className={`font-medium text-sm ${isUsed ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                  {benefit.subcategory?.name}
                </h4>
                <p className={`text-xs mt-1 ${isUsed ? 'text-slate-400' : 'text-slate-600'}`}>
                  {benefit.benefitDetails}
                </p>

                {/* Value and Frequency badges */}
                <div className="flex flex-wrap gap-2 mt-2">
                  {benefit.valueAmount && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 rounded-full text-xs">
                      <DollarSign className="w-3 h-3" />
                      {getValueDisplay()}
                    </span>
                  )}
                  {benefit.frequency && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs">
                      <Clock className="w-3 h-3" />
                      {getFrequencyLabel(benefit.frequency)}
                    </span>
                  )}
                </div>

                {/* Usage tracking */}
                {isUsed && userBenefit?.lastUsedDate && (
                  <p className="text-xs text-slate-500 mt-2">
                    Last used: {new Date(userBenefit.lastUsedDate).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 text-slate-400 hover:text-slate-600"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>

        {/* Expanded Options */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-3 pl-8 space-y-2"
            >
              <div>
                <label className="text-xs text-slate-600">Notes</label>
                <textarea
                  value={usageNotes}
                  onChange={(e) => setUsageNotes(e.target.value)}
                  placeholder="Add notes about this benefit..."
                  className="w-full mt-1 p-2 text-xs border rounded-lg resize-none"
                  rows="2"
                />
              </div>

              {benefit.frequency === 'annual' && (
                <div>
                  <label className="text-xs text-slate-600">Next Reset Date</label>
                  <input
                    type="date"
                    className="w-full mt-1 p-2 text-xs border rounded-lg"
                  />
                </div>
              )}

              <button
                onClick={() => setShowEditModal(true)}
                className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                <Edit2 className="w-3 h-3" />
                Edit Tracking Details
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {showEditModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
            onClick={() => setShowEditModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl p-6 max-w-md w-full"
            >
              <h3 className="font-semibold text-lg text-slate-900 mb-4">
                Track Benefit Usage
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="text-sm text-slate-600">Benefit</label>
                  <p className="font-medium text-slate-900">{benefit.benefitDetails}</p>
                </div>

                {benefit.valueAmount && (
                  <div>
                    <label className="text-sm text-slate-600">Value Used</label>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm">$</span>
                      <input
                        type="number"
                        className="flex-1 p-2 border rounded-lg"
                        placeholder="0.00"
                        defaultValue={userBenefit?.valueUsed || ''}
                      />
                      <span className="text-sm text-slate-600">
                        of ${benefit.valueAmount}
                      </span>
                    </div>
                  </div>
                )}

                {benefit.frequency === 'annual' && (
                  <div>
                    <label className="text-sm text-slate-600">Expiration Date</label>
                    <input
                      type="date"
                      className="w-full mt-1 p-2 border rounded-lg"
                      defaultValue={userBenefit?.expirationDate?.split('T')[0] || ''}
                    />
                  </div>
                )}

                <div>
                  <label className="text-sm text-slate-600">Usage Count</label>
                  <input
                    type="number"
                    className="w-full mt-1 p-2 border rounded-lg"
                    placeholder="0"
                    defaultValue={userBenefit?.usageCount || 0}
                  />
                </div>

                <div>
                  <label className="text-sm text-slate-600">Notes</label>
                  <textarea
                    className="w-full mt-1 p-2 border rounded-lg resize-none"
                    rows="3"
                    placeholder="Add any notes about this benefit..."
                    defaultValue={usageNotes}
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    // Save logic here
                    setShowEditModal(false);
                  }}
                  className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                >
                  Save
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default BenefitTracker;
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check, Clock, DollarSign, Calendar, ChevronDown, ChevronUp,
  Edit2, Save, X, AlertCircle, CheckCircle, Info
} from 'lucide-react';

const BenefitTrackingCard = ({ benefit, userCardId }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isUsed, setIsUsed] = useState(false);
  const [usageDate, setUsageDate] = useState('');
  const [usageAmount, setUsageAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [editMode, setEditMode] = useState(false);

  const handleToggleUsed = () => {
    setIsUsed(!isUsed);
    if (!isUsed && !usageDate) {
      setUsageDate(new Date().toISOString().split('T')[0]);
    }
  };

  const getFrequencyDisplay = (frequency) => {
    const displays = {
      'annual': { label: 'Annual', color: 'bg-blue-100 text-blue-700' },
      'monthly': { label: 'Monthly', color: 'bg-green-100 text-green-700' },
      'quarterly': { label: 'Quarterly', color: 'bg-purple-100 text-purple-700' },
      'per_purchase': { label: 'Per Purchase', color: 'bg-slate-100 text-slate-700' },
      'one_time': { label: 'One Time', color: 'bg-amber-100 text-amber-700' },
      'ongoing': { label: 'Ongoing', color: 'bg-indigo-100 text-indigo-700' },
      'per_4_years': { label: 'Every 4 Years', color: 'bg-pink-100 text-pink-700' },
      'per_5_years': { label: 'Every 5 Years', color: 'bg-red-100 text-red-700' }
    };
    return displays[frequency] || displays['ongoing'];
  };

  const frequencyInfo = getFrequencyDisplay(benefit.frequency);

  // Calculate if benefit is expiring soon (for annual benefits)
  const isExpiringSoon = () => {
    if (benefit.frequency !== 'annual' || !usageDate) return false;
    const lastUsed = new Date(usageDate);
    const expiry = new Date(lastUsed.setFullYear(lastUsed.getFullYear() + 1));
    const daysUntilExpiry = Math.ceil((expiry - new Date()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
  };

  return (
    <div className="hover:bg-slate-50 transition-colors">
      <div className="p-6">
        {/* Main Content */}
        <div className="flex items-start gap-4">
          {/* Checkbox */}
          <button
            onClick={handleToggleUsed}
            className={`mt-1 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
              isUsed
                ? 'bg-green-500 border-green-500'
                : 'border-slate-300 hover:border-slate-400'
            }`}
          >
            {isUsed && <Check className="w-4 h-4 text-white" />}
          </button>

          {/* Benefit Details */}
          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className={`font-medium ${isUsed ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                  {benefit.subcategory?.name}
                </h4>
                <p className={`text-sm mt-1 ${isUsed ? 'text-slate-400' : 'text-slate-600'}`}>
                  {benefit.benefitDetails}
                </p>

                {/* Card Name */}
                <p className="text-xs text-slate-500 mt-2">{benefit.cardName}</p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mt-3">
                  {benefit.valueAmount && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-50 text-green-700 rounded-lg text-xs font-medium">
                      <DollarSign className="w-3 h-3" />
                      {benefit.valueAmount}
                      {benefit.frequency === 'annual' && '/year'}
                    </span>
                  )}

                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium ${frequencyInfo.color}`}>
                    <Clock className="w-3 h-3" />
                    {frequencyInfo.label}
                  </span>

                  {isExpiringSoon() && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-50 text-red-700 rounded-lg text-xs font-medium animate-pulse">
                      <AlertCircle className="w-3 h-3" />
                      Expiring Soon
                    </span>
                  )}

                  {isUsed && usageDate && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-50 text-slate-600 rounded-lg text-xs">
                      <CheckCircle className="w-3 h-3" />
                      Used {new Date(usageDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>

              {/* Expand Button */}
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Expanded Details */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-4 pl-10"
            >
              <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                {editMode ? (
                  <>
                    {/* Edit Mode */}
                    <div>
                      <label className="text-xs font-medium text-slate-700">Usage Date</label>
                      <input
                        type="date"
                        value={usageDate}
                        onChange={(e) => setUsageDate(e.target.value)}
                        className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {benefit.valueAmount && (
                      <div>
                        <label className="text-xs font-medium text-slate-700">Amount Used</label>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-slate-500">$</span>
                          <input
                            type="number"
                            value={usageAmount}
                            onChange={(e) => setUsageAmount(e.target.value)}
                            placeholder="0.00"
                            className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          <span className="text-xs text-slate-500">of ${benefit.valueAmount}</span>
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="text-xs font-medium text-slate-700">Notes</label>
                      <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Add any notes..."
                        className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows="2"
                      />
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => setEditMode(false)}
                        className="flex-1 px-3 py-2 border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-white"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          setEditMode(false);
                          // Save logic here
                        }}
                        className="flex-1 px-3 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600"
                      >
                        Save
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    {/* View Mode */}
                    <div className="space-y-2">
                      {isUsed && usageDate && (
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-slate-600">Last Used</span>
                          <span className="text-sm font-medium text-slate-900">
                            {new Date(usageDate).toLocaleDateString()}
                          </span>
                        </div>
                      )}

                      {isUsed && usageAmount && (
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-slate-600">Amount Used</span>
                          <span className="text-sm font-medium text-slate-900">
                            ${usageAmount} of ${benefit.valueAmount}
                          </span>
                        </div>
                      )}

                      {benefit.frequency === 'annual' && isUsed && (
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-slate-600">Next Reset</span>
                          <span className="text-sm font-medium text-slate-900">
                            {new Date(new Date(usageDate).setFullYear(new Date(usageDate).getFullYear() + 1))
                              .toLocaleDateString()}
                          </span>
                        </div>
                      )}

                      {notes && (
                        <div>
                          <p className="text-xs text-slate-600 mb-1">Notes</p>
                          <p className="text-sm text-slate-700 bg-white p-2 rounded-lg">{notes}</p>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => setEditMode(true)}
                      className="w-full mt-2 px-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 flex items-center justify-center gap-2"
                    >
                      <Edit2 className="w-3 h-3" />
                      Edit Tracking Details
                    </button>
                  </>
                )}

                {/* Benefit Tips */}
                {!editMode && benefit.frequency === 'annual' && !isUsed && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-3">
                    <div className="flex gap-2">
                      <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs text-blue-800 font-medium">Tip</p>
                        <p className="text-xs text-blue-700 mt-0.5">
                          This is an annual benefit worth ${benefit.valueAmount}. Make sure to use it before your card anniversary!
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default BenefitTrackingCard;
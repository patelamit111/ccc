import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  X, Calendar, DollarSign, Gift, Plane, Shield, Sparkles,
  Edit2, Save, AlertCircle, CreditCard as CardIcon
} from 'lucide-react';
import BenefitTracker from './BenefitTracker';
import useStore from '../stores/useStore';

const CardDetails = ({ card, onClose }) => {
  const [editMode, setEditMode] = useState(false);
  const [annualFeeDate, setAnnualFeeDate] = useState('');
  const [signupBonusDeadline, setSignupBonusDeadline] = useState('');
  const [notes, setNotes] = useState('');

  const { updateUserCard } = useStore();

  // Group benefits by category
  const groupBenefitsByCategory = (benefits) => {
    const grouped = {};
    benefits?.forEach(benefit => {
      const categoryName = benefit.subcategory?.category?.name || 'Other';
      if (!grouped[categoryName]) {
        grouped[categoryName] = {
          name: categoryName,
          emoji: benefit.subcategory?.category?.emoji || '📌',
          color: benefit.subcategory?.category?.colorHex || '#6B7280',
          benefits: []
        };
      }
      grouped[categoryName].benefits.push(benefit);
    });
    return Object.values(grouped);
  };

  const getCategoryIcon = (categoryName) => {
    const icons = {
      'Rewards & Earnings': <Sparkles className="w-5 h-5" />,
      'Credits & Rebates': <Gift className="w-5 h-5" />,
      'Travel Perks': <Plane className="w-5 h-5" />,
      'Protections & Insurance': <Shield className="w-5 h-5" />,
    };
    return icons[categoryName] || <CardIcon className="w-5 h-5" />;
  };

  const handleSave = () => {
    if (updateUserCard) {
      updateUserCard(card.id, {
        annualFeeDate,
        signupBonusDeadline,
        notes
      });
    }
    setEditMode(false);
  };

  const calculateAnnualValue = () => {
    const totalCredits = card.cardBenefits?.reduce((sum, b) => {
      if (b.frequency === 'annual' && b.valueAmount) {
        return sum + b.valueAmount;
      }
      return sum;
    }, 0) || 0;

    return totalCredits - card.annualFee;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 z-50 overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="min-h-screen bg-white rounded-t-2xl mt-12"
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b z-10">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div>
                <h2 className="text-lg font-semibold text-slate-900">{card.name}</h2>
                <p className="text-sm text-slate-600">{card.issuer}</p>
              </div>
            </div>
            <button
              onClick={() => setEditMode(!editMode)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              {editMode ? <Save className="w-5 h-5" /> : <Edit2 className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Card Image */}
        {card.cardImageUrl && (
          <div className="p-4">
            <img
              src={card.cardImageUrl}
              alt={card.name}
              className="w-full max-w-sm mx-auto rounded-xl shadow-lg"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </div>
        )}

        {/* Key Info */}
        <div className="p-4 space-y-4">
          {/* Annual Value Calculation */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4">
            <h3 className="font-semibold text-green-900 mb-2">Annual Value</h3>
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-green-700">Total Credits:</span>
                <span className="font-semibold text-green-900">
                  ${card.cardBenefits?.reduce((sum, b) =>
                    b.frequency === 'annual' ? sum + (b.valueAmount || 0) : sum, 0) || 0}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-green-700">Annual Fee:</span>
                <span className="font-semibold text-red-600">-${card.annualFee}</span>
              </div>
              <div className="border-t pt-1 flex justify-between">
                <span className="font-semibold text-green-900">Net Value:</span>
                <span className={`font-bold text-lg ${calculateAnnualValue() >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${calculateAnnualValue()}
                </span>
              </div>
            </div>
          </div>

          {/* Important Dates */}
          <div className="bg-white border rounded-xl p-4">
            <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Important Dates
            </h3>

            {editMode ? (
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-slate-600">Annual Fee Date</label>
                  <input
                    type="date"
                    value={annualFeeDate}
                    onChange={(e) => setAnnualFeeDate(e.target.value)}
                    className="w-full mt-1 p-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-sm text-slate-600">Signup Bonus Deadline</label>
                  <input
                    type="date"
                    value={signupBonusDeadline}
                    onChange={(e) => setSignupBonusDeadline(e.target.value)}
                    className="w-full mt-1 p-2 border rounded-lg"
                  />
                </div>
                <button
                  onClick={handleSave}
                  className="w-full bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700"
                >
                  Save Dates
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm text-slate-600">Annual Fee</span>
                  <span className="text-sm font-medium">
                    {annualFeeDate ? new Date(annualFeeDate).toLocaleDateString() :
                     <button onClick={() => setEditMode(true)} className="text-primary-600">Set Date</button>}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm text-slate-600">Bonus Deadline</span>
                  <span className="text-sm font-medium">
                    {signupBonusDeadline ? new Date(signupBonusDeadline).toLocaleDateString() :
                     <button onClick={() => setEditMode(true)} className="text-primary-600">Set Date</button>}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Signup Bonus */}
          {card.signupBonus && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <h3 className="font-semibold text-amber-900 mb-2 flex items-center gap-2">
                <Gift className="w-5 h-5" />
                Signup Bonus
              </h3>
              <p className="text-sm text-amber-800">{card.signupBonus}</p>
              <div className="mt-2 flex gap-4 text-xs text-amber-700">
                <span>Spend: ${card.bonusMinSpend}</span>
                <span>Time: {card.bonusTimeframe} days</span>
              </div>
            </div>
          )}

          {/* Benefits by Category */}
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-900">Benefits & Perks</h3>

            {groupBenefitsByCategory(card.cardBenefits).map((category) => (
              <div key={category.name} className="bg-white border rounded-xl overflow-hidden">
                <div
                  className="p-3 flex items-center gap-2"
                  style={{ backgroundColor: `${category.color}15` }}
                >
                  <span className="text-xl">{category.emoji}</span>
                  <h4 className="font-medium text-slate-900 text-sm">{category.name}</h4>
                  <span className="ml-auto bg-white px-2 py-0.5 rounded-full text-xs font-medium">
                    {category.benefits.length}
                  </span>
                </div>
                <div className="divide-y">
                  {category.benefits.map((benefit) => (
                    <BenefitTracker key={benefit.id} benefit={benefit} />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Notes Section */}
          <div className="bg-white border rounded-xl p-4">
            <h3 className="font-semibold text-slate-900 mb-3">Notes</h3>
            {editMode ? (
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any notes about this card..."
                className="w-full p-3 border rounded-lg resize-none"
                rows="4"
              />
            ) : (
              <p className="text-sm text-slate-600">
                {notes || <span className="italic">No notes added yet</span>}
              </p>
            )}
          </div>

          {/* Card Details */}
          <div className="bg-slate-50 rounded-xl p-4">
            <h3 className="font-semibold text-slate-900 mb-3">Card Details</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Network</span>
                <span className="font-medium">{card.cardNetwork}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Annual Fee</span>
                <span className="font-medium">${card.annualFee}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Credit Score</span>
                <span className="font-medium">{card.recommendedCreditScore}</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default CardDetails;
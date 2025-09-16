import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar, DollarSign, AlertCircle, Clock, Edit2, Save,
  ChevronLeft, ChevronRight, CreditCard, Bell, Check
} from 'lucide-react';
import useStore from '../stores/useStore';

const AnnualFeeManager = ({ userCards }) => {
  const { updateUserCard } = useStore();
  const [editingCard, setEditingCard] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'calendar'

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const [displayMonth, setDisplayMonth] = useState(currentMonth);
  const [displayYear, setDisplayYear] = useState(currentYear);

  // Get upcoming fees with calculations
  const getFeesTimeline = () => {
    const timeline = [];
    const today = new Date();

    userCards.forEach(uc => {
      if (uc.annualFeeDate) {
        const feeDate = new Date(uc.annualFeeDate);
        const daysUntil = Math.ceil((feeDate - today) / (1000 * 60 * 60 * 24));

        // Calculate annual value
        const annualCredits = uc.card.cardBenefits?.filter(b => b.frequency === 'annual' && b.valueAmount)
          .reduce((sum, b) => sum + b.valueAmount, 0) || 0;
        const netValue = annualCredits - uc.card.annualFee;

        timeline.push({
          id: uc.id,
          cardName: uc.card.name,
          issuer: uc.card.issuer,
          date: feeDate,
          daysUntil,
          annualFee: uc.card.annualFee,
          annualCredits,
          netValue,
          isPast: daysUntil < 0,
          isUpcoming: daysUntil >= 0 && daysUntil <= 60,
          cardImage: uc.card.cardImageUrl
        });
      }
    });

    return timeline.sort((a, b) => a.date - b.date);
  };

  const handleSaveDate = (cardId) => {
    if (selectedDate && updateUserCard) {
      updateUserCard(cardId, { annualFeeDate: selectedDate });
      setEditingCard(null);
      setSelectedDate('');
    }
  };

  const getMonthName = (month) => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June',
                   'July', 'August', 'September', 'October', 'November', 'December'];
    return months[month];
  };

  const getDaysInMonth = (month, year) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (month, year) => {
    return new Date(year, month, 1).getDay();
  };

  const timeline = getFeesTimeline();

  // Get fees for calendar view
  const getFeesForDate = (date) => {
    return timeline.filter(fee => {
      const feeDate = new Date(fee.date);
      return feeDate.getDate() === date &&
             feeDate.getMonth() === displayMonth &&
             feeDate.getFullYear() === displayYear;
    });
  };

  return (
    <div className="space-y-6">
      {/* View Toggle */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Annual Fee Calendar</h2>
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('list')}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                viewMode === 'list'
                  ? 'bg-blue-500 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              List View
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                viewMode === 'calendar'
                  ? 'bg-blue-500 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Calendar
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'list' ? (
        <>
          {/* Timeline View */}
          <div className="space-y-4">
            {timeline.length > 0 ? (
              timeline.map((fee) => (
                <motion.div
                  key={fee.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`bg-white rounded-2xl shadow-sm border overflow-hidden ${
                    fee.isUpcoming ? 'border-amber-200' : 'border-slate-100'
                  }`}
                >
                  <div className="p-6">
                    <div className="flex items-start gap-4">
                      {/* Card Image or Icon */}
                      <div className="w-16 h-10 bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg flex items-center justify-center flex-shrink-0">
                        {fee.cardImage ? (
                          <img
                            src={fee.cardImage}
                            alt={fee.cardName}
                            className="w-full h-full object-cover rounded-lg"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <CreditCard className="w-6 h-6 text-slate-400" style={{ display: 'none' }} />
                      </div>

                      {/* Card Details */}
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold text-lg text-slate-900">{fee.cardName}</h3>
                            <p className="text-sm text-slate-500">{fee.issuer}</p>
                          </div>

                          {fee.isUpcoming && (
                            <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-medium flex items-center gap-1">
                              <AlertCircle className="w-3 h-3" />
                              {fee.daysUntil} days
                            </span>
                          )}
                        </div>

                        {/* Fee Details */}
                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <p className="text-xs text-slate-500 mb-1">Annual Fee Date</p>
                            <p className="font-medium text-slate-900">
                              {fee.date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-slate-500 mb-1">Fee Amount</p>
                            <p className="font-semibold text-red-600">${fee.annualFee}</p>
                          </div>

                          <div>
                            <p className="text-xs text-slate-500 mb-1">Net Value</p>
                            <p className={`font-semibold ${fee.netValue >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              ${fee.netValue}
                            </p>
                          </div>
                        </div>

                        {/* Value Breakdown */}
                        <div className="mt-3 p-3 bg-slate-50 rounded-lg">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-600">Annual Credits:</span>
                            <span className="font-medium text-green-600">+${fee.annualCredits}</span>
                          </div>
                          <div className="flex justify-between items-center text-sm mt-1">
                            <span className="text-slate-600">Annual Fee:</span>
                            <span className="font-medium text-red-600">-${fee.annualFee}</span>
                          </div>
                          <div className="border-t mt-2 pt-2 flex justify-between items-center">
                            <span className="text-sm font-medium text-slate-700">Net Annual Value:</span>
                            <span className={`font-bold ${fee.netValue >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              ${fee.netValue}
                            </span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="mt-4 flex gap-2">
                          {editingCard === fee.id ? (
                            <>
                              <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                              <button
                                onClick={() => handleSaveDate(fee.id)}
                                className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600"
                              >
                                Save
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => {
                                  setEditingCard(fee.id);
                                  setSelectedDate(fee.date.toISOString().split('T')[0]);
                                }}
                                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 flex items-center gap-2"
                              >
                                <Edit2 className="w-3 h-3" />
                                Edit Date
                              </button>
                              <button className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 flex items-center gap-2">
                                <Bell className="w-3 h-3" />
                                Set Reminder
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-100">
                <Calendar className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">No Annual Fees Set</h3>
                <p className="text-slate-500">Add annual fee dates to track when your cards renew</p>
              </div>
            )}
          </div>

          {/* Cards without dates */}
          {userCards.filter(uc => !uc.annualFeeDate).length > 0 && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="font-semibold text-slate-900 mb-4">Cards Missing Annual Fee Dates</h3>
              <div className="space-y-3">
                {userCards.filter(uc => !uc.annualFeeDate).map(uc => (
                  <div key={uc.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <div>
                      <p className="font-medium text-slate-900">{uc.card.name}</p>
                      <p className="text-sm text-slate-500">Annual Fee: ${uc.card.annualFee}</p>
                    </div>
                    <button
                      onClick={() => {
                        setEditingCard(uc.id);
                        setSelectedDate('');
                      }}
                      className="px-3 py-1.5 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600"
                    >
                      Add Date
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        /* Calendar View */
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          {/* Calendar Header */}
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => {
                if (displayMonth === 0) {
                  setDisplayMonth(11);
                  setDisplayYear(displayYear - 1);
                } else {
                  setDisplayMonth(displayMonth - 1);
                }
              }}
              className="p-2 hover:bg-slate-100 rounded-lg"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-semibold text-slate-900">
              {getMonthName(displayMonth)} {displayYear}
            </h3>

            <button
              onClick={() => {
                if (displayMonth === 11) {
                  setDisplayMonth(0);
                  setDisplayYear(displayYear + 1);
                } else {
                  setDisplayMonth(displayMonth + 1);
                }
              }}
              className="p-2 hover:bg-slate-100 rounded-lg"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Day headers */}
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-xs font-medium text-slate-500 py-2">
                {day}
              </div>
            ))}

            {/* Calendar days */}
            {Array.from({ length: getFirstDayOfMonth(displayMonth, displayYear) }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}

            {Array.from({ length: getDaysInMonth(displayMonth, displayYear) }).map((_, i) => {
              const date = i + 1;
              const fees = getFeesForDate(date);
              const isToday = new Date().getDate() === date &&
                             new Date().getMonth() === displayMonth &&
                             new Date().getFullYear() === displayYear;

              return (
                <div
                  key={date}
                  className={`aspect-square p-2 border rounded-lg ${
                    isToday ? 'border-blue-500 bg-blue-50' : 'border-slate-200'
                  } ${fees.length > 0 ? 'bg-amber-50' : ''}`}
                >
                  <div className="text-sm font-medium text-slate-900">{date}</div>
                  {fees.length > 0 && (
                    <div className="mt-1">
                      {fees.map(fee => (
                        <div key={fee.id} className="text-xs text-amber-700 truncate" title={fee.cardName}>
                          ${fee.annualFee}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default AnnualFeeManager;
import React from 'react';
import { motion } from 'framer-motion';
import { Trash2, Loader2 } from 'lucide-react';
import { useCardImage } from '../hooks/useCardImage';

const CardComponent = ({ userCard, onClick, onDelete, deleteLoading }) => {
  const card = userCard.card;
  const { imageUrl, loading, error, gradient } = useCardImage(card);

  if (!card) return null;

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    onDelete(userCard.id, card.name);
  };

  const cardBackground = imageUrl
    ? `url(${imageUrl}) center/cover`
    : gradient || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="cursor-pointer relative group"
      onClick={() => onClick(userCard)}
    >
      {/* Rainbow Shadow */}
      <div className="absolute -inset-1 opacity-0 group-hover:opacity-40 transition-opacity duration-300"
           style={{
             background: 'linear-gradient(135deg, #ff8041 0%, #edc74a 25%, #2e2af6 50%, #f54f4f 100%)',
             filter: 'blur(12px)',
             borderRadius: '24px'
           }} />

      {/* Card */}
      <div
        className="relative aspect-[1.586/1] rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
        style={{ background: cardBackground }}
      >
        {/* Loading overlay */}
        {loading && (
          <div className="absolute inset-0 bg-gray-900/50 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-white animate-spin" />
          </div>
        )}

        {/* Delete button */}
        <button
          onClick={handleDeleteClick}
          disabled={deleteLoading === userCard.id}
          className="absolute top-3 right-3 w-8 h-8 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
        >
          {deleteLoading === userCard.id ? (
            <Loader2 className="w-4 h-4 text-white animate-spin" />
          ) : (
            <Trash2 className="w-4 h-4 text-white" />
          )}
        </button>

        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-3 right-3 text-white">
          <div className="text-xs opacity-90">{card.issuer}</div>
          <div className="text-lg font-bold truncate">{card.name}</div>
          <div className="flex justify-between items-center mt-1">
            <span className="text-xs opacity-90">${card.annualFee}/year</span>
            {userCard.notes && (
              <span className="text-xs bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded-full truncate max-w-20">
                {userCard.notes}
              </span>
            )}
          </div>
        </div>

        {/* Error indicator */}
        {error && (
          <div className="absolute top-3 left-3 w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center">
            <span className="text-white text-xs">!</span>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default CardComponent;
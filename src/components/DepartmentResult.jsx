import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HospitalMap } from './HospitalMap';

const URGENCY_LEVELS = [
  { icon: '🟢', label: 'いそぎではありません', bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', dot: 'bg-green-500' },
  { icon: '🟡', label: 'はやめに うけしんして', bg: 'bg-lime-50', border: 'border-lime-200', text: 'text-lime-700', dot: 'bg-lime-500' },
  { icon: '🟠', label: 'きょう うけしんして', bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-700', dot: 'bg-yellow-500' },
  { icon: '🔴', label: 'すぐに いきましょう', bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700', dot: 'bg-orange-500' },
  { icon: '🚨', label: '119番か 救急病院へ！', bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', dot: 'bg-red-500' },
];

export function DepartmentResult({ result, onReset }) {
  const [showMap, setShowMap] = useState(false);
  const [showReasoning, setShowReasoning] = useState(false);
  const [mapError, setMapError] = useState(null);

  const urgencyIdx = Math.max(0, Math.min(4, (result.urgencyLevel || 2) - 1));
  const urgency = URGENCY_LEVELS[urgencyIdx];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      {/* Success header */}
      <div className="text-center mb-6">
        <div className="text-5xl mb-2">🎉</div>
        <h2 className="text-xl font-bold text-gray-700">びょういんがわかったよ！</h2>
      </div>

      {/* Main department */}
      <div className="bg-orange-50 border-2 border-orange-200 rounded-2xl p-5 text-center mb-4">
        <div className="text-4xl mb-2">🏥</div>
        <p className="text-xs text-gray-400 mb-1 font-medium">おすすめのびょういん</p>
        <p className="text-3xl font-bold text-orange-600">{result.recommendedDepartment}</p>
        {result.alternativeDepartments?.length > 0 && (
          <div className="mt-3 pt-3 border-t border-orange-100">
            <p className="text-xs text-gray-400 mb-2">ほかにもこちらでみてもらえます</p>
            <div className="flex flex-wrap gap-1.5 justify-center">
              {result.alternativeDepartments.map((dept, i) => (
                <span key={i} className="bg-white border border-orange-200 text-orange-500 text-xs px-3 py-1 rounded-full font-medium">
                  {dept}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Urgency */}
      <div className={'rounded-2xl p-4 mb-4 border-2 ' + urgency.bg + ' ' + urgency.border}>
        <div className="flex items-center gap-3">
          <span className="text-2xl">{urgency.icon}</span>
          <div className="flex-1">
            <p className={'text-xs font-medium opacity-60 ' + urgency.text}>いそぎぐあい</p>
            <p className={'font-bold ' + urgency.text}>{urgency.label}</p>
          </div>
          <div className="flex gap-1">
            {[...Array(5)].map((_, i) => (
              <div key={i} className={'w-3 h-3 rounded-full transition-colors ' +
                (i <= urgencyIdx ? urgency.dot : 'bg-gray-200')} />
            ))}
          </div>
        </div>
      </div>

      {/* Recommendations */}
      {result.recommendations?.length > 0 && (
        <div className="bg-teal-50 border-2 border-teal-100 rounded-2xl p-4 mb-4">
          <h3 className="font-bold text-teal-700 mb-3 flex items-center gap-1.5 text-sm">
            <span>💡</span> きをつけること
          </h3>
          <ul className="space-y-2">
            {result.recommendations.map((rec, i) => (
              <li key={i} className="text-sm text-teal-800 flex items-start gap-2">
                <span className="text-teal-400 mt-0.5 flex-shrink-0">•</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Warning signs */}
      {result.warningSigns?.length > 0 && (
        <div className="bg-red-50 border-2 border-red-100 rounded-2xl p-4 mb-4">
          <h3 className="font-bold text-red-600 mb-3 flex items-center gap-1.5 text-sm">
            <span>⚠️</span> こんなときはすぐにいって
          </h3>
          <ul className="space-y-2">
            {result.warningSigns.map((w, i) => (
              <li key={i} className="text-sm text-red-700 flex items-start gap-2">
                <span className="text-red-400 mt-0.5 flex-shrink-0">•</span>
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Hospital map */}
      <button
        onClick={() => setShowMap(!showMap)}
        className="w-full bg-teal-500 text-white py-3 rounded-2xl font-bold mb-3 hover:bg-teal-600 transition-colors text-sm"
      >
        {showMap ? '🗺️ ちずをとじる' : '🗺️ ちかくのびょういんをさがす'}
      </button>
      {mapError && <p className="text-red-500 text-xs text-center mb-3">{mapError}</p>}
      <AnimatePresence>
        {showMap && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 overflow-hidden rounded-2xl"
          >
            <HospitalMap department={result.recommendedDepartment} onError={setMapError} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Detailed reasoning (optional) */}
      {result.reasoningNotes && (
        <>
          <button
            onClick={() => setShowReasoning(!showReasoning)}
            className="w-full text-xs text-gray-400 hover:text-gray-500 py-2 mb-2 transition-colors"
          >
            {showReasoning ? '▲ くわしいせつめいをとじる' : '▼ くわしいせつめいをみる'}
          </button>
          <AnimatePresence>
            {showReasoning && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-gray-50 rounded-2xl p-4 mb-4 overflow-hidden border border-gray-100"
              >
                <p className="text-sm text-gray-600 leading-relaxed">{result.reasoningNotes}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      {/* Reset */}
      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={onReset}
        className="w-full border-2 border-orange-300 text-orange-500 py-3 rounded-2xl font-bold hover:bg-orange-50 transition-colors text-sm mt-2"
      >
        🔄 もういちどえらびなおす
      </motion.button>
    </motion.div>
  );
}

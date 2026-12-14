import React, { useState } from 'react';
import { motion } from 'framer-motion';

const AGE_GROUPS = [
  {
    key: 'baby', label: 'あかちゃん', emoji: '👶', range: '0〜2さい',
    bg: 'bg-pink-50', border: 'border-pink-200', hover: 'hover:bg-pink-100',
    text: 'text-pink-700', min: 0, max: 2,
  },
  {
    key: 'kindergarten', label: 'ようちえん', emoji: '🌸', range: '3〜6さい',
    bg: 'bg-yellow-50', border: 'border-yellow-200', hover: 'hover:bg-yellow-100',
    text: 'text-yellow-700', min: 3, max: 6,
  },
  {
    key: 'elementary', label: 'しょうがっこう', emoji: '📚', range: '7〜12さい',
    bg: 'bg-green-50', border: 'border-green-200', hover: 'hover:bg-green-100',
    text: 'text-green-700', min: 7, max: 12,
  },
  {
    key: 'juniorhigh', label: 'ちゅうがっこう', emoji: '⚽', range: '13〜15さい',
    bg: 'bg-blue-50', border: 'border-blue-200', hover: 'hover:bg-blue-100',
    text: 'text-blue-700', min: 13, max: 15,
  },
  {
    key: 'highschool', label: 'こうこうせい', emoji: '🎓', range: '16〜18さい',
    bg: 'bg-purple-50', border: 'border-purple-200', hover: 'hover:bg-purple-100',
    text: 'text-purple-700', min: 16, max: 18,
  },
  {
    key: 'adult', label: 'おとな', emoji: '🙋', range: '19〜64さい',
    bg: 'bg-orange-50', border: 'border-orange-200', hover: 'hover:bg-orange-100',
    text: 'text-orange-700', min: 19, max: 64,
  },
  {
    key: 'senior', label: 'こうれいしゃ', emoji: '🌿', range: '65さい〜',
    bg: 'bg-teal-50', border: 'border-teal-200', hover: 'hover:bg-teal-100',
    text: 'text-teal-700', min: 65, max: 120,
  },
];

export function AgeSelector({ onAgeSelect }) {
  const [showCustom, setShowCustom] = useState(false);
  const [customAge, setCustomAge] = useState('');

  const handleGroupSelect = (group) => {
    onAgeSelect({
      ageRange: group.min + '-' + group.max,
      label: group.label,
      min: group.min,
      max: group.max,
      exactAge: false,
    });
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    const age = parseInt(customAge, 10);
    if (!isNaN(age) && age >= 0 && age <= 120) {
      onAgeSelect({ age, label: age + 'さい', exactAge: true });
    }
  };

  return (
    <div>
      <div className="text-center mb-6">
        <div className="text-5xl mb-3">👤</div>
        <h2 className="text-2xl font-bold text-gray-700 mb-1">なんさいですか？</h2>
        <p className="text-sm text-gray-400">いちばんちかいものをえらんでね</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {AGE_GROUPS.map((group) => (
          <motion.button
            key={group.key}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => handleGroupSelect(group)}
            className={'border-2 rounded-2xl p-4 flex flex-col items-center gap-1 transition-colors ' +
              group.bg + ' ' + group.border + ' ' + group.hover}
          >
            <span className="text-4xl">{group.emoji}</span>
            <span className={'font-bold text-sm ' + group.text}>{group.label}</span>
            <span className="text-xs text-gray-400">{group.range}</span>
          </motion.button>
        ))}
      </div>

      <div className="mt-5">
        <button
          onClick={() => setShowCustom(!showCustom)}
          className="w-full py-2.5 text-sm text-orange-500 font-medium hover:text-orange-600 transition-colors"
        >
          {showCustom ? '▲ とじる' : '▼ せいかくなねんれいをいれる'}
        </button>

        {showCustom && (
          <motion.form
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleCustomSubmit}
            className="mt-2 flex gap-2 items-center"
          >
            <input
              type="number"
              value={customAge}
              onChange={(e) => setCustomAge(e.target.value)}
              placeholder="0"
              min={0}
              max={120}
              className="flex-1 border-2 border-orange-200 rounded-xl px-4 py-2.5 text-center text-xl font-bold focus:outline-none focus:border-orange-400"
            />
            <span className="text-gray-500 font-medium">さい</span>
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="submit"
              className="bg-orange-500 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-orange-600 transition-colors"
            >
              OK
            </motion.button>
          </motion.form>
        )}
      </div>
    </div>
  );
}

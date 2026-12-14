import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { symptomsData } from '../data/symptoms';
import { CustomSymptomInput } from './CustomSymptomInput';

const CATEGORY_CONFIG = {
  all:         { label: 'ぜんぶ',       emoji: '✨', activeColor: 'bg-gray-600' },
  general:     { label: 'からだ',       emoji: '🌡️', activeColor: 'bg-orange-500' },
  respiratory: { label: 'せき・いき',   emoji: '💨', activeColor: 'bg-sky-500' },
  digestive:   { label: 'おなか',       emoji: '🤢', activeColor: 'bg-green-500' },
  skin:        { label: 'はだ',         emoji: '🩹', activeColor: 'bg-pink-500' },
  eyes:        { label: 'め',           emoji: '👁️', activeColor: 'bg-indigo-500' },
  ears:        { label: 'みみ',         emoji: '👂', activeColor: 'bg-yellow-500' },
  mouth:       { label: 'くち',         emoji: '👄', activeColor: 'bg-red-500' },
  mental:      { label: 'こころ',       emoji: '💙', activeColor: 'bg-purple-500' },
  emergency:   { label: 'きんきゅう',   emoji: '🚨', activeColor: 'bg-red-600' },
  custom:      { label: 'じぶんで',     emoji: '✏️', activeColor: 'bg-teal-500' },
};

export function SymptomSelector({ onSymptomSelect, selectedSymptoms, customSymptoms = {} }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const handleCustomAdd = (symptom) => {
    onSymptomSelect(symptom.id, 'custom', symptom);
  };

  const getFiltered = () => {
    const result = {};
    Object.entries(symptomsData).forEach(([cat, symptoms]) => {
      if (activeCategory !== 'all' && activeCategory !== cat) return;
      const filtered = Object.entries(symptoms).filter(([, s]) =>
        (s.name + ' ' + s.kidsFriendlyName).toLowerCase().includes(searchTerm.toLowerCase())
      );
      if (filtered.length) result[cat] = Object.fromEntries(filtered);
    });
    if ((activeCategory === 'all' || activeCategory === 'custom') && Object.keys(customSymptoms).length) {
      result.custom = customSymptoms;
    }
    return result;
  };

  const isSelected = (key) => selectedSymptoms.some(s => s.key === key || s.id === key);

  return (
    <div>
      <div className="text-center mb-5">
        <div className="text-5xl mb-2">🩹</div>
        <h2 className="text-2xl font-bold text-gray-700 mb-1">どこがわるいの？</h2>
        <p className="text-sm text-gray-400">あてはまるものをえらんでね（いくつでもOK）</p>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="しょうじょうをさがす..."
          className="w-full border-2 border-gray-100 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-orange-300 bg-gray-50"
        />
      </div>

      {/* Category pills - horizontal scroll */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-5 -mx-1 px-1"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        {Object.entries(CATEGORY_CONFIG).map(([cat, cfg]) => {
          if (cat === 'custom' && !Object.keys(customSymptoms).length) return null;
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={'flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all border ' +
                (active
                  ? cfg.activeColor + ' text-white border-transparent shadow-sm'
                  : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300')}
            >
              {cfg.emoji} {cfg.label}
            </button>
          );
        })}
      </div>

      {/* Symptom grid */}
      <div className="space-y-5">
        {Object.entries(getFiltered()).map(([category, symptoms]) => (
          <div key={category}>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 px-0.5">
              {CATEGORY_CONFIG[category]?.emoji} {CATEGORY_CONFIG[category]?.label}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(symptoms).map(([key, symptom]) => {
                const selected = isSelected(key);
                return (
                  <motion.button
                    key={key}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onSymptomSelect(key, category)}
                    className={'rounded-2xl p-3 flex flex-col items-center justify-center min-h-[76px] border-2 transition-all ' +
                      (selected
                        ? 'bg-teal-500 border-teal-500 text-white shadow-md'
                        : 'bg-white border-gray-100 text-gray-600 hover:border-teal-200 hover:bg-teal-50')}
                  >
                    <span className="text-2xl mb-1">{symptom.icon}</span>
                    <span className="text-xs font-medium text-center leading-tight">
                      {symptom.kidsFriendlyName}
                    </span>
                    {selected && <span className="text-xs font-bold mt-0.5">✓</span>}
                  </motion.button>
                );
              })}
            </div>
          </div>
        ))}

        {Object.keys(getFiltered()).length === 0 && (
          <div className="text-center py-8 text-gray-400 text-sm">
            みつかりませんでした
          </div>
        )}
      </div>

      <CustomSymptomInput onSymptomAdd={handleCustomAdd} />
    </div>
  );
}

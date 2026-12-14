import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SEVERITY = [
  { emoji: '😊', label: 'すこし', value: '1' },
  { emoji: '😐', label: 'ちょっと', value: '2' },
  { emoji: '😟', label: 'つらい', value: '3' },
  { emoji: '😢', label: 'とても', value: '4' },
  { emoji: '😣', label: 'すごく', value: '5' },
];

let _counter = 0;
function uniqueId() {
  return 'custom-' + Date.now() + '-' + (++_counter);
}

export function CustomSymptomInput({ onSymptomAdd }) {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ name: '', duration: '', severity: '1' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const id = uniqueId();
    onSymptomAdd({
      ...form,
      id,
      key: id,
      icon: '📝',
      kidsFriendlyName: form.name,
      departments: ['内科'],
      isCustom: true,
      category: 'custom',
    });
    setForm({ name: '', duration: '', severity: '1' });
    setIsOpen(false);
  };

  return (
    <div className="mt-6">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full py-3 border-2 border-dashed border-teal-300 text-teal-600 rounded-2xl text-sm font-medium hover:bg-teal-50 transition-colors"
      >
        {isOpen ? '▲ とじる' : '✏️ じぶんでしょうじょうをかく'}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.form
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            onSubmit={handleSubmit}
            className="mt-3 bg-teal-50 border border-teal-100 rounded-2xl p-4 space-y-3"
          >
            <div>
              <label className="text-xs font-bold text-teal-700 block mb-1">どんなふうにわるい？</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="れい：あたまがいたい"
                required
                className="w-full border border-teal-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-400 bg-white"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-teal-700 block mb-1">いつから？</label>
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="れい：きのうのよるから"
                className="w-full border border-teal-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-400 bg-white"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-teal-700 block mb-2">どのくらいつらい？</label>
              <div className="flex gap-1.5">
                {SEVERITY.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setForm({ ...form, severity: s.value })}
                    className={'flex-1 py-2 rounded-xl flex flex-col items-center transition-colors border ' +
                      (form.severity === s.value
                        ? 'bg-teal-500 text-white border-teal-500'
                        : 'bg-white border-teal-200 text-gray-500 hover:border-teal-300')}
                  >
                    <span className="text-lg">{s.emoji}</span>
                    <span className="text-xs mt-0.5">{s.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-teal-500 text-white py-2.5 rounded-xl font-bold hover:bg-teal-600 transition-colors text-sm"
            >
              かんせい！ ✓
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

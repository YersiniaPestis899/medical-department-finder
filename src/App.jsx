import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SymptomSelector } from './components/SymptomSelector';
import { AgeSelector } from './components/AgeSelector';
import { DepartmentResult } from './components/DepartmentResult';
import { analyzeSymptomsWithClaude } from './utils/diagnosisService';
import { symptomsData } from './data/symptoms';

const STEP = { AGE: 0, SYMPTOMS: 1, RESULT: 2 };

const STEP_CONFIG = [
  { label: 'ねんれい', emoji: '👤' },
  { label: 'しょうじょう', emoji: '🩹' },
  { label: 'けっか', emoji: '🏥' },
];

export default function App() {
  const [step, setStep] = useState(STEP.AGE);
  const [age, setAge] = useState(null);
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [result, setResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [customSymptoms, setCustomSymptoms] = useState({});

  const handleAgeSelect = (ageData) => {
    setAge(ageData);
    setStep(STEP.SYMPTOMS);
  };

  const handleSymptomSelect = (symptomKey, category, customSymptomData = null) => {
    if (customSymptomData) {
      if (!selectedSymptoms.some(s => s.id === symptomKey)) {
        setSelectedSymptoms(prev => [...prev, customSymptomData]);
        setCustomSymptoms(prev => ({ ...prev, [symptomKey]: customSymptomData }));
      }
      return;
    }

    const exists = selectedSymptoms.some(s => s.key === symptomKey);
    if (exists) {
      setSelectedSymptoms(prev => prev.filter(s => s.key !== symptomKey));
    } else if (category === 'custom') {
      const symptom = customSymptoms[symptomKey];
      if (symptom) setSelectedSymptoms(prev => [...prev, { ...symptom, key: symptomKey, category }]);
    } else {
      const symptom = symptomsData[category]?.[symptomKey];
      if (symptom) setSelectedSymptoms(prev => [...prev, { ...symptom, key: symptomKey, category }]);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedSymptoms.length || !age) return;
    setIsAnalyzing(true);
    try {
      const data = await analyzeSymptomsWithClaude(selectedSymptoms, age);
      setResult(data);
      setStep(STEP.RESULT);
    } catch {
      setResult({
        recommendedDepartment: '一般内科',
        alternativeDepartments: [],
        urgencyLevel: 2,
        recommendations: ['お近くの病院を受診してください'],
        warningSigns: ['症状が急に悪くなったとき'],
        preventiveMeasures: ['ゆっくり休んでください'],
        reasoningNotes: '',
      });
      setStep(STEP.RESULT);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setAge(null);
    setSelectedSymptoms([]);
    setResult(null);
    setCustomSymptoms({});
    setStep(STEP.AGE);
  };

  return (
    <div className="min-h-screen bg-amber-50">
      {/* Header */}
      <header className="bg-white border-b-4 border-orange-400 sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0">
            🐻
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-orange-600 leading-none">びょういんナビ</h1>
            <p className="text-xs text-gray-400 mt-0.5 truncate">どこのびょういんにいくかおしえるよ</p>
          </div>
        </div>

        {/* Step indicator */}
        <div className="max-w-lg mx-auto px-4 pb-3">
          <div className="flex items-center">
            {STEP_CONFIG.map((s, i) => (
              <React.Fragment key={i}>
                <div className="flex flex-col items-center">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-base font-bold transition-all duration-300
                    ${i < step ? 'bg-orange-500 text-white' :
                      i === step ? 'bg-orange-400 text-white ring-4 ring-orange-100' :
                      'bg-gray-100 text-gray-400'}`}
                  >
                    {i < step ? '✓' : s.emoji}
                  </div>
                  <span className={`text-xs mt-1 font-medium transition-colors ${i === step ? 'text-orange-500' : 'text-gray-300'}`}>
                    {s.label}
                  </span>
                </div>
                {i < STEP_CONFIG.length - 1 && (
                  <div className={`flex-1 h-1 mx-2 rounded-full mb-5 transition-colors duration-300 ${i < step ? 'bg-orange-400' : 'bg-gray-200'}`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-lg mx-auto px-4 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25 }}
          >
            <div className="bg-white rounded-3xl shadow-sm border border-orange-100 p-6">
              {step === STEP.AGE && (
                <AgeSelector onAgeSelect={handleAgeSelect} />
              )}

              {step === STEP.SYMPTOMS && (
                <>
                  <SymptomSelector
                    onSymptomSelect={handleSymptomSelect}
                    selectedSymptoms={selectedSymptoms}
                    customSymptoms={customSymptoms}
                  />

                  {selectedSymptoms.length > 0 && (
                    <div className="mt-6 space-y-2">
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={handleAnalyze}
                        disabled={isAnalyzing}
                        className={`w-full py-4 rounded-2xl text-white text-lg font-bold shadow-sm transition-colors
                          ${isAnalyzing ? 'bg-gray-300 cursor-not-allowed' : 'bg-orange-500 hover:bg-orange-600 active:bg-orange-700'}`}
                      >
                        {isAnalyzing ? (
                          <span className="flex items-center justify-center gap-2">
                            <span className="animate-bounce inline-block">🔍</span>
                            しらべちゅう...
                          </span>
                        ) : `びょういんをさがす 🏥`}
                      </motion.button>
                      <button onClick={handleReset} className="w-full py-2 text-xs text-gray-400 hover:text-gray-500">
                        さいしょからやりなおす
                      </button>
                    </div>
                  )}
                </>
              )}

              {step === STEP.RESULT && (
                <DepartmentResult result={result} onReset={handleReset} />
              )}
            </div>

            {/* Selected symptoms badge strip */}
            {step === STEP.SYMPTOMS && selectedSymptoms.length > 0 && (
              <div className="mt-4 px-1">
                <p className="text-xs text-gray-400 mb-2">えらんだしょうじょう</p>
                <div className="flex flex-wrap gap-2">
                  {selectedSymptoms.map((s, i) => (
                    <span key={i} className="bg-teal-100 text-teal-700 text-xs px-3 py-1 rounded-full font-medium border border-teal-200">
                      {s.icon} {s.kidsFriendlyName || s.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <p className="text-center text-xs text-gray-300 mt-8">
          ※このアプリは受診先の参考です。緊急のときは 119番 に電話してください。
        </p>
      </main>
    </div>
  );
}

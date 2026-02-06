
import React, { useState, useCallback } from 'react';
import { UserProfile, CRSResult, LanguageScores } from './types';
import { calculateCRS } from './services/crsCalculator';
import { getAIAnalysis } from './services/gemini';
import { 
  CheckCircle2, 
  MapPin, 
  Award, 
  ChevronRight, 
  ChevronLeft, 
  RefreshCcw, 
  Sparkles,
  Flag,
  Languages,
  Briefcase,
  GraduationCap,
  Calendar
} from 'lucide-react';

const INITIAL_PROFILE: UserProfile = {
  age: 25,
  education: 'bachelors',
  maritalStatus: 'single',
  hasSpouse: false,
  english: { listening: 8, reading: 7, writing: 7, speaking: 7 },
  french: { listening: 0, reading: 0, writing: 0, speaking: 0 },
  workForeign: 3,
  workCanada: 0,
  hasJobOffer: false,
  hasPNP: false,
  hasSibling: false,
  canadianEducation: false,
};

const App: React.FC = () => {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [result, setResult] = useState<CRSResult | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const nextStep = () => setStep(prev => prev + 1);
  const prevStep = () => setStep(prev => prev - 1);

  const handleCalculate = async () => {
    setLoading(true);
    const crs = calculateCRS(profile);
    setResult(crs);
    nextStep();
    const aiResp = await getAIAnalysis(profile, crs);
    setAnalysis(aiResp);
    setLoading(false);
  };

  const handleLanguageChange = (lang: 'english' | 'french', component: keyof LanguageScores, value: number) => {
    setProfile(prev => ({
      ...prev,
      [lang]: { ...prev[lang], [component]: value }
    }));
  };

  const reset = () => {
    setStep(0);
    setProfile(INITIAL_PROFILE);
    setResult(null);
    setAnalysis(null);
  };

  const renderProgress = () => {
    const progress = (step / 5) * 100;
    return (
      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden mb-8">
        <div 
          className="bg-red-600 h-full transition-all duration-500 ease-out" 
          style={{ width: `${progress}%` }}
        />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-red-600 p-1.5 rounded-lg">
              <Flag className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">MaplePath</h1>
          </div>
          {step > 0 && step < 5 && (
            <span className="text-sm font-medium text-slate-500">Step {step} of 4</span>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-xl w-full mx-auto px-4 py-8">
        
        {step === 0 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 text-center">
            <div className="bg-white rounded-[2rem] shadow-xl overflow-hidden border border-slate-100 mb-8">
              <div className="p-10 flex flex-col items-center">
                <div className="mb-6">
                   <div className="bg-red-600 p-2 rounded-xl shadow-lg rotate-12 inline-block">
                    <Flag className="w-8 h-8 text-white" />
                  </div>
                </div>
                
                <h2 className="text-3xl font-extrabold text-[#1e3a5f] mb-4 leading-tight">
                  Find Your Path to Canada!
                </h2>
                
                <p className="text-slate-500 text-lg mb-8 max-w-[80%]">
                  Answer a few questions to see your best immigration options for Canada.
                </p>

                <button 
                  onClick={nextStep}
                  className="w-full max-w-xs bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white font-bold py-4 rounded-xl shadow-lg shadow-red-200 transition-all text-xl mb-10"
                >
                  Start Now
                </button>

                <div className="w-full relative rounded-2xl overflow-hidden group">
                  <img 
                    src="https://images.unsplash.com/photo-1517935706615-2717063c2225?q=80&w=1200&auto=format&fit=crop" 
                    alt="Canada Skyline and Flag Vibe" 
                    className="w-full h-64 object-cover transform group-hover:scale-105 transition-transform duration-[3000ms]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent" />
                </div>
              </div>
            </div>
            
            <p className="text-xs text-slate-400">
              Unofficial guide based on IRCC CRS criteria.
            </p>
          </div>
        )}

        {step > 0 && step < 5 && renderProgress()}

        {/* Step 1: Core Profile */}
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
            <div className="flex items-center gap-3 mb-2">
              <Calendar className="w-6 h-6 text-red-600" />
              <h3 className="text-2xl font-bold text-slate-800">Your Background</h3>
            </div>
            
            <div className="bg-white p-6 rounded-2xl border shadow-sm space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-2">Age</label>
                <input 
                  type="range" 
                  min="18" 
                  max="60" 
                  value={profile.age}
                  onChange={(e) => setProfile({ ...profile, age: parseInt(e.target.value) })}
                  className="w-full accent-red-600"
                />
                <div className="text-center mt-1 font-bold text-red-600 text-lg">{profile.age} Years</div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-2">Highest Education</label>
                <select 
                  value={profile.education}
                  onChange={(e) => setProfile({ ...profile, education: e.target.value })}
                  className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-red-500 outline-none"
                >
                  <option value="none">None / High School</option>
                  <option value="one-year">One-year post-secondary</option>
                  <option value="two-year">Two-year post-secondary</option>
                  <option value="bachelors">Bachelor's Degree</option>
                  <option value="two-certificates">Two or more certificates (one being 3+ years)</option>
                  <option value="masters">Master's Degree</option>
                  <option value="phd">PhD (Doctoral)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-2">Marital Status</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['single', 'married', 'common-law'] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => setProfile({ ...profile, maritalStatus: status })}
                      className={`p-3 rounded-xl text-sm font-medium border transition-all ${
                        profile.maritalStatus === status 
                        ? 'bg-red-50 border-red-600 text-red-600 shadow-inner' 
                        : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button onClick={prevStep} className="flex-1 py-4 px-6 border border-slate-200 rounded-2xl font-semibold text-slate-600 flex items-center justify-center gap-2 hover:bg-slate-100">
                <ChevronLeft className="w-5 h-5" /> Back
              </button>
              <button onClick={nextStep} className="flex-[2] py-4 px-6 bg-red-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-red-700 shadow-lg shadow-red-100 transition-all">
                Next <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Language */}
        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
            <div className="flex items-center gap-3 mb-2">
              <Languages className="w-6 h-6 text-red-600" />
              <h3 className="text-2xl font-bold text-slate-800">Language Ability</h3>
            </div>

            <div className="bg-white p-6 rounded-2xl border shadow-sm space-y-6">
              <div className="space-y-4">
                <h4 className="font-bold text-slate-700 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500" /> English (IELTS / CELPIP CLB)
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  {(['listening', 'reading', 'writing', 'speaking'] as const).map(comp => (
                    <div key={comp}>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{comp}</label>
                      <input 
                        type="number" 
                        min="0" max="12" 
                        value={profile.english[comp]}
                        onChange={(e) => handleLanguageChange('english', comp, parseInt(e.target.value) || 0)}
                        className="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-center font-bold text-slate-700"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="h-px bg-slate-100" />

              <div className="space-y-4">
                <h4 className="font-bold text-slate-700 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500" /> French (TEF / TCF NCLC)
                </h4>
                <div className="grid grid-cols-2 gap-4 opacity-70">
                   {(['listening', 'reading', 'writing', 'speaking'] as const).map(comp => (
                    <div key={comp}>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{comp}</label>
                      <input 
                        type="number" 
                        min="0" max="12" 
                        value={profile.french[comp]}
                        onChange={(e) => handleLanguageChange('french', comp, parseInt(e.target.value) || 0)}
                        className="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-center font-bold text-slate-700"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button onClick={prevStep} className="flex-1 py-4 px-6 border border-slate-200 rounded-2xl font-semibold text-slate-600 flex items-center justify-center gap-2 hover:bg-slate-100">
                <ChevronLeft className="w-5 h-5" /> Back
              </button>
              <button onClick={nextStep} className="flex-[2] py-4 px-6 bg-red-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-red-700 shadow-lg shadow-red-100 transition-all">
                Next <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Work Experience */}
        {step === 3 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
            <div className="flex items-center gap-3 mb-2">
              <Briefcase className="w-6 h-6 text-red-600" />
              <h3 className="text-2xl font-bold text-slate-800">Work Experience</h3>
            </div>

            <div className="bg-white p-6 rounded-2xl border shadow-sm space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-2">Skilled Work Experience outside Canada (Years)</label>
                <select 
                  value={profile.workForeign}
                  onChange={(e) => setProfile({ ...profile, workForeign: parseInt(e.target.value) })}
                  className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-red-500 outline-none"
                >
                  <option value="0">None</option>
                  <option value="1">1 Year</option>
                  <option value="2">2 Years</option>
                  <option value="3">3 Years or more</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-2">Skilled Work Experience in Canada (Years)</label>
                <select 
                  value={profile.workCanada}
                  onChange={(e) => setProfile({ ...profile, workCanada: parseInt(e.target.value) })}
                  className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-red-500 outline-none"
                >
                  <option value="0">None</option>
                  <option value="1">1 Year</option>
                  <option value="2">2 Years</option>
                  <option value="3">3 Years</option>
                  <option value="4">4 Years</option>
                  <option value="5">5 Years or more</option>
                </select>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button onClick={prevStep} className="flex-1 py-4 px-6 border border-slate-200 rounded-2xl font-semibold text-slate-600 flex items-center justify-center gap-2 hover:bg-slate-100">
                <ChevronLeft className="w-5 h-5" /> Back
              </button>
              <button onClick={nextStep} className="flex-[2] py-4 px-6 bg-red-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-red-700 shadow-lg shadow-red-100 transition-all">
                Next <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Additional Factors */}
        {step === 4 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
            <div className="flex items-center gap-3 mb-2">
              <Sparkles className="w-6 h-6 text-red-600" />
              <h3 className="text-2xl font-bold text-slate-800">Additional Points</h3>
            </div>

            <div className="bg-white p-6 rounded-2xl border shadow-sm space-y-4">
              {[
                { label: "Provincial Nomination (PNP)", key: "hasPNP" as const },
                { label: "Valid Job Offer in Canada", key: "hasJobOffer" as const },
                { label: "Sibling (Citizen/PR) in Canada", key: "hasSibling" as const },
                { label: "Completed Canadian Education", key: "canadianEducation" as const },
              ].map((item) => (
                <label key={item.key} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors cursor-pointer">
                  <span className="font-medium text-slate-700">{item.label}</span>
                  <div className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer"
                      checked={profile[item.key]}
                      onChange={() => setProfile({ ...profile, [item.key]: !profile[item.key] })}
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                  </div>
                </label>
              ))}
            </div>

            <div className="flex gap-4 pt-4">
              <button onClick={prevStep} className="flex-1 py-4 px-6 border border-slate-200 rounded-2xl font-semibold text-slate-600 flex items-center justify-center gap-2 hover:bg-slate-100">
                <ChevronLeft className="w-5 h-5" /> Back
              </button>
              <button onClick={handleCalculate} className="flex-[2] py-4 px-6 bg-red-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-red-700 shadow-lg shadow-red-100 transition-all">
                {loading ? "Calculating..." : "Get My Score"} <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Step 5: Results */}
        {step === 5 && result && (
          <div className="animate-in fade-in zoom-in-95 duration-500 space-y-8">
             <div className="bg-white rounded-3xl overflow-hidden border shadow-2xl relative">
              <div className="bg-red-600 text-white p-8 text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Award className="w-32 h-32" />
                </div>
                <h3 className="text-lg font-bold opacity-80 mb-1 uppercase tracking-widest">Your Estimated CRS Score</h3>
                <div className="text-7xl font-black mb-2">{result.total}</div>
                <p className="font-medium text-red-100">Comprehensive Ranking System Points</p>
              </div>

              <div className="p-8">
                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <div className="text-xs text-slate-400 font-bold uppercase mb-1">Core & Spouse</div>
                    <div className="text-2xl font-bold text-slate-800">{result.breakdown.core + result.breakdown.spouse}</div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <div className="text-xs text-slate-400 font-bold uppercase mb-1">Transferability</div>
                    <div className="text-2xl font-bold text-slate-800">{result.breakdown.skillTransferability}</div>
                  </div>
                  <div className="col-span-2 bg-red-50 p-4 rounded-2xl border border-red-100">
                    <div className="text-xs text-red-400 font-bold uppercase mb-1">Additional Bonus</div>
                    <div className="text-2xl font-bold text-red-600">{result.breakdown.additional}</div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center gap-2 text-slate-800 font-bold text-xl">
                    <Sparkles className="w-6 h-6 text-yellow-500" />
                    AI Path Guidance
                  </div>
                  
                  {loading || !analysis ? (
                    <div className="space-y-3">
                      <div className="h-4 bg-slate-100 rounded w-full animate-pulse" />
                      <div className="h-4 bg-slate-100 rounded w-5/6 animate-pulse" />
                      <div className="h-4 bg-slate-100 rounded w-4/6 animate-pulse" />
                      <p className="text-sm text-slate-400 italic">Our AI counselor is analyzing your profile...</p>
                    </div>
                  ) : (
                    <div className="prose prose-slate prose-red max-w-none text-slate-600 leading-relaxed bg-slate-50 p-6 rounded-2xl border border-slate-100 whitespace-pre-wrap">
                      {analysis}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <a 
                href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry.html" 
                target="_blank" 
                rel="noreferrer"
                className="w-full bg-slate-800 text-white font-bold py-4 rounded-2xl text-center shadow-lg hover:bg-slate-900 transition-all flex items-center justify-center gap-2"
              >
                Go to Official IRCC Website
                <ChevronRight className="w-5 h-5" />
              </a>
              <button 
                onClick={reset}
                className="w-full py-4 rounded-2xl text-slate-500 font-semibold border border-slate-200 hover:bg-slate-50 flex items-center justify-center gap-2 transition-all"
              >
                <RefreshCcw className="w-5 h-5" />
                Start Over
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer info */}
      <footer className="py-8 px-4 text-center">
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          This calculator is for estimation purposes only. Always refer to the official Canadian Government (IRCC) website for formal assessments.
        </p>
      </footer>
    </div>
  );
};

export default App;

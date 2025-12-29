
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { Jenjang, QuestionEntry, AppHeader, BentukSoal, LevelKognitif, MatchingPair } from './types';
import { MATA_PELAJARAN, TAHUN_PEMBELAJARAN, CP_DATABASE } from './constants';
import { 
  Plus, Trash2, Edit3, Printer, FileText, 
  Layout, BookOpen, Sparkles, Loader2,
  Save, Download, CloudUpload, ChevronDown,
  CheckCircle2, Eye, X, User, Layers, ListFilter
} from 'lucide-react';

const getScoreByBentuk = (bentuk: BentukSoal): number => {
  switch (bentuk) {
    case BentukSoal.PG: return 1;
    case BentukSoal.PG_KOMPLEKS: return 2;
    case BentukSoal.ISIAN: return 2;
    case BentukSoal.BENAR_SALAH: return 1;
    case BentukSoal.MENJODOHKAN: return 3;
    case BentukSoal.URAIAN: return 4;
    default: return 1;
  }
};

const toRoman = (num: number): string => {
  const lookup: { [key: string]: number } = { M: 1000, CM: 900, D: 500, CD: 400, C: 100, XC: 90, L: 50, XL: 40, X: 10, IX: 9, V: 5, IV: 4, I: 1 };
  let roman = '';
  const keys = Object.keys(lookup).sort((a, b) => lookup[b] - lookup[a]);
  for (const i of keys) {
    while (num >= lookup[i]) {
      roman += i;
      num -= lookup[i];
    }
  }
  return roman;
};

const App: React.FC = () => {
  const [header, setHeader] = useState<AppHeader>(() => {
    const saved = localStorage.getItem('eval_madrasah_header');
    return saved ? JSON.parse(saved) : {
      namaMadrasah: Jenjang.MI,
      instansiMadrasah: "",
      mataPelajaran: "Pendidikan Pancasila",
      materiPembelajaran: "",
      kelas: "1",
      tahunPembelajaran: TAHUN_PEMBELAJARAN[0],
      namaGuru: "",
      semester: "Ganjil"
    };
  });

  const [questions, setQuestions] = useState<QuestionEntry[]>(() => {
    const saved = localStorage.getItem('eval_madrasah_questions');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeTab, setActiveTab] = useState<'kisi-kisi' | 'kartu-soal' | 'naskah'>('kisi-kisi');
  const [isGenerating, setIsGenerating] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  
  const isIPASBlocked = header.mataPelajaran === "IPAS" && (header.kelas === "1" || header.kelas === "2");
  const blockedMessage = "Pembelajaran IPAS belum diberikan pada kelas I dan II, dan mulai diterapkan pada kelas III sampai kelas VI";

  const getKelasOptions = (jenjang: Jenjang) => {
    if (jenjang === Jenjang.MI) return ["1", "2", "3", "4", "5", "6"];
    if (jenjang === Jenjang.MTS) return ["7", "8", "9"];
    if (jenjang === Jenjang.MA) return ["10", "11", "12"];
    return [];
  };

  useEffect(() => {
    localStorage.setItem('eval_madrasah_header', JSON.stringify(header));
  }, [header]);

  useEffect(() => {
    localStorage.setItem('eval_madrasah_questions', JSON.stringify(questions));
  }, [questions]);

  // Sync questions when header changes
  useEffect(() => {
    if (questions.length > 0) {
      const updatedQuestions = questions.map(q => {
        if (isIPASBlocked) {
          return { ...q, fase: "-", cp: blockedMessage, indikatorSoal: blockedMessage };
        }
        const matched = CP_DATABASE[header.mataPelajaran]?.find(item => 
          item.kelas === header.kelas && item.jenjang === header.namaMadrasah
        );
        if (matched) return { ...q, fase: matched.fase, cp: matched.cp, indikatorSoal: q.cp === blockedMessage ? "" : q.indikatorSoal };
        return { ...q, fase: "-", cp: `CP untuk ${header.mataPelajaran} Kelas ${header.kelas} tidak tersedia.` };
      });
      if (JSON.stringify(updatedQuestions) !== JSON.stringify(questions)) setQuestions(updatedQuestions);
    }
  }, [header.mataPelajaran, header.namaMadrasah, header.kelas, isIPASBlocked]);

  const addQuestion = () => {
    const nextNo = questions.length + 1;
    const newId = Math.random().toString(36).substr(2, 9);
    
    // Cari data CP dan Fase terbaru berdasarkan pilihan header saat ini
    let initialCP = "";
    let initialFase = "-";
    let initialIndikator = "";

    if (isIPASBlocked) {
      initialCP = blockedMessage;
      initialIndikator = blockedMessage;
    } else {
      const matched = CP_DATABASE[header.mataPelajaran]?.find(item => 
        item.kelas === header.kelas && item.jenjang === header.namaMadrasah
      );
      if (matched) {
        initialCP = matched.cp;
        initialFase = matched.fase;
      }
    }

    const newQuestion: QuestionEntry = {
      id: newId,
      no: nextNo,
      cp: initialCP,
      fase: initialFase,
      indikatorSoal: initialIndikator,
      bentukSoal: BentukSoal.PG,
      level: LevelKognitif.C1,
      soal: "",
      skor: 1,
      pilihan: { a: "", b: "", c: "", d: "" },
      matchingPairs: [],
      kunciJawaban: ""
    };
    setQuestions([...questions, newQuestion]);
  };

  const updateQuestion = (id: string, updates: Partial<QuestionEntry>) => {
    if (isIPASBlocked && (updates.indikatorSoal !== undefined)) return;
    setQuestions(questions.map(q => {
      if (q.id === id) {
        const newQ = { ...q, ...updates };
        if (updates.bentukSoal === BentukSoal.MENJODOHKAN && (!newQ.matchingPairs || newQ.matchingPairs.length === 0)) {
           newQ.matchingPairs = [
             { id: '1', item: 'Pernyataan 1', match: 'Jawaban A' },
             { id: '2', item: 'Pernyataan 2', match: 'Jawaban B' },
             { id: '3', item: 'Pernyataan 3', match: 'Jawaban C' }
           ];
           newQ.skor = 3;
        }
        if (updates.bentukSoal && updates.bentukSoal !== q.bentukSoal) {
            newQ.skor = getScoreByBentuk(updates.bentukSoal);
        }
        return newQ;
      }
      return q;
    }));
  };

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id).map((q, idx) => ({ ...q, no: idx + 1 })));
  };

  const handleAutoGenerate = async (id: string) => {
    if (isIPASBlocked) return;
    const q = questions.find(item => item.id === id);
    if (!q) return;

    setIsGenerating(id);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      let prompt = `Buatkan 1 soal Madrasah profesional. Jenjang: ${header.namaMadrasah}, Kelas: ${header.kelas}, Mapel: ${header.mataPelajaran}. Bentuk: ${q.bentukSoal}. CP: ${q.cp}. Level: ${q.level}.`;
      
      if (q.bentukSoal === BentukSoal.MENJODOHKAN) {
        prompt += ` KHUSUS MENJODOHKAN: Buatlah minimal 3-4 pasangan item yang saling berkaitan.`;
      }

      const responseSchema: any = {
        type: Type.OBJECT,
        properties: {
          soal: { type: Type.STRING },
          kunciJawaban: { type: Type.STRING }
        },
        required: ["soal", "kunciJawaban"]
      };

      if (q.bentukSoal === BentukSoal.PG || q.bentukSoal === BentukSoal.PG_KOMPLEKS) {
        responseSchema.properties.pilihan = {
          type: Type.OBJECT,
          properties: { a: { type: Type.STRING }, b: { type: Type.STRING }, c: { type: Type.STRING }, d: { type: Type.STRING } }
        };
      } else if (q.bentukSoal === BentukSoal.MENJODOHKAN) {
        responseSchema.properties.matchingPairs = {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: { item: { type: Type.STRING }, match: { type: Type.STRING } }
          }
        };
      }

      const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [{ parts: [{ text: prompt }] }],
        config: { responseMimeType: "application/json", responseSchema }
      });

      const jsonStr = response.text;
      if (!jsonStr) throw new Error("Empty response from AI");
      const data = JSON.parse(jsonStr.trim());
      updateQuestion(id, { 
        soal: data.soal, 
        pilihan: data.pilihan || q.pilihan, 
        matchingPairs: data.matchingPairs ? data.matchingPairs.map((p: any, i: number) => ({ id: String(i), ...p })) : q.matchingPairs,
        kunciJawaban: data.kunciJawaban 
      });
      
    } catch (error) {
      console.error(error);
      alert("Gagal memproses soal.");
    } finally {
      setIsGenerating(null);
    }
  };

  const handleExportWord = () => {
    const content = document.getElementById('preview-content')?.innerHTML;
    if (!content) return;
    
    const headerHtml = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Export Madrasah</title><style>table { border-collapse: collapse; width: 100%; } td, th { border: 1px solid black; padding: 5px; font-family: 'Times New Roman', serif; }</style></head><body>";
    const footerHtml = "</body></html>";
    const sourceHTML = headerHtml + content + footerHtml;
    
    const blob = new Blob(['\ufeff', sourceHTML], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Dokumen_${activeTab}_${header.mataPelajaran}.doc`;
    link.click();
  };

  const HeaderIdentitasFormal = () => {
    const docTitle = activeTab === 'kartu-soal' ? 'DOKUMEN KARTU SOAL' : 'DOKUMEN EVALUASI SEMESTER';
    return (
      <div className="text-center border-b-[3pt] border-black pb-4 mb-6 uppercase">
        <h2 className="text-xl font-black mb-1">{docTitle}</h2>
        <h3 className="text-lg font-bold mb-4">{header.instansiMadrasah || "MADRASAH AL-ITTIHAD"}</h3>
        <div className="grid grid-cols-2 gap-x-12 gap-y-1 text-left font-bold text-[10px] border-t border-black pt-3">
          <div className="space-y-1">
            <div className="identity-grid"><span>MATA PELAJARAN</span><span>:</span><span>{header.mataPelajaran}</span></div>
            <div className="identity-grid"><span>KELAS / FASE</span><span>:</span><span>{header.kelas} / {questions[0]?.fase || '-'}</span></div>
            <div className="identity-grid"><span>SEMESTER</span><span>:</span><span>{header.semester}</span></div>
          </div>
          <div className="space-y-1">
            <div className="identity-grid"><span>MATERI POKOK</span><span>:</span><span>{header.materiPembelajaran || "-"}</span></div>
            <div className="identity-grid"><span>TAHUN PEMBELAJARAN</span><span>:</span><span>{header.tahunPembelajaran}</span></div>
            <div className="identity-grid"><span>PENYUSUN SOAL</span><span>:</span><span>{header.namaGuru || "-"}</span></div>
          </div>
        </div>
      </div>
    );
  };

  const renderQuestionBody = (q: QuestionEntry, isNaskah = false) => {
    if (q.bentukSoal === BentukSoal.MENJODOHKAN) {
      const stimuli = q.matchingPairs?.map(p => p.item) || [];
      const responses = [...(q.matchingPairs?.map(p => p.match) || [])].sort(() => Math.random() - 0.5);
      
      return (
        <div className="mt-4 space-y-4">
          <p className="font-bold mb-2 italic text-sm">Pasangkanlah pernyataan di kolom kiri dengan jawaban yang tepat di kolom kanan!</p>
          <table className="w-full border-collapse border border-black text-sm">
            <thead>
              <tr className="bg-slate-50">
                <th className="border border-black p-2 w-1/2">Pernyataan / Stimulus</th>
                <th className="border border-black p-2 w-1/2">Pilihan Jawaban</th>
              </tr>
            </thead>
            <tbody>
              {stimuli.map((s, idx) => (
                <tr key={idx}>
                  <td className="border border-black p-3 font-semibold">{idx + 1}. {s}</td>
                  <td className="border border-black p-3">{String.fromCharCode(97 + idx)}. {responses[idx]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    if (q.bentukSoal === BentukSoal.PG || q.bentukSoal === BentukSoal.PG_KOMPLEKS) {
      return (
        <div className={`grid ${isNaskah ? 'grid-cols-2' : 'grid-cols-2'} gap-4 mt-4 font-bold text-sm`}>
          {Object.entries(q.pilihan || {}).map(([key, val]) => (
            <div key={key} className="flex gap-2">
              <span className="w-6 h-6 border border-black flex items-center justify-center rounded text-xs uppercase">{key}</span>
              <span>{val}</span>
            </div>
          ))}
        </div>
      );
    }

    if (q.bentukSoal === BentukSoal.ISIAN || q.bentukSoal === BentukSoal.URAIAN) {
      return (
        <div className="mt-6 border-b border-dotted border-black h-12 w-full"></div>
      );
    }

    return null;
  };

  const getSectionsForNaskah = () => {
    const defs = [
      { types: [BentukSoal.PG, BentukSoal.PG_KOMPLEKS], label: "Pilihan Ganda", desc: "Berilah tanda silang (X) pada jawaban yang paling benar!" },
      { types: [BentukSoal.MENJODOHKAN], label: "Menjodohkan", desc: "Pasangkan pernyataan di bawah ini dengan jawaban yang sesuai!" },
      { types: [BentukSoal.ISIAN], label: "Isian Singkat", desc: "Isilah titik-titik di bawah ini dengan jawaban yang tepat!" },
      { types: [BentukSoal.BENAR_SALAH], label: "Benar - Salah", desc: "Nyatakan B jika benar dan S jika salah!" },
      { types: [BentukSoal.URAIAN], label: "Uraian", desc: "Jawablah pertanyaan berikut dengan uraian yang lengkap!" }
    ];
    let globalNo = 1;
    return defs.map((d, i) => {
      const items = questions.filter(q => d.types.includes(q.bentukSoal));
      if (items.length === 0) return null;
      return { ...d, roman: toRoman(i + 1), questions: items.map(q => ({ ...q, displayNo: globalNo++ })) };
    }).filter(s => s !== null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-20">
      {saveSuccess && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] bg-emerald-600 text-white px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-4 animate-bounce no-print">
          <CheckCircle2 size={24} /> <span className="font-bold">Data Tersimpan!</span>
        </div>
      )}

      {/* Profile */}
      <div className="max-w-7xl mx-auto px-8 pt-6 no-print flex justify-between items-end">
          <div className="flex items-center gap-4 bg-white/90 p-3 rounded-2xl border border-emerald-100 shadow-xl backdrop-blur-md">
             <div className="w-16 h-16 bg-emerald-50 rounded-xl overflow-hidden border-2 border-emerald-200">
                <img src="https://iili.io/fW1VKTF.jpg" alt="Kang Abede" className="w-full h-full object-cover" />
             </div>
             <div>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Developer</p>
                <p className="text-base font-black text-emerald-800">Kang Abede</p>
             </div>
          </div>
      </div>

      <header className="bg-emerald-800 text-white p-6 shadow-xl sticky top-0 z-50 no-print mt-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Layers className="w-8 h-8 text-emerald-200" />
            <div>
              <h1 className="text-xl font-black uppercase tracking-tighter">Smart Assessment Madrasah</h1>
              <p className="text-[10px] font-bold text-emerald-300">KMA 1503 TAHUN 2025 • KURIKULUM MERDEKA</p>
            </div>
          </div>
          <button onClick={() => setIsPreviewOpen(true)} className="bg-amber-500 hover:bg-amber-600 px-8 py-3 rounded-xl font-black text-xs shadow-lg flex items-center gap-2 border-b-4 border-amber-700 active:scale-95 transition-all">
            <Eye size={18} /> PREVIEW & PUBLIKASI
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-8 space-y-8">
        {/* Header Inputs */}
        <section className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 p-8 no-print grid grid-cols-1 md:grid-cols-6 gap-6">
          <div className="md:col-span-1">
            <label className="text-[10px] font-black uppercase text-emerald-700">Jenjang</label>
            <select value={header.namaMadrasah} onChange={e => setHeader({...header, namaMadrasah: e.target.value as Jenjang})} className="w-full p-3 bg-slate-50 border-2 border-slate-100 rounded-xl font-bold">
              {Object.values(Jenjang).map(j => <option key={j} value={j}>{j}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="text-[10px] font-black uppercase text-emerald-700">Madrasah</label>
            <input type="text" value={header.instansiMadrasah} onChange={e => setHeader({...header, instansiMadrasah: e.target.value})} className="w-full p-3 bg-slate-50 border-2 border-slate-100 rounded-xl font-bold" placeholder="Nama Madrasah..." />
          </div>
          <div className="md:col-span-2">
            <label className="text-[10px] font-black uppercase text-emerald-700">Mapel</label>
            <select value={header.mataPelajaran} onChange={e => setHeader({...header, mataPelajaran: e.target.value})} className="w-full p-3 bg-slate-50 border-2 border-slate-100 rounded-xl font-bold">
              {MATA_PELAJARAN.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div className="md:col-span-1">
            <label className="text-[10px] font-black uppercase text-emerald-700">Kelas</label>
            <select value={header.kelas} onChange={e => setHeader({...header, kelas: e.target.value})} className="w-full p-3 bg-slate-50 border-2 border-slate-100 rounded-xl font-bold">
              {getKelasOptions(header.namaMadrasah).map(k => <option key={k} value={k}>Kelas {k}</option>)}
            </select>
          </div>
          <div className="md:col-span-1">
            <label className="text-[10px] font-black uppercase text-emerald-700">Semester</label>
            <select value={header.semester} onChange={e => setHeader({...header, semester: e.target.value as any})} className="w-full p-3 bg-slate-50 border-2 border-slate-100 rounded-xl font-bold">
              <option value="Ganjil">Ganjil</option><option value="Genap">Genap</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="text-[10px] font-black uppercase text-emerald-700">Materi Pokok</label>
            <input type="text" value={header.materiPembelajaran} onChange={e => setHeader({...header, materiPembelajaran: e.target.value})} className="w-full p-3 bg-slate-50 border-2 border-slate-100 rounded-xl font-bold" placeholder="Bab / Topik..." />
          </div>
          <div className="md:col-span-3">
            <label className="text-[10px] font-black uppercase text-emerald-700">Nama Guru / Penyusun</label>
            <input type="text" value={header.namaGuru} onChange={e => setHeader({...header, namaGuru: e.target.value})} className="w-full p-3 bg-emerald-50 border-2 border-emerald-100 rounded-xl font-bold text-emerald-900" placeholder="Nama Lengkap..." />
          </div>
        </section>

        {/* Tab Navigation */}
        <nav className="flex gap-2 no-print">
          {['kisi-kisi', 'kartu-soal', 'naskah'].map(t => (
            <button key={t} onClick={() => setActiveTab(t as any)} className={`px-10 py-4 rounded-2xl font-black text-xs border-2 transition-all ${activeTab === t ? 'bg-slate-900 text-white border-slate-900 shadow-xl scale-105' : 'bg-white text-slate-500 border-slate-100'}`}>
              {t.toUpperCase()}
            </button>
          ))}
        </nav>

        {/* Dynamic Content */}
        <div className="bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden min-h-[600px] p-8">
          {activeTab === 'kisi-kisi' && (
            <div className="space-y-6">
              <div className="overflow-x-auto rounded-3xl border">
                <table className="w-full text-xs">
                  <thead className="bg-emerald-900 text-white uppercase">
                    <tr>
                      <th className="p-4 border w-12">NO</th>
                      <th className="p-4 border w-1/4">CP & FASE</th>
                      <th className="p-4 border">INDIKATOR SOAL</th>
                      <th className="p-4 border w-32">BENTUK</th>
                      <th className="p-4 border w-16">LVL</th>
                      <th className="p-4 border w-12 no-print">AKSI</th>
                    </tr>
                  </thead>
                  <tbody>
                    {questions.map(q => (
                      <tr key={q.id} className="hover:bg-slate-50">
                        <td className="p-4 border text-center font-black">{q.no}</td>
                        <td className="p-4 border">
                          <div className="bg-emerald-50/50 p-2 rounded-lg mb-1">
                             <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded uppercase">Fase {q.fase}</span>
                          </div>
                          <p className="italic font-semibold text-slate-600 text-[11px] leading-tight">{q.cp}</p>
                        </td>
                        <td className="p-4 border">
                          <textarea 
                            value={q.indikatorSoal} 
                            readOnly={isIPASBlocked} 
                            onChange={e => updateQuestion(q.id, { indikatorSoal: e.target.value })} 
                            className={`w-full p-3 border rounded-xl min-h-[80px] text-[11px] ${isIPASBlocked ? 'bg-slate-100 text-slate-400' : ''}`} 
                            placeholder={isIPASBlocked ? "" : "Disajikan stimulus, siswa dapat..."}
                          />
                        </td>
                        <td className="p-4 border">
                          <select value={q.bentukSoal} onChange={e => updateQuestion(q.id, { bentukSoal: e.target.value as BentukSoal })} className="w-full p-2 border rounded-lg font-bold text-[11px]">
                            {Object.values(BentukSoal).map(b => <option key={b} value={b}>{b}</option>)}
                          </select>
                        </td>
                        <td className="p-4 border">
                          <select value={q.level} onChange={e => updateQuestion(q.id, { level: e.target.value as LevelKognitif })} className="w-full p-2 border rounded-lg font-bold text-[11px]">
                            {Object.values(LevelKognitif).map(l => <option key={l} value={l}>{l}</option>)}
                          </select>
                        </td>
                        <td className="p-4 border text-center no-print">
                          <button onClick={() => removeQuestion(q.id)} className="text-red-400 hover:text-red-600"><Trash2 size={18}/></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button onClick={addQuestion} className="w-full py-10 border-4 border-dashed border-slate-100 rounded-[2rem] text-slate-300 font-black hover:border-emerald-300 hover:text-emerald-500 transition-all uppercase">
                + TAMBAH BUTIR KISI-KISI
              </button>
            </div>
          )}

          {activeTab === 'kartu-soal' && (
            <div className="space-y-8">
              {questions.map(q => (
                <div key={q.id} className="p-8 bg-slate-50/50 border-2 border-slate-100 rounded-[2.5rem] space-y-6 relative">
                  <div className="flex justify-between items-center">
                    <div className="flex gap-4 items-center">
                      <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center font-black">{q.no}</div>
                      <div className="flex gap-2">
                         <span className="bg-emerald-100 text-emerald-700 px-4 py-1 rounded-lg font-black text-[10px] uppercase">{q.bentukSoal}</span>
                         <span className="bg-amber-100 text-amber-700 px-4 py-1 rounded-lg font-black text-[10px] uppercase">{q.level}</span>
                      </div>
                    </div>
                    {!isIPASBlocked && (
                      <button onClick={() => handleAutoGenerate(q.id)} disabled={!!isGenerating} className="bg-emerald-800 text-white px-6 py-2 rounded-xl text-xs font-black shadow-md flex items-center gap-2">
                        {isGenerating === q.id ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />} AI SMART GENERATE
                      </button>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400">Rumusan Soal / Stimulus:</label>
                    <textarea value={q.soal} onChange={e => updateQuestion(q.id, { soal: e.target.value })} className="w-full p-5 bg-white border-2 border-slate-100 rounded-2xl font-bold text-lg" rows={3} placeholder="Tuliskan stimulus atau pertanyaan..." />
                  </div>

                  {/* Menjodohkan Editor */}
                  {q.bentukSoal === BentukSoal.MENJODOHKAN && (
                    <div className="space-y-4 bg-white p-6 rounded-2xl border-2 border-emerald-100">
                      <div className="flex justify-between items-center">
                        <h4 className="font-black text-emerald-800 text-sm flex items-center gap-2"><ListFilter size={16}/> EDITOR PASANGAN (MINIMAL 3)</h4>
                        <button onClick={() => {
                          const newPairs = [...(q.matchingPairs || []), { id: Date.now().toString(), item: '', match: '' }];
                          updateQuestion(q.id, { matchingPairs: newPairs, skor: newPairs.length });
                        }} className="text-emerald-600 font-bold text-xs">+ TAMBAH PASANGAN</button>
                      </div>
                      <div className="space-y-3">
                        {(q.matchingPairs || []).map((pair, pIdx) => (
                          <div key={pair.id} className="flex gap-3 items-center">
                            <span className="w-6 h-6 bg-slate-100 rounded flex items-center justify-center text-[10px] font-black">{pIdx + 1}</span>
                            <input type="text" value={pair.item} onChange={e => {
                              const newPairs = [...(q.matchingPairs || [])];
                              newPairs[pIdx].item = e.target.value;
                              updateQuestion(q.id, { matchingPairs: newPairs });
                            }} className="flex-1 p-2 border rounded-lg text-xs" placeholder="Pernyataan/Gambar/Deskripsi (Kiri)" />
                            <span className="text-slate-300">↔</span>
                            <input type="text" value={pair.match} onChange={e => {
                              const newPairs = [...(q.matchingPairs || [])];
                              newPairs[pIdx].match = e.target.value;
                              updateQuestion(q.id, { matchingPairs: newPairs });
                            }} className="flex-1 p-2 border rounded-lg text-xs" placeholder="Jawaban Cocok (Kanan)" />
                            <button onClick={() => {
                              const newPairs = (q.matchingPairs || []).filter(p => p.id !== pair.id);
                              updateQuestion(q.id, { matchingPairs: newPairs, skor: newPairs.length });
                            }} className="text-red-300"><Trash2 size={16}/></button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* PG Editor */}
                  {(q.bentukSoal === BentukSoal.PG || q.bentukSoal === BentukSoal.PG_KOMPLEKS) && (
                    <div className="grid grid-cols-2 gap-4">
                      {['a', 'b', 'c', 'd'].map(opt => (
                        <div key={opt} className="flex gap-2 items-center">
                          <span className="w-8 h-8 bg-slate-200 rounded-lg flex items-center justify-center font-black uppercase text-xs">{opt}</span>
                          <input type="text" value={(q.pilihan as any)?.[opt]} onChange={e => updateQuestion(q.id, { pilihan: {...q.pilihan, [opt]: e.target.value} as any })} className="flex-1 p-3 border rounded-xl font-bold text-sm" placeholder={`Opsi ${opt.toUpperCase()}`} />
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-6 bg-emerald-50/50 p-6 rounded-2xl">
                    <div>
                      <label className="text-[10px] font-black text-slate-500 uppercase">Kunci Jawaban:</label>
                      <input type="text" value={q.kunciJawaban} onChange={e => updateQuestion(q.id, { kunciJawaban: e.target.value })} className="w-full bg-transparent border-b-2 border-slate-200 p-2 font-black text-xl uppercase outline-none" />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-500 uppercase">Skor Maksimal:</label>
                      <input type="number" value={q.skor} onChange={e => updateQuestion(q.id, { skor: Number(e.target.value) })} className="w-full bg-transparent border-b-2 border-slate-200 p-2 font-black text-xl outline-none" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'naskah' && (
            <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
              <div className="bg-slate-50 p-16 rounded-[3rem] border">
                <Printer size={64} className="text-slate-300 mx-auto mb-6" />
                <h3 className="text-2xl font-black text-slate-800">DOKUMEN SIAP DICETAK</h3>
                <p className="max-w-md text-slate-400 font-bold mt-2">Gunakan tombol Preview untuk melihat format naskah soal final standar Madrasah.</p>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Final Preview Modal */}
      {isPreviewOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 modal-overlay no-print">
          <div className="bg-white w-full max-w-6xl h-[95vh] rounded-[2rem] shadow-2xl overflow-hidden flex flex-col">
            <div className="p-6 border-b flex justify-between items-center bg-slate-50">
              <h2 className="font-black text-emerald-800 uppercase">PUBLIKASI FINAL: {activeTab.toUpperCase()}</h2>
              <div className="flex gap-2">
                <button onClick={handleExportWord} className="bg-slate-800 text-white px-6 py-2 rounded-xl font-bold text-xs flex items-center gap-2"><Download size={16}/> EKSPOR DOC</button>
                <button onClick={() => window.print()} className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold text-xs flex items-center gap-2"><Printer size={16}/> CETAK</button>
                <button onClick={() => setIsPreviewOpen(false)} className="p-2 bg-slate-200 rounded-xl"><X size={20}/></button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-12 bg-slate-200/50 flex justify-center">
                <div id="preview-content" className="w-[210mm] min-h-[297mm] bg-white shadow-2xl p-16">
                    <HeaderIdentitasFormal />
                    {activeTab === 'kisi-kisi' && (
                        <table className="w-full border-collapse border-2 border-black text-[10px]">
                            <thead>
                                <tr className="bg-slate-100 font-black">
                                    <th className="border border-black p-2 w-8">NO</th>
                                    <th className="border border-black p-2 w-1/4">CP & FASE</th>
                                    <th className="border border-black p-2">INDIKATOR SOAL</th>
                                    <th className="border border-black p-2 w-20">BENTUK</th>
                                    <th className="border border-black p-2 w-12">LVL</th>
                                </tr>
                            </thead>
                            <tbody>
                                {questions.map(q => (
                                    <tr key={q.id}>
                                        <td className="border border-black p-2 text-center font-bold">{q.no}</td>
                                        <td className="border border-black p-2 italic">
                                          <div className="font-black mb-1">Fase {q.fase}</div>
                                          {q.cp}
                                        </td>
                                        <td className="border border-black p-2">{q.indikatorSoal}</td>
                                        <td className="border border-black p-2 text-center uppercase font-bold">{q.bentukSoal}</td>
                                        <td className="border border-black p-2 text-center font-bold">{q.level}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                    {activeTab === 'kartu-soal' && (
                        <div className="space-y-12">
                            {questions.map(q => (
                                <table key={q.id} className="w-full border-collapse border-2 border-black break-inside-avoid">
                                    <thead>
                                        <tr className="bg-slate-50 font-black text-sm"><th colSpan={4} className="border border-black p-3 text-left">KARTU SOAL NOMOR: {q.no}</th></tr>
                                    </thead>
                                    <tbody className="text-[11px] font-bold">
                                        <tr className="uppercase">
                                            <td className="border border-black p-2 bg-slate-50 w-1/4">BENTUK SOAL</td><td className="border border-black p-2 w-1/4 text-center">{q.bentukSoal}</td>
                                            <td className="border border-black p-2 bg-slate-50 w-1/4">LEVEL KOGNITIF</td><td className="border border-black p-2 w-1/4 text-center">{q.level}</td>
                                        </tr>
                                        <tr><td colSpan={4} className="border border-black p-2 bg-slate-50 uppercase text-[9px]">RUMUSAN BUTIR SOAL:</td></tr>
                                        <tr>
                                            <td colSpan={4} className="border border-black p-6 text-justify text-sm leading-relaxed">
                                                <p className="mb-4">{q.soal}</p>
                                                {renderQuestionBody(q, true)}
                                            </td>
                                        </tr>
                                        <tr className="bg-slate-50 text-[9px] uppercase"><td colSpan={2} className="border border-black p-2 text-center">KUNCI JAWABAN</td><td colSpan={2} className="border border-black p-2 text-center">SKOR</td></tr>
                                        <tr>
                                            <td colSpan={2} className="border border-black p-4 text-center text-2xl font-black uppercase">{q.kunciJawaban}</td>
                                            <td colSpan={2} className="border border-black p-4 text-center text-2xl font-black">{q.skor}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            ))}
                        </div>
                    )}

                    {activeTab === 'naskah' && (
                        <div className="space-y-10">
                            {getSectionsForNaskah().map(sec => (
                                <div key={sec.roman}>
                                    <h4 className="font-black border-b-2 border-black pb-1 mb-2 uppercase text-base">{sec.roman}. {sec.label}</h4>
                                    <p className="italic text-xs mb-6 font-semibold">{sec.desc}</p>
                                    <div className="space-y-8 pl-4">
                                        {sec.questions.map(q => (
                                            <div key={q.id} className="flex gap-4">
                                                <span className="font-bold text-sm w-6">{q.displayNo}.</span>
                                                <div className="flex-1">
                                                    <p className="font-bold text-sm text-justify leading-relaxed">{q.soal}</p>
                                                    {renderQuestionBody(q, true)}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="mt-20 grid grid-cols-2 gap-20 text-center font-bold uppercase text-[10px] print-only">
                        <div className="space-y-16"><p>Mengetahui,<br/>Kepala Madrasah</p><p className="border-b border-black inline-block px-10 pb-1">........................................</p></div>
                        <div className="space-y-16"><p>Penyusun,<br/>Guru Mata Pelajaran</p><p className="border-b border-black inline-block px-10 pb-1">{header.namaGuru}</p></div>
                    </div>
                </div>
            </div>
          </div>
        </div>
      )}

      <footer className="text-center py-10 no-print border-t border-emerald-100">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Designed by Kang Abede • Smart Assessment Madrasah 2025</p>
      </footer>
    </div>
  );
};

export default App;

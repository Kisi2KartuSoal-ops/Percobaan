
export enum Jenjang {
  MI = 'MI',
  MTS = 'MTs',
  MA = 'MA'
}

export enum BentukSoal {
  PG = 'PG',
  PG_KOMPLEKS = 'PG Kompleks',
  ISIAN = 'Isian',
  BENAR_SALAH = 'Benar-Salah',
  MENJODOHKAN = 'Menjodohkan',
  URAIAN = 'Uraian'
}

export enum LevelKognitif {
  C1 = 'C1',
  C2 = 'C2',
  C3 = 'C3',
  C4 = 'C4',
  C5 = 'C5',
  C6 = 'C6'
}

export interface MatchingPair {
  id: string;
  item: string;
  match: string;
}

export interface QuestionEntry {
  id: string;
  no: number;
  cp: string;
  fase: string;
  indikatorSoal: string;
  bentukSoal: BentukSoal;
  level: LevelKognitif;
  soal: string;
  skor: number;
  pilihan?: {
    a: string;
    b: string;
    c: string;
    d: string;
  };
  matchingPairs?: MatchingPair[]; // Tambahan untuk soal menjodohkan
  kunciJawaban: string;
}

export interface AppHeader {
  namaMadrasah: Jenjang;
  instansiMadrasah: string;
  mataPelajaran: string;
  materiPembelajaran: string;
  kelas: string;
  tahunPembelajaran: string;
  namaGuru: string;
  semester: 'Ganjil' | 'Genap';
}

export interface CPData {
  jenjang: string;
  kelas: string;
  fase: string;
  cp: string;
}

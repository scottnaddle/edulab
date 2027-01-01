// TTS bridge: every engine (glm / doubao / minimax / edge / say) lives in the skill's shared/tts.py, so both
// pipelines share keys, caching and pronunciation control. Returns per-beat {file, duration, words}.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHARED_TTS = path.join(ROOT, '..', 'shared', 'tts.py');

// ffmpeg: $FFMPEG > ffmpeg-static here or in the workspace's shared node_modules > system ffmpeg
const upwards = (d) => (path.dirname(d) === d ? [d] : [d, ...upwards(path.dirname(d))]);
export const FFMPEG = process.env.FFMPEG
  || [ROOT, ...upwards(process.cwd())].map((d) => path.join(d, 'node_modules', 'ffmpeg-static', 'ffmpeg')).find((f) => fs.existsSync(f))
  || 'ffmpeg';

// PY > the skill's own lesson/.venv (scripts/setup_ko.sh) > system python. Chinese lessons also need pypinyin
export function python(lang = 'zh') {
  const need = lang === 'ko' ? 'import requests' : 'import requests, pypinyin';
  for (const c of [process.env.PY, path.join(ROOT, '.venv', 'bin', 'python'), path.join(ROOT, '.venv', 'Scripts', 'python.exe'), '/usr/bin/python3', 'python3', 'python'].filter(Boolean)) {
    try { execFileSync(c, ['-c', need], { stdio: 'ignore' }); return c; } catch {}
  }
  throw new Error(`필요한 파이썬 패키지가 없습니다(${need}). bash scripts/setup_ko.sh 를 실행하거나 PY=... 로 파이썬을 지정하세요`);
}

// texts → {engine, voice, clips:[{file, duration, words}], pron:[...]}; dry = estimated durations, no API calls
export function synthAll(texts, { start, cacheDir, engine, speed, lang = 'zh', dry = false }) {
  const jobs = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lesson-tts-')), 'jobs.json');
  fs.writeFileSync(jobs, JSON.stringify({ start, cache: cacheDir, texts, engine, speed, lang, dry, ffmpeg: FFMPEG }));
  const r = spawnSync(python(lang), [SHARED_TTS, 'batch', jobs], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 26 });
  fs.rmSync(path.dirname(jobs), { recursive: true, force: true });
  if (r.status !== 0) throw new Error(`음성 생성 실패(shared/tts.py 종료 코드 ${r.status}). 위 출력을 확인하세요`);
  return JSON.parse(r.stdout);
}

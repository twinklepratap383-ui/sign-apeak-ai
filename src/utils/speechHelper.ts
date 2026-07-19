/**
 * Speech Helper for SignSpeak AI - Integrating Gnani AI Voice API
 * with automatic browser SpeechSynthesis fallback.
 */

export interface SpeechOptions {
  language?: string; // "en-IN", "hi-IN", "pa-IN"
  voice?: "female" | "male" | string;
  volume?: number; // 0 to 1
  rate?: number; // speech speed rate (0.5 to 2)
}

// Default global settings backed by localStorage
const STORAGE_KEYS = {
  LANGUAGE: "signspeak_speech_language",
  VOICE: "signspeak_speech_voice",
  VOLUME: "signspeak_speech_volume",
  RATE: "signspeak_speech_rate",
  USE_GNANI: "signspeak_use_gnani"
};

export const getSpeechSettings = (): Required<SpeechOptions> & { useGnani: boolean } => {
  return {
    language: localStorage.getItem(STORAGE_KEYS.LANGUAGE) || "en-IN",
    voice: localStorage.getItem(STORAGE_KEYS.VOICE) || "female",
    volume: parseFloat(localStorage.getItem(STORAGE_KEYS.VOLUME) || "0.8"),
    rate: parseFloat(localStorage.getItem(STORAGE_KEYS.RATE) || "1.0"),
    useGnani: localStorage.getItem(STORAGE_KEYS.USE_GNANI) !== "false"
  };
};

export const setSpeechSettings = (settings: Partial<SpeechOptions & { useGnani: boolean }>) => {
  if (settings.language) localStorage.setItem(STORAGE_KEYS.LANGUAGE, settings.language);
  if (settings.voice) localStorage.setItem(STORAGE_KEYS.VOICE, settings.voice);
  if (settings.volume !== undefined) localStorage.setItem(STORAGE_KEYS.VOLUME, String(settings.volume));
  if (settings.rate !== undefined) localStorage.setItem(STORAGE_KEYS.RATE, String(settings.rate));
  if (settings.useGnani !== undefined) localStorage.setItem(STORAGE_KEYS.USE_GNANI, String(settings.useGnani));
};

/**
 * Universal voice synthesis function.
 * Attempts to play voice using Gnani AI Voice proxy API (/api/voice),
 * falling back to window.speechSynthesis if unavailable.
 */
export async function speakText(text: string, options?: SpeechOptions): Promise<void> {
  const settings = getSpeechSettings();
  const lang = options?.language || settings.language;
  const voice = options?.voice || settings.voice;
  const volume = options?.volume !== undefined ? options.volume : settings.volume;
  const rate = options?.rate !== undefined ? options.rate : settings.rate;

  if (settings.useGnani) {
    try {
      const response = await fetch("/api/voice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text,
          language: lang,
          voice: voice
        })
      });

      if (!response.ok) {
        throw new Error(`Proxy status error: ${response.status}`);
      }

      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        const errJson = await response.json();
        throw new Error(errJson.error || "Failed API response");
      }

      // Convert audio binary stream to local object URL and play
      const blob = await response.blob();
      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);
      audio.volume = volume;
      audio.playbackRate = rate;
      
      return new Promise((resolve, reject) => {
        audio.onended = () => {
          URL.revokeObjectURL(audioUrl);
          resolve();
        };
        audio.onerror = (e) => {
          URL.revokeObjectURL(audioUrl);
          reject(e);
        };
        audio.play().catch(reject);
      });
    } catch (err) {
      console.warn("Gnani AI voice synthesis failed, falling back to local SpeechSynthesis:", err);
      // Fall through to native synthesis
    }
  }

  // Native SpeechSynthesis Fallback
  return speakTextNative(text, { language: lang, voice, volume, rate });
}

/**
 * Local browser SpeechSynthesis fallback helper
 */
export function speakTextNative(text: string, options: SpeechOptions): Promise<void> {
  return new Promise((resolve) => {
    if (!window.speechSynthesis) {
      console.warn("Browser SpeechSynthesis is not supported.");
      resolve();
      return;
    }

    // Cancel ongoing speak utterances
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    if (options.rate !== undefined) utterance.rate = options.rate;
    if (options.volume !== undefined) utterance.volume = options.volume;
    
    // Find matching native voice if possible
    const availableVoices = window.speechSynthesis.getVoices();
    const mappedLang = options.language || "en-IN";
    const langPrefix = mappedLang.split("-")[0].toLowerCase();
    
    let matchedVoice = availableVoices.find(v => {
      const vLang = v.lang.toLowerCase();
      const isLangMatch = vLang.startsWith(langPrefix);
      if (!isLangMatch) return false;
      
      const vName = v.name.toLowerCase();
      const isMaleRequest = options.voice === "male";
      const isMaleVoiceName = vName.includes("male") || vName.includes("david") || vName.includes("ravi") || vName.includes("mark");
      return isMaleRequest ? isMaleVoiceName : !isMaleVoiceName;
    });

    if (!matchedVoice) {
      matchedVoice = availableVoices.find(v => v.lang.toLowerCase().startsWith(langPrefix)) || availableVoices[0];
    }

    if (matchedVoice) {
      utterance.voice = matchedVoice;
    } else {
      utterance.lang = mappedLang;
    }

    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();

    window.speechSynthesis.speak(utterance);
  });
}

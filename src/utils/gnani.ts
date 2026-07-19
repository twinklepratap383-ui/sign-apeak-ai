import dotenv from "dotenv";
dotenv.config();

export interface GnaniVoiceRequest {
  text: string;
  language: string;
  voice: "female" | "male" | string;
}

export interface GnaniVoiceResponse {
  audioBuffer: Buffer;
  contentType: string;
}

/**
 * Robust Gnani AI Voice API Client Service with retry, timeout,
 * and dynamic response-type negotiating (binary vs base64 JSON).
 */
export async function synthesizeSpeech(payload: GnaniVoiceRequest): Promise<GnaniVoiceResponse> {
  const apiKey = process.env.GNANI_API_KEY;
  const apiUrl = process.env.GNANI_API_URL || "https://api.gnani.ai/v1/tts"; // default standard fallback URL

  if (!apiKey || apiKey === "MY_GNANI_API_KEY" || apiKey.trim() === "") {
    throw new Error("GNANI_API_KEY is not configured or empty.");
  }

  // Map input params to possible formats expected by various Gnani API versions
  // languages: 'en-IN', 'hi-IN', 'pa-IN' or 'english', 'hindi', 'punjabi'
  const langLower = payload.language?.toLowerCase() || "en-in";
  let mappedLang = payload.language;
  if (langLower.includes("en")) mappedLang = "en-IN";
  else if (langLower.includes("hi")) mappedLang = "hi-IN";
  else if (langLower.includes("pa") || langLower.includes("pun")) mappedLang = "pa-IN";

  // Map voices/gender
  const gender = payload.voice?.toLowerCase() === "male" ? "male" : "female";

  // Construct request payload supporting multiple API schemas
  const requestBody = {
    text: payload.text,
    language: mappedLang,
    voice: payload.voice,
    gender: gender,
    voice_id: `${mappedLang.split('-')[0].toLowerCase()}_${gender}`,
    audio_format: "mp3"
  };

  const maxRetries = 2;
  let attempt = 0;
  let lastError: any = null;

  while (attempt <= maxRetries) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
          "x-api-key": apiKey,
          "access-token": apiKey,
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Gnani API responded with status ${response.status}: ${errText}`);
      }

      const contentType = response.headers.get("content-type") || "";

      // Smart Negotiating: check if response is JSON (with base64 string/url) or raw binary stream
      if (contentType.toLowerCase().includes("application/json")) {
        const json: any = await response.json();
        
        // Check standard json audio fields: audioContent, audio, base64, data, audio_url, url
        const base64Data = json.audioContent || json.audio || json.base64 || json.data;
        if (base64Data && typeof base64Data === "string") {
          const base64Clean = base64Data.replace(/^data:audio\/\w+;base64,/, "");
          const buffer = Buffer.from(base64Clean, "base64");
          return {
            audioBuffer: buffer,
            contentType: "audio/mpeg"
          };
        }

        const audioUrl = json.audio_url || json.url;
        if (audioUrl && typeof audioUrl === "string") {
          const audioResp = await fetch(audioUrl);
          if (audioResp.ok) {
            const arrBuf = await audioResp.arrayBuffer();
            return {
              audioBuffer: Buffer.from(arrBuf),
              contentType: audioResp.headers.get("content-type") || "audio/mpeg"
            };
          }
        }

        throw new Error("Gnani API returned JSON response but couldn't locate audioContent or audioUrl.");
      } else {
        // Direct binary stream
        const arrayBuf = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuf);
        return {
          audioBuffer: buffer,
          contentType: contentType || "audio/mpeg"
        };
      }
    } catch (err: any) {
      attempt++;
      lastError = err;
      console.warn(`Attempt ${attempt} to call Gnani Voice API failed: ${err.message || err}`);
      if (attempt <= maxRetries) {
        await new Promise(r => setTimeout(r, 200));
      }
    }
  }

  throw lastError || new Error("Failed to synthesize speech via Gnani API after retries.");
}

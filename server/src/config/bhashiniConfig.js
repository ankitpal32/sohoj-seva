export const BHASHINI_CONFIG_ENDPOINT =
  'https://meity-auth.ulcacontrib.org/ulca/apis/v0/model/getModelsPipeline';

export const BHASHINI_INFERENCE_ENDPOINT =
  'https://dhruva-api.bhashini.gov.in/services/inference/pipeline';

export const MAX_AUDIO_BASE64_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_TTS_TEXT_LENGTH = 1000;
export const SUPPORTED_VOICE_LANGUAGES = new Set(['bn', 'en']);
export const SUPPORTED_AUDIO_FORMATS = new Set(['wav', 'webm', 'ogg', 'mp3']);

/**
 * Reads BHASHINI configuration strictly from server-side environment variables.
 * Never exposes secrets to client bundles.
 */
export function getBhashiniConfig(env = process.env) {
  const userId = (env.BHASHINI_USER_ID || '').trim();
  const ulcaApiKey = (env.BHASHINI_ULCA_API_KEY || '').trim();
  const inferenceApiKey = (env.BHASHINI_INFERENCE_API_KEY || '').trim();
  const pipelineId = (env.BHASHINI_PIPELINE_ID || '64392f96daac500b55c543cd').trim();

  const isPlaceholder = (v) => !v || v.startsWith('your_');
  const configured = !isPlaceholder(inferenceApiKey);
  const canDiscoverPipeline = !isPlaceholder(userId) && !isPlaceholder(ulcaApiKey);

  const serviceIds = {
    asr: {
      bn: (env.BHASHINI_ASR_SERVICE_ID_BN || '').trim(),
      en: (env.BHASHINI_ASR_SERVICE_ID_EN || '').trim(),
    },
    tts: {
      bn: (env.BHASHINI_TTS_SERVICE_ID_BN || '').trim(),
      en: (env.BHASHINI_TTS_SERVICE_ID_EN || '').trim(),
    },
  };

  return {
    configured,
    canDiscoverPipeline,
    userId,
    ulcaApiKey,
    inferenceApiKey,
    pipelineId,
    serviceIds,
    timeoutMs: Number(env.BHASHINI_REQUEST_TIMEOUT_MS) || 15000,
    rateLimitMax: Number(env.VOICE_RATE_LIMIT_MAX) || 30,
    rateLimitWindowMs: Number(env.VOICE_RATE_LIMIT_WINDOW_MS) || 60000,
  };
}

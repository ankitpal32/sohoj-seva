import {
  BHASHINI_CONFIG_ENDPOINT,
  BHASHINI_INFERENCE_ENDPOINT,
  MAX_AUDIO_BASE64_BYTES,
  MAX_TTS_TEXT_LENGTH,
  SUPPORTED_AUDIO_FORMATS,
  SUPPORTED_VOICE_LANGUAGES,
  getBhashiniConfig,
} from '../config/bhashiniConfig.js';

function createServiceError(status, errorCode) {
  const err = new Error(errorCode);
  err.status = status;
  err.errorCode = errorCode;
  return err;
}

async function fetchWithTimeout(fetchImpl, url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, {
      ...options,
      signal: controller.signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw createServiceError(504, 'provider_timeout');
    }
    throw createServiceError(502, 'provider_unavailable');
  } finally {
    clearTimeout(timer);
  }
}

function mapProviderHttpError(status) {
  if (status === 401 || status === 403) {
    return createServiceError(502, 'provider_unauthorized');
  }
  if (status === 429) {
    return createServiceError(429, 'provider_rate_limited');
  }
  return createServiceError(502, 'provider_error');
}

export async function discoverServiceId(
  { taskType, language, config, fetchImpl = fetch }
) {
  const configuredId = config.serviceIds?.[taskType]?.[language];
  if (configuredId) {
    return {
      serviceId: configuredId,
      inferenceUrl: BHASHINI_INFERENCE_ENDPOINT,
    };
  }

  if (!config.canDiscoverPipeline) {
    throw createServiceError(503, 'service_not_configured');
  }

  const response = await fetchWithTimeout(
    fetchImpl,
    BHASHINI_CONFIG_ENDPOINT,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        userID: config.userId,
        ulcaApiKey: config.ulcaApiKey,
      },
      body: JSON.stringify({
        pipelineTasks: [
          {
            taskType,
            config: {
              language: { sourceLanguage: language },
            },
          },
        ],
        pipelineRequestConfig: {
          pipelineId: config.pipelineId,
        },
      }),
    },
    config.timeoutMs
  );

  if (!response.ok) {
    throw mapProviderHttpError(response.status);
  }

  const data = await response.json();
  const taskConfig = data?.pipelineResponseConfig?.find(
    (entry) => entry.taskType === taskType
  );
  const discoveredServiceId = taskConfig?.config?.[0]?.serviceId;
  const inferenceUrl =
    data?.pipelineInferenceAPIEndPoint?.callbackUrl ||
    BHASHINI_INFERENCE_ENDPOINT;

  if (!discoveredServiceId) {
    throw createServiceError(502, 'model_not_available');
  }

  return { serviceId: discoveredServiceId, inferenceUrl };
}

/**
 * Transcribes short Bengali/English audio via BHASHINI ASR.
 * Never logs audio content or transcripts.
 */
export async function transcribeSpeech(
  { audioBase64, audioFormat = 'wav', samplingRate = 16000, language = 'bn' },
  { config = getBhashiniConfig(), fetchImpl = fetch } = {}
) {
  if (!SUPPORTED_VOICE_LANGUAGES.has(language)) {
    throw createServiceError(400, 'unsupported_language');
  }

  if (!SUPPORTED_AUDIO_FORMATS.has(String(audioFormat).toLowerCase())) {
    throw createServiceError(400, 'invalid_audio_format');
  }

  if (!audioBase64 || typeof audioBase64 !== 'string' || !audioBase64.trim()) {
    throw createServiceError(400, 'empty_audio');
  }

  const approxBytes = Math.ceil((audioBase64.length * 3) / 4);
  if (approxBytes > MAX_AUDIO_BASE64_BYTES) {
    throw createServiceError(413, 'audio_too_large');
  }

  if (!config.configured) {
    throw createServiceError(503, 'service_not_configured');
  }

  const { serviceId, inferenceUrl } = await discoverServiceId({
    taskType: 'asr',
    language,
    config,
    fetchImpl,
  });

  const response = await fetchWithTimeout(
    fetchImpl,
    inferenceUrl,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: config.inferenceApiKey,
      },
      body: JSON.stringify({
        pipelineTasks: [
          {
            taskType: 'asr',
            config: {
              language: { sourceLanguage: language },
              serviceId,
              audioFormat: String(audioFormat).toLowerCase(),
              samplingRate: Number(samplingRate) || 16000,
            },
          },
        ],
        inputData: {
          audio: [{ audioContent: audioBase64 }],
        },
      }),
    },
    config.timeoutMs
  );

  if (!response.ok) {
    throw mapProviderHttpError(response.status);
  }

  const data = await response.json();
  const transcript =
    data?.pipelineResponse?.[0]?.output?.[0]?.source?.trim() || '';

  return {
    transcript,
    language,
    serviceId,
    provider: 'bhashini',
  };
}

/**
 * Synthesizes Bengali/English speech via BHASHINI TTS.
 * Never logs input text or audio output.
 */
export async function synthesizeSpeech(
  { text, language = 'bn', gender = 'female' },
  { config = getBhashiniConfig(), fetchImpl = fetch } = {}
) {
  if (!SUPPORTED_VOICE_LANGUAGES.has(language)) {
    throw createServiceError(400, 'unsupported_language');
  }

  if (!text || typeof text !== 'string' || !text.trim()) {
    throw createServiceError(400, 'empty_text');
  }

  if (text.trim().length > MAX_TTS_TEXT_LENGTH) {
    throw createServiceError(400, 'text_too_large');
  }

  if (!config.configured) {
    throw createServiceError(503, 'service_not_configured');
  }

  const { serviceId, inferenceUrl } = await discoverServiceId({
    taskType: 'tts',
    language,
    config,
    fetchImpl,
  });

  const response = await fetchWithTimeout(
    fetchImpl,
    inferenceUrl,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: config.inferenceApiKey,
      },
      body: JSON.stringify({
        pipelineTasks: [
          {
            taskType: 'tts',
            config: {
              language: { sourceLanguage: language },
              serviceId,
              gender: gender === 'male' ? 'male' : 'female',
              samplingRate: 22050,
            },
          },
        ],
        inputData: {
          input: [{ source: text.trim() }],
        },
      }),
    },
    config.timeoutMs
  );

  if (!response.ok) {
    throw mapProviderHttpError(response.status);
  }

  const data = await response.json();
  const audioContent =
    data?.pipelineResponse?.[0]?.audio?.[0]?.audioContent || '';

  if (!audioContent) {
    throw createServiceError(502, 'empty_tts_output');
  }

  return {
    audioBase64: audioContent,
    audioFormat: 'wav',
    language,
    serviceId,
    provider: 'bhashini',
  };
}

import { useState, useRef, useCallback, useEffect } from 'react';
import {
  isSpeechRecognitionSupported,
  cleanVoiceTranscript,
  normalizeBilingualVoiceText,
  getFriendlySpeechErrorMessage,
} from '../utils/voiceRecognition';

/**
 * useInlineVoiceSearch
 * 
 * Provides instantaneous, zero-popup voice-to-text search directly within any search bar.
 * Captures microphone sound immediately on tap, streams interim transcript in real-time,
 * and auto-executes search on speech completion.
 *
 * @param {Object} options
 * @param {Function} options.onTranscript - Called as user speaks with live transcript (liveText, isFinal)
 * @param {Function} options.onSearch - Called when utterance completes with cleaned query
 * @param {boolean} options.isHindi - Language preference (hi-IN vs en-IN)
 * @param {Function} [options.onError] - Optional callback for user-friendly error messages
 * @param {number} [options.silenceDelayMs] - Silence debounce before auto-submitting interim speech (default 750ms)
 */
export function useInlineVoiceSearch({
  onTranscript,
  onSearch,
  isHindi = false,
  onError,
  silenceDelayMs = 750,
} = {}) {
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const hasFinishedRef = useRef(false);
  const latestTranscriptRef = useRef('');
  const sessionIdRef = useRef(0);

  const stopListening = useCallback(() => {
    sessionIdRef.current += 1;
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (recognitionRef.current) {
      const rec = recognitionRef.current;
      recognitionRef.current = null;
      rec.onstart = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.abort();
      } catch {
        // Safe ignore
      }
    }
    setIsListening(false);
    setInterimTranscript('');
  }, []);

  const handleFinish = useCallback((rawText) => {
    if (hasFinishedRef.current) return;
    const text = (rawText || latestTranscriptRef.current || '').trim();
    if (!text) {
      stopListening();
      return;
    }

    hasFinishedRef.current = true;
    stopListening();

    // 1. Clean conversational stopwords (e.g. "chahiye", "dikhao", "de do")
    const clean = cleanVoiceTranscript(text);
    // 2. Bilingual dictionary normalization
    const normalized = normalizeBilingualVoiceText(clean);
    const finalQuery = normalized || clean || text;

    onTranscript?.(finalQuery, true);
    onSearch?.(finalQuery);
  }, [onSearch, onTranscript, stopListening]);

  const startListening = useCallback(() => {
    stopListening();
    const mySessionId = ++sessionIdRef.current;
    setErrorMessage('');
    setInterimTranscript('');
    latestTranscriptRef.current = '';
    hasFinishedRef.current = false;

    if (!isSpeechRecognitionSupported()) {
      const msg = isHindi
        ? 'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। कृपया लिखकर खोजें।'
        : 'Voice input is not supported in this browser. Please type to search.';
      setErrorMessage(msg);
      onError?.(msg);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;

      recognition.lang = isHindi ? 'hi-IN' : 'en-IN';
      // continuous = false ensures fast native boundary detection when user stops speaking
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        if (mySessionId !== sessionIdRef.current) return;
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        if (mySessionId !== sessionIdRef.current) return;
        let currentInterim = '';
        let currentFinal = '';

        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          const transcript = res[0]?.transcript || '';
          if (res.isFinal) {
            currentFinal += (currentFinal ? ' ' : '') + transcript;
          } else {
            currentInterim += (currentInterim ? ' ' : '') + transcript;
          }
        }

        const candidate = (currentFinal || currentInterim || '').trim();
        if (candidate) {
          latestTranscriptRef.current = candidate;
          setInterimTranscript(candidate);
          onTranscript?.(candidate, Boolean(currentFinal));

          if (currentFinal) {
            handleFinish(currentFinal);
            return;
          }

          // Fallback silence timer for browsers that delay isFinal
          if (silenceTimerRef.current) {
            clearTimeout(silenceTimerRef.current);
          }
          silenceTimerRef.current = setTimeout(() => {
            if (mySessionId === sessionIdRef.current) {
              handleFinish(candidate);
            }
          }, silenceDelayMs);
        } else if (currentFinal === '' && latestTranscriptRef.current) {
          // Some mobile engines emit an empty final chunk after interim speech
          const hasAnyFinal = Array.from(event.results).some((r) => r.isFinal);
          if (hasAnyFinal) {
            handleFinish(latestTranscriptRef.current);
          }
        }
      };

      recognition.onerror = (event) => {
        if (mySessionId !== sessionIdRef.current) return;
        const err = event.error || 'unknown';
        if (err !== 'no-speech' && err !== 'aborted') {
          const friendly = getFriendlySpeechErrorMessage(err, isHindi);
          setErrorMessage(friendly);
          onError?.(friendly);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        if (mySessionId !== sessionIdRef.current) return;
        setIsListening(false);
        // If recognition ended naturally with captured text, trigger submission
        if (!hasFinishedRef.current && latestTranscriptRef.current) {
          handleFinish(latestTranscriptRef.current);
        }
      };

      recognition.start();
    } catch (e) {
      if (mySessionId !== sessionIdRef.current) return;
      console.warn('Inline voice recognition start failed:', e);
      setIsListening(false);
      const msg = isHindi ? 'वॉइस सेवा शुरू नहीं हो सकी।' : 'Failed to start voice recognition.';
      setErrorMessage(msg);
      onError?.(msg);
    }
  }, [handleFinish, isHindi, onError, onTranscript, silenceDelayMs, stopListening]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  return {
    isListening,
    interimTranscript,
    errorMessage,
    startListening,
    stopListening,
    toggleListening,
  };
}

export default useInlineVoiceSearch;

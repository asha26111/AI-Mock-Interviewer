import { useState, useEffect } from 'react';
import { FiMic, FiMicOff, FiSend, FiRefreshCw } from 'react-icons/fi';
import './index.css';

const SILENCE_TIMEOUT = 3000;

function ConversationalMic({ onAutoSubmit, disabled = false }) {
  const [isSupported, setIsSupported] = useState(true);
  const [recognition, setRecognition] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [liveText, setLiveText] = useState('');
  const [finalText, setFinalText] = useState('');
  const [silenceTimer, setSilenceTimer] = useState(null);
  const [autoSubmitCountdown, setAutoSubmitCountdown] = useState(null);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const recog = new SpeechRecognition();
    recog.continuous = true;
    recog.interimResults = true;
    recog.lang = 'en-US';

    let accumulated = '';

    recog.onresult = (event) => {
      let interim = '';
      let final = '';

      for (let i = 0; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcript + ' ';
        } else {
          interim = transcript;
        }
      }

      if (final) {
        accumulated = final.trim();
        setFinalText(accumulated);
      }
      setLiveText(interim);

      clearSilenceTimer();
      startSilenceTimer(accumulated || interim);
    };

    recog.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      if (event.error === 'no-speech') {
        return;
      }
      setIsListening(false);
    };

    recog.onend = () => {
      setIsListening(false);
    };

    setRecognition(recog);

    return () => {
      recog.abort();
      clearSilenceTimer();
    };
  }, []);

  useEffect(() => {
    if (recognition && isSupported && !disabled) {
      startListening();
    }
  }, [recognition, isSupported, disabled]);

  const clearSilenceTimer = () => {
    if (silenceTimer) {
      clearTimeout(silenceTimer);
      setSilenceTimer(null);
    }
    setAutoSubmitCountdown(null);
  };

  const startSilenceTimer = (currentText) => {
    const timer = setTimeout(() => {
      if (currentText && currentText.trim().length > 0) {
        handleAutoSubmit(currentText.trim());
      }
    }, SILENCE_TIMEOUT);
    setSilenceTimer(timer);

    setAutoSubmitCountdown(3);
    setTimeout(() => setAutoSubmitCountdown(2), 1000);
    setTimeout(() => setAutoSubmitCountdown(1), 2000);
  };

  const startListening = () => {
    if (!recognition) return;
    try {
      setLiveText('');
      setFinalText('');
      setAutoSubmitCountdown(null);
      recognition.start();
      setIsListening(true);
    } catch (error) {
      console.error('Recognition start error:', error.message);
    }
  };

  const stopListening = () => {
    if (!recognition) return;
    try {
      recognition.stop();
    } catch (error) {
      // Already stopped
    }
    setIsListening(false);
    clearSilenceTimer();
  };

  const handleAutoSubmit = (text) => {
    stopListening();
    if (onAutoSubmit) {
      onAutoSubmit(text);
    }
  };

  const handleManualSubmit = () => {
    const text = (finalText + ' ' + liveText).trim();
    if (!text) return;
    stopListening();
    if (onAutoSubmit) {
      onAutoSubmit(text);
    }
  };

  const handleRestart = () => {
    setLiveText('');
    setFinalText('');
    clearSilenceTimer();
    startListening();
  };

  if (!isSupported) {
    return (
      <div className="conv-mic-unsupported">
        Live speech recognition is not supported in this browser. Please use the text box below.
      </div>
    );
  }

  const combinedText = `${finalText} ${liveText}`.trim();

  return (
    <div className="conv-mic">
      <div className="conv-mic-header">
        <span className={`mic-status ${isListening ? 'listening' : ''}`}>
          {isListening ? <FiMic /> : <FiMicOff />}
          {isListening ? 'Listening...' : 'Mic Paused'}
        </span>
        {autoSubmitCountdown && (
          <span className="countdown-pill">
            Auto-submitting in {autoSubmitCountdown}s...
          </span>
        )}
      </div>

      {combinedText && (
        <div className="conv-mic-transcript">{combinedText}</div>
      )}

      <div className="conv-mic-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={isListening ? stopListening : startListening}
          disabled={disabled}
        >
          {isListening ? 'Pause Mic' : 'Resume Mic'}
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleRestart}
          disabled={disabled}
        >
          <FiRefreshCw /> Clear
        </button>
        {combinedText && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleManualSubmit}
            disabled={disabled}
          >
            <FiSend /> Send Answer
          </button>
        )}
      </div>
    </div>
  );
}

export default ConversationalMic;

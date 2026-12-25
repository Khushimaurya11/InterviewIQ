import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import { FaMicrophone, FaMicrophoneSlash } from "react-icons/fa";
import { BsArrowRight } from "react-icons/bs";
import Timer from "./Timer.jsx";
import femaleVideo from "../assets/female-ai.mp4";

const serverUrl =
  import.meta.env.VITE_SERVER_URL || "http://localhost:5000";

const FEMALE_VOICE_REGEX =
  /female|zira|heera|hazel|aria|jenny|ava|emma|sonia|libby|neerja|swara|samantha|victoria|karen|tessa|veena|google us english|google uk english female/i;
const MALE_VOICE_REGEX =
  /male|david|mark|daniel|alex|george|andrew|brian|christopher|eric|guy|roger|ryan|steffan|ravi|prabhat|hemant/i;

function pickFemaleVoice(voices) {
  if (!voices.length) return null;

  return (
    voices.find(
      (v) =>
        v.lang.startsWith("en") &&
        FEMALE_VOICE_REGEX.test(v.name) &&
        !MALE_VOICE_REGEX.test(v.name)
    ) ||
    voices.find(
      (v) => v.lang.startsWith("en") && !MALE_VOICE_REGEX.test(v.name)
    ) ||
    voices.find((v) => v.lang.startsWith("en")) ||
    voices[0]
  );
}

function Step2Interview({ interviewData, onFinish }) {
  const { interviewId, questions = [], userName = "Candidate" } =
    interviewData || {};

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [isAIPlaying, setIsAIPlaying] = useState(false);
  const [isMicOn, setIsMicOn] = useState(false);
  const [micStatus, setMicStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isIntroPhase, setIsIntroPhase] = useState(true);
  const [voicesLoaded, setVoicesLoaded] = useState(false);
  const [timeLeft, setTimeLeft] = useState(questions[0]?.timeLimit || 60);
  const [error, setError] = useState("");

  const videoRef = useRef(null);
  const recognitionRef = useRef(null);
  const shouldListenRef = useRef(false);
  const sessionBaseRef = useRef("");
  const isSubmittingRef = useRef(false);
  const answerRef = useRef("");
  const selectedVoiceRef = useRef(null);
  const hasPlayedIntroRef = useRef(false);
  const subtitleTimerRef = useRef(null);
  const startMicRef = useRef(null);

  const currentQuestion = questions[currentIndex];

  useEffect(() => {
    answerRef.current = answer;
  }, [answer]);

  // 1. Wait for and select a female English voice before speaking
  useEffect(() => {
    let fallbackTimer = null;

    const loadVoices = () => {
      const voices = window.speechSynthesis?.getVoices() || [];
      if (voices.length === 0) return false;

      selectedVoiceRef.current = pickFemaleVoice(voices);
      setVoicesLoaded(true);
      return true;
    };

    const loaded = loadVoices();
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    if (!loaded) {
      fallbackTimer = setTimeout(() => {
        loadVoices();
        setVoicesLoaded(true);
      }, 600);
    }

    return () => {
      if (fallbackTimer) clearTimeout(fallbackTimer);
      if (window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null;
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Control AI avatar video playback when AI speaks
  useEffect(() => {
    if (!videoRef.current) return;
    if (isAIPlaying) {
      videoRef.current.play()?.catch(() => {});
    } else {
      videoRef.current.pause();
    }
  }, [isAIPlaying]);

  const stopMic = useCallback(() => {
    shouldListenRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {
        // Ignore abort errors if recognition already stopped
      }
      recognitionRef.current = null;
    }
    setIsMicOn(false);
    setMicStatus("");
  }, []);

  const startMic = useCallback(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMicStatus(
        "Voice typing is not supported in this browser. Please use Chrome or Edge, or type your answer."
      );
      setIsMicOn(false);
      return;
    }

    // Do not start a duplicate session if one is already active
    if (recognitionRef.current) {
      return;
    }

    shouldListenRef.current = true;
    sessionBaseRef.current = answerRef.current;

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsMicOn(true);
      setMicStatus("Listening... speak your answer now.");
    };

    recognition.onresult = (event) => {
      let sessionTranscript = "";
      for (let i = 0; i < event.results.length; i++) {
        sessionTranscript += event.results[i][0].transcript;
      }

      const base = sessionBaseRef.current;
      const needsSpace =
        base &&
        sessionTranscript &&
        !/\s$/.test(base) &&
        !/^\s/.test(sessionTranscript);

      const updated = `${base}${needsSpace ? " " : ""}${sessionTranscript}`;
      answerRef.current = updated;
      setAnswer(updated);
    };

    recognition.onerror = (event) => {
      if (
        event.error === "not-allowed" ||
        event.error === "service-not-allowed"
      ) {
        shouldListenRef.current = false;
        recognitionRef.current = null;
        setIsMicOn(false);
        setMicStatus(
          "Microphone access blocked. Allow mic permission in browser settings or type your answer."
        );
      } else if (event.error === "audio-capture") {
        shouldListenRef.current = false;
        recognitionRef.current = null;
        setIsMicOn(false);
        setMicStatus("No microphone detected. Please connect a mic or type.");
      } else if (event.error === "network") {
        shouldListenRef.current = false;
        recognitionRef.current = null;
        setIsMicOn(false);
        setMicStatus(
          "Speech service network error (try Chrome/Edge or type your answer)."
        );
      }
    };

    recognition.onend = () => {
      recognitionRef.current = null;
      if (shouldListenRef.current) {
        sessionBaseRef.current = answerRef.current;
        setTimeout(() => {
          if (shouldListenRef.current) {
            startMicRef.current?.();
          }
        }, 200);
      } else {
        setIsMicOn(false);
      }
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
      setIsMicOn(true);
      setMicStatus("Listening... speak your answer now.");
    } catch {
      recognitionRef.current = null;
      shouldListenRef.current = false;
      setIsMicOn(false);
    }
  }, []);

  useEffect(() => {
    startMicRef.current = startMic;
  }, [startMic]);

  const clearSubtitleTimer = useCallback(() => {
    if (subtitleTimerRef.current) {
      clearInterval(subtitleTimerRef.current);
      subtitleTimerRef.current = null;
    }
  }, []);

  const speakText = useCallback(
    (text) => {
      return new Promise((resolve) => {
        clearSubtitleTimer();

        if (!window.speechSynthesis || !text) {
          setSubtitle(text || "");
          resolve();
          return;
        }

        window.speechSynthesis.cancel();

        const voices = window.speechSynthesis.getVoices() || [];
        if (!selectedVoiceRef.current && voices.length > 0) {
          selectedVoiceRef.current = pickFemaleVoice(voices);
        }

        const utterance = new SpeechSynthesisUtterance(text);
        if (selectedVoiceRef.current) {
          utterance.voice = selectedVoiceRef.current;
        }
        utterance.rate = 0.95;
        utterance.pitch = 1.08;

        const words = text.trim().split(/\s+/);
        let wordIndex = 0;
        let boundaryFired = false;
        let settled = false;

        setSubtitle("");
        setIsAIPlaying(true);

        let fallbackDelay = null;
        let safetyTimeout = null;

        const finishSpeech = () => {
          if (settled) return;
          settled = true;
          if (fallbackDelay) clearTimeout(fallbackDelay);
          if (safetyTimeout) clearTimeout(safetyTimeout);
          clearSubtitleTimer();
          setSubtitle(text);
          setIsAIPlaying(false);
          resolve();
        };

        // Reveal words progressively via speech boundary events
        utterance.onboundary = (event) => {
          if (typeof event.charIndex !== "number") return;
          boundaryFired = true;
          clearSubtitleTimer();

          const rest = text.slice(event.charIndex);
          const match = rest.match(/^\S+/);
          const endIndex = match
            ? event.charIndex + match[0].length
            : event.charIndex;
          setSubtitle(text.slice(0, endIndex));
        };

        utterance.onend = finishSpeech;
        utterance.onerror = finishSpeech;

        // Fallback progressive word reveal for voices that do not emit onboundary
        fallbackDelay = setTimeout(() => {
          if (boundaryFired || settled) return;
          subtitleTimerRef.current = setInterval(() => {
            wordIndex += 1;
            if (wordIndex >= words.length) {
              setSubtitle(text);
              clearSubtitleTimer();
              return;
            }
            setSubtitle(words.slice(0, wordIndex).join(" "));
          }, 280);
        }, 300);

        // Safety timeout in case the browser drops utterance.onend
        safetyTimeout = setTimeout(
          finishSpeech,
          Math.max(5000, words.length * 700)
        );

        setTimeout(() => {
          if (!settled) {
            window.speechSynthesis.speak(utterance);
          }
        }, 50);
      });
    },
    [clearSubtitleTimer]
  );

  // 2. Intro Speak -> Question Speak -> Mic ON
  useEffect(() => {
    if (!voicesLoaded) return;

    let cancelled = false;
    const questionToAsk = questions[currentIndex];

    const runIntroAndQuestion = async () => {
      if (!questionToAsk?.question) return;

      setTimeLeft(questionToAsk.timeLimit || 60);

      if (!hasPlayedIntroRef.current) {
        await speakText(
          `Hello ${userName}, welcome to your AI interview. Let's start with your first question.`
        );
        if (cancelled) return;
        hasPlayedIntroRef.current = true;
        setIsIntroPhase(false);
      }

      await speakText(questionToAsk.question);
      if (cancelled) return;

      startMic();
    };

    runIntroAndQuestion();

    return () => {
      cancelled = true;
      clearSubtitleTimer();
      window.speechSynthesis?.cancel();
      stopMic();
    };
  }, [
    voicesLoaded,
    currentIndex,
    questions,
    userName,
    speakText,
    startMic,
    stopMic,
    clearSubtitleTimer,
  ]);

  const handleSubmitAnswer = useCallback(async () => {
    if (isSubmittingRef.current || feedback || !currentQuestion) return;

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setError("");
    stopMic();
    clearSubtitleTimer();
    window.speechSynthesis?.cancel();

    const totalLimit = currentQuestion.timeLimit || 60;
    const timeTaken = Math.max(0, totalLimit - timeLeft);

    try {
      const result = await axios.post(
        `${serverUrl}/api/interview/submit-answer`,
        {
          interviewId,
          questionIndex: currentIndex,
          answer: answerRef.current.trim(),
          timeTaken,
        },
        { withCredentials: true }
      );

      const feedbackText = result.data.feedback || "Answer recorded.";
      setFeedback(feedbackText);
      await speakText(feedbackText);
    } catch (err) {
      console.error("Submit answer error:", err);
      setError(
        err.response?.data?.message || "Failed to submit answer. Please retry."
      );
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }, [
    clearSubtitleTimer,
    currentIndex,
    currentQuestion,
    feedback,
    interviewId,
    speakText,
    stopMic,
    timeLeft,
  ]);

  // 3. Countdown timer when AI is not speaking and answer not yet submitted
  useEffect(() => {
    if (isIntroPhase || isAIPlaying || feedback || isSubmitting) return;

    if (timeLeft <= 0) {
      handleSubmitAnswer();
      return;
    }

    const timerId = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, [
    feedback,
    handleSubmitAnswer,
    isAIPlaying,
    isIntroPhase,
    isSubmitting,
    timeLeft,
  ]);

  const handleNextOrFinish = async () => {
    clearSubtitleTimer();
    window.speechSynthesis?.cancel();
    stopMic();

    if (currentIndex + 1 < questions.length) {
      sessionBaseRef.current = "";
      answerRef.current = "";
      setAnswer("");
      setFeedback("");
      setSubtitle("");
      setError("");
      setCurrentIndex((prev) => prev + 1);
      return;
    }

    try {
      setIsSubmitting(true);
      const result = await axios.post(
        `${serverUrl}/api/interview/finish`,
        { interviewId },
        { withCredentials: true }
      );
      onFinish(result.data);
    } catch (err) {
      console.error("Finish interview error:", err);
      setError(
        err.response?.data?.message || "Failed to finish interview."
      );
      setIsSubmitting(false);
    }
  };

  const toggleMic = () => {
    if (feedback || isSubmitting) return;

    if (isAIPlaying) {
      clearSubtitleTimer();
      window.speechSynthesis?.cancel();
      setIsAIPlaying(false);
      setIsIntroPhase(false);
      hasPlayedIntroRef.current = true;
    }

    if (isMicOn) {
      stopMic();
    } else {
      startMic();
    }
  };

  const handleAnswerChange = (e) => {
    const value = e.target.value;
    answerRef.current = value;
    sessionBaseRef.current = value;
    setAnswer(value);
  };

  const getStatusText = () => {
    if (isSubmitting) return "Evaluating...";
    if (isAIPlaying) return "AI Speaking";
    if (feedback) return "Feedback Ready";
    if (isMicOn) return "Listening...";
    return "Your Turn";
  };

  const isLastQuestion = currentIndex + 1 >= questions.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl border border-gray-200 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: AI Video + Live Subtitles + Status & Timer */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="rounded-2xl overflow-hidden border border-gray-200 bg-gray-100 aspect-video lg:aspect-[4/3]">
            <video
              ref={videoRef}
              src={femaleVideo}
              muted
              loop
              playsInline
              className="w-full h-full object-cover"
            />
          </div>

          {/* Live AI Speech Subtitles */}
          {subtitle && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3 text-xs sm:text-sm text-gray-800 leading-relaxed shadow-xs">
              <span className="font-semibold text-emerald-700 mr-1.5">
                AI:
              </span>
              <span>{subtitle}</span>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-gray-500 font-medium">
                Interview Status
              </span>
              <span className="text-emerald-600 font-semibold">
                {getStatusText()}
              </span>
            </div>

            <Timer
              timeLeft={timeLeft}
              totalTime={currentQuestion?.timeLimit || 60}
            />

            <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs text-gray-500">
              <div>
                <span className="text-base font-semibold text-emerald-600 mr-1">
                  {currentIndex + 1}
                </span>
                Current Questions
              </div>
              <div>
                <span className="text-base font-semibold text-gray-900 mr-1">
                  {questions.length}
                </span>
                Total Questions
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Question, Answer Input, Feedback & Controls */}
        <div className="lg:col-span-8 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-emerald-600 mb-4">
              AI Smart Interview
            </h2>

            {/* Question Card */}
            <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 sm:p-5 mb-4">
              <p className="text-xs text-gray-400 mb-1">
                Question {currentIndex + 1} of {questions.length}
              </p>
              <p className="text-sm sm:text-base font-medium text-gray-900 leading-relaxed">
                {currentQuestion?.question || "Loading question..."}
              </p>
            </div>

            {/* Answer Box */}
            <textarea
              rows={7}
              value={answer}
              onChange={handleAnswerChange}
              disabled={Boolean(feedback) || isSubmitting}
              placeholder="Speak or type your answer here..."
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-800 resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-75"
            />

            {micStatus && !feedback && (
              <p
                className={`mt-2 text-xs ${
                  isMicOn ? "text-emerald-600 font-medium" : "text-amber-600"
                }`}
              >
                {micStatus}
              </p>
            )}

            {/* Feedback Box (Only feedback text, score is shown later on Step 3) */}
            {feedback && (
              <div className="mt-4 bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
                <p className="text-xs font-semibold text-emerald-700 mb-1">
                  AI Feedback
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {feedback}
                </p>
              </div>
            )}

            {error && (
              <p className="mt-3 text-xs text-red-500 text-center">{error}</p>
            )}
          </div>

          {/* Bottom Controls */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={toggleMic}
              disabled={Boolean(feedback) || isSubmitting}
              aria-label={isMicOn ? "Turn microphone off" : "Turn microphone on"}
              className={`w-11 h-11 rounded-full flex items-center justify-center text-white shrink-0 transition cursor-pointer disabled:opacity-50 ${
                isMicOn ? "bg-red-500 animate-pulse" : "bg-black hover:opacity-90"
              }`}
            >
              {isMicOn ? <FaMicrophoneSlash size={16} /> : <FaMicrophone size={16} />}
            </button>

            {!feedback ? (
              <button
                type="button"
                onClick={handleSubmitAnswer}
                disabled={isSubmitting || isAIPlaying}
                className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition shadow-sm cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? "Submitting..." : "Submit Answer"}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNextOrFinish}
                disabled={isSubmitting}
                className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <span>
                  {isSubmitting
                    ? "Finishing..."
                    : isLastQuestion
                    ? "Finish Interview"
                    : "Next Question"}
                </span>
                <BsArrowRight size={18} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Step2Interview;

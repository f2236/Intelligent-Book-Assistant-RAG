const EMOTION_LEXICON = {
  anxiety: ["anxious", "worry", "worried", "nervous", "panic", "uncertain", "afraid", "scared", "pressure"],
  overwhelm: ["overwhelmed", "too much", "swamped", "buried", "can't cope", "cannot cope", "behind", "deadline"],
  fatigue: ["tired", "exhausted", "drained", "sleepy", "burnt out", "burnout", "no energy"],
  frustration: ["frustrated", "stuck", "annoyed", "angry", "difficult", "fail", "failed", "confused"],
  sadness: ["sad", "lonely", "down", "hopeless", "empty", "disappointed", "low"],
  confidence: ["confident", "proud", "prepared", "capable", "progress", "improved", "finished", "achieved"],
  calm: ["calm", "relaxed", "peaceful", "focused", "balanced", "okay", "grateful", "good", "happy"],
};

const POSITIVE = new Set(["good", "great", "happy", "calm", "proud", "confident", "prepared", "capable", "progress", "improved", "finished", "achieved", "relaxed", "peaceful", "grateful", "focused", "hopeful", "better", "enjoyed"]);
const NEGATIVE = new Set(["bad", "sad", "anxious", "worry", "worried", "nervous", "panic", "afraid", "scared", "overwhelmed", "swamped", "buried", "behind", "tired", "exhausted", "drained", "frustrated", "stuck", "annoyed", "angry", "difficult", "fail", "failed", "confused", "lonely", "hopeless", "empty", "disappointed", "low", "stress", "stressed"]);
const NEGATORS = new Set(["not", "never", "no", "dont", "don't", "didnt", "didn't", "cant", "can't", "cannot", "isnt", "isn't", "wasnt", "wasn't"]);
const INTENSIFIERS = new Map([["very", 1.5], ["really", 1.35], ["extremely", 1.8], ["so", 1.25], ["slightly", 0.65], ["a little", 0.7]]);

function hasPhrase(text, phrase) {
  return text.includes(phrase);
}

export function analyzeMoodText(input = "", factors = []) {
  const text = String(input).toLowerCase().replace(/[^\p{L}\p{N}' ]/gu, " ").replace(/\s+/g, " ").trim();
  const tokens = text.split(" ").filter(Boolean);
  const emotionScores = {};
  for (const [emotion, terms] of Object.entries(EMOTION_LEXICON)) {
    const hits = terms.filter((term) => hasPhrase(text, term));
    if (hits.length) emotionScores[emotion] = hits.length;
  }

  let sentiment = 0;
  const evidence = [];
  tokens.forEach((token, index) => {
    let value = POSITIVE.has(token) ? 1 : NEGATIVE.has(token) ? -1 : 0;
    if (!value) return;
    const window = tokens.slice(Math.max(0, index - 3), index);
    if (window.some((word) => NEGATORS.has(word))) value *= -1;
    const intensifier = window.slice(-2).reverse().find((word) => INTENSIFIERS.has(word));
    if (intensifier) value *= INTENSIFIERS.get(intensifier);
    sentiment += value;
    evidence.push({ term: token, signal: value > 0 ? "positive" : "negative" });
  });
  const factorText = factors.join(" ").toLowerCase();
  if (/deadline|exam|assignment|workload|financial/.test(factorText)) emotionScores.overwhelm = (emotionScores.overwhelm || 0) + 1;
  if (/sleep|energy/.test(factorText)) emotionScores.fatigue = (emotionScores.fatigue || 0) + 1;
  const emotionTotal = Object.values(emotionScores).reduce((sum, value) => sum + value, 0);
  const emotions = Object.entries(emotionScores).map(([label, count]) => ({ label, score: Number((count / Math.max(1, emotionTotal)).toFixed(2)) })).sort((a, b) => b.score - a.score).slice(0, 4);
  const normalized = Math.max(-1, Math.min(1, sentiment / Math.max(2, Math.sqrt(tokens.length || 1) * 1.3)));
  const sentimentLabel = normalized > 0.2 ? "positive" : normalized < -0.2 ? "strained" : "mixed / neutral";
  const topEmotion = emotions[0]?.label;
  const suggestion = topEmotion === "overwhelm" ? "Choose one small task and make its first step take less than five minutes." :
    topEmotion === "anxiety" ? "Write down the next action you can control, then take one slow exhale." :
      topEmotion === "fatigue" ? "Try a short screen-free recovery break before choosing your next study block." :
        topEmotion === "frustration" ? "Pause, then split the stuck point into one question you can answer." :
          topEmotion === "sadness" ? "Keep the next step gentle; consider checking in with someone you trust." :
            topEmotion === "confidence" ? "Capture what helped today so you can repeat it next time." :
              "Name one thing going well and one manageable next step.";
  const confidence = text.length < 8 ? "low" : evidence.length + emotions.length >= 3 ? "high" : "moderate";
  const emotionVector = Object.fromEntries(emotions.map(({ label, score }) => [label, score]));
  const featureVector = {
    tokenCount: tokens.length,
    negationCount: tokens.filter((token) => NEGATORS.has(token)).length,
    emotionVector,
    factorSignals: {
      workload: /deadline|exam|assignment|workload/.test(factorText) ? 1 : 0,
      recovery: /sleep|energy/.test(factorText) ? 1 : 0,
      social: /social|family|friend/.test(factorText) ? 1 : 0,
    },
  };
  return { version: "explainable-features-v2", sentiment: sentimentLabel, polarity: Number(normalized.toFixed(2)), confidence, emotions, evidence: evidence.slice(0, 6), factors: [...new Set(factors)].slice(0, 6), featureVector, suggestion };
}

export function summarizeMoodSemantics(entries = []) {
  const counts = new Map();
  for (const entry of entries) for (const emotion of entry.semanticAnalysis?.emotions || []) {
    counts.set(emotion.label, (counts.get(emotion.label) || 0) + 1);
  }
  return [...counts.entries()].map(([theme, days]) => ({ theme, days })).sort((a, b) => b.days - a.days).slice(0, 4);
}

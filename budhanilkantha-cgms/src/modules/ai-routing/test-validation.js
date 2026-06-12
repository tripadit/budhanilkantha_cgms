const { MANDATE_REGISTRY } = require('./constants/mandate-registry');

function scoreDepartment(text, mandate) {
  let score = 0;
  const matchedKeywords = [];
  const normalizedText = text.toLowerCase();

  mandate.keywords.forEach((kw) => {
    if (normalizedText.includes(kw.text.toLowerCase())) {
      score += kw.weight;
      matchedKeywords.push(kw.text);
    }
  });

  mandate.negativeKeywords.forEach((keyword) => {
    if (normalizedText.includes(keyword.toLowerCase())) {
      score -= 50;
    }
  });

  return {
    code: mandate.code,
    score: Math.max(0, Math.min(100, score)),
    matchedKeywords: Array.from(new Set(matchedKeywords)),
  };
}

function calculateScores(text) {
  const results = MANDATE_REGISTRY.map((mandate) => {
    return scoreDepartment(text, mandate);
  });

  results.sort((a, b) => b.score - a.score);

  const primary = results[0];
  const secondary = results[1] || null;

  return {
    input: text,
    primaryDepartment: primary.score > 0 ? primary.code : 'ADMIN',
    primaryScore: primary.score,
    secondaryDepartment: secondary && secondary.score > 0 ? secondary.code : null,
    secondaryScore: secondary ? secondary.score : 0,
    matchedKeywords: primary.matchedKeywords,
  };
}

const testCases = [
  "sadak ma thulo khadal cha",
  "सडकमा ठूलो खाल्डो छ",
  "janma darta sachyauna milena",
  "जन्म दर्ता सच्याउन मिलेन",
  "kukur le tokyo",
  "कुकुरले टोकेको"
];

testCases.forEach(text => {
  console.log(JSON.stringify(calculateScores(text), null, 2));
});

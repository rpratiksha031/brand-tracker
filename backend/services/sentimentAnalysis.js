const Sentiment = require("sentiment");

class SentimentAnalysisService {
  constructor() {
    this.analyzer = new Sentiment();
  }

  analyze(text) {
    const result = this.analyzer.analyze(text);

    // Determine sentiment label
    let label = "neutral";
    if (result.score > 2) {
      label = "positive";
    } else if (result.score < -2) {
      label = "negative";
    }

    return {
      score: result.score,
      comparative: result.comparative,
      label: label,
      words: {
        positive: result.positive,
        negative: result.negative,
      },
      tokens: result.tokens.length,
    };
  }

  // Enhanced analysis with custom keywords
  analyzeWithContext(text, brandName) {
    const baseAnalysis = this.analyze(text);

    // Check for crisis keywords
    const crisisKeywords = [
      "scandal",
      "boycott",
      "lawsuit",
      "investigation",
      "fraud",
      "breach",
    ];
    const hasCrisisKeyword = crisisKeywords.some((keyword) =>
      text.toLowerCase().includes(keyword)
    );

    if (hasCrisisKeyword) {
      baseAnalysis.score -= 5;
      baseAnalysis.label = "negative";
      baseAnalysis.crisis = true;
    }

    // Check for positive brand associations
    const positiveAssociations = [
      "love",
      "amazing",
      "excellent",
      "best",
      "recommend",
    ];
    const hasPositiveAssociation = positiveAssociations.some(
      (word) =>
        text.toLowerCase().includes(word) &&
        text.toLowerCase().includes(brandName.toLowerCase())
    );

    if (hasPositiveAssociation) {
      baseAnalysis.score += 3;
      if (baseAnalysis.score > 2) {
        baseAnalysis.label = "positive";
      }
    }

    return baseAnalysis;
  }
}

module.exports = new SentimentAnalysisService();

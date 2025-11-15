class TrendAnalysisService {
  /**
   * Calculate trend direction from time series data
   * @param {Array} timeSeriesData - Array of objects with { _id: date, count: number }
   * @returns {Object} { direction: 'rising|declining|stable', changePercent: number, analysis: string }
   */
  calculateTrendDirection(timeSeriesData) {
    if (!timeSeriesData || timeSeriesData.length < 2) {
      return {
        direction: "insufficient_data",
        changePercent: 0,
        analysis: "Not enough data to determine trend",
      };
    }

    // Split data into recent and older periods
    const midpoint = Math.floor(timeSeriesData.length / 2);
    const older = timeSeriesData.slice(0, midpoint);
    const recent = timeSeriesData.slice(midpoint);

    const olderAvg =
      older.reduce((sum, item) => sum + (item.count || 0), 0) / older.length;
    const recentAvg =
      recent.reduce((sum, item) => sum + (item.count || 0), 0) / recent.length;

    const changePercent =
      olderAvg === 0
        ? recentAvg > 0
          ? 100
          : 0
        : ((recentAvg - olderAvg) / olderAvg) * 100;

    let direction = "stable";
    if (changePercent > 20) direction = "rising";
    else if (changePercent < -20) direction = "declining";

    return {
      direction,
      changePercent: parseFloat(changePercent.toFixed(2)),
      analysis: this.getAnalysisText(direction, changePercent),
    };
  }

  /**
   * Get human-readable analysis text
   */
  getAnalysisText(direction, changePercent) {
    if (direction === "rising") {
      return `Mentions are rising sharply (+${Math.abs(changePercent).toFixed(
        1
      )}%). This could indicate increased brand awareness or a trending topic.`;
    }
    if (direction === "declining") {
      return `Mentions are declining (-${Math.abs(changePercent).toFixed(
        1
      )}%). Consider investigating recent changes in brand perception or market activity.`;
    }
    if (direction === "stable") {
      return `Mentions are stable (${
        changePercent > 0 ? "+" : ""
      }${changePercent.toFixed(1)}%). Consistent brand visibility maintained.`;
    }
    return "Insufficient data for analysis";
  }

  /**
   * Calculate sentiment trend over time
   * @param {Array} sentimentData - Array of { _id: label, count: number }
   * @returns {Object} Sentiment composition
   */
  calculateSentimentTrend(sentimentData) {
    if (!sentimentData || sentimentData.length === 0) {
      return {
        positive: 0,
        negative: 0,
        neutral: 0,
        sentimentScore: 0,
        healthScore: "unknown",
      };
    }

    const total = sentimentData.reduce(
      (sum, item) => sum + (item.count || 0),
      0
    );

    const sentiment = {
      positive: 0,
      negative: 0,
      neutral: 0,
    };

    sentimentData.forEach((item) => {
      if (item._id === "positive") sentiment.positive = item.count || 0;
      else if (item._id === "negative") sentiment.negative = item.count || 0;
      else sentiment.neutral = item.count || 0;
    });

    // Calculate weighted sentiment score (-1 to 1)
    const sentimentScore =
      total === 0 ? 0 : (sentiment.positive - sentiment.negative) / total;

    // Determine health score
    let healthScore = "neutral";
    if (sentimentScore > 0.3) healthScore = "excellent";
    else if (sentimentScore > 0.1) healthScore = "good";
    else if (sentimentScore > -0.1) healthScore = "neutral";
    else if (sentimentScore > -0.3) healthScore = "poor";
    else healthScore = "critical";

    return {
      positive: sentiment.positive,
      negative: sentiment.negative,
      neutral: sentiment.neutral,
      total,
      percentages: {
        positive:
          total === 0
            ? 0
            : parseFloat(((sentiment.positive / total) * 100).toFixed(2)),
        negative:
          total === 0
            ? 0
            : parseFloat(((sentiment.negative / total) * 100).toFixed(2)),
        neutral:
          total === 0
            ? 0
            : parseFloat(((sentiment.neutral / total) * 100).toFixed(2)),
      },
      sentimentScore: parseFloat(sentimentScore.toFixed(3)),
      healthScore,
    };
  }

  /**
   * Identify anomalies in mention volume
   */
  detectAnomalies(timeSeriesData, threshold = 2) {
    if (!timeSeriesData || timeSeriesData.length < 3) return [];

    const counts = timeSeriesData.map((item) => item.count || 0);
    const mean = counts.reduce((a, b) => a + b, 0) / counts.length;
    const variance =
      counts.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) /
      counts.length;
    const stdDev = Math.sqrt(variance);

    const anomalies = [];
    timeSeriesData.forEach((item, idx) => {
      const zScore = (item.count - mean) / stdDev;
      if (Math.abs(zScore) > threshold) {
        anomalies.push({
          date: item._id,
          count: item.count,
          zScore: parseFloat(zScore.toFixed(2)),
          type: zScore > 0 ? "spike" : "dip",
        });
      }
    });

    return anomalies;
  }
}

module.exports = new TrendAnalysisService();

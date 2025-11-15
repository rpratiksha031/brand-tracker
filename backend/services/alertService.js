const Mention = require("../models/Mention");
const Alert = require("../models/Alert");
const Brand = require("../models/Brand");

async function detectSpike(brandId, source) {
  try {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);

    // Count mentions in last hour
    const recentCount = await Mention.countDocuments({
      brandId,
      source,
      timestamp: { $gte: oneHourAgo },
    });

    // Count mentions in previous hour
    const previousCount = await Mention.countDocuments({
      brandId,
      source,
      timestamp: { $gte: twoHoursAgo, $lt: oneHourAgo },
    });

    // Detect spike (200% increase)
    if (previousCount > 0 && recentCount > previousCount * 2) {
      return true;
    }

    return false;
  } catch (error) {
    console.error("Spike detection error:", error);
    return false;
  }
}

async function checkAlertConditions(mention) {
  try {
    const brand = await Brand.findById(mention.brandId);
    if (!brand) return;

    // Check for sentiment drop
    if (mention.sentiment.score < brand.alertThresholds.sentimentDrop) {
      await createAlert({
        brandId: mention.brandId,
        type: "sentiment_drop",
        severity: "high",
        message: `Negative mention detected with sentiment score ${mention.sentiment.score}`,
        mentions: [mention._id],
        metadata: {
          sentimentChange: mention.sentiment.score,
        },
      });
    }

    // Check for volume spike
    if (mention.isSpike) {
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const recentMentions = await Mention.find({
        brandId: mention.brandId,
        timestamp: { $gte: oneHourAgo },
      }).limit(10);

      await createAlert({
        brandId: mention.brandId,
        type: "spike",
        severity: "medium",
        message: `Conversation spike detected on ${mention.source}`,
        mentions: recentMentions.map((m) => m._id),
        metadata: {
          sources: [mention.source],
          currentVolume: recentMentions.length,
        },
      });
    }

    // Check for high reach
    if (mention.reach > 10000) {
      await createAlert({
        brandId: mention.brandId,
        type: "high_reach",
        severity: "medium",
        message: `High-reach mention detected (${mention.reach.toLocaleString()} reach)`,
        mentions: [mention._id],
        metadata: {
          sources: [mention.source],
        },
      });
    }
  } catch (error) {
    console.error("Alert check error:", error);
  }
}

async function createAlert(alertData) {
  try {
    const alert = new Alert(alertData);
    await alert.save();

    // Emit real-time alert
    if (global.io) {
      global.io.emit("newAlert", alert);
    }

    return alert;
  } catch (error) {
    console.error("Alert creation error:", error);
  }
}

module.exports = { detectSpike, checkAlertConditions, createAlert };

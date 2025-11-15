const Alert = require("../models/Alert");
const Mention = require("../models/Mention");
const Brand = require("../models/Brand");

exports.getAlerts = async (req, res) => {
  try {
    const { brandId, type, severity, isRead, page = 1, limit = 20 } = req.query;

    // Get user's brands
    const userBrands = await Brand.find({ userId: req.user._id });
    const userBrandIds = userBrands.map((b) => b._id);

    const query = {
      brandId: { $in: userBrandIds },
    };
    if (brandId) query.brandId = brandId;
    if (type) query.type = type;
    if (severity) query.severity = severity;
    if (isRead !== undefined) query.isRead = isRead === "true";

    const alerts = await Alert.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate("brandId", "name");

    const total = await Alert.countDocuments(query);

    res.json({
      success: true,
      alerts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );

    if (!alert) {
      return res.status(404).json({ success: false, error: "Alert not found" });
    }

    res.json({ success: true, alert });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.resolveAlert = async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      { isResolved: true },
      { new: true }
    );

    if (!alert) {
      return res.status(404).json({ success: false, error: "Alert not found" });
    }

    res.json({ success: true, alert });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Alert detection service
exports.checkForAlerts = async (brandId) => {
  try {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

    // Check for mention spike
    const recentMentions = await Mention.countDocuments({
      brandId,
      publishedAt: { $gte: oneHourAgo },
    });

    const previousHourStart = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const previousMentions = await Mention.countDocuments({
      brandId,
      publishedAt: { $gte: previousHourStart, $lt: oneHourAgo },
    });

    if (recentMentions > previousMentions * 2 && recentMentions > 10) {
      await new Alert({
        brandId,
        type: "spike",
        severity: "high",
        title: "Unusual spike in mentions detected",
        message: `Mentions increased from ${previousMentions} to ${recentMentions} in the last hour`,
        data: { recentMentions, previousMentions },
      }).save();
    }

    // Check for negative sentiment surge
    const negativeMentions = await Mention.countDocuments({
      brandId,
      "sentiment.label": "negative",
      publishedAt: { $gte: oneHourAgo },
    });

    if (negativeMentions > 5) {
      await new Alert({
        brandId,
        type: "negative_sentiment",
        severity: "critical",
        title: "High negative sentiment detected",
        message: `${negativeMentions} negative mentions in the last hour`,
        data: { negativeMentions },
      }).save();
    }
  } catch (error) {
    console.error("Error checking for alerts:", error);
  }
};

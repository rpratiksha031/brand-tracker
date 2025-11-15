const mongoose = require("mongoose");
const Mention = require("../models/Mention");
const Brand = require("../models/Brand");
const sentimentAnalysis = require("../services/sentimentAnalysis");
const topicExtraction = require("../services/topicExtraction");
const dataGenerator = require("../services/dataGenerator");

exports.getMentions = async (req, res) => {
  try {
    const {
      brandId,
      platform,
      sentiment,
      startDate,
      endDate,
      page = 1,
      limit = 20,
    } = req.query;

    const query = {};

    if (brandId) query.brandId = brandId;
    if (platform) query.platform = platform;
    if (sentiment) query["sentiment.label"] = sentiment;

    if (startDate || endDate) {
      query.publishedAt = {};
      if (startDate) query.publishedAt.$gte = new Date(startDate);
      if (endDate) query.publishedAt.$lte = new Date(endDate);
    }

    const mentions = await Mention.find(query)
      .sort({ publishedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate("brandId", "name");

    const total = await Mention.countDocuments(query);

    res.json({
      success: true,
      mentions,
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

exports.createMention = async (req, res) => {
  try {
    const { brandId, content, platform, author, url, publishedAt } = req.body;

    // Analyze sentiment
    const sentiment = sentimentAnalysis.analyze(content);

    // Extract topics
    const topics = topicExtraction.extractTopics(content);

    const mention = new Mention({
      brandId,
      platform,
      content,
      author,
      url,
      sentiment,
      topics,
      publishedAt: publishedAt || new Date(),
    });

    await mention.save();

    res.status(201).json({ success: true, mention });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.generateMentions = async (req, res) => {
  try {
    const { brandId, count = 10 } = req.body;

    const brand = await Brand.findById(brandId);
    if (!brand) {
      return res.status(404).json({ success: false, error: "Brand not found" });
    }

    const generatedData = dataGenerator.generateBulkMentions(brand.name, count);
    const mentions = [];

    for (const data of generatedData) {
      const sentiment = sentimentAnalysis.analyze(data.content);
      const topics = topicExtraction.extractTopics(data.content);

      const mention = new Mention({
        brandId,
        ...data,
        sentiment,
        topics,
      });

      await mention.save();
      mentions.push(mention);
    }

    res.json({ success: true, mentions, count: mentions.length });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.getAnalytics = async (req, res) => {
  try {
    const { brandId, days = 7 } = req.query;
    const trendAnalysis = require("../services/trendAnalysis");

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Sentiment distribution
    const sentimentData = await Mention.aggregate([
      {
        $match: {
          brandId: new mongoose.Types.ObjectId(brandId),
          publishedAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: "$sentiment.label",
          count: { $sum: 1 },
        },
      },
    ]);

    // Platform distribution
    const platformData = await Mention.aggregate([
      {
        $match: {
          brandId: new mongoose.Types.ObjectId(brandId),
          publishedAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: "$platform",
          count: { $sum: 1 },
        },
      },
    ]);

    // Time series data
    const timeSeriesData = await Mention.aggregate([
      {
        $match: {
          brandId: new mongoose.Types.ObjectId(brandId),
          publishedAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$publishedAt" },
          },
          count: { $sum: 1 },
          avgSentiment: { $avg: "$sentiment.score" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Top topics
    const topicsData = await Mention.aggregate([
      {
        $match: {
          brandId: new mongoose.Types.ObjectId(brandId),
          publishedAt: { $gte: startDate },
        },
      },
      { $unwind: "$topics" },
      {
        $group: {
          _id: "$topics",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    // Calculate trends and analysis
    const trendData = trendAnalysis.calculateTrendDirection(timeSeriesData);
    const sentimentTrend = trendAnalysis.calculateSentimentTrend(sentimentData);
    const anomalies = trendAnalysis.detectAnomalies(timeSeriesData);

    res.json({
      success: true,
      analytics: {
        sentiment: sentimentData,
        platforms: platformData,
        timeSeries: timeSeriesData,
        topTopics: topicsData,
        trend: trendData,
        sentimentAnalysis: sentimentTrend,
        anomalies: anomalies,
      },
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

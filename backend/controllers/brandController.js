const Brand = require("../models/Brand");
const Mention = require("../models/Mention");
const Alert = require("../models/Alert");
const dataGenerator = require("../services/dataGenerator");
const sentimentAnalysis = require("../services/sentimentAnalysis");
const topicExtraction = require("../services/topicExtraction");

exports.createBrand = async (req, res) => {
  try {
    const { name, keywords, competitors } = req.body;
    const brand = new Brand({
      name,
      keywords,
      competitors,
      userId: req.user._id,
    });

    await brand.save();
    res.status(201).json({ success: true, brand });
  } catch (error) {
    // Handle duplicate key (unique name) error from MongoDB
    if (error && error.code === 11000) {
      return res
        .status(409)
        .json({ success: false, error: "Brand name already exists" });
    }

    // Mongoose validation errors
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res
        .status(400)
        .json({ success: false, error: messages.join(", ") });
    }

    res.status(400).json({ success: false, error: error.message });
  }
};

exports.getBrands = async (req, res) => {
  try {
    const brands = await Brand.find({ userId: req.user._id });
    res.json({ success: true, brands });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.getBrandById = async (req, res) => {
  try {
    const brand = await Brand.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!brand) {
      return res.status(404).json({ success: false, error: "Brand not found" });
    }

    res.json({ success: true, brand });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.updateBrand = async (req, res) => {
  try {
    const brand = await Brand.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!brand) {
      return res.status(404).json({ success: false, error: "Brand not found" });
    }

    res.json({ success: true, brand });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.deleteBrand = async (req, res) => {
  try {
    const brand = await Brand.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!brand) {
      return res.status(404).json({ success: false, error: "Brand not found" });
    }

    // Delete associated mentions and alerts
    await Mention.deleteMany({ brandId: req.params.id });
    await Alert.deleteMany({ brandId: req.params.id });

    res.json({ success: true, message: "Brand deleted successfully" });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Create brand (if needed) and optionally generate sample mentions to start tracking
exports.trackBrand = async (req, res) => {
  try {
    const {
      name,
      keywords = [],
      competitors = [],
      generate = false,
      count = 30,
    } = req.body;

    if (!name || !name.trim()) {
      return res
        .status(400)
        .json({ success: false, error: "Brand name is required" });
    }

    // Normalize name for lookup (Brand schema lowercases on save)
    const normalized = name.trim().toLowerCase();

    let brand = await Brand.findOne({ name: normalized, userId: req.user._id });
    if (!brand) {
      brand = new Brand({
        name: normalized,
        keywords,
        competitors,
        userId: req.user._id,
      });
      await brand.save();
    }

    const createdMentions = [];
    if (generate) {
      const generated = dataGenerator.generateBulkMentions(
        brand.name,
        parseInt(count, 10) || 30
      );
      for (const item of generated) {
        const sentiment = sentimentAnalysis.analyze(item.content);
        const topics = topicExtraction.extractTopics(item.content);

        const mention = new Mention({
          brandId: brand._id,
          platform: item.platform,
          content: item.content,
          author: item.author || {},
          url: item.url,
          sentiment,
          topics,
          engagement: item.engagement || {},
          reach: item.reach || 0,
          publishedAt: item.publishedAt || new Date(),
        });

        await mention.save();
        createdMentions.push(mention);
      }
    }

    res.json({
      success: true,
      brand,
      mentionsCreated: createdMentions.length,
      mentions: createdMentions,
    });
  } catch (error) {
    // Duplicate handling and validation handled elsewhere; return generic error
    res.status(400).json({ success: false, error: error.message });
  }
};

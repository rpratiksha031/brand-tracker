const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");

const brandController = require("../controllers/brandController");
const mentionController = require("../controllers/mentionController");
const alertController = require("../controllers/alertController");

// Brand routes
router.post("/brands", auth, brandController.createBrand);
router.post("/brands/track", auth, brandController.trackBrand);
router.get("/brands", auth, brandController.getBrands);
router.get("/brands/:id", auth, brandController.getBrandById);
router.put("/brands/:id", auth, brandController.updateBrand);
router.delete("/brands/:id", auth, brandController.deleteBrand);

// Mention routes
router.get("/mentions", auth, mentionController.getMentions);
router.post("/mentions", auth, mentionController.createMention);
router.post("/mentions/generate", auth, mentionController.generateMentions);
router.get("/mentions/analytics", auth, mentionController.getAnalytics);

// Alert routes
router.get("/alerts", auth, alertController.getAlerts);
router.patch("/alerts/:id/read", auth, alertController.markAsRead);
router.patch("/alerts/:id/resolve", auth, alertController.resolveAlert);

// Demo data generation
router.post("/demo/generate-data", auth, async (req, res) => {
  try {
    const Brand = require("../models/Brand");
    const Mention = require("../models/Mention");
    const Alert = require("../models/Alert");
    const dataGenerator = require("../services/dataGenerator");
    const sentimentAnalysis = require("../services/sentimentAnalysis");
    const topicExtraction = require("../services/topicExtraction");

    // Create sample brands if they don't exist
    const sampleBrands = [
      {
        name: "TechCorp",
        keywords: ["tech", "innovation"],
        competitors: ["Apple", "Microsoft"],
      },
      {
        name: "EcoGreen",
        keywords: ["sustainability", "green"],
        competitors: ["BioLife"],
      },
      {
        name: "CloudSync",
        keywords: ["cloud", "sync"],
        competitors: ["Dropbox"],
      },
    ];

    const createdBrands = [];
    for (const brandData of sampleBrands) {
      let brand = await Brand.findOne({
        name: brandData.name,
        userId: req.user._id,
      });
      if (!brand) {
        brand = new Brand({ ...brandData, userId: req.user._id });
        await brand.save();
      }
      createdBrands.push(brand);
    }

    // Generate mentions for each brand
    let totalMentionsGenerated = 0;
    for (const brand of createdBrands) {
      const generatedData = dataGenerator.generateBulkMentions(brand.name, 30);

      for (const data of generatedData) {
        const sentiment = sentimentAnalysis.analyze(data.content);
        const topics = topicExtraction.extractTopics(data.content);

        const mention = new Mention({
          brandId: brand._id,
          ...data,
          sentiment,
          topics,
        });
        await mention.save();
        totalMentionsGenerated++;
      }
    }

    // Generate some sample alerts
    const alertMessages = [
      {
        type: "spike",
        severity: "high",
        title: "Mention Spike Detected",
        message: "Unusual increase in brand mentions",
      },
      {
        type: "negative_sentiment",
        severity: "critical",
        title: "Negative Sentiment Alert",
        message: "High volume of negative mentions",
      },
      {
        type: "competitor_mention",
        severity: "medium",
        title: "Competitor Mention",
        message: "Competitor activity detected",
      },
    ];

    let totalAlertsGenerated = 0;
    for (const brand of createdBrands) {
      for (const alertData of alertMessages.slice(0, 2)) {
        const alert = new Alert({
          brandId: brand._id,
          ...alertData,
          isRead: false,
          isResolved: false,
        });
        await alert.save();
        totalAlertsGenerated++;
      }
    }

    res.json({
      success: true,
      message: "Demo data generated successfully",
      data: {
        brandsCreated: createdBrands.length,
        mentionsGenerated: totalMentionsGenerated,
        alertsGenerated: totalAlertsGenerated,
        brands: createdBrands.map((b) => ({ id: b._id, name: b.name })),
      },
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;

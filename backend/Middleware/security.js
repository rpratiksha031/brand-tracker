const rateLimit = require("express-rate-limit");
const Joi = require("joi");

// Rate limiting middleware
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Stricter limit for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // limit each IP to 5 requests per windowMs
  message: "Too many login attempts, please try again after 15 minutes",
  skipSuccessfulRequests: true,
});

// Validation schemas
const schemas = {
  mention: Joi.object({
    brandId: Joi.string().required().messages({
      "string.empty": "Brand ID is required",
    }),
    content: Joi.string().min(1).max(5000).required().messages({
      "string.min": "Content must not be empty",
      "string.max": "Content cannot exceed 5000 characters",
    }),
    platform: Joi.string()
      .valid(
        "twitter",
        "facebook",
        "instagram",
        "reddit",
        "news",
        "blog",
        "forum"
      )
      .required(),
    author: Joi.string().optional(),
    url: Joi.string().uri().optional(),
  }),

  brand: Joi.object({
    name: Joi.string().min(2).max(100).required().messages({
      "string.min": "Brand name must be at least 2 characters",
      "string.max": "Brand name cannot exceed 100 characters",
    }),
    keywords: Joi.array().items(Joi.string()).optional(),
    competitors: Joi.array().items(Joi.string()).optional(),
  }),

  auth: {
    register: Joi.object({
      name: Joi.string().min(2).max(100).required(),
      email: Joi.string().email().required().messages({
        "string.email": "Please provide a valid email address",
      }),
      password: Joi.string().min(6).required().messages({
        "string.min": "Password must be at least 6 characters",
      }),
    }),

    login: Joi.object({
      email: Joi.string().email().required(),
      password: Joi.string().required(),
    }),
  },
};

// Middleware for validation
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const messages = error.details.map((detail) => detail.message);
      return res.status(400).json({
        success: false,
        error: "Validation error",
        details: messages,
      });
    }

    req.validatedBody = value;
    next();
  };
};

module.exports = {
  limiter,
  authLimiter,
  validate,
  schemas,
};

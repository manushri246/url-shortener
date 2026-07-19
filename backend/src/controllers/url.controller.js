const { Url, Click } = require('../models');
const generateShortCode = require('../utils/generateShortCode');
const { Op, fn, col } = require('sequelize');

// 1. Create Short URL: POST /api/urls
exports.createShortUrl = async (req, res, next) => {
  try {
    const { originalUrl, customAlias, expiresAt } = req.body;
    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';

    let finalShortCode = '';

    if (customAlias) {
      // Check if customAlias is already used as shortCode or customAlias
      const existing = await Url.findOne({
        where: {
          [Op.or]: [
            { customAlias: customAlias },
            { shortCode: customAlias }
          ]
        }
      });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'Custom alias is already in use.',
          statusCode: 409
        });
      }
      finalShortCode = customAlias;
    } else {
      // Generate unique short code
      let isUnique = false;
      let attempts = 0;
      while (!isUnique && attempts < 5) {
        finalShortCode = generateShortCode();
        const existing = await Url.findOne({
          where: {
            [Op.or]: [
              { shortCode: finalShortCode },
              { customAlias: finalShortCode }
            ]
          }
        });
        if (!existing) {
          isUnique = true;
        }
        attempts++;
      }
      if (!isUnique) {
        return res.status(500).json({
          success: false,
          message: 'Failed to generate a unique short code. Please try again.',
          statusCode: 500
        });
      }
    }

    const url = await Url.create({
      originalUrl,
      shortCode: finalShortCode,
      customAlias: customAlias || null,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      isActive: true
    });

    const shortUrl = `${baseUrl}/${finalShortCode}`;

    res.status(201).json({
      success: true,
      message: 'URL shortened successfully.',
      data: {
        ...url.toJSON(),
        shortUrl
      }
    });
  } catch (error) {
    next(error);
  }
};

// 2. Public Redirect: GET /:shortCode
exports.redirectUrl = async (req, res, next) => {
  try {
    const { shortCode } = req.params;

    const url = await Url.findOne({
      where: {
        [Op.or]: [
          { shortCode: shortCode },
          { customAlias: shortCode }
        ]
      }
    });

    if (!url) {
      return res.status(404).json({
        success: false,
        message: 'Short URL not found.',
        statusCode: 404
      });
    }

    if (!url.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Short URL is inactive.',
        statusCode: 404
      });
    }

    if (url.expiresAt && new Date(url.expiresAt) < new Date()) {
      return res.status(410).json({
        success: false,
        message: 'Short URL has expired.',
        statusCode: 410
      });
    }

    // Increment click count & update access time
    url.clickCount += 1;
    url.lastAccessedAt = new Date();
    await url.save();

    // Log the click details
    const rawIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
    const ipAddress = rawIp.split(',')[0].trim();
    const userAgent = req.headers['user-agent'] || 'Unknown';
    const referrer = req.headers['referer'] || req.headers['referrer'] || 'Direct';

    await Click.create({
      urlId: url.id,
      ipAddress,
      userAgent,
      referrer
    });

    // 302 Redirect to original URL
    return res.redirect(302, url.originalUrl);
  } catch (error) {
    next(error);
  }
};

// 3. Get Metadata: GET /api/urls/:shortCode
exports.getUrlMetadata = async (req, res, next) => {
  try {
    const { shortCode } = req.params;
    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';

    const url = await Url.findOne({
      where: {
        [Op.or]: [
          { shortCode: shortCode },
          { customAlias: shortCode }
        ]
      }
    });

    if (!url) {
      return res.status(404).json({
        success: false,
        message: 'Short URL not found.',
        statusCode: 404
      });
    }

    if (!url.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Short URL is inactive.',
        statusCode: 404
      });
    }

    if (url.expiresAt && new Date(url.expiresAt) < new Date()) {
      return res.status(410).json({
        success: false,
        message: 'Short URL has expired.',
        statusCode: 410
      });
    }

    res.status(200).json({
      success: true,
      data: {
        ...url.toJSON(),
        shortUrl: `${baseUrl}/${url.shortCode}`
      }
    });
  } catch (error) {
    next(error);
  }
};

// 4. Update URL: PUT /api/urls/:shortCode
exports.updateUrl = async (req, res, next) => {
  try {
    const { shortCode } = req.params;
    const { originalUrl, customAlias, expiresAt, isActive } = req.body;
    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';

    const url = await Url.findOne({
      where: {
        [Op.or]: [
          { shortCode: shortCode },
          { customAlias: shortCode }
        ]
      }
    });

    if (!url) {
      return res.status(404).json({
        success: false,
        message: 'Short URL not found.',
        statusCode: 404
      });
    }

    // Check customAlias uniqueness if it is changing
    if (customAlias && customAlias !== url.customAlias && customAlias !== url.shortCode) {
      const existing = await Url.findOne({
        where: {
          [Op.or]: [
            { customAlias: customAlias },
            { shortCode: customAlias }
          ]
        }
      });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'Custom alias is already in use.',
          statusCode: 409
        });
      }
      url.customAlias = customAlias;
    } else if (customAlias === '') {
      url.customAlias = null;
    }

    if (originalUrl) url.originalUrl = originalUrl;
    if (expiresAt !== undefined) url.expiresAt = expiresAt ? new Date(expiresAt) : null;
    if (isActive !== undefined) url.isActive = isActive;

    await url.save();

    res.status(200).json({
      success: true,
      message: 'URL updated successfully.',
      data: {
        ...url.toJSON(),
        shortUrl: `${baseUrl}/${url.shortCode}`
      }
    });
  } catch (error) {
    next(error);
  }
};

// 5. Delete URL: DELETE /api/urls/:shortCode
exports.deleteUrl = async (req, res, next) => {
  try {
    const { shortCode } = req.params;
    const hardDelete = req.query.hard === 'true';

    const url = await Url.findOne({
      where: {
        [Op.or]: [
          { shortCode: shortCode },
          { customAlias: shortCode }
        ]
      }
    });

    if (!url) {
      return res.status(404).json({
        success: false,
        message: 'Short URL not found.',
        statusCode: 404
      });
    }

    if (hardDelete) {
      await url.destroy();
      return res.status(200).json({
        success: true,
        message: 'Short URL permanently deleted.'
      });
    } else {
      url.isActive = false;
      await url.save();
      return res.status(200).json({
        success: true,
        message: 'Short URL deactivated (soft-deleted).'
      });
    }
  } catch (error) {
    next(error);
  }
};

// 6. URL Stats: GET /api/urls/:shortCode/stats
exports.getUrlStats = async (req, res, next) => {
  try {
    const { shortCode } = req.params;

    const url = await Url.findOne({
      where: {
        [Op.or]: [
          { shortCode: shortCode },
          { customAlias: shortCode }
        ]
      }
    });

    if (!url) {
      return res.status(404).json({
        success: false,
        message: 'Short URL not found.',
        statusCode: 404
      });
    }

    // Get clicks breakdown by date
    const clicksByDay = await Click.findAll({
      where: { urlId: url.id },
      attributes: [
        [fn('DATE', col('clicked_at')), 'date'],
        [fn('COUNT', col('id')), 'count']
      ],
      group: [fn('DATE', col('clicked_at'))],
      order: [[fn('DATE', col('clicked_at')), 'ASC']],
      raw: true
    });

    // Get top referrers
    const topReferrers = await Click.findAll({
      where: { urlId: url.id },
      attributes: [
        ['referrer', 'referrer'],
        [fn('COUNT', col('id')), 'count']
      ],
      group: ['referrer'],
      order: [[fn('COUNT', col('id')), 'DESC']],
      limit: 5,
      raw: true
    });

    // Get top user agents
    const topUserAgents = await Click.findAll({
      where: { urlId: url.id },
      attributes: [
        ['user_agent', 'userAgent'],
        [fn('COUNT', col('id')), 'count']
      ],
      group: ['user_agent'],
      order: [[fn('COUNT', col('id')), 'DESC']],
      limit: 5,
      raw: true
    });

    res.status(200).json({
      success: true,
      data: {
        originalUrl: url.originalUrl,
        shortCode: url.shortCode,
        customAlias: url.customAlias,
        createdAt: url.createdAt,
        clickCount: url.clickCount,
        lastAccessedAt: url.lastAccessedAt,
        isActive: url.isActive,
        expiresAt: url.expiresAt,
        breakdown: {
          clicksByDay,
          topReferrers,
          topUserAgents
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// 7. Paginated URLs List: GET /api/urls
exports.listUrls = async (req, res, next) => {
  try {
    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    let { page, limit, sortBy, sortOrder } = req.query;

    page = parseInt(page) || 1;
    limit = parseInt(limit) || 10;
    sortBy = sortBy || 'created_at';
    sortOrder = sortOrder || 'DESC';

    // Map camelCase parameters to database table names for sorting stability
    const validSortFields = {
      id: 'id',
      originalUrl: 'original_url',
      shortCode: 'short_code',
      customAlias: 'custom_alias',
      clickCount: 'click_count',
      isActive: 'is_active',
      expiresAt: 'expires_at',
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    };

    const sortColumn = validSortFields[sortBy] || 'created_at';
    const offset = (page - 1) * limit;

    const { count, rows } = await Url.findAndCountAll({
      limit,
      offset,
      order: [[sortColumn, sortOrder]],
      distinct: true
    });

    const urlsWithFullLink = rows.map(u => {
      const jsonVal = u.toJSON();
      return {
        ...jsonVal,
        shortUrl: `${baseUrl}/${jsonVal.shortCode}`
      };
    });

    res.status(200).json({
      success: true,
      data: {
        urls: urlsWithFullLink,
        pagination: {
          totalCount: count,
          totalPages: Math.ceil(count / limit),
          page,
          limit
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

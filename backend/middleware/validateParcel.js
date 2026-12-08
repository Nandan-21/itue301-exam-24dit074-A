const validateParcel = (req, res, next) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};

  if (!originHubId || typeof originHubId !== 'string' || !originHubId.trim()) {
    return res.status(400).json({
      success: false,
      message: 'originHubId is required',
    });
  }

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity must be a non-empty string',
    });
  }

  const parsedWeight = Number(weightKg);
  if (
    weightKg === undefined ||
    weightKg === null ||
    weightKg === '' ||
    typeof weightKg === 'boolean' ||
    Number.isNaN(parsedWeight) ||
    !Number.isFinite(parsedWeight)
  ) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a valid number',
    });
  }

  if (parsedWeight < 0.1 || parsedWeight > 30) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be between 0.1 and 30 kg',
    });
  }

  const allowedServiceTypes = ['standard', 'express'];
  if (!serviceType || !allowedServiceTypes.includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: 'serviceType must be either "standard" or "express"',
    });
  }

  return next();
};

module.exports = validateParcel;

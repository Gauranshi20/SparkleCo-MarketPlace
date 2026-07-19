import Service from "../models/Service.js";
import Review from "../models/Review.js";
import fs from "fs";
import cloudinary from "../config/cloudinary.js";
import path from "path";

import User from "../models/User.js";

export const getAllServices = async (req, res) => {
  try {
    const {
      search,
      category,
      provider,
      location,
      minPrice,
      maxPrice,
      availability,
      minRating,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 12
    } = req.query;

    // Build query
    const query = {};

    // Search by title or provider name
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { providerName: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by category
    if (category) {
      query.category = { $regex: category, $options: 'i' };
    }

    // Filter by specific provider
    if (provider) {
      query.createdBy = provider;
    }

    // Filter by location
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    // Filter by price range
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    // Filter by availability (Working Day)
    if (availability) {
      query['availability.workingDays'] = availability;
    }

    // Filter by minimum rating
    if (minRating) {
      query.averageRating = { $gte: parseFloat(minRating) };
    }

    // Only show available services
    query.status = 'available';

    // Build sort object based on requested criteria
    const sort = {};
    if (sortBy === 'highestRated') {
      sort.averageRating = -1;
    } else if (sortBy === 'lowestPrice') {
      sort.price = 1;
    } else if (sortBy === 'highestPrice') {
      sort.price = -1;
    } else if (sortBy === 'mostPopular') {
      sort.totalReviews = -1;
    } else {
      // Newest or default
      sort.createdAt = -1;
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Execute queries
    const [services, total, allProviders] = await Promise.all([
      Service.find(query)
        .populate("createdBy", "name email userType averageRating totalReviews")
        .sort(sort)
        .skip(skip)
        .limit(limitNum),
      Service.countDocuments(query),
      User.find({ userType: 'service_provider' }).select('name').lean()
    ]);

    const totalPages = Math.ceil(total / limitNum);

    const categories = ['Cleaning', 'Plumbing', 'Electrical', 'Carpentry', 'Tutoring', 'Gardening'];

    res.render("services/index", {
      title: "All Services",
      services,
      user: req.user,
      userType: req.user.userType,
      userName: req.user.name,
      providers: allProviders,
      categories,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages,
        hasNext: pageNum < totalPages,
        hasPrev: pageNum > 1
      },
      filters: { search, category, provider, location, minPrice, maxPrice, availability, minRating, sortBy, sortOrder }
    });
  } catch (error) {
    console.error("Services list error:", error);
    res.redirect("/dashboard");
  }
};

export const showCreateForm = async (req, res) => {
  try {
    if (req.user.userType !== "service_provider") {
      return res.redirect("/dashboard");
    }

    res.render("services/create", {
      title: "Create Service",
      user: req.user,
      userType: req.user.userType,
      userName: req.user.name,
      error: null,
      formData: {},
    });
  } catch (error) {
    console.error("Create service form error:", error);
    res.redirect("/dashboard");
  }
};

export const createService = async (req, res) => {
  try {
    if (req.user.userType !== "service_provider") {
      return res.redirect("/dashboard");
    }

    const {
      title,
      description,
      category,
      price,
      priceType,
      location,
      contactPhone,
      contactEmail,
      status,
      workingDays,
      startTime,
      endTime,
      slotDuration,
      holidays,
    } = req.body;

    let photoUrl = null;

    if (req.file) {


      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "services",
      });
      photoUrl = result.secure_url;

      const filePath = path.join(process.cwd(), req.file.path);
      fs.unlink(filePath, (err) => {
        if (err) console.error("Failed to delete local file:", err);
      });
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (contactPhone && !phoneRegex.test(contactPhone)) {
      return res.status(400).render("services/create", {
        title: "Create Service",
        user: req.user,
        userType: req.user.userType,
        userName: req.user.name,
        error: "Enter a valid 10-digit phone number.",
        formData: req.body,
      });
    }

    const serviceData = {
      title,
      description,
      category,
      price,
      priceType,
      location,
      createdBy: req.user._id,
      providerName: req.user.name,
      contactPhone: contactPhone || req.user.phone,
      contactEmail: contactEmail || req.user.email,
      status: status || "available",
      photo: photoUrl,
      availability: {
        workingDays: Array.isArray(workingDays) ? workingDays : (workingDays ? [workingDays] : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']),
        startTime: startTime || '09:00',
        endTime: endTime || '17:00',
        slotDuration: parseInt(slotDuration) || 60,
        holidays: holidays ? holidays.split(',').map(date => new Date(date.trim())) : []
      }
    };

    const service = new Service(serviceData);
    await service.save();

    res.redirect("/services");
  } catch (error) {
    console.error("Create service error:", error);
    res.render("services/create", {
      title: "Create Service",
      user: req.user,
      userType: req.user.userType,
      userName: req.user.name,
      error: "An error occurred while creating the service",
      formData: req.body,
    });
  }
};

export const getService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id).populate(
      "createdBy",
      "name email userType"
    );

    if (!service) {
      return res.redirect("/services");
    }

    // Fetch reviews for this service
    const reviews = await Review.find({ service: service._id })
      .populate("customer", "name")
      .sort({ createdAt: -1 });

    res.render("services/view", {
      title: service.title,
      service,
      reviews,
      user: req.user,
      userType: req.user.userType,
      userName: req.user.name,
    });
  } catch (error) {
    console.error("View service error:", error);
    res.redirect("/services");
  }
};

export const showEditForm = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.redirect("/services");
    }

    if (service.createdBy.toString() !== req.user._id.toString()) {
      return res.redirect("/services");
    }

    res.render("services/edit", {
      title: "Edit Service",
      service,
      user: req.user,
      userType: req.user.userType,
      userName: req.user.name,
      error: null,
    });
  } catch (error) {
    console.error("Edit service form error:", error);
    res.redirect("/services");
  }
};

export const updateService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.redirect("/services");
    }

    if (service.createdBy.toString() !== req.user._id.toString()) {
      return res.redirect("/services");
    }

    const {
      title,
      description,
      category,
      price,
      priceType,
      location,
      contactPhone,
      contactEmail,
      status,
      workingDays,
      startTime,
      endTime,
      slotDuration,
      holidays,
    } = req.body;

    const phoneRegex = /^[0-9]{10}$/;
    if (contactPhone && !phoneRegex.test(contactPhone)) {
      return res.status(400).render("services/edit", {
        title: "Edit Service",
        service,
        user: req.user,
        userType: req.user.userType,
        userName: req.user.name,
        error: "Phone number must be a valid 10-digit number and contain only digits (0-9).",
      });
    }

    service.title = title;
    service.description = description;
    service.category = category;
    service.price = parseFloat(price);
    service.priceType = priceType || "fixed";
    service.location = location;
    service.contactPhone = contactPhone || req.user.phone;
    service.contactEmail = contactEmail || req.user.email;
    service.status = status || "available";
    
    // Update availability configuration
    service.availability = {
      workingDays: Array.isArray(workingDays) ? workingDays : (workingDays ? [workingDays] : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']),
      startTime: startTime || '09:00',
      endTime: endTime || '17:00',
      slotDuration: parseInt(slotDuration) || 60,
      holidays: holidays ? holidays.split(',').map(date => new Date(date.trim())) : []
    };

    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "services",
      });
      // Delete previous image from Cloudinary if exists
      if (service.photo && service.photo.includes("cloudinary")) {
        const publicId = service.photo.split("/").pop().split(".")[0];
        await cloudinary.uploader.destroy(publicId);
      }

      service.photo = result.secure_url;

      // Delete local file
      const filePath = path.join(process.cwd(), req.file.path);
      fs.unlink(filePath, (err) => {
        if (err) console.error("Failed to delete local file:", err);
      });
    }

    await service.save();
    res.redirect(`/services/${service._id}`);
  } catch (error) {
    console.error("Update service error:", error);
    const service = await Service.findById(req.params.id);
    res.render("services/edit", {
      title: "Edit Service",
      service,
      user: req.user,
      userType: req.user.userType,
      userName: req.user.name,
      error: "An error occurred while updating the service",
    });
  }
};

export const deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.redirect("/services");
    }

    if (service.createdBy.toString() !== req.user._id.toString()) {
      return res.redirect("/services");
    }

    await Service.findByIdAndDelete(req.params.id);
    res.redirect("/services");
  } catch (error) {
    console.error("Delete service error:", error);
    res.redirect("/services");
  }
};

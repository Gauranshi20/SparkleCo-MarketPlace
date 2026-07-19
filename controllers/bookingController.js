import Service from '../models/Service.js';
import Booking from '../models/Booking.js';

export const getAvailableSlots = async (req, res) => {
    try {
        const { serviceId, date } = req.query;
        
        if (!serviceId || !date) {
            return res.status(400).json({ error: 'serviceId and date are required' });
        }
        
        const service = await Service.findById(serviceId);
        if (!service) {
            return res.status(404).json({ error: 'Service not found' });
        }
        
        // Get existing bookings for this service on the given date
        const bookingDate = new Date(date);
        bookingDate.setHours(0, 0, 0, 0);
        const nextDay = new Date(bookingDate);
        nextDay.setDate(nextDay.getDate() + 1);
        
        const existingBookings = await Booking.find({
            service: serviceId,
            bookingDate: {
                $gte: bookingDate,
                $lt: nextDay
            }
        });
        
        // Generate available slots
        const availableSlots = await service.generateAvailableSlots(date, existingBookings);
        
        res.json({ slots: availableSlots });
    } catch (error) {
        console.error('Error fetching available slots:', error);
        res.status(500).json({ error: 'Failed to fetch available slots' });
    }
};

export const showCreateForm = async (req, res) => {
    try {
        const service = await Service.findById(req.query.service)
            .populate("createdBy", "name phone email");

        console.log("SERVICE:", service);
        console.log("CREATED BY:", service?.createdBy);

        if (!service) {
            return res.redirect("/services");
        }

        res.render("bookings/create", {
            title: "Book Service",
            service,
            user: req.user
        });

    } catch (err) {
        console.error(err);
        res.redirect("/services");
    }
};


export const createBooking = async (req, res) => {
    try {
        const {
            serviceId,
            customerName,
            customerEmail,
            customerPhone,
            customerAddress,
            bookingDate,
            timeSlot,
            requirements
        } = req.body;

        const service = await Service.findById(serviceId).populate('createdBy', 'name phone');
        if (!service) {
            return res.redirect('/services');
        }
        console.log("========== SERVICE ==========");
console.log(service);

console.log("========== CREATED BY ==========");
console.log(service.createdBy);

console.log("========== SERVICE ID ==========");
console.log(service._id);

        // Validate that the time slot is available based on provider's availability
        const bookingDateObj = new Date(bookingDate);
        const bookingDateStart = new Date(bookingDateObj);
        bookingDateStart.setHours(0, 0, 0, 0);
        const nextDay = new Date(bookingDateStart);
        nextDay.setDate(nextDay.getDate() + 1);
        
        const existingBookings = await Booking.find({
            service: serviceId,
            bookingDate: {
                $gte: bookingDateStart,
                $lt: nextDay
            }
        });
        
        const availableSlots = await service.generateAvailableSlots(bookingDate, existingBookings);
        const isSlotAvailable = availableSlots.some(slot => slot.display === timeSlot);
        
        if (!isSlotAvailable) {
            return res.status(400).render('bookings/create', {
                title: 'Book Service',
                service,
                user: req.user,
                error: 'This time slot is not available. Please select a different time.'
            });
        }

        const duplicate = await Booking.findOne({
            customer: req.user._id,
            service: serviceId,
            bookingDate: new Date(bookingDate),
            timeSlot
        });

        if (duplicate) {
            return res.status(400).render('bookings/create', {
                title: 'Book Service',
                service,
                user: req.user,
                error: 'You have already booked this service for this date and time.'
            });
        }

        // Use findOneAndUpdate with atomic operation to prevent double booking
        const existingBooking = await Booking.findOne({
            service: serviceId,
            bookingDate: new Date(bookingDate),
            timeSlot
        });
        
        if (existingBooking) {
            return res.status(400).render('bookings/create', {
                title: 'Book Service',
                service,
                user: req.user,
                error: 'This time slot has just been booked by another customer. Please select a different time.'
            });
        }

        if (new Date(bookingDate).getTime() < Date.now()) {
            return res.status(400).render('bookings/create', {
                title: 'Book Service',
                service,
                user: req.user,
                error: 'Enter future date.'
            });
        }

        const phoneRegex = /^[0-9]{10}$/;
        if (!phoneRegex.test(customerPhone)) {
            return res.status(400).render('bookings/create', {
                title: 'Book Service',
                service,
                user: req.user,
                error: 'Enter a valid 10-digit phone number.'
            });
        }

        if (customerAddress.length < 10) {
            return res.status(400).render('bookings/create', {
                title: 'Book Service',
                service,
                user: req.user,
                error: 'Address must be at least 10 characters long.'
            });
        }


        const booking = new Booking({
            customer: req.user._id,
            service: serviceId,
            serviceProvider: service.createdBy,
            customerName,
            customerEmail,
            customerPhone,
            customerAddress,
            bookingDate: new Date(bookingDate),
            timeSlot,
            requirements,
            status: 'Pending',
            statusHistory: [{
                status: 'Pending',
                updatedBy: req.user._id,
                updatedAt: new Date(),
                notes: 'Booking created'
            }]
        });

        await booking.save();
        res.redirect('/bookings');
    } catch (error) {
        console.error('Booking creation error:', error);
        res.status(500).render('bookings/create', {
            title: 'Book Service',
            service: await Service.findById(req.body.serviceId).populate('createdBy', 'name phone'),
            user: req.user,
            error: 'Something went wrong. Please try again.'
        });
    }
};

export const getBookings = async (req, res) => {
  try {
    let bookings;

    if (req.user.userType === 'customer') {
      bookings = await Booking.find({ customer: req.user._id }).populate('service serviceProvider');
    } else {
      bookings = await Booking.find({ serviceProvider: req.user._id }).populate('service customer');
    }

    res.render('bookings/index', {
      title: 'My Bookings',
      bookings,
      user: req.user
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
};

export const getBookingDetails = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('service')
      .populate('customer', 'name email phone')
      .populate('serviceProvider', 'name email phone')
      .populate('statusHistory.updatedBy', 'name');

    if (!booking) {
      return res.redirect('/bookings');
    }

    // Check if user has access to this booking
    const isCustomer = booking.customer._id.toString() === req.user._id.toString();
    const isProvider = booking.serviceProvider._id.toString() === req.user._id.toString();
    const isAdmin = req.user.userType === 'admin';

    if (!isCustomer && !isProvider && !isAdmin) {
      return res.redirect('/bookings');
    }

    res.render('bookings/details', {
      title: 'Booking Details',
      booking,
      user: req.user,
      isCustomer,
      isProvider,
      isAdmin
    });
  } catch (err) {
    console.error(err);
    res.redirect('/bookings');
  }
};

export const updateBookingStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const bookingId = req.params.id;

    const booking = await Booking.findById(bookingId)
      .populate('service')
      .populate('customer')
      .populate('serviceProvider');

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Check permissions based on user type
    const isCustomer = booking.customer._id.toString() === req.user._id.toString();
    const isProvider = booking.serviceProvider._id.toString() === req.user._id.toString();
    const isAdmin = req.user.userType === 'admin';

    // Customer can only cancel while pending
    if (isCustomer && status !== 'Cancelled') {
      return res.status(403).json({ error: 'Customers can only cancel bookings' });
    }

    if (isCustomer && status === 'Cancelled' && booking.status !== 'Pending') {
      return res.status(403).json({ error: 'Can only cancel bookings while status is Pending' });
    }

    // Provider permissions
    if (isProvider && !isAdmin) {
      const allowedProviderTransitions = {
        'Pending': ['Accepted', 'Cancelled'],
        'Accepted': ['Provider On The Way', 'Cancelled'],
        'Provider On The Way': ['Service Started', 'Cancelled'],
        'Service Started': ['Completed', 'Cancelled']
      };

      const allowed = allowedProviderTransitions[booking.status] || [];
      if (!allowed.includes(status)) {
        return res.status(403).json({ error: 'Invalid status transition for provider' });
      }
    }

    // Admin can do anything
    if (!isCustomer && !isProvider && !isAdmin) {
      return res.status(403).json({ error: 'You do not have permission to update this booking' });
    }

    // Update status using model method
    try {
      booking.updateStatus(status, req.user._id, notes);
      await booking.save();
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ 
      success: true, 
      message: `Booking status updated to ${status}`,
      booking: {
        id: booking._id,
        status: booking.status,
        badgeClass: booking.getStatusBadgeClass()
      }
    });
  } catch (error) {
    console.error('Status update error:', error);
    res.status(500).json({ error: 'Failed to update booking status' });
  }
};

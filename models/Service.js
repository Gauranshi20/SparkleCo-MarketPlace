import mongoose from 'mongoose';


const serviceSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    priceType: {
        type: String,
        required: true,
        enum: ['fixed', 'hourly', 'negotiable'],
        default: 'fixed'
    },
    location: {
        type: String,
        required: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    providerName: String,
    contactPhone: String,
    contactEmail: String,
    photo: {
        type: String,
        maxlength: 1000 // Ensure enough space for full Cloudinary URLs
    },
    status: {
        type: String,
        enum: ['available', 'busy', 'unavailable'],
        default: 'available'
    },
    availability: {
        workingDays: {
            type: [String],
            enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
            default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        },
        startTime: {
            type: String,
            default: '09:00'
        },
        endTime: {
            type: String,
            default: '17:00'
        },
        slotDuration: {
            type: Number,
            enum: [30, 60],
            default: 60
        },
        holidays: [{
            type: Date
        }]
    },
    averageRating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },
    totalReviews: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

serviceSchema.methods.getPriceDisplay = function() {
    if (this.priceType === 'negotiable') return 'Negotiable';
    const priceText = this.priceType === 'hourly' ? '/hour' : '';
    return `₹${this.price}${priceText}`;
};

serviceSchema.methods.generateAvailableSlots = async function(date, existingBookings = []) {
    const dateObj = new Date(date);
    const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
    
    // Check if the day is a working day
    if (!this.availability.workingDays.includes(dayName)) {
        return [];
    }
    
    // Check if the date is a holiday
    const holidayDate = new Date(date);
    holidayDate.setHours(0, 0, 0, 0);
    const isHoliday = this.availability.holidays.some(holiday => {
        const h = new Date(holiday);
        h.setHours(0, 0, 0, 0);
        return h.getTime() === holidayDate.getTime();
    });
    
    if (isHoliday) {
        return [];
    }
    
    // Parse start and end times
    const [startHour, startMinute] = this.availability.startTime.split(':').map(Number);
    const [endHour, endMinute] = this.availability.endTime.split(':').map(Number);
    
    const startDate = new Date(dateObj);
    startDate.setHours(startHour, startMinute, 0, 0);
    
    const endDate = new Date(dateObj);
    endDate.setHours(endHour, endMinute, 0, 0);
    
    const slots = [];
    const slotDurationMs = this.availability.slotDuration * 60 * 1000;
    
    let currentSlotStart = new Date(startDate);
    
    while (currentSlotStart.getTime() + slotDurationMs <= endDate.getTime()) {
        const currentSlotEnd = new Date(currentSlotStart.getTime() + slotDurationMs);
        
        // Format time slot string (e.g., "9:00 AM")
        const formatTime = (date) => {
            return date.toLocaleTimeString('en-US', { 
                hour: 'numeric', 
                minute: '2-digit',
                hour12: true 
            });
        };
        
        const timeSlot = `${formatTime(currentSlotStart)} - ${formatTime(currentSlotEnd)}`;
        
        // Check if this slot is already booked
        const isBooked = existingBookings.some(booking => {
            const bookingDate = new Date(booking.bookingDate);
            bookingDate.setHours(0, 0, 0, 0);
            const requestDate = new Date(date);
            requestDate.setHours(0, 0, 0, 0);
            
            return bookingDate.getTime() === requestDate.getTime() && booking.timeSlot === timeSlot;
        });
        
        if (!isBooked) {
            slots.push({
                start: formatTime(currentSlotStart),
                end: formatTime(currentSlotEnd),
                display: timeSlot,
                startTime: currentSlotStart.toISOString(),
                endTime: currentSlotEnd.toISOString()
            });
        }
        
        currentSlotStart = new Date(currentSlotStart.getTime() + slotDurationMs);
    }
    
    return slots;
};

export default mongoose.model('Service', serviceSchema);

import mongoose from 'mongoose';


const bookingSchema = new mongoose.Schema({
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    serviceProvider: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    service: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Service',
        required: true
    },
    customerName: {
        type: String,
        required: true
    },
    customerEmail: {
        type:String,
        required: true,
    },
    customerPhone: {
        type: String,
        required: true
    },
    customerAddress: {
    type: String,
    required: true
},

    bookingDate: {
        type: Date,
        required: true
    },
    timeSlot: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['Pending', 'Accepted', 'Provider On The Way', 'Service Started', 'Completed', 'Cancelled'],
        default: 'Pending'
    },
    statusHistory: [{
        status: {
            type: String,
            enum: ['Pending', 'Accepted', 'Provider On The Way', 'Service Started', 'Completed', 'Cancelled']
        },
        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        updatedAt: {
            type: Date,
            default: Date.now
        },
        notes: String
    }],
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    notes: String
}, {
    timestamps: true
});



bookingSchema.methods.getFormattedDate = function() {
    return this.bookingDate.toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};

// Valid status transitions
const validTransitions = {
    'Pending': ['Accepted', 'Cancelled'],
    'Accepted': ['Provider On The Way', 'Cancelled'],
    'Provider On The Way': ['Service Started', 'Cancelled'],
    'Service Started': ['Completed', 'Cancelled'],
    'Completed': [],
    'Cancelled': []
};

bookingSchema.methods.canTransitionTo = function(newStatus) {
    const currentStatus = this.status;
    const allowedTransitions = validTransitions[currentStatus] || [];
    return allowedTransitions.includes(newStatus);
};

bookingSchema.methods.updateStatus = function(newStatus, updatedBy, notes = '') {
    if (!this.canTransitionTo(newStatus)) {
        throw new Error(`Invalid status transition from ${this.status} to ${newStatus}`);
    }
    
    // Add to history
    this.statusHistory.push({
        status: newStatus,
        updatedBy: updatedBy,
        updatedAt: new Date(),
        notes: notes
    });
    
    // Update current status
    this.status = newStatus;
    this.updatedBy = updatedBy;
    this.notes = notes;
};

bookingSchema.methods.getStatusBadgeClass = function() {
    const badgeClasses = {
        'Pending': 'bg-warning',
        'Accepted': 'bg-info',
        'Provider On The Way': 'bg-primary',
        'Service Started': 'bg-secondary',
        'Completed': 'bg-success',
        'Cancelled': 'bg-danger'
    };
    return badgeClasses[this.status] || 'bg-secondary';
};

bookingSchema.methods.getTimeline = function() {
    return this.statusHistory.map(entry => ({
        status: entry.status,
        timestamp: entry.updatedAt,
        updatedBy: entry.updatedBy,
        notes: entry.notes
    })).sort((a, b) => a.timestamp - b.timestamp);
};

export default mongoose.model('Booking', bookingSchema);
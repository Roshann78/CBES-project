const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [200, 'Product name cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
      maxlength: [8, 'Price cannot exceed 8 digits'],
    },
    discountedPrice: {
      type: Number,
      min: [0, 'Discounted price cannot be negative'],
      default: 0,
      validate: {
        validator: function (value) {
          return value <= this.price;
        },
        message: 'Discounted price ({VALUE}) must be less than or equal to the original price',
      },
    },
    category: {
      type: String,
      required: [true, 'Product category is required'],
      enum: {
        values: ['Electronics', 'Clothing', 'Books', 'Food', 'Sports'],
        message: '{VALUE} is not a valid category. Allowed: Electronics, Clothing, Books, Food, Sports',
      },
    },
    brand: {
      type: String,
      trim: true,
      maxlength: [100, 'Brand name cannot exceed 100 characters'],
      default: '',
    },
    stock: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    sold: {
      type: Number,
      min: [0, 'Sold count cannot be negative'],
      default: 0,
    },
    images: [
      {
        url: {
          type: String,
          required: [true, 'Image URL is required'],
        },
        public_id: {
          type: String,
          required: [true, 'Image public_id is required'],
        },
      },
    ],
    ratings: {
      type: Number,
      default: 0,
      min: [0, 'Rating cannot be negative'],
      max: [5, 'Rating cannot exceed 5'],
    },
    numOfReviews: {
      type: Number,
      default: 0,
      min: [0, 'Number of reviews cannot be negative'],
    },

  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

productSchema.virtual('inStock').get(function () {
  return this.stock > 0;
});

productSchema.virtual('discountPercent').get(function () {
  if (this.discountedPrice && this.discountedPrice < this.price) {
    return Math.round(
      ((this.price - this.discountedPrice) / this.price) * 100
    );
  }
  return 0;
});

productSchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'productId',
});

productSchema.index({ category: 1 });

productSchema.index({ price: 1 });

productSchema.index({ category: 1, price: 1 });

productSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Product', productSchema);

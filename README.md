# CBES E-Commerce Backend

A robust, RESTful E-Commerce backend built for scale and performance. This API provides comprehensive endpoints for managing products, categories, orders, reviews, and shopping carts.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (with Mongoose ODM)
- **Containerization**: Docker & Docker Compose
- **Security & Performance**: Helmet, CORS, Compression, express-rate-limit
- **Validation**: express-validator

## Project Structure

```text
cbes-ecommerce-backend/
├── src/
│   ├── config/          # Database and CORS configurations
│   ├── controllers/     # Route handler logic and business rules
│   ├── middleware/      # Error handling and input validation logic
│   ├── models/          # Mongoose database schemas
│   ├── routes/          # Express route definitions
│   ├── utils/           # Database seeder scripts
│   ├── validators/      # express-validator rule definitions
│   └── server.js        # Main application entry point
├── .dockerignore        # Docker build exclusions
├── .env                 # Environment variables (not tracked)
├── .env.example         # Example environment variables
├── docker-compose.yml   # Multi-container Docker configuration
├── Dockerfile           # Application container blueprint
└── package.json         # Project metadata and dependencies
```

## Running the Application

### Option 1: Running with Docker (Recommended)

The easiest way to run the application is using Docker. This ensures you have the exact correct version of MongoDB and automatically provisions the Mongo Express database GUI.

1. Ensure Docker and Docker Compose are installed on your machine.
2. Run the following command from the root of the project:

```bash
docker-compose up -d --build
```

**What this does:**
- `app`: Starts the Node.js API on `http://localhost:5000`
- `mongo`: Starts a MongoDB v6 database on `localhost:27017`
- `mongo-express`: Starts a web-based database GUI. You can view and manage your raw database records by navigating to **`http://localhost:8081`** in your browser.

### Option 2: Running Locally (Node.js required)

1. Install dependencies:
```bash
npm install
```

2. Copy the example environment file and configure it:
```bash
cp .env.example .env
```

3. Ensure you have a local MongoDB instance running on port `27017` (or update your `.env` file accordingly).

4. Seed the database with sample data (optional but recommended):
```bash
npm run seed
```

5. Start the development server:
```bash
npm run dev
```

## Environment Variables

The application relies on the following environment variables (defined in `.env`):

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | The port the Express server will listen on | `5000` |
| `NODE_ENV` | Application environment (`development` or `production`) | `development` |
| `MONGO_URI` | The connection string for MongoDB | `mongodb://localhost:27017/cbes_ecommerce` |
| `CORS_ORIGIN` | Allowed domains for cross-origin requests | `http://localhost:3000` |
| `RATE_LIMIT_WINDOW_MS` | Timeframe for rate limiting (in milliseconds) | `900000` (15 mins) |
| `RATE_LIMIT_MAX_REQUESTS` | Maximum requests allowed per IP within the window | `100` |

---

## API Reference

All endpoints are prefixed with `/api/v1`.

### System Endpoints

#### GET /api/v1/health
Returns the current health status of the API and database.

**Response:**
```json
{
  "success": true,
  "status": "UP",
  "environment": "development",
  "uptime": 12.5,
  "timestamp": "2026-05-01T12:00:00.000Z",
  "database": "connected"
}
```

#### GET /api/v1/dashboard
Returns an aggregated analytics overview of products and orders.

**Response:**
```json
{
  "success": true,
  "message": "Dashboard stats fetched successfully",
  "data": {
    "totalProducts": 25,
    "totalOrders": 10,
    "totalRevenue": 4500.50,
    "outOfStockProducts": 0,
    "ordersByStatus": {
      "Pending": 2,
      "Delivered": 4
    },
    "topSellingProducts": [],
    "productsByCategory": {
      "Electronics": 5
    }
  }
}
```

### Product Endpoints

#### GET /api/v1/products
Fetches a paginated list of products. Supports query parameters for filtering: `category`, `brand`, `minPrice`, `maxPrice`, `search` (name), `sort`, `page`, and `limit`.

**Response:**
```json
{
  "success": true,
  "message": "Products fetched successfully",
  "data": [
    {
      "_id": "60d21b4667d0d8992e610c85",
      "name": "MacBook Pro 16-inch",
      "price": 2499,
      "category": "Electronics"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "totalProducts": 25,
    "limit": 10
  }
}
```

#### GET /api/v1/products/:id
Fetches detailed information for a single product, including populated reviews.

#### POST /api/v1/products
Creates a new product in the database.

**Request Body:**
```json
{
  "name": "Mechanical Keyboard",
  "description": "Tactile switch mechanical keyboard.",
  "price": 120,
  "category": "Electronics",
  "stock": 50,
  "images": [
    {
      "url": "https://example.com/image.jpg",
      "public_id": "keyboard_1"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "_id": "60d21b4667d0d8992e610c86",
    "name": "Mechanical Keyboard",
    "price": 120,
    "stock": 50
  }
}
```

#### PUT /api/v1/products/:id
Updates an existing product. Accepts partial data matching the product schema.

#### DELETE /api/v1/products/:id
Removes a product from the database.

### Review Endpoints

#### POST /api/v1/reviews
Adds a new review to a product and updates the product's overall rating.

**Request Body:**
```json
{
  "productId": "60d21b4667d0d8992e610c85",
  "name": "John Doe",
  "rating": 5,
  "comment": "Excellent quality!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Review added successfully",
  "data": {
    "_id": "60d21b4667d0d8992e610c87",
    "productId": "60d21b4667d0d8992e610c85",
    "name": "John Doe",
    "rating": 5,
    "comment": "Excellent quality!"
  }
}
```

#### GET /api/v1/reviews/:productId
Fetches all reviews associated with a specific product ID.

#### DELETE /api/v1/reviews/:id
Deletes a review and recalculates the parent product's average rating.

### Category Endpoints

#### GET /api/v1/categories
Fetches all available categories.

#### POST /api/v1/categories
Creates a new category.

**Request Body:**
```json
{
  "name": "Electronics",
  "description": "Gadgets and devices"
}
```

### Cart Endpoints

*Note: The cart is implemented as a fast, in-memory array for sessionless state management.*

#### POST /api/v1/cart
Adds a product to the cart or increments its quantity if it already exists. Validates against current stock levels.

**Request Body:**
```json
{
  "productId": "60d21b4667d0d8992e610c85",
  "quantity": 2
}
```

#### GET /api/v1/cart
Retrieves the active cart, populating current pricing and calculating the subtotal.

**Response:**
```json
{
  "success": true,
  "message": "Cart fetched successfully",
  "data": {
    "items": [
      {
        "productId": "60d21b4667d0d8992e610c85",
        "name": "MacBook Pro 16-inch",
        "price": 2499,
        "quantity": 2,
        "stock": 15
      }
    ],
    "subtotal": 4998
  }
}
```

#### DELETE /api/v1/cart/:productId
Removes a specific product from the cart completely.

### Order Endpoints

#### POST /api/v1/orders
Places a new order. Deducts stock from products, increases their sold count, and calculates dynamic shipping and taxes.

**Request Body:**
```json
{
  "items": [
    {
      "product": "60d21b4667d0d8992e610c85",
      "quantity": 1
    }
  ],
  "customerInfo": {
    "name": "Jane Smith",
    "email": "jane@example.com",
    "phone": "555-0199"
  },
  "shippingAddress": {
    "street": "123 Main St",
    "city": "Seattle",
    "state": "WA",
    "zipCode": "98101",
    "country": "USA"
  },
  "paymentMethod": "card"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Order placed successfully",
  "data": {
    "_id": "60d21b4667d0d8992e610c88",
    "orderNumber": "ORD-20260501-A1B2C3",
    "orderStatus": "Pending",
    "subtotal": 2499,
    "totalAmount": 2948.82
  }
}
```

#### GET /api/v1/orders
Lists all historical orders, sorted newest to oldest.

#### GET /api/v1/orders/:id
Fetches a specific order, populating product names and images.

#### PUT /api/v1/orders/:id/status
Updates the operational status of an order.

**Request Body:**
```json
{
  "orderStatus": "Shipped"
}
```

## License

ISC License

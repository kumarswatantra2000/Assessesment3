# Purchase Order (PO) Management System

This project is a full-stack Purchase Order (PO) Management System built with a Python/FastAPI backend and a TypeScript/Bootstrap frontend.

## Features

- **RESTful API**: A complete backend API built with FastAPI.
- **Database**: A relational database schema designed for PostgreSQL/MySQL.
- **Dynamic Frontend**: A responsive user interface built with Bootstrap, TypeScript, and jQuery.
- **Authentication**: Simulated OAuth with JWT for user login.
- **Gen AI Integration**: An "Auto-Description" feature to generate product descriptions.

## How to Run the Project

### Prerequisites

- Node.js and npm
- Python 3.7+
- A MySQL or PostgreSQL database server

### Backend Setup

1.  **Navigate to the `backend` directory:**
    ```bash
    cd backend
    ```

2.  **Install Python dependencies:**
    ```bash
    pip install -r requirements.txt
    ```

3.  **Configure the database connection:**
    - Create a `.env` file in the `backend` directory.
    - Add the following line, replacing the placeholders with your database credentials:
      ```
      DATABASE_URL="mysql+pymysql://USER:PASSWORD@HOST:PORT/DATABASE_NAME"
      ```

4.  **Run the backend server:**
    ```bash
    python ../run_backend.py
    ```
    The API will be available at `http://127.0.0.1:8000`.

### Frontend Setup

1.  **Navigate to the project root directory.**

2.  **Install Node.js dependencies:**
    ```bash
    npm install
    ```

3.  **Run the frontend development server:**
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:5173`.

## Database Design

The database schema is designed to be relational and scalable, with the following tables:

-   **`vendors`**: Stores information about each vendor, including their name, contact details, and a rating.
-   **`products`**: Contains a list of all products, with their name, SKU, unit price, and stock level.
-   **`purchase_orders`**: The main table for purchase orders, linking to a vendor and storing the total amount and status.
-   **`order_items`**: A junction table that links products to purchase orders, storing the quantity and the unit price at the time of the order.

This design ensures data integrity by using primary and foreign keys to enforce relationships between the tables. For example, a purchase order must be associated with a valid vendor, and an order item must be linked to a valid product.

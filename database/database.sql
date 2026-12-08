
CREATE DATABASE cozycraft_db;

USE cozycraft_db;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    store_type ENUM('crochet', 'cakes') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_store_email (email, store_type)
);

CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    image VARCHAR(255),
    category VARCHAR(100),
    store_type ENUM('crochet', 'cakes') NOT NULL,
    stock INT DEFAULT 10,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO products
(name, description, price, image, category, store_type, stock)
VALUES
('Crochet Teddy Bear', 'Cute handmade teddy bear', 450, 'images/crochet1.jpg', 'Toys', 'crochet', 10),
('Crochet Flower Bouquet', 'Beautiful handmade flower bouquet', 550, 'images/crochet2.jpg', 'Bouquets', 'crochet', 10),
('Crochet Bag', 'Handmade crochet bag', 650, 'images/crochet3.jpg', 'Bags', 'crochet', 10),
('Crochet Keychain', 'Cute crochet keychain', 150, 'images/crochet4.jpg', 'Accessories', 'crochet', 10);

INSERT INTO products
(name, description, price, image, category, store_type, stock)
VALUES
('Chocolate Cake', 'Delicious chocolate cake', 650, 'images/cake1.jpg', 'Chocolate', 'cakes', 10),
('Strawberry Cake', 'Fresh strawberry cake', 750, 'images/cake2.jpg', 'Strawberry', 'cakes', 10),
('Vanilla Cake', 'Soft vanilla cream cake', 550, 'images/cake3.jpg', 'Vanilla', 'cakes', 10),
('Birthday Cake', 'Special birthday celebration cake', 950, 'images/cake4.jpg', 'Birthday', 'cakes', 10);

CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    store_type ENUM('crochet', 'cakes') NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id)
);
CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
-- à lancer avec root (base du lab 6 + table users)

CREATE DATABASE IF NOT EXISTS lab_product
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'lab_user'@'localhost' IDENTIFIED BY 'LabPass123!';
GRANT ALL PRIVILEGES ON lab_product.* TO 'lab_user'@'localhost';
FLUSH PRIVILEGES;

USE lab_product;

CREATE TABLE IF NOT EXISTS categories (
    id         INT          NOT NULL AUTO_INCREMENT,
    name       VARCHAR(100) NOT NULL,
    created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uk_categories_name UNIQUE (name)
);

CREATE TABLE IF NOT EXISTS products (
    id          INT            NOT NULL AUTO_INCREMENT,
    name        VARCHAR(150)   NOT NULL,
    price       DECIMAL(10, 2) NOT NULL,
    category_id INT            NULL,
    created_at  TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_products_category FOREIGN KEY (category_id)
        REFERENCES categories (id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS users (
    id         INT                    NOT NULL AUTO_INCREMENT,
    username   VARCHAR(50)            NOT NULL,
    email      VARCHAR(100)           NOT NULL,
    password   VARCHAR(255)           NOT NULL,
    role       ENUM('USER', 'ADMIN')  NOT NULL DEFAULT 'USER',
    created_at TIMESTAMP              NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uk_users_username UNIQUE (username),
    CONSTRAINT uk_users_email UNIQUE (email)
);

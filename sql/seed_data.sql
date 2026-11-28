-- données de test
USE lab_product;
SET NAMES utf8mb4;

INSERT IGNORE INTO categories (name) VALUES
    ('Informatique'),
    ('Accessoires'),
    ('Audio');

INSERT INTO products (name, price, category_id)
SELECT 'Ordinateur portable', 899.99, (SELECT id FROM categories WHERE name = 'Informatique')
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Ordinateur portable');

INSERT INTO products (name, price, category_id)
SELECT 'Écran 24 pouces', 159.00, (SELECT id FROM categories WHERE name = 'Informatique')
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Écran 24 pouces');

INSERT INTO products (name, price, category_id)
SELECT 'Souris sans fil', 19.90, (SELECT id FROM categories WHERE name = 'Accessoires')
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Souris sans fil');

INSERT INTO products (name, price, category_id)
SELECT 'Casque audio', 89.90, (SELECT id FROM categories WHERE name = 'Audio')
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Casque audio');

-- mots de passe hachés (bcrypt) : admin / admin123, alice / user123
INSERT IGNORE INTO users (username, email, password, role) VALUES
    ('admin', 'admin@lab.local', '$2b$10$ADD3x/1MxgSez1Asgp4dEuwV9PXppxwfcq3OgUPpkCjWuxZFDHNF.', 'ADMIN'),
    ('alice', 'alice@lab.local', '$2b$10$UoLVaYc5KMlIe4SNgqRUOOWyqa5r0inYpLgWW1KBVKiEQ5iLu58I2', 'USER');

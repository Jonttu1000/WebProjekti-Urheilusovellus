

START TRANSACTION;

-- 1) ROOT CATEGORIES
INSERT INTO categories (name, slug, parent_id, is_active) VALUES
    ('Clothing', 'clothing', NULL, 1),
    ('Food & Supplements', 'food', NULL, 1),
    ('Equipment', 'equipment', NULL, 1)
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    parent_id = VALUES(parent_id);

-- 2) SUBCATEGORIES. Keep stable slugs so JS rules are portable.
SET @clothing_category_id = (SELECT id FROM categories WHERE slug = 'clothing');
SET @food_category_id = (SELECT id FROM categories WHERE slug = 'food');
SET @equipment_category_id = (SELECT id FROM categories WHERE slug = 'equipment');

INSERT INTO categories (name, slug, parent_id, is_active) VALUES
    ('T-shirts', 't-shirts', @clothing_category_id, 1),
    ('Hoodies', 'hoodies', @clothing_category_id, 1),
    ('Pants', 'pants', @clothing_category_id, 1),
    ('Shoes', 'shoes', @clothing_category_id, 1),

    ('Protein Powders', 'protein-powders', @food_category_id, 1),
    ('Protein Bars', 'protein-bars', @food_category_id, 1),
    ('Drinks', 'drinks', @food_category_id, 1),
    ('Creatine', 'creatine', @food_category_id, 1),

    ('Dumbbells', 'dumbbells', @equipment_category_id, 1),
    ('Kettlebells', 'kettlebells', @equipment_category_id, 1),
    ('Shakers', 'shakers', @equipment_category_id, 1),
    ('Jump Ropes', 'jump-ropes', @equipment_category_id, 1)
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    parent_id = VALUES(parent_id);

-- 5) ATTRIBUTES
-- Clothing Size and Shoe Size are separate to prevent mixing size systems.
-- Volume is numeric with unit ml. Weight mixes grams and kilograms and
-- therefore stores the unit in each individual value string.
INSERT INTO attributes (name, unit) VALUES
    ('Clothing Size', NULL),
    ('Shoe Size', NULL),
    ('Flavor', NULL),
    ('Volume', 'ml'),
    ('Weight', NULL)
ON DUPLICATE KEY UPDATE unit = VALUES(unit);

-- 6) ATTRIBUTE VALUES
SET @clothing_size_id = (SELECT id FROM attributes WHERE name = 'Clothing Size');
INSERT INTO attribute_values (attribute_id, value, sort_order) VALUES
    (@clothing_size_id, 'XS', 1),
    (@clothing_size_id, 'S', 2),
    (@clothing_size_id, 'M', 3),
    (@clothing_size_id, 'L', 4),
    (@clothing_size_id, 'XL', 5),
    (@clothing_size_id, 'XXL', 6)
ON DUPLICATE KEY UPDATE sort_order = VALUES(sort_order);

SET @shoe_size_id = (SELECT id FROM attributes WHERE name = 'Shoe Size');
INSERT INTO attribute_values (attribute_id, value, sort_order) VALUES
    (@shoe_size_id, '34', 1),
    (@shoe_size_id, '35', 2),
    (@shoe_size_id, '36', 3),
    (@shoe_size_id, '37', 4),
    (@shoe_size_id, '38', 5),
    (@shoe_size_id, '39', 6),
    (@shoe_size_id, '40', 7),
    (@shoe_size_id, '41', 8),
    (@shoe_size_id, '42', 9),
    (@shoe_size_id, '43', 10),
    (@shoe_size_id, '44', 11)
ON DUPLICATE KEY UPDATE sort_order = VALUES(sort_order);

SET @flavor_id = (SELECT id FROM attributes WHERE name = 'Flavor');
INSERT INTO attribute_values (attribute_id, value, sort_order) VALUES
    (@flavor_id, 'Vanilla', 1),
    (@flavor_id, 'Chocolate', 2),
    (@flavor_id, 'Strawberry', 3),
    (@flavor_id, 'Banana', 4),
    (@flavor_id, 'Salted Caramel', 5),
    (@flavor_id, 'Cookies & Cream', 6),
    (@flavor_id, 'Unflavored', 7)
ON DUPLICATE KEY UPDATE sort_order = VALUES(sort_order);

SET @volume_id = (SELECT id FROM attributes WHERE name = 'Volume');
INSERT INTO attribute_values (attribute_id, value, sort_order) VALUES
    (@volume_id, '250', 1),
    (@volume_id, '330', 2),
    (@volume_id, '500', 3)
ON DUPLICATE KEY UPDATE sort_order = VALUES(sort_order);

SET @weight_id = (SELECT id FROM attributes WHERE name = 'Weight');
INSERT INTO attribute_values (attribute_id, value, sort_order) VALUES
    (@weight_id, '250 g', 1),
    (@weight_id, '500 g', 2),
    (@weight_id, '1 kg', 3),
    (@weight_id, '2 kg', 4),
    (@weight_id, '5 kg', 5),
    (@weight_id, '10 kg', 6),
    (@weight_id, '15 kg', 7),
    (@weight_id, '20 kg', 8)
ON DUPLICATE KEY UPDATE sort_order = VALUES(sort_order);

COMMIT;


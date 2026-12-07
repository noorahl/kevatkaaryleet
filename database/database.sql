/* DROP TABLES IN REVERSE ORDER OF DEPENDENCY */
DROP TABLE IF EXISTS Food_Restrictions;
DROP TABLE IF EXISTS Announcement;
DROP TABLE IF EXISTS Restrictions;
DROP TABLE IF EXISTS Order_Item;
DROP TABLE IF EXISTS Order_History;
DROP TABLE IF EXISTS `Order`;
DROP TABLE IF EXISTS Order_Status;
DROP TABLE IF EXISTS User_favourite_Food;
DROP TABLE IF EXISTS Restaurant_Food;
DROP TABLE IF EXISTS Admin;
DROP TABLE IF EXISTS Food_Discounts;
DROP TABLE IF EXISTS Discounts;
DROP TABLE IF EXISTS Food;
DROP TABLE IF EXISTS Food_Category;
DROP TABLE IF EXISTS User;
DROP TABLE IF EXISTS Restaurant;

/* RESTAURANT TABLE */

CREATE TABLE Restaurant (
	restaurant_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
	info_text_fi VARCHAR(500) NOT NULL,
	info_text_eng VARCHAR(500) NOT NULL,
	phone_number VARCHAR(50) NOT NULL,
	name VARCHAR(50) NOT NULL,
	address VARCHAR(100) NOT NULL,
	email VARCHAR(50) NOT NULL,
	opening_hours VARCHAR(100) NOT NULL
);

/* USER TABLE */

CREATE TABLE User (
	user_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
	phone_number VARCHAR(50),
	email VARCHAR(50) NOT NULL UNIQUE,
	name VARCHAR(50),
	lastname VARCHAR(50),
	address VARCHAR(100),
	postal_code VARCHAR(20),
	city VARCHAR(100),
	password_hash VARCHAR(255) NOT NULL,
	username VARCHAR(255) NOT NULL UNIQUE
);

/* ORDERS STATUS TABLE */

CREATE TABLE Order_Status (
	order_status_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
	status_fi VARCHAR(50) NOT NULL,
	status_eng VARCHAR(50) NOT NULL
);

/* FOOD CATEGORY TABLE */
CREATE TABLE Food_Category (
	category_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
	name_fi VARCHAR(50),
	name_eng VARCHAR(50)
);

/* RESTRICTIONS TABLE */
CREATE TABLE Restrictions (
    restriction_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(10),
    name_fi VARCHAR(50),
    name_eng VARCHAR(50)
);

/* ANNOUNCEMENT TABLE */

CREATE TABLE Announcement (
	announcement_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
	title VARCHAR(100) NOT NULL,
	content VARCHAR(500) NOT NULL,
	announcement_date DATE NOT NULL DEFAULT CURRENT_DATE,
	restaurant_id INT NOT NULL,

	CONSTRAINT fk_restaurant_announcement
	FOREIGN KEY (restaurant_id)
	REFERENCES Restaurant(restaurant_id)
);

/* FOOD TABLE */
CREATE TABLE Food (
	food_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
	name_fi VARCHAR(100) NOT NULL,
	name_eng VARCHAR(100) NOT NULL,
	description_fi VARCHAR(500),
	description_eng VARCHAR(500),
	image_url VARCHAR(255) NULL DEFAULT NULL,
	is_available BOOLEAN,
	price DOUBLE NOT NULL,
	category_id INT NOT NULL,
	CONSTRAINT fk_Food_Category
	FOREIGN KEY (category_id)
	REFERENCES Food_Category(category_id)
);

/* ADMIN TABLE */

CREATE TABLE Admin (
	admin_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
	password_hash VARCHAR(255) NOT NULL,
	username VARCHAR(255) NOT NULL,
	restaurant_id INT NOT NULL,

	CONSTRAINT fk_Restaurant_Admin
	FOREIGN KEY(restaurant_id)
	REFERENCES Restaurant(restaurant_id)
);

/* RESTAURANT_FOOD TABLE */

CREATE TABLE Restaurant_Food (
	restaurant_id INT NOT NULL,
    food_id INT NOT NULL,

	PRIMARY KEY (restaurant_id, food_id),

	CONSTRAINT fk_Restaurant_Restaurant_Food
	FOREIGN KEY(restaurant_id)
	REFERENCES Restaurant(restaurant_id),

	CONSTRAINT fk_Food_Restaurant_Food
	FOREIGN KEY(food_id)
	REFERENCES Food(food_id)
);

/* USER_FAVOURITE_FOOD TABLE */

CREATE TABLE User_favourite_Food (
	user_id INT NOT NULL,
    food_id INT NOT NULL,

	PRIMARY KEY (user_id, food_id),

	CONSTRAINT fk_User_Favourite_Food
	FOREIGN KEY(user_id)
	REFERENCES User(user_id),

	CONSTRAINT fk_Food_Favourite_Food
	FOREIGN KEY(food_id)
	REFERENCES Food(food_id)
);

/* ORDER TABLE */

CREATE TABLE `Order` (
	order_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
	user_id INT NULL,
	restaurant_id INT NOT NULL,
	status_id INT NOT NULL,
	total_price DECIMAL(10, 2) NOT NULL,
	delivery_address VARCHAR(100) NOT NULL,
	first_name VARCHAR(50) NOT NULL,
	last_name VARCHAR(50) NOT NULL,
	email VARCHAR(50) NOT NULL,
	address VARCHAR(100) NOT NULL,
	postal_code VARCHAR(20) NOT NULL,
	city VARCHAR(100) NOT NULL,
	created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

	CONSTRAINT fk_User
	FOREIGN KEY(user_id)
	REFERENCES User(user_id),

	CONSTRAINT fk_Restaurant
	FOREIGN KEY (restaurant_id)
	REFERENCES Restaurant(restaurant_id),

	CONSTRAINT fk_Order_status
	FOREIGN KEY (status_id)
	REFERENCES Order_Status(order_status_id)
);

/* ORDER HISTORY TABLE */

CREATE TABLE Order_History (
	history_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
	order_id INT NOT NULL,
	status_id INT NOT NULL,

	CONSTRAINT fk_Order
	FOREIGN KEY(order_id)
	REFERENCES `Order`(order_id),

    CONSTRAINT fk_Status
    FOREIGN KEY(status_id)
    REFERENCES Order_Status(order_status_id)
);

/* ORDER ITEM TABLE */

CREATE TABLE Order_Item (
	order_item_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
	order_id INT NOT NULL,
	food_id INT NOT NULL,
	quantity INT NOT NULL,

	CONSTRAINT fk_Item_Order
	FOREIGN KEY(order_id)
	REFERENCES `Order`(order_id),

	CONSTRAINT fk_Food
	FOREIGN KEY(food_id)
	REFERENCES Food(food_id)
);

/* FOOD RESTRICTIONS TABLE */
CREATE TABLE Food_Restrictions (
    food_id INT NOT NULL,
    restriction_id INT NOT NULL,

    PRIMARY KEY (food_id, restriction_id),

    CONSTRAINT fk_Food_Restrictions_Food
    FOREIGN KEY (food_id)
    REFERENCES Food(food_id),

    CONSTRAINT fk_Food_Restrictions_Restrictions
    FOREIGN KEY (restriction_id)
    REFERENCES Restrictions(restriction_id)
);

/* DISCOUNTS TABLE */

CREATE TABLE Discounts (
	discount_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
	restaurant_id INT NOT NULL,
	title VARCHAR(100) NOT NULL,
	start_date DATETIME NOT NULL,
	end_date DATETIME NOT NULL,
	is_active BOOLEAN DEFAULT TRUE,

	CONSTRAINT fk_Discounts_Restaurant
	FOREIGN KEY (restaurant_id)
	REFERENCES Restaurant(restaurant_id)
	ON DELETE CASCADE
);

/* FOOD DISCOUNTS JUNCTION TABLE */

CREATE TABLE Food_Discounts (
	food_id INT NOT NULL,
	discount_id INT NOT NULL,
	discounted_price DOUBLE NOT NULL,

	PRIMARY KEY (food_id, discount_id),

	CONSTRAINT fk_FoodDiscounts_Food
	FOREIGN KEY (food_id)
	REFERENCES Food(food_id)
	ON DELETE CASCADE,

	CONSTRAINT fk_FoodDiscounts_Discount
	FOREIGN KEY (discount_id)
	REFERENCES Discounts(discount_id)
	ON DELETE CASCADE
);

/* INSERT DATA */

INSERT INTO Order_Status (status_fi, status_eng) VALUES
('Odottaa käsittelyä', 'Pending'),
('Käsittelyssä', 'Processing'),
('Lähetetty', 'Shipped'),
('Toimitettu', 'Delivered'),
('Peruutettu', 'Cancelled');

INSERT INTO Food_Category (name_fi, name_eng) VALUES
('Alkuruuat', 'Appetizers'),
('Pääruuat', 'Main Courses'),
('Jälkiruuat', 'Desserts'),
('Juomat', 'Drinks');

INSERT INTO Restrictions (code, name_fi, name_eng) VALUES
('L', 'Laktoositon', 'Lactose-free'),
('G', 'Gluteeniton', 'Gluten-free'),
('V', 'Vegaani', 'Vegan');

INSERT INTO Food (name_fi, name_eng, description_fi, description_eng, image_url, is_available, price, category_id) VALUES
/* Alkuruuat (Category ID 1) */
('Kasvis Kevätkääryleet 4KPL', 'Vegetable Spring Rolls 4PCS', 'Rapeaksi paistettuja kevätkääryleitä, joiden täytteenä on tuoreita vihanneksia.', 'Crispy fried spring rolls filled with mix of fresh vegetables.', '/images/kasvis_kevatkaaryle.jpg', TRUE, 6.50, 1),
('Kana Kevätkääryleet 4KPL', 'Chicken Spring Rolls 4PCS', 'Rapeita kevätkääryleitä, jotka on täytetty kanalla ja kasviksilla.', 'Crispy spring rolls filled with chicken and vegetables.', '/images/kana_kevatkaaryle.webp', TRUE, 6.50, 1),
('Kana-maissikeitto', 'Chicken-Sweet Corn Soup', 'Keitto, jossa on kanaa, maissia ja maustettua lientä.', 'Soup with chicken, sweet corn and seasoned broth.', '/images/kana-maissi-keitto.jpg', TRUE, 8.50, 1),

/* Pääruuat (Category ID 2) */
('Kantonin kanaa hapanimeläkastikkeessa', 'Cantonese Chicken in Sweet and Sour Sauce', 'Rapeaksi paistettua kanaa tarjoiltuna herkullisessa makean ja happaman kastikkeen kera.', 'Crispy fried chicken served with a delicious sweet and sour sauce.', '/images/kantonin-kana.webp', TRUE, 18.50, 2),
('Kana Kung Po', 'Chicken Kung Po', 'Mehevää kanaa wokattuna chilin, valkosipulin, kasvisten ja cashewpähkinöiden kanssa mausteisessa kastikkeessa.', 'Tender chicken stir-fried with chili, garlic, vegetables and cashew nuts in a spicy sauce.', '/images/kana-kung-po.jpg', TRUE, 18.50, 2),
('Paistettua riisiä, kanaa ja vihanneksia', 'Fried Rice with Chicken and Vegetables', 'Paistettua riisiä, mehevää kanaa ja tuoreita vihanneksia kevyesti maustettuna.', 'Fried rice with tender chicken and fresh vegetables, lightly seasoned.', '/images/paistettua-riisi-ja-kanaa.webp', TRUE, 17.00, 2),
('Peking naudanlihaa', 'Peking Beef', 'Mureaa naudanlihaa paistettuna Peking-tyylisessä makean mausteisessa kastikkeessa.', 'Tender beef stir-fried in a sweet and spicy Peking-style sauce.', '/images/peking-naudanlihaa.webp', TRUE, 18.50, 2),
('Naudanliha Chop Suey', 'Beef Chop Suey', 'Wokattua naudanlihaa ja tuoreita vihanneksia herkullisessa kiinalaisessa kastikkeessa.', 'Stir-fried beef and fresh vegetables in a delicious Chinese-style sauce.', '/images/naudanliha-chop-suey.webp', TRUE, 18.50, 2),
('Naudanlihaa Satay-kastikkeessa', 'Beef in Satay Sauce', 'Mureaa naudanlihaa tarjoiltuna täyteläisessä ja pehmeässä maapähkinäisessä satay-kastikkeessa.', 'Tender beef served in a rich and creamy peanut satay sauce.', '/images/naudanliha-satay.webp', TRUE, 18.50, 2),
('Tofua Chilikastikkeessa', 'Tofu in Chili Sauce', 'Paistettua tofua mausteisessa chilikastikkeessa.', 'Fried tofu served in a spicy chili sauce.', '/images/tofu-chilikastikkeessa.webp', TRUE, 17.00, 2),
('Paistettua tofua wok-vihanneksilla', 'Fried Tofu with Stir-Fried Vegetables', 'Paistettua tofua ja tuoreita wok-vihanneksia kevyesti maustettuna.', 'Fried tofu with fresh stir-fried vegetables, lightly seasoned.', '/images/tofu-and-vegetables-stir-fry.jpg', TRUE, 17.00, 2),
('Vihanneksia ja cashewpähkinöitä', 'Vegetables with Cashew Nuts', 'Tuoreita wokattuja vihanneksia ja rapeita cashewpähkinöitä kiinalaisessa kastikkeessa.', 'Fresh stir-fried vegetables and crunchy cashew nuts in Chinese-style sauce.', '/images/vihanneksia-ja-pahkinoita.jpg', TRUE, 16.00, 2),
('Paahdettua porsaanlihaa grillikastikkeessa', 'Roast Pork in Barbecue Sauce', 'Mehevää paahdettua porsaanlihaa tarjoiltuna täyteläisessä ja maukkaassa grillikastikkeessa.', 'Juicy roasted pork served with a rich and flavorful barbecue sauce.', '/images/roast-barbecue-red-pork-sauce.webp', TRUE, 18.50, 2),
('Friteerattua porsaanlihaa hapanimeläkastikkeessa', 'Deep Fried Sweet and Sour Pork', 'Rapeaksi friteerattua porsaanlihaa makean ja happaman kastikkeen kera.', 'Crispy deep-fried pork served with a sweet and sour sauce.', '/images/porsaanliha-hapanimelakastikkeessa.webp', TRUE, 16.00, 2),
('Porsaanliha Kung Po', 'Pork Kung Po', 'Mehevää porsaanlihaa wokattuna chilin, valkosipulin, kasvisten ja cashewpähkinöiden kanssa mausteisessa kastikkeessa.', 'Tender pork stir-fried with chili, garlic, vegetables and cashew nuts in a spicy sauce.', '/images/porsas-kung-po.webp', TRUE, 18.50, 2),

/* Jälkiruuat (Category ID 3) */
('Friteerattua banaania', 'Deep Fried Banana', 'Kullanruskeaksi friteerattua banaania, joka on pinnalta rapeaa ja sisältä ihanan pehmeää.', 'Golden deep-fried banana, crispy on the outside and deliciously soft on the inside.', '/images/friteerattu-banaani.webp', TRUE, 5.50, 3),
('Paistettua vaniljajäätelöä', 'Fried Vanilla Ice Cream', 'Rapeaksi paneroitua ja nopeasti paistettua vaniljajäätelöä, tarjoiltuna kinuskikastikkeen kera.', 'Crispy breaded and quick-fried vanilla ice cream, served with caramel sauce.', '/images/paistettu_vaniljajaatelo.jpg', TRUE, 6.50, 3),
('Mangovanukas', 'Mango Pudding', 'Silkkisen pehmeä ja raikas mangon makuinen vanukas, tarjoiltuna tuoreen mangon kanssa.', 'Silky smooth and refreshing mango-flavored pudding, served with fresh mango.', '/images/mangovanukas.jpg', TRUE, 5.90, 3),

/* Juomat (Category ID 4) */
('Coca-cola 0,33L', 'Coca-cola 0,33L', NULL, NULL, '/images/cocacola.jpg', TRUE, 3.90, 4),
('Coca-cola ZERO 0,33L', 'Coca-cola ZERO 0,33L', NULL, NULL, '/images/coca-zero.webp', TRUE, 3.90, 4),
('Fanta 0,33L', 'Fanta 0,33L', NULL, NULL, '/images/fanta.jpg', TRUE, 3.90, 4),
('Kivennäisvesi 0,33L', 'Sparkling water 0,33L', NULL, NULL, '/images/kivennaisvesi.jpg', TRUE, 2.90, 4),
('Mansikka pillimehu 0,2L', 'Strawberry juice 0,2L', NULL, NULL, '/images/mansikka-pillimehu.webp', TRUE, 2.50, 4);

INSERT INTO Food_Restrictions (food_id, restriction_id) VALUES
(1, 1),  /* Kasvis Kevätkääryleet Laktoositon */
(2, 1),  /* Kana Kevätkääryleet Laktoositon */
(3, 1),  /* Kana-maissi keitto Laktoositon */
(3, 2),  /* Kana-maissi keitto Gluteeniton */
(4, 1),  /* Kantonin kanaa Laktoositon */
(6, 1),  /* Paistettua riisiä, kanaa ja vihanneksia Laktoositon */
(6, 2),  /* Paistettua riisiä, kanaa ja vihanneksia Gluteeniton */
(7, 1),  /* Peking naudanlihaa Laktoositon */
(8, 1),  /* Naudanliha Chop Suey Laktoositon */
(8, 2),  /* Naudanliha Chop Suey Gluteeniton */
(9, 2),  /* Naudanlihaa Satay-kastikkeessa Gluteeniton */
(10, 3), /* Tofua Chilikastikkeessa Vegaaninen */
(11, 3), /* Paistettua tofua wok-vihanneksilla Vegaaninen */
(12, 3), /* Vihanneksia ja cashewpähkinöitä Vegaaninen */
(12, 2), /* Vihanneksia ja cashewpähkinöitä Gluteeniton */
(13, 1), /* Paahdettua porsaanlihaa grillikastikkeessa Laktoositon */
(14, 1), /* Friteerattua porsaanlihaa hapanimeläkastikkeessa Laktoositon */
(15, 1), /* Porsaanliha Kung Po Laktoositon */
(18, 1), /* Mangovanukas Laktoositon */
(18, 2), /* Mangovanukas Gluteeniton */
(19, 1), /* Coca cola kaikki */
(19, 2),
(19, 3),
(20, 1), /* Coca cola zero kaikki */
(20, 2),
(20, 3),
(21, 1), /* Fanta kaikki */
(21, 2),
(21, 3),
(22, 1), /* kivennäisvesi kaikki */
(22, 2),
(22, 3),
(23, 1), /* pillimehu kaikki */
(23, 2),
(23, 3);

INSERT INTO Restaurant (info_text_fi, info_text_eng, phone_number, name, address, email, opening_hours) VALUES
(
  'Lämpimästi tervetuloa viihtyisään ja tilavaan ravintolaamme Leppävaaran ytimeen! Olemme erityisen lapsiystävällinen kohde, josta löytyy oma leikkinurkkaus perheen pienimmille sekä tilaa lastenvaunuille. Suuri, rauhoittava merivesiakvaario luo saliin ainutlaatuisen tunnelman, kun nautit tuoreista raaka-aineista valmistetuista kiinalaisista klassikoista.',
  'Warmly welcome to our cozy and spacious restaurant in the heart of Leppävaara! We are a particularly child-friendly spot featuring a dedicated play corner for little ones and plenty of room for strollers. A large, calming saltwater fish tank creates a unique ambiance in the dining room while you enjoy classic Chinese dishes made from fresh ingredients.',
  '040 9913146',
  'Kevätkääryle Espoo',
  'Leppävaarankatu 3, 02600 Espoo',
  'kevätkääryleEspoo@gmail.com',
  'ma-pe klo 10-20 la-su 12-20'
),
(
  'Koe perinteisen kiinalaisen keittiön ja modernin kaupunkityylin yhdistelmä aivan Kampin sykkeessä. Sisustuksemme hurmaa tyylikkäillä punaisilla lyhdyillä, tummalla puulla ja suurilla panoraamaikkunoilla, joista avautuu upea näkymä vilkkaaseen Helsingin keskustaan. Täydellinen pysähdyspaikka niin nopealle lounaalle kuin tunnelmalliselle illalliselle.',
  'Experience a blend of traditional Chinese cuisine and modern urban style right in the pulse of Kamppi. Our interior charms with elegant red lanterns, dark wood, and large panoramic windows offering great views of bustling central Helsinki. The perfect stop for both a quick lunch and an atmospheric dinner.',
  '040 8724534',
  'Kevätkääryle Helsinki',
  'Urho Kekkosen katu 1, 00100 Helsinki',
  'kevätkääryleHelsinki@gmail.com',
  'ma-pe klo 11-20 la klo 12-20 su klo 12-18'
),
(
  'Nauti aidon kiinalaisen ruoan mauista upeissa maisemissa Ratinan suvannon äärellä! Valoisasta ravintolasalistamme sekä kesäisin avoinna olevalta terassiltamme avautuu kaunis näkymä suoraan vesistölle. Ravintolamme rauhallinen sisustus ja sisätilojen pieni vesiputous tekevät ruokailuhetkestä rentouttavan elämyksen kaikenikäisille.',
  'Enjoy authentic Chinese flavors with stunning scenery right by the Ratina basin! Our bright dining room and summer terrace offer beautiful views overlooking the water. The peaceful decor and a soothing indoor water feature make dining with us a relaxing experience for guests of all ages.',
  '040 4467644',
  'Kevätkääryle Tampere',
  'Vuolteenkatu 1, 33100 Tampere',
  'kevätkääryleTampere@gmail.com',
  'ma-pe klo 10-20 la-su klo 12-22'
),
(
  'Astu sisään lämpimään keitaaseen keskellä Oulun vilinää! Ravintolamme tunnetaan kodikkaasta ja perheystävällisestä ilmapiiristä, jossa lapsille on tarjolla omat annosvaihtoehdot ja puuhakirjoja. Käsintehdyt puuveistokset, pehmeä valaistus ja avokeittiöstä kantautuva tuoreiden mausteiden tuoksu takaavat viihtyisän ruokailuhetken.',
  'Step into a warm oasis in the middle of Oulu! Our restaurant is known for its cozy, family-friendly atmosphere, offering special menu options and activity books for kids. Handcrafted wood carvings, soft lighting, and the aroma of fresh spices wafting from our open kitchen guarantee a welcoming visit.',
  '040 5793274',
  'Kevätkääryle Oulu',
  'Isokatu 25, 90100 Oulu',
  'kevätkääryleOulu@gmail.com',
  'ma-pe klo 10-20 la klo 12-20 su suljettu'
),
(
  'Tervetuloa herkuttelemaan Turun kävelykadun varrelle! Ravintolamme yhdistää historiallisen kivitalon tunnelman ja raikkaan itämaisen sisustuksen vehreine huonekasveineen. Ikkunapöydistä voit seurata Yliopistonkadun elämää samalla, kun nautit huolella valmistetuista, perinteisistä kiinalaisista makuelämyksistä.',
  'Welcome to dine right along Turku’s pedestrian street! Our restaurant combines the charm of a historic stone building with fresh Oriental decor and lush indoor plants. From our window tables, you can watch life go by on Yliopistonkatu while savoring carefully prepared, traditional Chinese culinary delights.',
  '040 8838754',
  'Kevätkääryle Turku',
  'Yliopistonkatu 20, 20100 Turku',
  'kevätkääryleTurku@gmail.com',
  'ma-pe klo 10-20 la-su 12-20'
);

/* Ravintolakohtainen menu */
DELETE FROM Restaurant_Food;

/* Lisätään kaikki ruoat jokaiseen ravintolaan */
INSERT INTO Restaurant_Food (restaurant_id, food_id)
SELECT r.restaurant_id, f.food_id
FROM Restaurant r
CROSS JOIN Food f;

/* Poista alkuruokia, pääruokia, jälkiruokia sekä juomia jokaisesta ravintolasta */

/* Espoosta poistettu:
Kana-maissikeitto, Naudanliha Chop Suey, Porsaanliha Kung Po, Fanta 0,33L*/
DELETE FROM Restaurant_Food
WHERE restaurant_id = 1 AND food_id IN (3, 8, 15, 21);

/* Helsingistä poistettu:
Kana Kevätkääryleet 4KPL, Kana-maissikeitto, Peking naudanlihaa, Tofua Chilikastikkeessa,
Paahdettua porsaanlihaa grillikastikkeessa, Paistettua vaniljajäätelöä*/
DELETE FROM Restaurant_Food
WHERE restaurant_id = 2 AND food_id IN (2, 3, 7, 10, 13, 17);

/* Tampereelta poistettu:
Kasvis Kevätkääryleet 4KPL, Kana Kung Po, Naudanlihaa Satay-kastikkeessa,
Friteerattua porsaanlihaa hapanimeläkastikkeessa, Mangovanukas */
DELETE FROM Restaurant_Food
WHERE restaurant_id = 3 AND food_id IN (1, 5, 9, 14, 18);

/* Oulusta poistettu:
Kasvis Kevätkääryleet 4KPL, Kana Kevätkääryleet 4KPL, Paistettua riisiä kanaa ja vihanneksia,
Vihanneksia ja cashewpähkinöitä, Friteerattua banaania, Coca-cola ZERO 0,33L*/
DELETE FROM Restaurant_Food
WHERE restaurant_id = 4 AND food_id IN (1, 2, 6, 12, 16, 20);

/* Turusta poistettu:
Kana-maissikeitto, Kantonin kanaa hapanimeläkastikkeessa, Paistettua tofua wok-vihanneksilla,
Porsaanliha Kung Po, Coca-cola 0,33L */
DELETE FROM Restaurant_Food
WHERE restaurant_id = 5 AND food_id IN (3, 4, 11, 15, 19);

INSERT INTO Admin (password_hash, username, restaurant_id) VALUES
('$2b$12$lBLLiyFQGwgvQ6G8BYnG.eHXgIwQyz1UgCSS0U8VaCvF.fzd.rkSq', 'admin1', 1),
('$2b$12$Nyp90Un5DVboys4RmRGYbumwWKsDUIlXHVUFmzoLuUvramCGoyA9C', 'admin2', 2),
('$2b$12$CRLN7eXwdXdS88He1YRIhuI9E3pskvrIPhbhin7J3DiMwK4PUUzdm', 'admin3', 3),
('$2b$12$YhJsX5Wgzeq9bo5ZVY1nCuC4g52295qjnThIx0YtiFnDeX9D50Uq6', 'admin4', 4),
('$2b$12$xV9.9/I/sny83lYgAGOAQeSYgqMiuXJ.RxE3xmM.zfOiW0ufuVIUG', 'admin5', 5);

INSERT INTO announcement (title, content, announcement_date, restaurant_id) VALUES
('Kevätkääryle nettisivut ja -tilaus ovat nyt auki!', 'Tilaa maukkaat ruoat Kevätkääryleestä suoraan kotisohvallesi uuden sivustomme kautta.', '2026.07.03', 1),
('Kevätkääryle nettisivut ja -tilaus ovat nyt auki!', 'Tilaa maukkaat ruoat Kevätkääryleestä suoraan kotisohvallesi uuden sivustomme kautta.', '2026.07.03', 2),
('Kevätkääryle nettisivut ja -tilaus ovat nyt auki!', 'Tilaa maukkaat ruoat Kevätkääryleestä suoraan kotisohvallesi uuden sivustomme kautta.', '2026.07.03', 3),
('Kevätkääryle nettisivut ja -tilaus ovat nyt auki!', 'Tilaa maukkaat ruoat Kevätkääryleestä suoraan kotisohvallesi uuden sivustomme kautta.', '2026.07.03', 4),
('Kevätkääryle nettisivut ja -tilaus ovat nyt auki!', 'Tilaa maukkaat ruoat Kevätkääryleestä suoraan kotisohvallesi uuden sivustomme kautta.', '2026.07.03', 5),
('Kevätkääryle saapuu Ouluun!', 'Tule herkulliselle lounaalle Oulun ravintolamme avajaisiin 25.10.2026. Avajaisten kunniaksi kaikista pääruoista -50%! Osoitteemme on Isokatu 25, 90100 Oulu.', '2026.09.15', 4),
('Turun ravintola kiinni', 'Kevätkääryle Turku on kiinni 1.10-8.10. remontin vuoksi. Pahoittelemme tästä aiheutuvaa haittaa. Olemme 9.10. lähtien normaalisti auki, tervetuloa!', '2026.09.20', 5),
('Halloween-kilpailu!', 'Pidämme halloween-asukilpailun 31.10.2026 kaikille 1-7 vuotiaille lapsille. Palkintona on jäätävän herkullisia herkkuja sekä karmaisevia juotavia. Kaikista jälkiruoista on -20% alennus, tervetuloa syömään koko perheen voimin!', '2026.10.01', 1);


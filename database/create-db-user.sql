-- example


CREATE USER 'myusername'@'localhost' IDENTIFIED BY 'mypassword';
GRANT ALL PRIVILEGES ON `wskcats`.* TO 'myusername'@'localhost';
FLUSH PRIVILEGES;

# Online Banking with Java, Spring Boot, Angular 2

Developed an Banking website which lets you deposit or withdraw money, schedule an appointment with a banker, view bank statements, transfer money between primary or savings account or with other customer.

Created two separate server:

- User Frontend
- Admin Portal

## User Frontend 

User-Front is a user-facing system and it includes modules such as User Signup/Login, Account, Transfer, Appointment, Transaction and User Profile.

## Admin Portal

It is mainly used by Admin and it involves User Account and Appointment modules. Admin can enable/disable Users, view statements of every Users, confirm an appointment.

## Technologies Used

**Front-end:** Html5/CSS3, JavaScript, TypeScript, JQuery, Bootstrap, Angular 22 and some JS plugins, JSON, Thymeleaf

**Back-end:** Java 17, Spring Boot 3.4, Spring Data, Spring Security 6, Hibernate 6, MySQL 8, Maven

Run `UserFront` with database credentials from the environment: `cd UserFront && DB_USERNAME=... DB_PASSWORD=... ./mvnw spring-boot:run` (optional: `DB_URL`, `ADMIN_PORTAL_ORIGIN`).

On a fresh database, seed the roles before the first signup: `INSERT INTO role (role_id, name) VALUES (1, 'ROLE_USER'), (2, 'ROLE_ADMIN');`


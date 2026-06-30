# MedLink – Medicine Sharing Platform

MedLink is a modern, responsive, full-stack web application designed to reduce medicine wastage by providing a platform where users can donate, request, or buy unused medications before they expire.

## 🚀 Key Features

* **AI-Assisted OCR Scan:** Uploading a medicine cover image automatically triggers server-side **Tesseract OCR (Tess4J)** to extract the Name, Manufacturer, Batch Number, Manufacturing Date, and Expiry Date. Form fields are autofilled, allowing verification and manual correction before listing.
* **Smart Marketplace Filters:** Browse approved listings with filters for Medicine Name, Category, City, Max Price, and Expiry Date range.
* **Claims & Checkout:** Claim items for free or purchase low-cost listings. Stocks decrease dynamically and notify donors instantly.
* **Public Patient Requests:** Patients can create requests describing specific needs, location, quantity, and contact options. Other members can directly mark requests as fulfilled, sending notification alerts.
* **Notifications Engine:** Alerts for donation verification approvals, requests fulfilled, and upcoming medicine expiries.
* **Admin Command Center:** Review user list, verify or reject pending listings queue, delete inappropriate posts, and monitor global analytics.
* **Theme Customization:** Complete light/dark mode theme system.

---

## 🛠️ Technology Stack

* **Frontend:** React (v18+), Vite, React Router DOM, Axios, Lucide React (premium UI icons), Vanilla CSS design tokens.
* **Backend:** Spring Boot (v3.2.0), Java 17, Spring Security + JWT Authentication, JPA/Hibernate, Tess4J (Tesseract OCR Wrapper), Springdoc OpenAPI (Swagger).
* **Database:** MySQL.

---

## 📁 Project Directory Structure

```text
medlink-antigravity/
├── database/
│   └── schema.sql                # MySQL Table and Index definitions
├── docs/
│   └── medlink_postman_collection.json  # Postman API Collection
├── backend/
│   ├── pom.xml                   # Maven configurations & dependencies
│   ├── uploads/                  # Local directory for uploaded listing images
│   └── src/main/
│       ├── java/com/medlink/     # Spring Boot application classes
│       │   ├── config/           # OpenAPI, CORS & Static Resources handlers
│       │   ├── controller/       # Rest API Controllers
│       │   ├── dto/              # Request / Response DTO models
│       │   ├── exception/        # Global Exception Handlers
│       │   ├── model/            # JPA MySQL Entity classes
│       │   ├── repository/       # Spring Data JPA Repository interfaces
│       │   ├── security/         # Security filters, CustomUserDetails, JWT providers
│       │   └── service/          # Business logic & Tesseract OCR parsing engine
│       └── resources/
│           └── application.properties # Server, database & security configurations
└── frontend/
    ├── package.json              # NPM modules & build commands
    ├── vite.config.js            # Vite build parameters
    ├── index.html                # Main web entry layout
    └── src/
        ├── App.jsx               # Routing, toast states & Theme gates
        ├── main.jsx              # DOM rendering setup
        ├── index.css             # Main styling stylesheet (light/dark schemes)
        ├── components/           # Reusable components (Navbar, Modal, Spinner, etc.)
        └── pages/                # Page layouts (Dashboard, Buy, Profile, Admin, etc.)
```

---

## ⚙️ Setup & Installation Instructions

### 1. Database Setup

1. Open your MySQL client (e.g. MySQL Workbench or CLI).
2. Connect to your server and run the script located in `database/schema.sql` to initialize the database:
   ```sql
   SOURCE database/schema.sql;
   ```
   *This initializes the `medlink_db` database and all required tables: `users`, `medicines`, `medicine_requests`, `transactions`, and `notifications`.*

---

### 2. Backend Setup (Spring Boot)

1. Navigate to the `backend/` directory.
2. Open `src/main/resources/application.properties` and customize the database username/password to match your local MySQL configuration:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/medlink_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
   spring.datasource.username=root
   spring.datasource.password=YOUR_PASSWORD_HERE
   ```
3. **Important Note on OCR Engine:** The backend uses Tess4J, which requires native Tesseract libraries. 
   * **If Tesseract is installed:** The backend automatically tries to run OCR using language parameters from your system `TESSDATA_PREFIX` or the `./tessdata` directory.
   * **If Tesseract is missing:** The backend logs a warning and gracefully activates a **smart fallback simulation**. Based on the uploaded filename (e.g., uploading a file named `dolo.jpg` or `paracetamol.png`), it returns realistic metadata without throwing errors or crashing.
4. Compile the project and start the server:
   ```bash
   mvn clean install
   mvn spring-boot:run
   ```
   *The backend server will launch on [http://localhost:8080](http://localhost:8080).*

---

### 3. Frontend Setup (React + Vite)

1. Navigate to the `frontend/` directory.
2. Install npm package dependencies:
   ```bash
   npm install
   ```
3. Run the frontend application in development mode:
   ```bash
   npm run dev
   ```
   *The Vite application will start on [http://localhost:5173](http://localhost:5173).*

---

## 🔐 Authentication & Roles Seeding

1. **User Sign Up:** Register a user using the Signup form on the frontend. The standard role assigned is `USER`.
2. **Admin Account Seeding:** To test Administrative features (listings verification queue, analytics, user lists), **register an account using the email address `admin@medlink.com`**. The backend automatically grants the `ADMIN` role to this email address on signup, providing instant access to the Admin Panel.

---

## 📖 API Documentation & Testing

* **Swagger/OpenAPI UI:** When the Spring Boot backend is running, access the interactive Swagger interface at:
  [http://localhost:8080/swagger-ui/index.html](http://localhost:8080/swagger-ui/index.html)
* **Postman Collection:** Import the JSON file located at `docs/medlink_postman_collection.json` into Postman to test all endpoints (Authentication, Profile details, Medicines list, Claim checkout, Notifications, OCR scans, and Admin statistics).

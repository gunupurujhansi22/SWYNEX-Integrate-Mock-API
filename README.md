# Global ServiceHub

## 1. Project Overview

Global ServiceHub is a responsive web-based service booking platform designed to help users explore available services, view service details, and book services through a simple and user-friendly interface.

The project includes service discovery, booking management, currency conversion, language selection, a voice assistant interface, and an administrative dashboard.

As part of the SWYNEX Web Development Internship, the project was progressively enhanced through booking form implementation and mock API integration.

## 2. Features

- Responsive and user-friendly homepage.
- Service listings with category filters.
- Service search functionality.
- Service booking form.
- Booking form validation.
- Booking confirmation with generated booking ID.
- My Bookings section.
- Admin dashboard with service analytics.
- Currency converter using the Frankfurter API.
- Currency conversion history.
- Language selection interface.
- Voice assistant interface.
- Custom dark wrench cursor that follows mouse movement.
- Mobile-responsive layout.
- Express-based mock API integration.
- API loading and error handling.
- Server-side booking validation.

## 3. Technologies Used

- HTML5 – Website structure.
- CSS3 – Styling and responsive design.
- JavaScript – Interactive functionality.
- Node.js – JavaScript runtime environment.
- Express.js – Backend API development.
- CORS – Cross-origin request support.
- REST API – Communication between frontend and backend.
- Browser Local Storage – Storage for applicable frontend features.
- Frankfurter API – Currency exchange rate information.
- CSV – Supplied synthetic practice dataset.

## 4. Project Structure

```text
Global-ServiceHub/
│
├── index.html
├── services.html
├── booking.html
├── admin-dashboard.html
│
├── style.css
├── script.js
├── services.js
├── booking.js
├── currency.js
├── admin.js
├── cursor.js
│
├── practice-data.csv
├── data-dictionary.csv
├── validation-template.csv
│
├── server.js
├── package.json
├── package-lock.json
│
├── assets/
├── evidence/
│
└── README.md
```

## 5. How to Run the Project

### Prerequisites

- Node.js and npm.
- Visual Studio Code.
- Live Server extension.

### Step 1: Open the project

Open the `Global-ServiceHub` project folder in Visual Studio Code.

### Step 2: Install dependencies

Open the VS Code terminal and execute:

```bash
npm install
```

### Step 3: Start the mock API server

Run:

```bash
node server.js
```

The server starts at:

```text
http://localhost:3001
```

Keep this terminal running while using the website.

### Step 4: Start the frontend

Open `index.html` using the VS Code Live Server extension.

### Step 5: Explore the application

- Navigate to the Services page.
- Explore available services and filters.
- Select a service.
- Complete the booking form.
- Submit a booking.
- Check the My Bookings section.

## 6. Data and Storage

### Service Dataset

The project uses the supplied `practice-data.csv` synthetic dataset.

The following fields are preserved:

| Field | Description |
|---|---|
| service_id | Unique service identifier |
| name | Service name |
| duration_min | Service duration in minutes |
| price | Supplied price value |
| available_slot | Available service slot |

The dataset contains 24 service records.

### Booking Storage

- Task 2 used browser Local Storage for booking records.
- Task 3 introduces an Express mock API for booking operations.
- Task 3 bookings are maintained in an in-memory server array.
- Booking records are temporary and reset when the API server restarts.

### Currency Data

- Currency conversion uses the Frankfurter API.
- Conversion history is maintained in the browser.

## 7. SWYNEX Internship – Task 2: Implement Booking Form

### Objective

Improve the existing service booking form by displaying service details and implementing input validation with clear, actionable error messages.

### Changes Implemented

- Added service duration and price fields to the booking form.
- Loaded service details from `practice-data.csv`.
- Added validation for customer name, email address, and phone number.
- Added service-record validation for required fields and documented constraints.
- Displayed clear validation messages for invalid inputs.
- Included duration and price in booking records.
- Updated the My Bookings section to display saved service details.

### Input Data

- `practice-data.csv` – supplied synthetic practice dataset.
- `data-dictionary.csv` – field descriptions, examples, and units.
- Original input data was preserved while changes were made in the working project copy.

### Validation and Testing

| Test ID | Test case | Expected result | Observed result |
|---|---|---|---|
| T01 | Normal booking input | Booking should be confirmed | Booking confirmed successfully |
| T02 | Missing required input | Validation error should appear | Required-field validation appeared |
| T03 | Invalid phone number | Invalid phone number should be rejected | Browser displayed a format validation message |

All three test cases passed. Screenshots are retained as evidence.

### Assumptions

- Practice records and customer details used for testing are fictional.
- Phone numbers must contain exactly 10 digits.
- Customer names must contain 2–50 letters and spaces.
- Service duration and price must be positive values.
- Price currency is not specified in the supplied dataset.

### Task 2 Conclusion

The booking form was enhanced with service information, input validation, actionable error messages, and improved booking display.

## 8. SWYNEX Internship – Task 3: Integrate Mock API

### Objective

Integrate a mock backend API into the existing service booking website to retrieve service information and submit booking details through HTTP requests.

### Backend Implementation

A local mock API was developed using Node.js and Express.js.

The backend uses the supplied `practice-data.csv` file as its service data source.

CORS middleware is enabled to allow frontend requests to the local API server.

### API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check API server status |
| GET | `/api/services` | Retrieve all available services |
| GET | `/api/bookings` | Retrieve submitted bookings |
| POST | `/api/bookings` | Create a new booking |

### Frontend Integration

- Updated the Services page to retrieve service information from the mock API.
- Updated the booking page to retrieve selected service details through the API.
- Integrated booking submission using HTTP POST requests.
- Added API response handling.
- Added error handling for failed requests.
- Displayed booking confirmation after successful submission.
- Updated My Bookings to retrieve booking records from the API.

### Server-Side Validation

The mock API checks:

- Required booking fields.
- Whether the selected service ID exists.
- Booking date format.
- Whether the selected slot matches the service's available slot.
- Whether the same service slot is already booked for the selected date.

Invalid requests receive appropriate HTTP error responses.

### API Validation and Testing

| Test ID | Test case | Expected result | Observed result | Status |
|---|---|---|---|---|
| T01 | Normal booking input | HTTP 201 – Booking created successfully | Booking created and displayed in My Bookings | PASS |
| T02 | Missing or empty input | HTTP 400 – Required fields error | All required booking fields must be provided | PASS |
| T03 | Invalid service ID | HTTP 400 – Invalid service ID | Invalid service ID | PASS |

The API validation cases were tested using PowerShell requests.

The services endpoint was also verified to return 24 service records.

Evidence screenshots are maintained in the `evidence` folder.

### Assumptions and Decisions

- The supplied synthetic dataset is used without replacing its original field names.
- The backend runs locally on port 3001.
- Express.js is used to implement the mock API.
- JSON is used for API request and response data.
- Booking records are stored temporarily in server memory.
- No external production database is required.
- The supplied price field is preserved without assuming a currency.
- The API is intended for local internship demonstration and testing.

### Setup and Reproducibility

1. Open the project folder in Visual Studio Code.
2. Install the dependencies using `npm install`.
3. Start the API server using `node server.js`.
4. Start the frontend using Live Server.
5. Open the Services page.
6. Select a service and submit a booking.
7. Verify the booking confirmation.
8. Open My Bookings to verify retrieved records.
9. Test missing input and invalid service ID requests.

### Limitations

- Booking records are stored in memory and reset when the server restarts.
- The API is available locally and is not deployed to a production hosting environment.
- No production database is connected.
- No authentication or authorization is implemented.
- No real payment processing is implemented.
- The project uses synthetic practice data.

### Task 3 Conclusion

The existing service booking website was successfully integrated with a local Express mock API. Service retrieval, booking submission, booking retrieval, and server-side validation were implemented and tested.

## 9. Overall Limitations

- The admin dashboard does not include authentication.
- Currency rates are reference rates and may not represent real-time transaction rates.
- The backend is designed for local demonstration.
- Booking records are temporary.
- Internet access is required for currency conversion API functionality.

## 10. Future Enhancements

- Production backend deployment.
- Database integration.
- User authentication and authorization.
- Online payment integration.
- Persistent booking management.
- Advanced service management.
- Improved multilingual support.

## 11. Conclusion

Global ServiceHub demonstrates the development of a responsive service discovery and booking platform using frontend technologies and backend API integration.

Through the SWYNEX internship tasks, the project was enhanced with booking form validation, service data retrieval, mock API integration, booking submission, and server-side validation.

The project provides practical experience in frontend development, backend development, REST API communication, and application testing.
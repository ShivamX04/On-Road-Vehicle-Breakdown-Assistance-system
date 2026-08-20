# On-Road Vehicle Breakdown Assistance

A MERN-stack web application that connects customers with mechanics for roadside vehicle breakdown assistance. Customers can request assistance with their current location, while mechanics can receive, approve, reject, and manage service requests in real time.

## Features

### Customer

- Customer registration and login
- JWT-based authentication
- Profile management
- Forgot/reset password functionality
- Request roadside vehicle assistance
- Select service type
- Capture current GPS location
- View service request status
- Receive mechanic details after approval
- View mechanic contact information
- Responsive customer dashboard

### Mechanic

- Mechanic registration and login
- JWT-based authentication
- Toggle mechanic availability
- Receive service requests
- View customer details
- View customer location
- Open customer location in Google Maps
- Navigate to customer location
- Contact customer through WhatsApp
- Approve or reject service requests
- Manage mechanic profile

### Real-Time Communication

Socket.IO provides real-time communication between customers and mechanics.

- New service requests can be communicated to mechanics in real time.
- Customers receive approval notifications in real time.
- Customer and mechanic dashboards update based on service-request activity.

## Technologies Used

### Frontend

- React.js
- React Router
- Axios
- Socket.IO Client
- Material UI
- React Bootstrap
- Bootstrap
- React Icons
- Lottie Animations
- CSS

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Socket.IO
- Nodemailer

## Project Structure

```text
On_Road_Vehicle_Breakdown_Assisstance-main/
│
├── backend/
│   ├── .gitignore
│   ├── index.js
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── Assests/
│   │   │   ├── css/
│   │   │   └── images/
│   │   ├── Components/
│   │   ├── api.js
│   │   ├── socket.js
│   │   ├── index.css
│   │   └── index.js
│   ├── package.json
│   └── package-lock.json
│
├── package-lock.json
└── README.md
import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import Home from './Components/Home';
import Login from './Components/Login';
import Register from './Components/register';
import ServiceRequest from './Components/ServiceRequest';
import Dashboard from './Components/userDashboard';
import ContactUs from './Components/ContactUs';
import MechanicDashboard from './Components/MechanicDashboard';
import ForgotPassword from './Components/ForgotPassword';
import Help from './Components/Help';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Home />,
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  {
    path: '/service',
    element: <ServiceRequest />,
  },
  {
    path: '/forgotpassword',
    element: <ForgotPassword />,
  },
  {
    path: '/dashboard',
    element: <Dashboard />,
  },
  {
    path: '/mechanicdashboard',
    element: <MechanicDashboard />,
  },
  {
    path: '/contactus',
    element: <ContactUs />,
  },
  {
    path: '/help',
    element: <Help />,
  },
]);

createRoot(document.getElementById('root')).render(
  <RouterProvider router={router} />
);
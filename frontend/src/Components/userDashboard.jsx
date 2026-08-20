import React, { useState, useEffect } from "react";
import api from "../api";
import { useNavigate, useLocation } from "react-router-dom";
import "../Assests/css/userDashboard.css";
import LoadingPage from "./Loading_car";
import socket from "../socket";

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [Loading, setLoading] = useState(true);
  const [userInfo, setUserInfo] = useState({});
  const [bookingHistory, setBookingHistory] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [mechanic, setMechanic] = useState(null);

  const [isEditing, setIsEditing] = useState(false);

  const [editForm, setEditForm] = useState({
    name: "",
    username: "",
    phoneNumber: "",
    email: "",
  });

  /* =========================================
     OPEN EDIT PROFILE FROM HEADER
  ========================================= */

  useEffect(() => {
    if (location.state?.openEditProfile) {
      setIsEditing(true);

      /*
        Clear the navigation state after opening
        the modal so refreshing the dashboard
        doesn't open the modal again.
      */

      navigate("/dashboard", {
        replace: true,
        state: null,
      });
    }
  }, [location.state, navigate]);

  /* =========================================
     FETCH USER + BOOKINGS
  ========================================= */

  useEffect(() => {
    console.log("Dashboard loaded");

    const timer = setTimeout(() => {
      setLoading(false);
    }, 1200);

    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");

    /* =========================================
       CHECK LOGIN
    ========================================= */

    if (!token) {
      navigate("/login");
      return;
    }

    /* =========================================
       JOIN SOCKET ROOM
    ========================================= */

    if (userId) {
      console.log("Joining room:", userId);

      socket.emit("joinRoom", userId);

      socket.on("requestApproved", (data) => {
        console.log("Notification received:", data);

        setMechanic({
          name: data.mechanicName,
          phone: data.mechanicPhone,
        });

        alert(
          `✅ ${data.message}

Mechanic: ${data.mechanicName}

Phone: ${data.mechanicPhone}`
        );

        /* Refresh bookings */

        fetchBookings();
      });
    }

    /* =========================================
       GET USER INFORMATION
    ========================================= */

    api
      .get("/user-info", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((response) => {
        console.log("User information:", response.data);

        setUserInfo(response.data);

        setEditForm({
          name: response.data.name || "",
          username: response.data.username || "",
          phoneNumber: response.data.phoneNumber || "",
          email: response.data.email || "",
        });
      })
      .catch((error) => {
        console.error(
          "Error fetching user information:",
          error
        );
      });

    /* =========================================
       GET BOOKINGS
    ========================================= */

    fetchBookings();

    /* =========================================
       CLEANUP
    ========================================= */

    return () => {
      clearTimeout(timer);

      socket.off("requestApproved");
    };
  }, [navigate]);

  /* =========================================
     FETCH BOOKINGS
  ========================================= */

  const fetchBookings = () => {
    const token = localStorage.getItem("token");

    api
      .get("/service-requests/user", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((response) => {
        console.log(
          "Booking history:",
          response.data
        );

        setBookingHistory(response.data);
      })
      .catch((error) => {
        console.error(
          "Error fetching bookings:",
          error
        );
      });
  };

  /* =========================================
     DELETE PROFILE
  ========================================= */

  const handleDelete = () => {
    const userId = userInfo._id;

    const confirmDelete = window.confirm(
      "Are you sure you want to delete your profile? This action cannot be undone."
    );

    if (!confirmDelete) return;

    api
      .delete(`/delete-profile/${userId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem(
            "token"
          )}`,
        },
      })
      .then(() => {
        alert(
          "Your profile has been deleted successfully."
        );

        localStorage.removeItem("token");
        localStorage.removeItem("userId");

        navigate("/register");
      })
      .catch((error) => {
        console.error(
          "Error deleting profile:",
          error
        );

        alert(
          "There was an error deleting your profile."
        );
      });
  };

  /* =========================================
     LOGOUT
  ========================================= */

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");

    navigate("/login");
  };

  /* =========================================
     BACK HOME
  ========================================= */

  const handleBack = () => {
    navigate("/");
  };

  /* =========================================
     BOOKING DETAILS
  ========================================= */

  const viewDetails = (booking) => {
    console.log(
      "Selected booking:",
      booking
    );

    setSelectedBooking(booking);
  };

  /* =========================================
     EDIT PROFILE
  ========================================= */

  const handleEditChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value,
    });
  };

  /* =========================================
     UPDATE PROFILE
  ========================================= */

  const handleUpdateSubmit = (e) => {
    e.preventDefault();

    api
      .put(
        `/user/update/${userInfo._id}`,
        editForm,
        {
          headers: {
            Authorization:
              `Bearer ${localStorage.getItem(
                "token"
              )}`,
          },
        }
      )
      .then((response) => {
        console.log(
          "Profile updated:",
          response.data
        );

        alert(
          "Profile updated successfully!"
        );

        setUserInfo({
          ...userInfo,
          ...editForm,
        });

        setIsEditing(false);
      })
      .catch((error) => {
        console.error(
          "Error updating profile:",
          error.response
            ? error.response.data
            : error.message
        );

        alert("Error updating profile");
      });
  };

  /* =========================================
     LOADING
  ========================================= */

  if (Loading) {
    return <LoadingPage />;
  }

  /* =========================================
     DASHBOARD DATA
  ========================================= */

  const totalBookings =
    bookingHistory.length;

  const activeBookings =
    bookingHistory.filter(
      (booking) =>
        booking.status !== "Completed" &&
        booking.status !== "Cancelled"
    ).length;

  const completedBookings =
    bookingHistory.filter(
      (booking) =>
        booking.status === "Completed"
    ).length;

  const latestBooking =
    bookingHistory.length > 0
      ? bookingHistory[0]
      : null;

  return (
    <div className="dashboard-page">

      {/* =====================================
          MAIN DASHBOARD
      ===================================== */}

      <main className="dashboard-main">

        <div className="dashboard-inner">

          {/* =================================
              HERO
          ================================= */}

          <section className="dashboard-hero">

            <div className="hero-text">

              <div className="eyebrow">
                CUSTOMER DASHBOARD
              </div>

              <h1>
                Good afternoon{" "}
                <span>
                  {userInfo.name || "User"}
                </span>{" "}
                👋
              </h1>

              <p>
                Manage your roadside assistance
                requests and keep track of your
                vehicle support.
              </p>

            </div>

            <button
              className="request-assistance-btn"
              onClick={() =>
                navigate("/service")
              }
            >
              <span>+</span>
              Request Assistance
            </button>

          </section>


          {/* =================================
              STAT CARDS
          ================================= */}

          <section className="stats-grid">

            {/* TOTAL BOOKINGS */}

            <div className="stat-card">

              <div className="stat-icon stat-icon-orange">
                🚗
              </div>

              <div className="stat-content">

                <span>
                  Total Bookings
                </span>

                <strong>
                  {totalBookings}
                </strong>

              </div>

            </div>


            {/* ACTIVE REQUESTS */}

            <div className="stat-card">

              <div className="stat-icon stat-icon-blue">
                🔧
              </div>

              <div className="stat-content">

                <span>
                  Active Requests
                </span>

                <strong>
                  {activeBookings}
                </strong>

              </div>

            </div>


            {/* COMPLETED */}

            <div className="stat-card">

              <div className="stat-icon stat-icon-green">
                ✓
              </div>

              <div className="stat-content">

                <span>
                  Completed
                </span>

                <strong>
                  {completedBookings}
                </strong>

              </div>

            </div>


            {/* SUPPORT */}

            <div className="stat-card">

              <div className="stat-icon stat-icon-purple">
                🛠
              </div>

              <div className="stat-content">

                <span>
                  Available Support
                </span>

                <strong>
                  24/7
                </strong>

              </div>

            </div>

          </section>


          {/* =================================
              RECENT BOOKINGS
          ================================= */}

          <section className="dashboard-content-grid">

            {/* RECENT BOOKINGS */}

            <div className="recent-bookings-card">

              <div className="section-header">

                <div>

                  <div className="section-label">
                    ACTIVITY
                  </div>

                  <h2>
                    Recent Bookings
                  </h2>

                </div>

                <span className="booking-count">
                  {totalBookings} total
                </span>

              </div>


              {/* NO BOOKINGS */}

              {bookingHistory.length === 0 ? (

                <div className="empty-bookings">

                  <div className="empty-icon">
                    🚗
                  </div>

                  <h3>
                    No bookings yet
                  </h3>

                  <p>
                    You don't have any roadside
                    assistance requests yet.
                  </p>

                  <button
                    onClick={() =>
                      navigate("/service")
                    }
                  >
                    Request Assistance
                  </button>

                </div>

              ) : (

                <div className="recent-bookings-list">

                  {bookingHistory
                    .slice(0, 5)
                    .map(
                      (
                        booking,
                        index
                      ) => (

                        <div
                          className="recent-booking-item"
                          key={
                            booking._id ||
                            index
                          }
                        >

                          <div className="booking-service-icon">
                            🚗
                          </div>

                          <div className="booking-service-info">

                            <h3>
                              {
                                booking.serviceType
                              }
                            </h3>

                            <p>
                              Roadside assistance
                              request
                            </p>

                          </div>

                          <div
                            className={`booking-status ${
                              booking.status
                                ?.toLowerCase()
                                .replace(
                                  /\s/g,
                                  "-"
                                )
                            }`}
                          >

                            <span></span>

                            {booking.status}

                          </div>

                          <button
                            className="view-booking-btn"
                            onClick={() =>
                              viewDetails(
                                booking
                              )
                            }
                          >
                            View →
                          </button>

                        </div>

                      )
                    )}

                </div>

              )}

            </div>


            {/* =================================
                QUICK ACTIONS
            ================================= */}

            <div className="quick-actions-card">

              <div className="section-label">
                QUICK ACTIONS
              </div>

              <h2>
                Need assistance?
              </h2>

              <p>
                Get help with your vehicle quickly.
              </p>


              {/* REQUEST ASSISTANCE */}

              <button
                className="quick-action"
                onClick={() =>
                  navigate("/service")
                }
              >

                <div className="quick-action-icon">
                  🚨
                </div>

                <div>

                  <strong>
                    Request Assistance
                  </strong>

                  <span>
                    Get help with your vehicle
                  </span>

                </div>

                <span className="quick-arrow">
                  →
                </span>

              </button>


              {/* HELP */}

              <button
                className="quick-action"
                onClick={() =>
                  navigate("/help")
                }
              >

                <div className="quick-action-icon">
                  ❓
                </div>

                <div>

                  <strong>
                    Need Help?
                  </strong>

                  <span>
                    Find answers and support
                  </span>

                </div>

                <span className="quick-arrow">
                  →
                </span>

              </button>


              {/* BACK HOME */}

              <button
                className="quick-action"
                onClick={handleBack}
              >

                <div className="quick-action-icon">
                  🏠
                </div>

                <div>

                  <strong>
                    Back to Home
                  </strong>

                  <span>
                    Return to main website
                  </span>

                </div>

                <span className="quick-arrow">
                  →
                </span>

              </button>

            </div>

          </section>


          {/* =================================
              ACTIVE ASSISTANCE
          ================================= */}

          {latestBooking &&
            latestBooking.status !==
              "Completed" &&
            latestBooking.status !==
              "Cancelled" && (

              <section className="active-assistance-card">

                <div className="active-header">

                  <div>

                    <div className="live-status">

                      <span></span>

                      LIVE

                    </div>

                    <h2>
                      Active Assistance
                    </h2>

                  </div>

                  <div className="active-status">
                    {latestBooking.status}
                  </div>

                </div>


                <div className="active-booking">

                  <div className="active-booking-icon">
                    🚗
                  </div>

                  <div className="active-booking-info">

                    <h3>
                      {
                        latestBooking.serviceType
                      }
                    </h3>

                    <p>
                      Your service request is
                      being processed.
                    </p>

                  </div>

                  <button
                    className="active-view-btn"
                    onClick={() =>
                      viewDetails(
                        latestBooking
                      )
                    }
                  >
                    View Booking →
                  </button>

                </div>

              </section>

            )}

        </div>

      </main>


      {/* =====================================
          EDIT PROFILE MODAL
      ===================================== */}

      {isEditing && (

        <div className="booking-details-overlay">

          <div className="booking-details-card edit-profile-modal">

            <h2>
              Edit Profile
            </h2>


            <form
              onSubmit={
                handleUpdateSubmit
              }
            >

              {/* NAME */}

              <label>
                Name
              </label>

              <input
                type="text"
                name="name"
                value={
                  editForm.name
                }
                onChange={
                  handleEditChange
                }
              />


              {/* USERNAME */}

              <label>
                Username
              </label>

              <input
                type="text"
                name="username"
                value={
                  editForm.username
                }
                onChange={
                  handleEditChange
                }
              />


              {/* PHONE */}

              <label>
                Phone Number
              </label>

              <input
                type="tel"
                name="phoneNumber"
                value={
                  editForm.phoneNumber
                }
                onChange={
                  handleEditChange
                }
              />


              {/* EMAIL */}

              <label>
                Email
              </label>

              <input
                type="email"
                name="email"
                value={
                  editForm.email
                }
                onChange={
                  handleEditChange
                }
              />


              {/* MODAL BUTTONS */}

              <div className="edit-modal-buttons">

                <button
                  type="submit"
                >
                  Save Changes
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setIsEditing(false)
                  }
                >
                  Cancel
                </button>

              </div>

            </form>

          </div>

        </div>

      )}


      {/* =====================================
          BOOKING DETAILS MODAL
      ===================================== */}

      {selectedBooking && (

        <div className="booking-details-overlay">

          <div className="booking-details-card">

            <h2>
              Booking Details
            </h2>


            <p>

              <strong>
                Name:
              </strong>{" "}

              {
                selectedBooking.customerName
              }

            </p>


            <p>

              <strong>
                Service:
              </strong>{" "}

              {
                selectedBooking.serviceType
              }

            </p>


            <p>

              <strong>
                Status:
              </strong>{" "}

              {
                selectedBooking.status
              }

            </p>


            <p>

              <strong>
                Location:
              </strong>{" "}

              {typeof selectedBooking.location ===
              "object"
                ? `${selectedBooking.location.latitude}, ${selectedBooking.location.longitude}`
                : selectedBooking.location ||
                  "Location not specified"}

            </p>


            {/* =================================
                MECHANIC DETAILS
            ================================= */}

            {selectedBooking.status ===
              "Approved" &&
              selectedBooking.mechanicId && (

                <div className="mechanic-details">

                  <h3>
                    Mechanic Details
                  </h3>

                  <p>

                    <strong>
                      Name:
                    </strong>{" "}

                    {
                      selectedBooking
                        .mechanicId
                        .Name
                    }

                  </p>

                  <p>

                    <strong>
                      Phone:
                    </strong>{" "}

                    {
                      selectedBooking
                        .mechanicId
                        .mobile
                    }

                  </p>

                </div>

              )}


            <button
              onClick={() =>
                setSelectedBooking(null)
              }
            >
              Close
            </button>

          </div>

        </div>

      )}

    </div>
  );
};

export default Dashboard;
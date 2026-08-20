import React, { useState, useEffect, useRef } from 'react';
import '../Assests/css/Navbar.css';
import { Link, useNavigate } from 'react-router-dom';
import logoo from "../Assests/images/13;14.png";
import api from "../api";

function Header() {
  const navigate = useNavigate();

  const [userInfo, setUserInfo] = useState({});
  const [showProfile, setShowProfile] = useState(false);

  const profileRef = useRef(null);

  const isLoggedIn = localStorage.getItem('token') !== null;

  // Get logged-in user's information
  useEffect(() => {
    if (!isLoggedIn) return;

    api.get("/user-info", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`
      }
    })
      .then((response) => {
        setUserInfo(response.data);
      })
      .catch((error) => {
        console.error("Error fetching user information:", error);
      });
  }, [isLoggedIn]);

  // Close popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setShowProfile(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    navigate('/login');
  };

  const handleEditProfile = () => {
  setShowProfile(false);

  navigate("/dashboard", {
    state: {
      openEditProfile: true,
    },
  });
};

  return (
    <header className="navbar">

      {/* LOGO */}
      <div className="icon">
        <img
          src={logoo}
          alt="Road Vehicle Breakdown Assistance"
          className="ligo"
        />
      </div>

      {/* NAVIGATION */}
      <div className="Menu">
        <ul className="ul">

          {isLoggedIn && (
            <li>
              <Link to="/dashboard">Dashboard</Link>
            </li>
          )}

          <li>
            <Link to="/help">Help</Link>
          </li>

          {!isLoggedIn ? (
            <>
              <li>
                <Link to="/login">Login</Link>
              </li>

              <li>
                <Link to="/register" className="as">
                  Register
                </Link>
              </li>
            </>
          ) : (

            /* PROFILE */
            <li
              className="profile-wrapper"
              ref={profileRef}
            >

              <div
                className="profile-trigger"
                onClick={() => setShowProfile(!showProfile)}
              >

                <div className="profile-avatar">
                  {userInfo.name
                    ? userInfo.name.charAt(0).toUpperCase()
                    : "U"}
                </div>

                <div className="profile-name">
                  {userInfo.name || "User"}
                </div>

                <span className="profile-arrow">
                  {showProfile ? "▲" : "▼"}
                </span>

              </div>


              {/* ACCOUNT POPUP */}
              {showProfile && (
                <div className="profile-popup">

                  <div className="popup-header">

                    <div className="popup-avatar">
                      {userInfo.name
                        ? userInfo.name.charAt(0).toUpperCase()
                        : "U"}
                    </div>

                    <div>
                      <h3>
                        {userInfo.name || "User"}
                      </h3>

                      <p>
                        @{userInfo.username || "username"}
                      </p>
                    </div>

                  </div>


                  <div className="popup-divider"></div>


                  <div className="profile-info">

                    <div className="profile-info-item">
                      <span className="info-icon">📞</span>

                      <div>
                        <small>Phone</small>
                        <strong>
                          {userInfo.phoneNumber || "Not available"}
                        </strong>
                      </div>
                    </div>


                    <div className="profile-info-item">
                      <span className="info-icon">✉</span>

                      <div>
                        <small>Email</small>
                        <strong>
                          {userInfo.email || "Not available"}
                        </strong>
                      </div>
                    </div>

                  </div>


                  <div className="popup-actions">

                    <button
                      className="edit-profile-btn"
                      onClick={handleEditProfile}
                    >
                      Edit Profile
                    </button>

                    <button
                      className="signout-btn"
                      onClick={handleLogout}
                    >
                      Sign out
                    </button>

                  </div>

                </div>
              )}

            </li>
          )}

        </ul>
      </div>

    </header>
  );
}

export default Header;
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from "../api";
import '../Assests/css/MechanicDashboard.css';
import LoadingPage from './Loading_car.jsx';
import facebookIcon from '../Assests/images/facebook.png';
import twitterIcon from '../Assests/images/twitter.png';
import instagramIcon from '../Assests/images/instagram.png';
import socket from "../socket"; // Import the socket instance

const MechanicDashboard = () => {
    const [isAvailable, setIsAvailable] = useState(false);
    const [mechanicName, setMechanicName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [userName, setUserName] = useState('');
    const [email, setEmail] = useState('');
    const [loading, setLoading]= useState(true);
    const [mechanicId, setMechanicId] = useState('');
    const [serviceRequest, setServiceRequest] = useState([]);
    const [isModelOpen, setIsModelOpen] = useState(false);
    const [newServiceAvailable, setNewServiceAvailable] = useState('');
    const [requestcount, setRequestcount] = useState(0);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({
        name: '',
        username: '',
        phoneNumber: '',
        email: '',
    });
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    // Fetch mechanic details and handle new service requests
useEffect(() => {
    const timer = setTimeout(() => {
        setLoading(false);
    }, 2000);

    if (!token) {
        console.error("No token found in localStorage.");
        navigate("/login");
        return;
    }

    api.get("/mechanic/details", {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    })
    .then((res) => {
        setIsAvailable(res.data.isAvailable);
        setMechanicName(res.data.name || "");
        setUserName(res.data.UserName);
        setPhoneNumber(res.data.PhoneNumber);
        setEmail(res.data.Email);
        setMechanicId(res.data.mechanicId);

        const mechanicId = res.data.mechanicId;

        // 👇 PUT IT HERE
        if (socket.connected) {
    socket.emit("joinRoom", mechanicId);
} else {
    socket.on("connect", () => {
        socket.emit("joinRoom", mechanicId);
    });
}
        console.log("Joined room:", mechanicId);

        return api.get(`/user/${mechanicId}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
    })
    .then((res) => {
        const requests = res.data.requests || [];
        setServiceRequest(requests);
        setRequestcount(requests.length);
        setNewServiceAvailable(requests.length > 0);
    })
    .catch((err) => {
        console.error(err);
    });

    return () => clearTimeout(timer);

}, [token, navigate]);

useEffect(() => {
    socket.on("newRequest", (request) => {
        console.log("New Request Received:", request);

        setServiceRequest((prev) => [request, ...prev]);

        setRequestcount((prev) => prev + 1);

        setNewServiceAvailable(true);

        // Automatically open modal
        setIsModelOpen(true);
    });

    return () => {
        socket.off("newRequest");
    };
}, []);
 
    const handleWhatsApp = (phoneNumber, customerName) => {
    const cleanedNumber = phoneNumber.replace(/\D/g, "");

    const whatsappNumber = cleanedNumber.startsWith("91")
        ? cleanedNumber
        : `91${cleanedNumber}`;

    const message = encodeURIComponent(
`Hello ${customerName},

I am the mechanic assigned to your roadside assistance request.

I have received your request and I am on my way to your location.

Thank you.`
    );

    window.open(
        `https://wa.me/${whatsappNumber}?text=${message}`,
        "_blank"
    );
};

const handleNavigateToCustomer = () => {
    if (!selectedRequest?.location) {
        alert("Customer location is not available.");
        return;
    }

    const { latitude, longitude } = selectedRequest.location;

    window.open(
        `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`,
        "_blank"
    );
};

    // Handling profile update
    const handleUpdateSubmit = (e) => {
        e.preventDefault();

        console.log('Mechanic ID being sent:', mechanicId);
        console.log('Edit form data being sent:', editForm);

        const userId = localStorage.getItem('userId');

        api.put(`/mechanic/update/${userId}`, editForm, {
    headers: {
        Authorization: `Bearer ${token}`
    }
})
            .then(response => {
                console.log('Profile updated response:', response.data);
                alert('Profile updated successfully!');

                setMechanicName(editForm.name);
                setUserName(editForm.username);
                setPhoneNumber(editForm.phoneNumber);
                setEmail(editForm.email);

                setIsEditing(false);
            })
            .catch(error => {
                console.error('Error updating profile:', error.response ? error.response.data : error.message);
                alert('Error updating profile');
            });
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userId');
        navigate('/login');
    };

   const handleServiceClick = () => {
    if (!mechanicId) {
        console.error("Mechanic ID not found.");
        return;
    }

    api.get(`/user/${mechanicId}`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
    .then((res) => {
        console.log("Response data:", res.data);

        const requests = res.data.requests || [];

        setServiceRequest(requests);
        setRequestcount(requests.length);
        setNewServiceAvailable(requests.length > 0);
        setIsModelOpen(true);
    })
    .catch((err) => {
        console.error(
            "Error retrieving service requests:",
            err.response?.data || err.message
        );
    });
};

    const handleCloseModal = () => {
        setIsModelOpen(false);
        setSelectedRequest(null);
    };

    const handleSelectRequest = (request) => {

        setSelectedRequest(request);
    };


    const handleApprove = () => {
        if (!selectedRequest) {
            console.log("No request with given ID");
            return;
        }

        if (!token) {
            console.error('Token is missing');
            return;
        }

        api.put(`/service-request/approve/${selectedRequest._id}`, {}, {
    headers: {
        Authorization: `Bearer ${token}`
    }
})
            .then((response) => {
                console.log('Response:', response);
                alert('Request Approved');
                setSelectedRequest(null);
                setServiceRequest(serviceRequest.filter((request) => request._id !== selectedRequest._id));
                setRequestcount(prevCount => prevCount - 1);
                setNewServiceAvailable(false);

            })
            .catch((err) => {
                console.error('Error approving request:', err); // Log the full error object
                if (err.response) {
                    console.error('Response error:', err.response); // Server responded with an error
                } else if (err.request) {
                    console.error('No response received:', err.request); // No response received
                } else {
                    console.error('Request error:', err.message); // Error in setting up the request
                }
                alert('Failed to approve request. Please try again.');
            });
    };


    const handleEditChange = (e) => {
        setEditForm({
            ...editForm,
            [e.target.name]: e.target.value
        });
    };

    const handleReject = () => {
        if (!selectedRequest) return;

        api.put(`/service-request/reject/${selectedRequest._id}`, {}, {
    headers: {
        Authorization: `Bearer ${token}`
    }
})
            .then((response) => {
                console.log('Response:', response);
                alert('Request Rejected');
                setSelectedRequest(null);
                setServiceRequest(serviceRequest.filter((request) => request._id !== selectedRequest._id));
                setRequestcount(prevCount => prevCount - 1);
                setNewServiceAvailable(false);

            })
            .catch((err) => {
                console.error('Error rejecting request:', err);
            });
    };

    // Toggle availability status
    const handleToggle = () => {
    if (!token) {
        console.error("No token found.");
        return;
    }

    const newStatus = !isAvailable;

    api.put(
        "/mechanic/update-status",
        { isAvailable: newStatus },
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    )
    .then((res) => {
        console.log(res.data);
        setIsAvailable(newStatus);
    })
    .catch((err) => {
        console.error(err.response?.data || err.message);
    });
};

    // Handle profile deletion
    const handleDelete = async () => {

        const userId = localStorage.getItem('userId');

        if (window.confirm('Are you sure you want to delete your profile? This action cannot be undone.')) {
            try {
                await api.delete(`/delete-profile/${userId}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                alert('Your profile has been deleted successfully.');
                navigate('/register');
            } catch (error) {
                console.error('Error deleting profile:', error);
                alert('An error occurred while trying to delete the profile.');
            }
        }
    };
    const renderModal = () => {
        return (
            <div className="modal-overlay">
                <div className="modal-content">
                    <h2>New Service Requests</h2>
                    <button className="close-modal" onClick={handleCloseModal}>X</button>
                    {serviceRequest.length > 0 ? (
                        <div className="request-list-container">
                            <ul className="request-list">
                                {serviceRequest.map((request, index) => (
                                    <li style={{ cursor: 'pointer' }} key={request.requestId || index} onClick={() => handleSelectRequest(request)}>
                                        <p >Customer Name: {request.customerName}</p>
                                        <p >Service Type: {request.serviceType}</p>
                                        <p>
    Location:{" "}
    {request.location
        ? `${request.location.latitude}, ${request.location.longitude}`
        : "Location not available"
    }
</p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ) : (
                        <p>No new service requests available</p>
                    )}
   {selectedRequest && (
    <div className="request-details">

        <h2>Request Details</h2>

        <p>
            <strong>Customer Name:</strong>{" "}
            {selectedRequest.customerName}
        </p>

        <p>
            <strong>Service Type:</strong>{" "}
            {selectedRequest.serviceType}
        </p>

        <p>
            <strong>Customer Location:</strong>{" "}
            {selectedRequest.location
                ? `${selectedRequest.location.latitude}, ${selectedRequest.location.longitude}`
                : "Location not available"
            }
        </p>

        {/* VIEW CUSTOMER LOCATION BUTTON */}
        {selectedRequest.location && (
            <button
                onClick={() => {
                    const { latitude, longitude } =
                        selectedRequest.location;

                    window.open(
                        `https://www.google.com/maps?q=${latitude},${longitude}`,
                        "_blank"
                    );
                }}
                style={{
                    backgroundColor: "#4285F4",
                    color: "white",
                    border: "none",
                    padding: "10px 16px",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontWeight: "bold",
                    marginTop: "10px"
                }}
            >
                📍 View Customer Location
            </button>
        )}

        {selectedRequest.location && (
    <button
        onClick={handleNavigateToCustomer}
        style={{
            backgroundColor: "#34A853",
            color: "white",
            border: "none",
            padding: "10px 16px",
            borderRadius: "6px",
            cursor: "pointer",
            fontWeight: "bold",
            marginTop: "10px",
            marginLeft: "10px"
        }}
    >
        🧭 Navigate to Customer
    </button>
)}

        <p>
            <strong>Phone Number:</strong>{" "}
            {selectedRequest.phoneNumber}
        </p>

        <div
            style={{
                display: "flex",
                gap: "10px",
                marginTop: "20px",
                flexWrap: "wrap"
            }}
        >

            {/* WhatsApp button */}
            <button
                onClick={() =>
                    handleWhatsApp(
                        selectedRequest.phoneNumber,
                        selectedRequest.customerName
                    )
                }
                style={{
                    backgroundColor: "#25D366",
                    color: "white",
                    border: "none",
                    padding: "10px 16px",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontWeight: "bold"
                }}
            >
                💬 WhatsApp Customer
            </button>

            {/* Approve */}
            <button
                className="b"
                style={{
                    backgroundColor: "green",
                    color: "white",
                    padding: "10px 16px",
                    borderRadius: "6px",
                    cursor: "pointer"
                }}
                onClick={handleApprove}
            >
                ✅ Approve
            </button>

            {/* Reject */}
            <button
                className="t"
                style={{
                    backgroundColor: "red",
                    color: "white",
                    padding: "10px 16px",
                    borderRadius: "6px",
                    cursor: "pointer"
                }}
                onClick={handleReject}
            >
                ❌ Reject
            </button>

        </div>

    </div>
)}
                </div>
            </div>
        );
    };

    if (loading) {
        return <LoadingPage />;
    }

    return (
        <div className="dashboard-wrapper">
            <aside className="sidebar">
                <div className="sidebar-content">
                    {isEditing ? (
                        <form onSubmit={handleUpdateSubmit} className='edittt'>
                            <label>Name:</label>
                            <input
                                type="text"
                                name="name"
                                value={editForm.name}
                                onChange={handleEditChange}
                            />
                            <label>Username:</label>
                            <input
                                type="text"
                                name="username"
                                value={editForm.username}
                                onChange={handleEditChange}
                            />
                            <label>Phone Number:</label>
                            <input
                                type="tel"
                                name="phoneNumber"
                                value={editForm.phoneNumber}
                                onChange={handleEditChange}
                            />
                            <label>Email:</label>
                            <input
                                type="email"
                                name="email"
                                value={editForm.email}
                                onChange={handleEditChange}
                            />
                            <button type="submit">Save</button>
                            <button type="button" onClick={() => setIsEditing(false)}>Cancel</button>
                        </form>
                    ) : (
                        <>
                            <div className="user-profile">
                                <h2><strong>Name:</strong> {mechanicName || 'Mechanic Name'}</h2>
                                <h2><strong>Mobile:</strong> {phoneNumber || '99*******10'}</h2>
                                <h2><strong>UserName:</strong> {userName || 'username'}</h2>
                                <h2><strong>Email:</strong>{email || 'abc@gmail.com'}</h2>
                            </div>
                            <div className="navigation">
                                <button
                                    onClick={() => {
                                        setEditForm({
                                            name: mechanicName || '',
                                            username: userName || '',
                                            phoneNumber: phoneNumber || '',
                                            email: email || '',
                                        });
                                        setIsEditing(true);
                                    }}
                                >
                                    Update Details
                                </button>
                                <button onClick={handleLogout}>Log Out</button>
                                <button onClick={handleDelete}>Delete Profile</button>
                            </div>
                        </>
                    )}
                    <div className="social-media">
                        <h3>Follow Us</h3>
                        <ul>
                            <li><a href="#facebook"><img src={facebookIcon} alt="Facebook" className="social-icon" /></a></li>
                            <li><a href="#twitter"><img src={twitterIcon} alt="Twitter" className="social-icon" /></a></li>
                            <li><a href="#instagram"><img src={instagramIcon} alt="Instagram" className="social-icon" /></a></li>
                        </ul>
                    </div>
                </div>
            </aside>

            <div className="dashboard-main">
                <header className="dashboard-header">
                    <h1>Mechanic Dashboard</h1>
                    <div className="mechanic-home">
                        <button className="toggle-button" onClick={handleToggle} style={{
                            backgroundColor: isAvailable ? '#dc3545' : '#28a745',
                        }}>
                            {isAvailable ? 'Go Inactive' : 'Go Active'}
                        </button>
                        <p>Status: {isAvailable ? 'Available' : 'Not Available'}</p>
                    </div>
                </header>

                <div className="dashboard-container"
                     onClick={handleServiceClick}
                     style={{ cursor: 'pointer' }}
                 >
                    <div className="dashboard-grid">
                        <div className="dashboard-item">
                            <h3>New Requests</h3>
                            {newServiceAvailable && (
                                <div className="notification-banner">
                                    <p>New service requests available!</p>
                                </div>
                            )}
                            <p style={{ position: 'relative', color: 'black' }}>
                                <span className={`red-dot ${requestcount >= 1 ? '' : 'stopped'}`}></span>
                                ({requestcount}) requests

                            </p>
                        </div>
                    </div>
                </div>
                {isModelOpen && renderModal()}
            </div>
        </div >
    );
};

export default MechanicDashboard;

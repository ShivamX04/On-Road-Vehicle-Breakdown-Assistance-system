import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import "../Assests/css/ServiceRequest.css";
import Loading from "./Loading";
import { Player } from "@lottiefiles/react-lottie-player";
import animation from "../Assests/images/request-ani.json";

function ServiceRequest() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        customerName: "",
        phoneNumber: "",
        serviceType: "",
        location: "",
        latitude: null,
        longitude: null,
    });

    const [message, setMessage] = useState("");
    const [isError, setIsError] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // =========================================
    // GET CURRENT LOCATION
    // =========================================

    useEffect(() => {
        if (!navigator.geolocation) {
            setMessage("Geolocation is not supported by your browser.");
            setIsError(true);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const {
                    latitude,
                    longitude,
                    accuracy
                } = position.coords;

                console.log("========== GEOLOCATION ==========");
                console.log("Latitude:", latitude);
                console.log("Longitude:", longitude);
                console.log("Accuracy:", accuracy, "meters");
                console.log("=================================");

                setFormData((prevData) => ({
                    ...prevData,
                    latitude,
                    longitude,
                }));

                setIsError(false);
                setMessage("");

                console.log("LOCATION ACCEPTED");
            },

            (error) => {
                console.error("Geolocation error:", error);

                if (error.code === 1) {
                    setMessage(
                        "Location permission denied. Please allow location access."
                    );
                } else if (error.code === 2) {
                    setMessage(
                        "Your device could not determine your location."
                    );
                } else if (error.code === 3) {
                    setMessage(
                        "Location request timed out. Please try again."
                    );
                } else {
                    setMessage(
                        "Unable to retrieve your location."
                    );
                }

                setIsError(true);
            },

            {
                enableHighAccuracy: true,
                timeout: 60000,
                maximumAge: 0,
            }
        );
    }, []);

    // =========================================
    // FETCH LOGGED-IN USER DETAILS
    // =========================================

    useEffect(() => {
        const fetchUserData = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                navigate("/login");
                return;
            }

            try {
                const response = await api.get("/user-info", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                console.log("User information:", response.data);

                setFormData((prevData) => ({
                    ...prevData,
                    customerName: response.data.name || "",
                    phoneNumber: response.data.phoneNumber || "",
                }));

            } catch (error) {
                console.error(
                    "Error fetching user data:",
                    error.response
                        ? error.response.data
                        : error.message
                );

                setMessage("Failed to load user data.");
                setIsError(true);
            }
        };

        fetchUserData();
    }, [navigate]);

    // =========================================
    // HANDLE INPUT CHANGE
    // =========================================

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    // =========================================
    // SUBMIT SERVICE REQUEST
    // =========================================

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Check location text
        if (!formData.location.trim()) {
            setMessage("Location is required.");
            setIsError(true);
            return;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login");
            return;
        }

        setIsLoading(true);
        setMessage("");
        setIsError(false);

        if (!navigator.geolocation) {
            setIsLoading(false);
            setMessage(
                "Geolocation is not supported by your browser."
            );
            setIsError(true);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const latitude = position.coords.latitude;
                    const longitude = position.coords.longitude;
                    const accuracy = position.coords.accuracy;

                    console.log("========== CUSTOMER GPS ==========");
                    console.log("Latitude:", latitude);
                    console.log("Longitude:", longitude);
                    console.log("Accuracy:", accuracy, "meters");
                    console.log("==================================");

                    const requestData = {
                        ...formData,
                        latitude,
                        longitude,
                    };

                    console.log(
                        "DATA BEING SENT:",
                        requestData
                    );

                    const response = await api.post(
                        "/service-request",
                        requestData,
                        {
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                        }
                    );

                    console.log(
                        "Service request created successfully:",
                        response.data
                    );

                    setMessage(
                        response.data.message ||
                        "Service request created successfully."
                    );

                    setIsError(false);
                    setIsLoading(false);

                    // Go to dashboard after successful request
                    setTimeout(() => {
                        navigate("/dashboard");
                    }, 1500);

                } catch (error) {
                    console.error(
                        "Error creating service request:",
                        error.response
                            ? error.response.data
                            : error.message
                    );

                    setIsLoading(false);

                    setMessage(
                        error.response?.data?.message ||
                        "Something went wrong while creating your request."
                    );

                    setIsError(true);
                }
            },

            (error) => {
                console.error(
                    "Geolocation error:",
                    error
                );

                setIsLoading(false);

                if (error.code === 1) {
                    setMessage(
                        "Location permission denied. Please allow location access."
                    );
                } else if (error.code === 2) {
                    setMessage(
                        "Unable to determine your current location."
                    );
                } else if (error.code === 3) {
                    setMessage(
                        "Location request timed out. Please try again."
                    );
                } else {
                    setMessage(
                        "Unable to get your current location."
                    );
                }

                setIsError(true);
            },

            {
                enableHighAccuracy: true,
                timeout: 60000,
                maximumAge: 0,
            }
        );
    };

    // =========================================
    // UI
    // =========================================

    return (
        <div className="aaa">

            {isLoading ? (
                <Loading />
            ) : (
                <>
                    {/* ANIMATION */}
                    <div className="imm">
                        <Player
                            autoplay
                            loop
                            src={animation}
                            style={{
                                height: "500px",
                                width: "500px",
                            }}
                        />
                    </div>

                    {/* SERVICE REQUEST FORM */}
                    <form
                        className="service-form"
                        onSubmit={handleSubmit}
                    >

                        <h2>
                            Service Request Form
                        </h2>

                        {/* MESSAGE */}

                        {message && (
                            <p
                                className={`message ${
                                    isError
                                        ? "error"
                                        : "success"
                                }`}
                            >
                                {message}
                            </p>
                        )}

                        {/* CUSTOMER NAME */}

                        <label>
                            Customer Name:

                            <input
                                type="text"
                                name="customerName"
                                value={formData.customerName}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        {/* PHONE NUMBER */}

                        <label>
                            Phone Number:

                            <input
                                type="tel"
                                name="phoneNumber"
                                value={formData.phoneNumber}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        {/* SERVICE TYPE */}

                        <label>
                            Service Type:

                            <select
                                name="serviceType"
                                value={formData.serviceType}
                                onChange={handleChange}
                                required
                            >
                                <option value="">
                                    Select Service
                                </option>

                                <option value="Emergency Response">
                                    Emergency Response
                                </option>

                                <option value="Roadside Repairs">
                                    Roadside Repairs
                                </option>

                                <option value="Towing Services">
                                    Towing Services
                                </option>
                            </select>
                        </label>

                        {/* LOCATION */}

                        <label>
                            Location:

                            <input
                                type="text"
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                placeholder="Enter your current location"
                                required
                            />
                        </label>

                        {/* SUBMIT */}

                        <button
                            type="submit"
                            className="booknow-btn"
                        >
                            Book Now
                        </button>

                    </form>
                </>
            )}

        </div>
    );
}

export default ServiceRequest;
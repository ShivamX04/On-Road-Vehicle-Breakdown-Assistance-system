import React, { useState, useEffect } from 'react';
import '../Assests/css/Home.css';
import Header from './Header';
import { useNavigate } from 'react-router-dom';
import LoadingPage from './Loading_car';

function VehicleBreakdown() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);

    const isLoggedIn = () => {
        return localStorage.getItem('token') !== null;
    };

    const handleBookUs = () => {
        if (isLoggedIn()) {
            navigate('/service');
        } else {
            alert('Please log in to book a service.');
            navigate('/login');
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            setLoading(false);
        }, 2000);

        return () => clearTimeout(timer);
    }, []);

    if (loading) {
        return <LoadingPage />;
    }

    return (
        <div className="main">

            <Header />

            <div className="content">

                <div className="child">

                    {/* LEFT SIDE */}
                    <div className="hero-left">

                        <h1>
                            <span>Roadside Help.</span>
                            <br />
                            When You Need It Most.
                        </h1>

                        <p className="par">
                            Stranded on the road? Get fast, reliable assistance
                            from trusted mechanics whenever you need it. From
                            emergency repairs to towing, we're here to get you
                            moving again.
                        </p>

                        <div>
                            <button
                                className="cn"
                                onClick={handleBookUs}
                            >
                                BOOK ASSISTANCE
                            </button>
                        </div>

                    </div>


                    {/* RIGHT SIDE */}
                    <div className="hero-right">

                        <div className="circle-247">
                            24/7
                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default VehicleBreakdown;
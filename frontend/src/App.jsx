
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./photos.css";
import { pregnancyPhoto, ultrasoundPhoto } from "./data/siteImages";
import QuickPageMenu from "./components/QuickPageMenu";

import Login from "./pages/Login";
import Register from "./pages/Register";
import PasswordResetRequest from "./pages/PasswordResetRequest";
import PasswordResetConfirm from "./pages/PasswordResetConfirm";
import MotherDashboard from "./pages/MotherDashboard";
import Profile from "./pages/Profile";
import PregnancyTracker from "./pages/PregnancyTracker";
import RegisterPregnancy from "./pages/RegisterPregnancy";
import TrimesterGuide from "./pages/TrimesterGuide";
import NutritionGuide from "./pages/NutritionGuide";
import MotherhoodSupport from "./pages/MotherhoodSupport";
import SupplementsGuide from "./pages/SupplementsGuide";
import Appointments from "./pages/Appointments";
import Resources from "./pages/Resources";
import StaffDashboard from "./pages/StaffDashboard";
import ClinicMothers from "./pages/ClinicMothers";
import ClinicMotherProfile from "./pages/ClinicMotherProfile";
import ClinicAppointments from "./pages/ClinicAppointments";
import ClinicDashboard from "./pages/ClinicDashboard";
import StaffManagement from "./pages/StaffManagement";
import ClinicalVisits from "./pages/ClinicalVisits";
import ClinicalHistory from "./pages/ClinicalHistory";
import DangerSigns from "./pages/DangerSigns";

// Protect pages that require authentication
function ProtectedRoute({ children }) {
    const token = localStorage.getItem("access_token");

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    return (
        <>
            <QuickPageMenu />
            {children}
        </>
    );
}

function Home() {
    return (
        <>
            {/* Navigation */}
            <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm sticky-top">
                <div className="container py-2">
                    <a className="navbar-brand fw-bold text-danger fs-3" href="/">
                        Mama Care
                    </a>

                    <button
                        className="navbar-toggler"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#mainNavbar"
                        aria-controls="mainNavbar"
                        aria-expanded="false"
                        aria-label="Toggle navigation"
                    >
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    <div className="collapse navbar-collapse" id="mainNavbar">
                        <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-3">
                            <li className="nav-item">
                                <a className="nav-link" href="/">Home</a>
                            </li>

                            <li className="nav-item">
                                <a className="nav-link" href="#features">Features</a>
                            </li>

                            <li className="nav-item">
                                <a className="nav-link" href="#about">About Us</a>
                            </li>

                            <li className="nav-item">
                                <a className="nav-link" href="#contact">Contact</a>
                            </li>

                            <li className="nav-item">
                                <a
                                    className="btn btn-outline-danger rounded-pill px-4"
                                    href="/login"
                                >
                                    Login
                                </a>
                            </li>

                            <li className="nav-item">
                                <a
                                    className="btn btn-danger rounded-pill px-4"
                                    href="/register"
                                >
                                    Get Started
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>
            </nav>

            {/* Hero section */}
            <section className="bg-light py-5">
                <div className="container py-lg-5">
                    <div className="row align-items-center g-5">
                        <div className="col-lg-6">
                            <span className="badge bg-danger-subtle text-danger rounded-pill px-3 py-2 mb-3">
                                YOUR JOURNEY, OUR CARE
                            </span>

                            <h1 className="display-3 fw-bold mb-4">
                                Every Mother Deserves
                                <span className="text-danger"> Care and Support.</span>
                            </h1>

                            <p className="lead text-secondary mb-4">
                                From pregnancy to motherhood, Mama Care is here
                                to guide, support and empower you through every
                                beautiful milestone.
                            </p>

                            <a
                                href="/register"
                                className="btn btn-danger btn-lg rounded-pill px-4"
                            >
                                Get Started
                            </a>

                            <a
                                href="#about"
                                className="btn btn-outline-secondary btn-lg rounded-pill px-4 ms-2"
                            >
                                Learn More
                            </a>
                        </div>

                        <div className="col-lg-6">
                            <div className="bg-white rounded-5 shadow-sm p-4 text-center">
                                <div
                                    className="rounded-5 bg-danger-subtle d-flex align-items-center justify-content-center"
                                    style={{ minHeight: "350px" }}
                                >
                                    <div>
                                        <img
                                            className="mc-photo-banner mb-3"
                                            src={pregnancyPhoto}
                                            alt="An expectant mother holding her belly"
                                        />

                                        <h3 className="fw-bold text-danger">
                                            Your Motherhood Journey
                                        </h3>

                                        <p className="text-secondary mb-0">
                                            Care, knowledge and support in one place.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="py-5" id="features">
                <div className="container py-4">
                    <div className="text-center mb-5">
                        <span className="text-danger fw-semibold">
                            WHAT WE OFFER
                        </span>

                        <h2 className="fw-bold display-6 mt-2">
                            Everything You Need in One Place
                        </h2>

                        <p className="text-secondary">
                            Helpful tools and information for every stage of motherhood.
                        </p>
                    </div>

                    <div className="row g-4">
                        {[
                            [
                                "Pregnancy Tracker",
                                "Follow your pregnancy week by week.",
                            ],
                            [
                                "Pregnancy Danger Signs",
                                "Learn warning signs during pregnancy, labour and after birth.",
                            ],
                            [
                                "Appointment Management",
                                "Organise your clinic visits.",
                            ],
                            [
                                "Motherhood Resources",
                                "Explore pregnancy and baby care information.",
                            ],
                            [
                                "Clinic Support",
                                "Help healthcare teams manage appointments.",
                            ],
                            [
                                "Mother & Baby Care",
                                "Discover delivery and postnatal guidance.",
                            ],
                        ].map(([title, description]) => (
                            <div className="col-md-6 col-lg-4" key={title}>
                                <div className="card h-100 border-0 shadow-sm rounded-4 p-3">
                                    <div className="card-body">
                                        <h5 className="fw-bold">{title}</h5>

                                        <p className="text-secondary mb-0">
                                            {description}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* About */}
            <section className="bg-light py-5" id="about">
                <div className="container py-4 text-center">
                    <span className="text-danger fw-semibold">
                        ABOUT MAMA CARE
                    </span>

                    <h2 className="fw-bold display-6 mt-2">
                        Because Every Mother Matters
                    </h2>

                    <p
                        className="text-secondary mx-auto mt-3"
                        style={{ maxWidth: "750px" }}
                    >
                        Mama Care is designed to make maternal care information,
                        pregnancy tracking and clinic support easier to access.
                        Our goal is to help mothers feel informed, supported and prepared.
                    </p>
                    <img
                        className="mc-photo-banner mx-auto mt-4"
                        src={ultrasoundPhoto}
                        alt="Expectant parents sharing an ultrasound image"
                        style={{ maxWidth: "750px" }}
                    />
                </div>
            </section>

            {/* Contact */}
            <section className="py-5" id="contact">
                <div className="container text-center py-4">
                    <h2 className="fw-bold">
                        Your Journey Matters to Us.
                    </h2>

                    <p className="text-secondary">
                        Let's make motherhood a supported journey.
                    </p>

                    <div
                        className="btn btn-danger rounded-4 px-4 py-3 d-inline-flex flex-column align-items-center gap-1"
                        role="group"
                        aria-label="Contact Us"
                    >
                        <strong>Contact Us</strong>
                        <a
                            href="tel:+254769087630"
                            className="text-white text-decoration-none"
                        >
                            +254 769 087 630
                        </a>
                        <a
                            href="mailto:dorynjiru@gmail.com"
                            className="text-white text-decoration-none"
                        >
                            dorynjiru@gmail.com
                        </a>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-dark text-white py-4">
                <div className="container text-center">
                    <h4 className="fw-bold text-danger">Mama Care</h4>

                    <p className="text-white-50 mb-2">
                        Supporting mothers through every stage of motherhood.
                    </p>

                    <small className="text-white-50">
                         {new Date().getFullYear()} Mama Care. All rights reserved.
                    </small>
                </div>
            </footer>
        </>
    );
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />

                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                    path="/password-reset"
                    element={<PasswordResetRequest />}
                />
                <Route
                    path="/reset-password/:uid/:token"
                    element={<PasswordResetConfirm />}
                />

                <Route
                    path="/mother-dashboard"
                    element={
                        <ProtectedRoute>
                            <MotherDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <Profile />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/pregnancy-tracker"
                    element={
                        <ProtectedRoute>
                            <PregnancyTracker />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/register-pregnancy"
                    element={
                        <ProtectedRoute>
                            <RegisterPregnancy />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/trimester-guide"
                    element={
                        <ProtectedRoute>
                            <TrimesterGuide />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/nutrition-guide"
                    element={
                        <ProtectedRoute>
                            <NutritionGuide />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/support"
                    element={
                        <ProtectedRoute>
                            <MotherhoodSupport />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/supplements"
                    element={
                        <ProtectedRoute>
                            <SupplementsGuide />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/appointments"
                    element={
                        <ProtectedRoute>
                            <Appointments />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/resources"
                    element={
                        <ProtectedRoute>
                            <Resources />
                        </ProtectedRoute>
                    }
                />

                {/* Pregnancy Danger Signs */}
                <Route
                    path="/danger-signs"
                    element={
                        <ProtectedRoute>
                            <DangerSigns />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/clinical-history"
                    element={
                        <ProtectedRoute>
                            <ClinicalHistory />
                        </ProtectedRoute>
                    }
                />

                {/* Staff routes */}
                <Route
                    path="/staff-dashboard"
                    element={
                        <ProtectedRoute>
                            <StaffDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/clinic-mothers"
                    element={
                        <ProtectedRoute>
                            <ClinicMothers />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/clinic-mothers/:id"
                    element={
                        <ProtectedRoute>
                            <ClinicMotherProfile />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/clinic-appointments"
                    element={
                        <ProtectedRoute>
                            <ClinicAppointments />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/clinic-dashboard"
                    element={
                        <ProtectedRoute>
                            <ClinicDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/staff-management"
                    element={
                        <ProtectedRoute>
                            <StaffManagement />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/clinical-visits"
                    element={
                        <ProtectedRoute>
                            <ClinicalVisits />
                        </ProtectedRoute>
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;

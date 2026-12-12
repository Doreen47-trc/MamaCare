import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import "./QuickPageMenu.css";

const motherPages = [
    { label: "Dashboard", path: "/mother-dashboard" },
    { label: "My Profile", path: "/profile" },
    { label: "Pregnancy Tracker", path: "/pregnancy-tracker" },
    { label: "Register Pregnancy", path: "/register-pregnancy" },
    { label: "Trimester Guide", path: "/trimester-guide" },
    { label: "Nutrition Guide", path: "/nutrition-guide" },
    { label: "Motherhood Support", path: "/support" },
    { label: "Supplements Guide", path: "/supplements" },
    { label: "Appointments", path: "/appointments" },
    { label: "Resources", path: "/resources" },
    { label: "Danger Signs", path: "/danger-signs" },
    { label: "Clinical History", path: "/clinical-history" },
];

const staffPages = [
    { label: "Dashboard", path: "/staff-dashboard" },
    { label: "Clinic Dashboard", path: "/clinic-dashboard" },
    { label: "Appointments", path: "/clinic-appointments" },
    { label: "Mothers", path: "/clinic-mothers" },
    { label: "Clinical Visits", path: "/clinical-visits" },
];

export default function QuickPageMenu() {
    const [isOpen, setIsOpen] = useState(false);
    const location = useLocation();
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const isStaffRole = [
        "admin",
        "nurse",
        "midwife",
        "doctor",
    ].includes(user.role);
    const isStaffArea = isStaffRole ||
        location.pathname.startsWith("/staff") ||
        location.pathname.startsWith("/clinic") ||
        location.pathname === "/clinical-visits";
    const pages = isStaffArea
        ? [
              ...staffPages,
              ...(user.role === "admin"
                  ? [{ label: "Staff Management", path: "/staff-management" }]
                  : []),
          ]
        : motherPages;

    return (
        <div className="mc-quick-pages">
            <button
                type="button"
                className="mc-quick-pages-toggle"
                aria-expanded={isOpen}
                aria-controls="mc-quick-pages-panel"
                onClick={() => setIsOpen((open) => !open)}
            >
                Pages
                <span aria-hidden="true">{isOpen ? "−" : "+"}</span>
            </button>

            {isOpen && (
                <nav
                    className="mc-quick-pages-panel"
                    id="mc-quick-pages-panel"
                    aria-label="Quick page navigation"
                >
                    <div className="mc-quick-pages-heading">
                        <strong>Go to a page</strong>
                        <button
                            type="button"
                            className="mc-quick-pages-close"
                            aria-label="Close page navigation"
                            onClick={() => setIsOpen(false)}
                        >
                            ×
                        </button>
                    </div>

                    <ul>
                        {pages.map((page) => (
                            <li key={page.path}>
                                <NavLink
                                    to={page.path}
                                    end={page.path.endsWith("dashboard")}
                                    className={({ isActive }) =>
                                        isActive ? "active" : ""
                                    }
                                    onClick={() => setIsOpen(false)}
                                >
                                    {page.label}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>
            )}
        </div>
    );
}


import { useState } from "react";
import { newbornPhoto } from "../data/siteImages";

function MotherhoodSupport() {
    const [activeTab, setActiveTab] = useState("wellbeing");

    const colors = {
        green: "#455B50",
        sage: "#8EAD98",
        sageLight: "#EAF2EC",
        pink: "#D98CA6",
        pinkLight: "#F9EAF0",
        lavender: "#B9A5D4",
        lavenderLight: "#F0EBF7",
        muted: "#718078",
        background: "#FFFDF9",
    };

    const supportSections = {
        wellbeing: {
            label: "Emotional Wellbeing",
            title: "Your Emotional Wellbeing ",
            icon: "",
            background: colors.pinkLight,
            introduction:
                "Motherhood brings many changes. Your feelings matter, and you deserve care, patience and support.",
            tips: [
                "Give yourself time to rest and recover.",
                "Talk to someone you trust about your feelings.",
                "Take short breaks whenever possible.",
                "Do not pressure yourself to be a perfect mother.",
                "Ask for help when you need it.",
            ],
        },

        baby: {
            label: "Baby Care",
            title: "Caring for Your Baby ",
            icon: "",
            background: colors.sageLight,
            introduction:
                "Every baby is unique and develops at their own pace. Learning your baby's needs helps you provide safe and loving care.",
            tips: [
                "Feed your baby according to their age and needs.",
                "Always place your baby on their back to sleep.",
                "Keep pillows, loose blankets and toys out of the baby's sleeping space.",
                "Attend scheduled immunisation and clinic visits.",
                "Wash your hands before handling your baby.",
                "Seek medical advice when your baby is unwell.",
            ],
        },

        breastfeeding: {
            label: "Breastfeeding",
            title: "Breastfeeding Support ",
            icon: "",
            background: colors.lavenderLight,
            introduction:
                "Breastfeeding is a learning experience for both mother and baby. You deserve support throughout the journey.",
            tips: [
                "Feed your baby whenever they show signs of hunger.",
                "Try comfortable breastfeeding positions.",
                "Ensure your baby attaches properly to the breast.",
                "Eat balanced meals and drink enough fluids.",
                "Seek help if breastfeeding is painful or your baby is not feeding well.",
            ],
        },

        selfcare: {
            label: "Mother's Self-Care",
            title: "Self-Care for Mothers ",
            icon: "",
            background: colors.pinkLight,
            introduction:
                "Taking care of yourself is part of taking care of your family.",
            tips: [
                "Eat regular, balanced meals.",
                "Rest whenever you get an opportunity.",
                "Stay connected with supportive family and friends.",
                "Make time for activities that help you relax.",
                "Attend your own postnatal healthcare appointments.",
                "Celebrate your progress, even the small achievements.",
            ],
        },

        support: {
            label: "Support System",
            title: "Building Your Support System ",
            icon: "",
            background: colors.sageLight,
            introduction:
                "You do not have to navigate motherhood alone. Having people you can rely on can make a difference.",
            tips: [
                "Identify people you trust and can talk to.",
                "Ask family or friends for practical help.",
                "Connect with other mothers and parenting groups.",
                "Talk to your healthcare provider when you have concerns.",
                "Remember that asking for help is a strength.",
            ],
        },
    };

    const currentSection = supportSections[activeTab];

    return (
        <div
            style={{
                background: colors.background,
                minHeight: "100vh",
            }}
        >
            <div className="container py-4 py-md-5">

                {/* Page heading */}
                <div className="mb-4">
                    <p
                        className="fw-semibold mb-1"
                        style={{ color: colors.pink }}
                    >
                        MAMA CARE · MOTHERHOOD WELLNESS
                    </p>

                    <h2
                        className="fw-bold mb-2"
                        style={{ color: colors.green }}
                    >
                        Motherhood Support
                    </h2>

                    <p style={{ color: colors.muted }}>
                        A safe space to learn, grow and feel supported
                        throughout your motherhood journey.
                    </p>
                </div>

                {/* Welcome message */}
                <div
                    className="card border-0 shadow-sm rounded-4 mb-5"
                    style={{ background: colors.pinkLight }}
                >
                    <div className="card-body p-4 p-md-5">
                        <div className="d-flex align-items-center gap-3 mb-3">
                            <div
                                className="rounded-4 d-flex align-items-center justify-content-center"
                                style={{
                                    width: "65px",
                                    height: "65px",
                                    background: "#FFFFFF",
                                    fontSize: "2rem",
                                    flexShrink: 0,
                                }}
                            >

                            </div>

                            <div>
                                <p
                                    className="small fw-semibold mb-1"
                                    style={{ color: colors.muted }}
                                >
                                    A MESSAGE FOR YOU
                                </p>

                                <h4
                                    className="fw-bold mb-0"
                                    style={{ color: colors.green }}
                                >
                                    Dear Mama,
                                </h4>
                            </div>
                        </div>

                        <p
                            className="mb-0"
                            style={{
                                color: colors.muted,
                                lineHeight: "1.8",
                            }}
                        >
                            You are learning every day. Some days will be easy,
                            others will be difficult. You deserve patience,
                            kindness and support. Remember to take care of
                            yourself too. You are doing important work, and
                            you do not have to do everything alone.
                        </p>
                        <img
                            className="mc-photo-banner mt-4"
                            src={newbornPhoto}
                            alt="A parent gently holding a newborn's hand"
                        />
                    </div>
                </div>

                {/* Support categories */}
                <div className="mb-4">
                    <h4
                        className="fw-bold mb-2"
                        style={{ color: colors.green }}
                    >
                        Explore Support Topics
                    </h4>

                    <p style={{ color: colors.muted }}>
                        Choose a topic to find helpful advice and encouragement.
                    </p>
                </div>

                <div className="row g-3 mb-4">
                    {Object.entries(supportSections).map(([key, section]) => {
                        const isActive = activeTab === key;

                        return (
                            <div className="col-6 col-lg" key={key}>
                                <button
                                    type="button"
                                    className="btn w-100 h-100 rounded-4 p-3"
                                    onClick={() => setActiveTab(key)}
                                    style={{
                                        background: isActive
                                            ? colors.green
                                            : section.background,
                                        color: isActive
                                            ? "#FFFFFF"
                                            : colors.green,
                                        border: "none",
                                        minHeight: "115px",
                                        boxShadow: isActive
                                            ? "0 3px 12px rgba(69, 91, 80, 0.14)"
                                            : "none",
                                    }}
                                >
                                    <div
                                        style={{ fontSize: "1.9rem" }}
                                        className="mb-2"
                                    >
                                        {section.icon}
                                    </div>

                                    <div className="fw-semibold small">
                                        {section.label}
                                    </div>
                                </button>
                            </div>
                        );
                    })}
                </div>

                {/* Selected support section */}
                <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                    <div
                        className="p-4 p-md-5"
                        style={{ background: currentSection.background }}
                    >
                        <div className="d-flex align-items-center gap-3">
                            <div
                                className="rounded-4 d-flex align-items-center justify-content-center"
                                style={{
                                    width: "70px",
                                    height: "70px",
                                    background: "#FFFFFF",
                                    fontSize: "2.3rem",
                                    flexShrink: 0,
                                }}
                            >
                                {currentSection.icon}
                            </div>

                            <div>
                                <p
                                    className="small fw-semibold mb-1"
                                    style={{ color: colors.muted }}
                                >
                                    MAMA CARE SUPPORT
                                </p>

                                <h3
                                    className="fw-bold mb-0"
                                    style={{ color: colors.green }}
                                >
                                    {currentSection.title}
                                </h3>
                            </div>
                        </div>
                    </div>

                    <div className="card-body p-4 p-md-5">
                        <p
                            className="mb-4"
                            style={{
                                color: colors.muted,
                                lineHeight: "1.8",
                            }}
                        >
                            {currentSection.introduction}
                        </p>

                        <h5
                            className="fw-bold mb-3"
                            style={{ color: colors.green }}
                        >
                            Helpful Tips
                        </h5>

                        <div className="d-flex flex-column gap-3">
                            {currentSection.tips.map((tip, index) => (
                                <div
                                    className="d-flex align-items-start gap-3"
                                    key={index}
                                >
                                    <div
                                        className="rounded-circle d-flex align-items-center justify-content-center"
                                        style={{
                                            width: "30px",
                                            height: "30px",
                                            background: currentSection.background,
                                            color: colors.green,
                                            fontWeight: "700",
                                            flexShrink: 0,
                                        }}
                                    >
                                        ✓
                                    </div>

                                    <p
                                        className="mb-0 pt-1"
                                        style={{
                                            color: colors.muted,
                                            lineHeight: "1.7",
                                        }}
                                    >
                                        {tip}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div
                            className="rounded-4 p-3 mt-4"
                            style={{ background: colors.sageLight }}
                        >
                            <div className="d-flex align-items-center gap-2 mb-1">
                                <span></span>

                                <strong style={{ color: colors.green }}>
                                    A little encouragement
                                </strong>
                            </div>

                            <p
                                className="small mb-0"
                                style={{ color: colors.muted }}
                            >
                                Every mother has her own journey. Be patient
                                with yourself, celebrate your progress and
                                remember that asking for support is a strength.
                            </p>
                        </div>
                    </div>
                </div>

                {/* When to seek help */}
                <div
                    className="card border-0 rounded-4 mt-4"
                    style={{ background: colors.lavenderLight }}
                >
                    <div className="card-body p-4">
                        <div className="d-flex align-items-center gap-3 mb-3">
                            <span style={{ fontSize: "1.8rem" }}>

                            </span>

                            <h5
                                className="fw-bold mb-0"
                                style={{ color: colors.green }}
                            >
                                When to Seek Help
                            </h5>
                        </div>

                        <p
                            className="mb-0"
                            style={{
                                color: colors.muted,
                                lineHeight: "1.8",
                            }}
                        >
                            If you feel persistently overwhelmed, hopeless
                            or unable to cope, speak to a healthcare
                            professional. If you or your baby may be in
                            immediate danger, seek urgent medical help.
                        </p>
                    </div>
                </div>

                {/* Educational note */}
                <p
                    className="small mt-4"
                    style={{
                        color: colors.muted,
                        lineHeight: "1.7",
                    }}
                >
                    This information is for general education and does not
                    replace advice from a qualified healthcare professional.
                </p>

                {/* Footer */}
                <div className="text-center mt-4 py-3">
                    <h5
                        className="fw-bold"
                        style={{ color: colors.green }}
                    >
                        Mama Care
                    </h5>

                    <p
                        className="small mb-0"
                        style={{ color: colors.muted }}
                    >
                        Supporting mothers, nurturing families.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default MotherhoodSupport;

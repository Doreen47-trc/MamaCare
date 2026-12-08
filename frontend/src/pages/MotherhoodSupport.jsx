
import { useState } from "react";

function MotherhoodSupport() {
    const [activeTab, setActiveTab] = useState("wellbeing");

    const supportSections = {
        wellbeing: {
            title: "Your Emotional Wellbeing 💗",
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
            title: "Caring for Your Baby 👶",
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
            title: "Breastfeeding Support 🤱",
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
            title: "Self-Care for Mothers 🌷",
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
            title: "Building Your Support System 💚",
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
        <div className="container py-5">

            <div className="text-center mb-5">
                <h1 className="fw-bold text-success">
                    Motherhood Support 💗
                </h1>

                <p className="text-muted">
                    A safe space to learn, grow and feel supported through motherhood.
                </p>
            </div>

            <div className="alert alert-success p-4">
                <h5 className="fw-bold">Dear Mama,</h5>
                <p className="mb-0">
                    You are learning every day. Some days will be easy,
                    others will be difficult. You deserve patience,
                    kindness and support. Remember to take care of yourself too.
                </p>
            </div>

            <div className="row g-3 mb-4">
                {Object.entries(supportSections).map(([key, section]) => (
                    <div className="col-6 col-lg-4" key={key}>
                        <button
                            className={`btn w-100 h-100 ${
                                activeTab === key
                                    ? "btn-success"
                                    : "btn-outline-success"
                            }`}
                            onClick={() => setActiveTab(key)}
                        >
                            {section.title}
                        </button>
                    </div>
                ))}
            </div>

            <div className="card shadow-sm border-0">
                <div className="card-body p-4">
                    <h3 className="fw-bold text-success mb-3">
                        {currentSection.title}
                    </h3>

                    <p>{currentSection.introduction}</p>

                    <h5 className="fw-bold mt-4">
                        Helpful Tips
                    </h5>

                    <ul className="list-group list-group-flush">
                        {currentSection.tips.map((tip, index) => (
                            <li
                                key={index}
                                className="list-group-item py-3"
                            >
                                <span className="text-success me-2">
                                    ✓
                                </span>
                                {tip}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="alert alert-warning mt-4">
                <strong>When to seek help:</strong>
                <p className="mb-0 mt-2">
                    If you feel persistently overwhelmed, hopeless or unable
                    to cope, speak to a healthcare professional. If you or
                    your baby may be in immediate danger, seek urgent medical
                    help.
                </p>
            </div>

            <p className="text-muted small mt-4">
                This information is for general education and does not replace
                advice from a qualified healthcare professional.
            </p>

        </div>
    );
}

export default MotherhoodSupport;

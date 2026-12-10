
function DangerSigns() {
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
        red: "#B94A48",
        redLight: "#FCEAEA",
    };

    const dangerSections = [
        {
            id: "pregnancy",
            title: "During Pregnancy",
            subtitle: "Warning signs that need immediate medical attention.",
            icon: "🤰",
            background: colors.pinkLight,
            signs: [
                "Bleeding from the vagina.",
                "Severe headache, blurred vision or seeing spots.",
                "Convulsions or fits.",
                "Severe abdominal pain.",
                "Fever.",
                "Swelling of the face or hands.",
                "Your baby moving less than usual or not moving at all.",
                "Water breaking before labour starts.",
                "Difficulty breathing.",
            ],
        },
        {
            id: "labour",
            title: "During Labour and Birth",
            subtitle: "Get skilled help at a health facility. Do not wait at home.",
            icon: "🏥",
            background: colors.lavenderLight,
            signs: [
                "Heavy vaginal bleeding.",
                "Labour lasting more than 12 hours.",
                "Convulsions or fits.",
                "The umbilical cord, a hand or a foot appearing before the baby.",
                "The placenta not coming out within 30 minutes after the baby is born.",
            ],
        },
        {
            id: "postpartum",
            title: "After Giving Birth",
            subtitle: "Warning signs that need urgent medical assessment.",
            icon: "🤱",
            background: colors.sageLight,
            signs: [
                "Heavy bleeding or bleeding that becomes worse.",
                "Bad-smelling vaginal discharge.",
                "Fever or chills.",
                "Severe headache or blurred vision.",
                "Convulsions or fits.",
                "Painful, red or swollen breasts accompanied by fever.",
                "Feeling very sad, hopeless or unable to cope.",
            ],
        },
        {
            id: "newborn",
            title: "Danger Signs in Your Newborn",
            subtitle: "Take your baby to a health facility immediately.",
            icon: "👶",
            background: colors.pinkLight,
            signs: [
                "Not feeding or not sucking well.",
                "Convulsions or fits.",
                "Fast or difficult breathing.",
                "Feeling unusually hot or very cold.",
                "Yellow skin or eyes, especially on the palms and soles.",
                "A red, swollen or bad-smelling umbilical cord.",
                "Being very sleepy, floppy or not moving.",
                "Vomiting everything.",
            ],
        },
    ];

    const callButtonStyle = {
        display: "inline-block",
        background: colors.red,
        color: "#FFFFFF",
        textDecoration: "none",
        borderRadius: "50px",
        padding: "12px 22px",
        fontWeight: "600",
    };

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
                        MAMA CARE · YOUR HEALTH AND SAFETY
                    </p>

                    <h2
                        className="fw-bold mb-2"
                        style={{ color: colors.green }}
                    >
                        Pregnancy Danger Signs 🚨
                    </h2>

                    <p style={{ color: colors.muted }}>
                        Learn to recognise warning signs during pregnancy,
                        childbirth and after delivery, including signs
                        that your newborn may need urgent medical care.
                    </p>
                </div>

                {/* Emergency warning banner */}
                <div
                    className="card border-0 rounded-4 mb-5 shadow-sm"
                    style={{
                        background: colors.redLight,
                        borderLeft: `5px solid ${colors.red}`,
                    }}
                >
                    <div className="card-body p-4 p-md-5">
                        <div className="d-flex align-items-center gap-3 mb-3">
                            <div style={{ fontSize: "2.5rem" }}>
                                🚨
                            </div>

                            <div>
                                <h4
                                    className="fw-bold mb-1"
                                    style={{ color: colors.red }}
                                >
                                    Get Medical Help Immediately
                                </h4>

                                <p className="mb-0" style={{ color: colors.muted }}>
                                    Do not wait for warning signs to disappear.
                                </p>
                            </div>
                        </div>

                        <p
                            className="mb-4"
                            style={{
                                color: colors.green,
                                lineHeight: "1.8",
                            }}
                        >
                            If you experience any of the danger signs below,
                            go to the nearest health facility immediately
                            or call the Kenya maternal and newborn health
                            emergency hotline.
                        </p>

                        <div className="d-flex flex-wrap align-items-center gap-3">
                            <a
                                href="tel:0800722023"
                                style={callButtonStyle}
                            >
                                📞 Call 0800 722 023
                            </a>

                            <span
                                className="small fw-semibold"
                                style={{ color: colors.green }}
                            >
                                Free hotline · Available 24/7
                            </span>
                        </div>
                    </div>
                </div>

                {/* Danger signs categories */}
                <div className="mb-4">
                    <h4
                        className="fw-bold mb-2"
                        style={{ color: colors.green }}
                    >
                        Know the Warning Signs
                    </h4>

                    <p style={{ color: colors.muted }}>
                        Select the section relevant to your stage of motherhood.
                    </p>
                </div>

                <div className="row g-4">
                    {dangerSections.map((section) => (
                        <div
                            className="col-12"
                            key={section.id}
                        >
                            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                                <div
                                    className="p-4"
                                    style={{ background: section.background }}
                                >
                                    <div className="d-flex align-items-center gap-3">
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
                                            {section.icon}
                                        </div>

                                        <div>
                                            <h5
                                                className="fw-bold mb-1"
                                                style={{ color: colors.green }}
                                            >
                                                {section.title}
                                            </h5>

                                            <p
                                                className="small mb-0"
                                                style={{ color: colors.muted }}
                                            >
                                                {section.subtitle}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="card-body p-4">
                                    <h6
                                        className="fw-bold mb-3"
                                        style={{ color: colors.red }}
                                    >
                                        Watch out for these signs:
                                    </h6>

                                    <div className="d-flex flex-column gap-3">
                                        {section.signs.map((sign, index) => (
                                            <div
                                                className="d-flex align-items-start gap-3"
                                                key={index}
                                            >
                                                <span
                                                    className="rounded-circle d-flex align-items-center justify-content-center"
                                                    style={{
                                                        width: "27px",
                                                        height: "27px",
                                                        background: colors.redLight,
                                                        color: colors.red,
                                                        fontWeight: "700",
                                                        flexShrink: 0,
                                                    }}
                                                >
                                                    !
                                                </span>

                                                <p
                                                    className="mb-0 pt-1"
                                                    style={{
                                                        color: colors.green,
                                                        lineHeight: "1.6",
                                                    }}
                                                >
                                                    {sign}
                                                </p>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-4">
                                        <a
                                            href="tel:0800722023"
                                            className="btn btn-sm rounded-pill px-3"
                                            style={{
                                                background: colors.redLight,
                                                color: colors.red,
                                                border: "none",
                                                fontWeight: "600",
                                            }}
                                        >
                                            📞 Call for Help
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Emergency preparation */}
                <div
                    className="card border-0 shadow-sm rounded-4 mt-5"
                    style={{ background: colors.lavenderLight }}
                >
                    <div className="card-body p-4">
                        <div className="d-flex align-items-center gap-3 mb-3">
                            <span style={{ fontSize: "2rem" }}>
                                👜
                            </span>

                            <h5
                                className="fw-bold mb-0"
                                style={{ color: colors.green }}
                            >
                                Prepare for an Emergency
                            </h5>
                        </div>

                        <p style={{ color: colors.muted }}>
                            It helps to make arrangements before an emergency happens.
                        </p>

                        <div className="d-flex flex-column gap-3">
                            {[
                                "Know the nearest health facility where you can get maternity care.",
                                "Arrange reliable transport, including at night.",
                                "Save the emergency hotline number in your phone.",
                                "Tell a trusted person about the danger signs.",
                                "Keep your Mother and Child Health Handbook and important documents accessible.",
                                "Have an emergency contact person you can reach quickly.",
                            ].map((item, index) => (
                                <div
                                    className="d-flex align-items-start gap-2"
                                    key={index}
                                >
                                    <span style={{ color: colors.green }}>
                                        ✓
                                    </span>

                                    <span style={{ color: colors.muted }}>
                                        {item}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Reassurance */}
                <div
                    className="card border-0 rounded-4 mt-4"
                    style={{ background: colors.sageLight }}
                >
                    <div className="card-body p-4">
                        <h5
                            className="fw-bold mb-2"
                            style={{ color: colors.green }}
                        >
                            ❤️ Remember, Mama
                        </h5>

                        <p
                            className="mb-0"
                            style={{
                                color: colors.muted,
                                lineHeight: "1.8",
                            }}
                        >
                            You are not overreacting by seeking medical help.
                            Even when you are unsure whether something is
                            serious, contact your healthcare provider or
                            visit a health facility. Early assessment matters.
                        </p>
                    </div>
                </div>

                {/* Official resource */}
                <div className="text-center mt-4">
                    <p
                        className="small"
                        style={{ color: colors.muted }}
                    >
                        Information adapted from Kenya Ministry of Health
                        maternal and newborn health guidance.
                    </p>

                    <a
                        href="https://www.ewene.go.ke/mothers"
                        target="_blank"
                        rel="noreferrer"
                        className="small fw-semibold text-decoration-none"
                        style={{ color: colors.green }}
                    >
                        Read official maternal health guidance →
                    </a>
                </div>

                {/* Footer */}
                <div className="text-center py-4">
                    <h5
                        className="fw-bold"
                        style={{ color: colors.green }}
                    >
                        Mama Care 💚
                    </h5>

                    <p
                        className="small mb-0"
                        style={{ color: colors.muted }}
                    >
                        Caring for mothers, protecting little lives.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default DangerSigns;

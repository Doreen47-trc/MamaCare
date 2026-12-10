
import { useEffect, useState } from "react";
import api from "../api/axios";

function TrimesterGuide() {
    const [progress, setProgress] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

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

    useEffect(() => {
        const fetchProgress = async () => {
            try {
                const response = await api.get("pregnancy/progress/");
                setProgress(response.data);
            } catch (err) {
                console.error("Trimester guide error:", err);

                setError(
                    err.response?.data?.message ||
                    err.response?.data?.detail ||
                    "Unable to load your pregnancy information."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProgress();
    }, []);

    const trimesters = [
        {
            name: "First Trimester",
            weeks: "Weeks 1–12",
            start: 1,
            end: 12,
            icon: "🌱",
            color: colors.sage,
            background: colors.sageLight,
            description: "The beginning of your pregnancy journey.",
            topics: [
                {
                    title: "Early baby development",
                    description:
                        "Important early development takes place as the embryo forms and begins developing major structures.",
                },
                {
                    title: "Changes in your body",
                    description:
                        "You may experience nausea, tiredness, breast tenderness and frequent urination.",
                },
                {
                    title: "Antenatal care",
                    description:
                        "Arrange your first antenatal visit, discuss your health history and follow your provider's screening advice.",
                },
                {
                    title: "Nutrition and supplements",
                    description:
                        "Eat a varied diet and discuss folic acid and other recommended supplements with your healthcare provider.",
                },
            ],
        },
        {
            name: "Second Trimester",
            weeks: "Weeks 13–27",
            start: 13,
            end: 27,
            icon: "🌸",
            color: colors.lavender,
            background: colors.lavenderLight,
            description: "A period of continued growth and development.",
            topics: [
                {
                    title: "Baby's growth",
                    description:
                        "Your baby continues growing, developing movement and becoming more active.",
                },
                {
                    title: "Changes in your body",
                    description:
                        "Your abdomen grows and you may begin feeling your baby's movements.",
                },
                {
                    title: "Antenatal appointments",
                    description:
                        "Attend scheduled visits and discuss recommended scans and screening with your healthcare provider.",
                },
                {
                    title: "Healthy lifestyle",
                    description:
                        "Eat balanced meals, stay hydrated and discuss safe physical activity with your provider.",
                },
            ],
        },
        {
            name: "Third Trimester",
            weeks: "Weeks 28–40",
            start: 28,
            end: 40,
            icon: "🤱",
            color: colors.pink,
            background: colors.pinkLight,
            description: "Preparing for birth and welcoming your baby.",
            topics: [
                {
                    title: "Baby's development",
                    description:
                        "Your baby continues to grow and mature in preparation for life outside the womb.",
                },
                {
                    title: "Birth preparation",
                    description:
                        "Discuss your birth preferences, where to give birth and transport arrangements.",
                },
                {
                    title: "Recognising labour",
                    description:
                        "Learn about contractions, waters breaking and when to contact your maternity facility.",
                },
                {
                    title: "Getting ready for baby",
                    description:
                        "Prepare essential baby supplies, important documents and your hospital bag.",
                },
            ],
        },
    ];

    if (loading) {
        return (
            <div
                className="container py-5 text-center"
                style={{ background: colors.background }}
            >
                <div
                    className="spinner-border"
                    style={{ color: colors.sage }}
                ></div>

                <p className="mt-3" style={{ color: colors.muted }}>
                    Loading your trimester guide...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div
                style={{
                    background: colors.background,
                    minHeight: "100vh",
                }}
            >
                <div className="container py-5">
                    <div
                        className="card border-0 shadow-sm rounded-4 p-4"
                        style={{ background: colors.pinkLight }}
                    >
                        <div style={{ fontSize: "2rem" }}>🤰</div>

                        <h5
                            className="fw-bold mt-2"
                            style={{ color: colors.green }}
                        >
                            Your Trimester Guide
                        </h5>

                        <p className="mb-0" style={{ color: colors.muted }}>
                            {error}
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    const week = Number(progress?.pregnancy_week || 0);

    const currentTrimester = trimesters.find(
        (item) => week >= item.start && week <= item.end
    );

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
                        MAMA CARE · PREGNANCY EDUCATION
                    </p>

                    <h2
                        className="fw-bold mb-2"
                        style={{ color: colors.green }}
                    >
                        Your Trimester Guide 🌸
                    </h2>

                    <p style={{ color: colors.muted }}>
                        Understand your pregnancy stage and learn how to care
                        for yourself and your growing baby.
                    </p>
                </div>

                {/* Current pregnancy */}
                <div
                    className="card border-0 shadow-sm rounded-4 mb-4"
                    style={{ background: colors.sageLight }}
                >
                    <div className="card-body p-4 p-md-5">
                        <div className="row align-items-center">
                            <div className="col-md-7">
                                <p
                                    className="mb-1"
                                    style={{ color: colors.muted }}
                                >
                                    Your current pregnancy
                                </p>

                                <h1
                                    className="display-5 fw-bold mb-3"
                                    style={{ color: colors.green }}
                                >
                                    Week {week}
                                </h1>

                                <span
                                    className="badge rounded-pill px-3 py-2"
                                    style={{
                                        background: "#FFFFFF",
                                        color: colors.green,
                                    }}
                                >
                                    {progress.trimester}
                                </span>
                            </div>

                            <div className="col-md-5 text-md-end mt-3 mt-md-0">
                                <div
                                    className="rounded-4 p-3"
                                    style={{ background: "#FFFFFF" }}
                                >
                                    <div style={{ fontSize: "2.2rem" }}>
                                        🤰
                                    </div>

                                    <h5
                                        className="fw-bold mb-1"
                                        style={{ color: colors.green }}
                                    >
                                        Every Stage Matters
                                    </h5>

                                    <p
                                        className="small mb-0"
                                        style={{ color: colors.muted }}
                                    >
                                        Learn, prepare and take care of yourself.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Current trimester highlight */}
                {currentTrimester ? (
                    <div
                        className="card border-0 shadow-sm rounded-4 mb-5"
                        style={{ background: currentTrimester.background }}
                    >
                        <div className="card-body p-4 p-md-5">
                            <div className="d-flex flex-column flex-md-row align-items-md-center gap-4">
                                <div
                                    className="rounded-4 d-flex align-items-center justify-content-center"
                                    style={{
                                        width: "100px",
                                        height: "100px",
                                        background: "#FFFFFF",
                                        fontSize: "3.5rem",
                                        flexShrink: 0,
                                    }}
                                >
                                    {currentTrimester.icon}
                                </div>

                                <div>
                                    <span
                                        className="badge rounded-pill px-3 py-2 mb-2"
                                        style={{
                                            background: "#FFFFFF",
                                            color: colors.green,
                                        }}
                                    >
                                        YOUR CURRENT TRIMESTER
                                    </span>

                                    <h3
                                        className="fw-bold mb-1"
                                        style={{ color: colors.green }}
                                    >
                                        {currentTrimester.name}
                                    </h3>

                                    <p
                                        className="fw-semibold mb-2"
                                        style={{ color: currentTrimester.color }}
                                    >
                                        {currentTrimester.weeks}
                                    </p>

                                    <p
                                        className="mb-0"
                                        style={{ color: colors.muted }}
                                    >
                                        {currentTrimester.description}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="alert alert-info rounded-4 mb-5">
                        Your current pregnancy week is outside the trimester
                        guide's 1–40 week range. Please discuss your pregnancy
                        dates with your healthcare provider.
                    </div>
                )}

                {/* All trimesters */}
                <div className="mb-4">
                    <h4
                        className="fw-bold mb-1"
                        style={{ color: colors.green }}
                    >
                        Explore All Trimesters
                    </h4>

                    <p style={{ color: colors.muted }}>
                        Learn what to expect at every stage of pregnancy.
                    </p>
                </div>

                <div className="row g-4">
                    {trimesters.map((trimester) => {
                        const isCurrent =
                            currentTrimester?.name === trimester.name;

                        return (
                            <div
                                className="col-lg-4"
                                key={trimester.name}
                            >
                                <div className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden">
                                    <div
                                        className="p-4"
                                        style={{
                                            background: trimester.background,
                                        }}
                                    >
                                        <div
                                            className="rounded-4 d-flex align-items-center justify-content-center mb-3"
                                            style={{
                                                width: "65px",
                                                height: "65px",
                                                background: "#FFFFFF",
                                                fontSize: "2.3rem",
                                            }}
                                        >
                                            {trimester.icon}
                                        </div>

                                        {isCurrent && (
                                            <span
                                                className="badge rounded-pill px-3 py-2 mb-2"
                                                style={{
                                                    background: colors.green,
                                                    color: "#FFFFFF",
                                                }}
                                            >
                                                Current Stage
                                            </span>
                                        )}

                                        <h5
                                            className="fw-bold mb-1"
                                            style={{ color: colors.green }}
                                        >
                                            {trimester.name}
                                        </h5>

                                        <p
                                            className="fw-semibold mb-2"
                                            style={{ color: trimester.color }}
                                        >
                                            {trimester.weeks}
                                        </p>

                                        <p
                                            className="small mb-0"
                                            style={{ color: colors.muted }}
                                        >
                                            {trimester.description}
                                        </p>
                                    </div>

                                    <div className="card-body p-4">
                                        <h6
                                            className="fw-bold mb-3"
                                            style={{ color: colors.green }}
                                        >
                                            What to know
                                        </h6>

                                        {trimester.topics.map((topic, index) => (
                                            <div
                                                className="mb-3"
                                                key={topic.title}
                                            >
                                                <div className="d-flex gap-2 align-items-start">
                                                    <span
                                                        className="rounded-circle d-flex align-items-center justify-content-center"
                                                        style={{
                                                            width: "25px",
                                                            height: "25px",
                                                            background: trimester.background,
                                                            color: colors.green,
                                                            fontSize: "0.75rem",
                                                            fontWeight: "700",
                                                            flexShrink: 0,
                                                        }}
                                                    >
                                                        {index + 1}
                                                    </span>

                                                    <div>
                                                        <h6
                                                            className="fw-semibold mb-1"
                                                            style={{ color: colors.green }}
                                                        >
                                                            {topic.title}
                                                        </h6>

                                                        <p
                                                            className="small mb-0"
                                                            style={{ color: colors.muted }}
                                                        >
                                                            {topic.description}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Important reminder */}
                <div
                    className="card border-0 rounded-4 mt-5"
                    style={{ background: colors.pinkLight }}
                >
                    <div className="card-body p-4">
                        <div className="d-flex align-items-center gap-3 mb-3">
                            <span style={{ fontSize: "2rem" }}>❤️</span>

                            <h5
                                className="fw-bold mb-0"
                                style={{ color: colors.green }}
                            >
                                Remember
                            </h5>
                        </div>

                        <p
                            className="mb-0"
                            style={{ color: colors.muted }}
                        >
                            Attend your antenatal appointments and contact
                            your healthcare provider promptly if you
                            experience bleeding, severe abdominal pain,
                            severe headache, difficulty breathing or reduced
                            baby movements. Seek urgent medical assessment
                            for these warning signs.
                        </p>
                    </div>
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
                        Caring for mothers, nurturing tomorrow.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default TrimesterGuide;

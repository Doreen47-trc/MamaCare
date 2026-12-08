
import { useEffect, useState } from "react";
import axios from "axios";

function TrimesterGuide() {
    const [progress, setProgress] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const API_URL = "http://127.0.0.1:8000/api/pregnancy/progress/";

    useEffect(() => {
        const fetchProgress = async () => {
            const token = localStorage.getItem("access_token");

            if (!token) {
                setError("Please log in to view your trimester guide.");
                setLoading(false);
                return;
            }

            try {
                const response = await axios.get(API_URL, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                setProgress(response.data);
            } catch (err) {
                console.error("Trimester guide error:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load your pregnancy information."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProgress();
    }, []);

    const week = Number(progress?.pregnancy_week || 0);

    const trimesters = [
        {
            name: "First Trimester",
            weeks: "Weeks 1–12",
            start: 1,
            end: 12,
            icon: "🌱",
            description: "The beginning of your pregnancy journey.",
            topics: [
                {
                    title: "Early baby development",
                    description:
                        "Important early development takes place as the embryo forms and begins developing major structures."
                },
                {
                    title: "Changes in your body",
                    description:
                        "You may experience nausea, tiredness, breast tenderness and frequent urination."
                },
                {
                    title: "Antenatal care",
                    description:
                        "Arrange your first antenatal visit, discuss your health history and follow your provider's screening advice."
                },
                {
                    title: "Nutrition and supplements",
                    description:
                        "Eat a varied diet and discuss folic acid and other recommended supplements with your healthcare provider."
                }
            ]
        },
        {
            name: "Second Trimester",
            weeks: "Weeks 13–27",
            start: 13,
            end: 27,
            icon: "🌸",
            description: "A period of continued growth and development.",
            topics: [
                {
                    title: "Baby's growth",
                    description:
                        "Your baby continues growing, developing movement and becoming more active."
                },
                {
                    title: "Changes in your body",
                    description:
                        "Your abdomen grows and you may begin feeling your baby's movements."
                },
                {
                    title: "Antenatal appointments",
                    description:
                        "Attend scheduled visits and discuss recommended scans and screening with your healthcare provider."
                },
                {
                    title: "Healthy lifestyle",
                    description:
                        "Eat balanced meals, stay hydrated and discuss safe physical activity with your provider."
                }
            ]
        },
        {
            name: "Third Trimester",
            weeks: "Weeks 28–40",
            start: 28,
            end: 40,
            icon: "🤱",
            description: "Preparing for birth and welcoming your baby.",
            topics: [
                {
                    title: "Baby's development",
                    description:
                        "Your baby continues to grow and mature in preparation for life outside the womb."
                },
                {
                    title: "Birth preparation",
                    description:
                        "Discuss your birth preferences, where to give birth and transport arrangements."
                },
                {
                    title: "Recognising labour",
                    description:
                        "Learn about contractions, waters breaking and when to contact your maternity facility."
                },
                {
                    title: "Getting ready for baby",
                    description:
                        "Prepare essential baby supplies, important documents and your hospital bag."
                }
            ]
        }
    ];

    if (loading) {
        return (
            <div className="container py-5 text-center">
                <div className="spinner-border text-danger" />
                <p className="mt-3">Loading your trimester guide...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container py-5">
                <div className="alert alert-warning rounded-4">
                    {error}
                </div>
            </div>
        );
    }

    const currentTrimester = trimesters.find(
        (item) => week >= item.start && week <= item.end
    );

    return (
        <div className="container py-4">

            {/* HEADER */}
            <div className="mb-4">
                <span className="badge bg-danger-subtle text-danger mb-2">
                    MAMA CARE
                </span>

                <h2 className="fw-bold">
                    Your Trimester Guide 💗
                </h2>

                <p className="text-secondary">
                    Understand your pregnancy stage and learn how to care
                    for yourself and your growing baby.
                </p>
            </div>

            {/* CURRENT PREGNANCY */}
            <div className="card border-0 shadow-sm rounded-4 mb-4">
                <div className="card-body p-4">
                    <p className="text-secondary mb-1">
                        Your current pregnancy
                    </p>

                    <h3 className="fw-bold text-danger">
                        Week {week}
                    </h3>

                    <span className="badge bg-danger-subtle text-danger">
                        {progress.trimester}
                    </span>
                </div>
            </div>

            {/* CURRENT TRIMESTER */}
            {currentTrimester && (
                <div className="card border-0 shadow-sm rounded-4 mb-4">
                    <div className="card-body p-4">

                        <div className="display-3 mb-3">
                            {currentTrimester.icon}
                        </div>

                        <span className="badge bg-success-subtle text-success mb-2">
                            YOUR CURRENT TRIMESTER
                        </span>

                        <h3 className="fw-bold">
                            {currentTrimester.name}
                        </h3>

                        <p className="text-secondary">
                            {currentTrimester.weeks}
                        </p>

                        <p>
                            {currentTrimester.description}
                        </p>

                    </div>
                </div>
            )}

            {/* ALL TRIMESTERS */}
            <h4 className="fw-bold mb-3">
                Explore All Trimesters
            </h4>

            <div className="row g-4">

                {trimesters.map((trimester, index) => {
                    const isCurrent =
                        currentTrimester?.name === trimester.name;

                    return (
                        <div className="col-md-4" key={trimester.name}>
                            <div className="card border-0 shadow-sm rounded-4 h-100">

                                <div className="card-body p-4">

                                    <div className="display-4 mb-3">
                                        {trimester.icon}
                                    </div>

                                    <h5 className="fw-bold">
                                        {trimester.name}
                                    </h5>

                                    <p className="text-danger fw-semibold">
                                        {trimester.weeks}
                                    </p>

                                    {isCurrent && (
                                        <span className="badge bg-success mb-3">
                                            Current Stage
                                        </span>
                                    )}

                                    <p className="text-secondary">
                                        {trimester.description}
                                    </p>

                                    <hr />

                                    <h6 className="fw-bold mb-3">
                                        What to know
                                    </h6>

                                    {trimester.topics.map((topic) => (
                                        <div className="mb-3" key={topic.title}>
                                            <h6 className="fw-semibold">
                                                {topic.title}
                                            </h6>

                                            <p className="text-secondary small mb-0">
                                                {topic.description}
                                            </p>
                                        </div>
                                    ))}

                                </div>
                            </div>
                        </div>
                    );
                })}

            </div>

            {/* IMPORTANT REMINDER */}
            <div className="alert alert-danger border-0 rounded-4 p-4 mt-4">
                <h5 className="fw-bold">
                    ❤️ Remember
                </h5>

                <p className="mb-0">
                    Attend your antenatal appointments and contact your
                    healthcare provider promptly if you experience
                    bleeding, severe abdominal pain, severe headache,
                    difficulty breathing or reduced baby movements.
                </p>
            </div>

            <div className="text-center py-3">
                <h5 className="text-danger fw-bold">
                    Mama Care 💗
                </h5>

                <p className="text-muted small">
                    Caring for mothers, nurturing tomorrow.
                </p>
            </div>

        </div>
    );
}

export default TrimesterGuide;

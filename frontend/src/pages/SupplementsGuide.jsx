
import { useState } from "react";

function SupplementsGuide() {
    const [activeTab, setActiveTab] = useState("folic");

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

    const supplements = {
        folic: {
            name: "Folic Acid",
            icon: "🧠",
            background: colors.lavenderLight,
            purpose:
                "Supports the development of your baby's brain and spinal cord and helps prevent neural tube defects.",
            sources: [
                "Fortified cereals",
                "Dark green leafy vegetables",
                "Beans and peas",
                "Citrus fruits",
            ],
            guidance:
                "Folic acid is particularly important before conception and during early pregnancy. A common recommendation is 400 micrograms daily, but some women need a different prescribed dose.",
        },

        iron: {
            name: "Iron",
            icon: "🩸",
            background: colors.pinkLight,
            purpose:
                "Helps your body produce haemoglobin, which carries oxygen in your blood. Iron needs increase during pregnancy.",
            sources: [
                "Beef and other lean meats",
                "Beans and lentils",
                "Dark green leafy vegetables",
                "Iron-fortified foods",
            ],
            guidance:
                "Iron supplementation is commonly recommended during pregnancy. Follow your antenatal clinic's prescribed dose. Vitamin C-rich foods can help your body absorb iron.",
        },

        calcium: {
            name: "Calcium",
            icon: "🦴",
            background: colors.sageLight,
            purpose:
                "Supports the development of your baby's bones and teeth and helps maintain your own bone health.",
            sources: [
                "Milk and yoghurt",
                "Cheese made with pasteurised milk",
                "Calcium-fortified foods",
                "Some green leafy vegetables",
            ],
            guidance:
                "Calcium supplementation may be recommended, particularly when dietary calcium intake is low. Your healthcare provider can advise on the appropriate amount and timing.",
        },

        vitaminD: {
            name: "Vitamin D",
            icon: "☀️",
            background: colors.lavenderLight,
            purpose:
                "Helps your body absorb calcium and supports healthy bones and teeth.",
            sources: [
                "Egg yolks",
                "Fatty fish",
                "Vitamin D-fortified foods",
                "Safe sunlight exposure",
            ],
            guidance:
                "Vitamin D needs vary. Your healthcare provider can advise whether you need a supplement and what dose is appropriate.",
        },

        iodine: {
            name: "Iodine",
            icon: "🧬",
            background: colors.pinkLight,
            purpose:
                "Supports the production of thyroid hormones, which are important for your baby's brain and nervous system development.",
            sources: [
                "Iodised salt",
                "Fish and seafood",
                "Milk and dairy products",
                "Eggs",
            ],
            guidance:
                "Iodine needs increase during pregnancy. Ask your healthcare provider whether you need an iodine supplement, especially if your diet is limited.",
        },
    };

    const currentSupplement = supplements[activeTab];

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
                        MAMA CARE · MATERNAL WELLNESS
                    </p>

                    <h2
                        className="fw-bold mb-2"
                        style={{ color: colors.green }}
                    >
                        Pregnancy Supplements 💊
                    </h2>

                    <p style={{ color: colors.muted }}>
                        Understand important nutrients that support you
                        and your baby's health throughout pregnancy.
                    </p>
                </div>

                {/* Introduction */}
                <div
                    className="card border-0 shadow-sm rounded-4 mb-5"
                    style={{ background: colors.sageLight }}
                >
                    <div className="card-body p-4 p-md-5">
                        <div className="d-flex align-items-center gap-3">
                            <div
                                className="rounded-4 d-flex align-items-center justify-content-center"
                                style={{
                                    width: "75px",
                                    height: "75px",
                                    background: "#FFFFFF",
                                    fontSize: "2.5rem",
                                    flexShrink: 0,
                                }}
                            >
                                💚
                            </div>

                            <div>
                                <h4
                                    className="fw-bold mb-2"
                                    style={{ color: colors.green }}
                                >
                                    A Healthy Pregnancy Starts with Good Care
                                </h4>

                                <p
                                    className="mb-0"
                                    style={{ color: colors.muted }}
                                >
                                    Eating a balanced diet and attending
                                    antenatal appointments help you understand
                                    your nutritional needs throughout pregnancy.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Supplement selector */}
                <div className="mb-4">
                    <h4
                        className="fw-bold mb-2"
                        style={{ color: colors.green }}
                    >
                        Explore Important Nutrients
                    </h4>

                    <p style={{ color: colors.muted }}>
                        Select a nutrient to learn about its benefits
                        and food sources.
                    </p>
                </div>

                <div className="row g-3 mb-4">
                    {Object.entries(supplements).map(([key, item]) => (
                        <div
                            className="col-6 col-md-4 col-lg"
                            key={key}
                        >
                            <button
                                type="button"
                                className="btn w-100 h-100 rounded-4 py-3 px-2"
                                onClick={() => setActiveTab(key)}
                                style={{
                                    background:
                                        activeTab === key
                                            ? colors.green
                                            : "#FFFFFF",
                                    color:
                                        activeTab === key
                                            ? "#FFFFFF"
                                            : colors.green,
                                    border:
                                        activeTab === key
                                            ? `2px solid ${colors.green}`
                                            : "1px solid #E5EAE5",
                                    boxShadow:
                                        activeTab === key
                                            ? "0 3px 12px rgba(69, 91, 80, 0.12)"
                                            : "none",
                                }}
                            >
                                <div style={{ fontSize: "2rem" }}>
                                    {item.icon}
                                </div>

                                <div className="fw-bold mt-2 small">
                                    {item.name}
                                </div>
                            </button>
                        </div>
                    ))}
                </div>

                {/* Selected supplement information */}
                <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
                    <div
                        className="p-4 p-md-5"
                        style={{
                            background: currentSupplement.background,
                        }}
                    >
                        <div className="d-flex align-items-center gap-3">
                            <div
                                className="rounded-4 d-flex align-items-center justify-content-center"
                                style={{
                                    width: "75px",
                                    height: "75px",
                                    background: "#FFFFFF",
                                    fontSize: "2.5rem",
                                    flexShrink: 0,
                                }}
                            >
                                {currentSupplement.icon}
                            </div>

                            <div>
                                <p
                                    className="small fw-semibold mb-1"
                                    style={{ color: colors.muted }}
                                >
                                    IMPORTANT PREGNANCY NUTRIENT
                                </p>

                                <h3
                                    className="fw-bold mb-0"
                                    style={{ color: colors.green }}
                                >
                                    {currentSupplement.name}
                                </h3>
                            </div>
                        </div>
                    </div>

                    <div className="card-body p-4 p-md-5">

                        {/* Purpose */}
                        <div className="mb-4">
                            <h5
                                className="fw-bold mb-2"
                                style={{ color: colors.green }}
                            >
                                Why is it important?
                            </h5>

                            <p
                                className="mb-0"
                                style={{
                                    color: colors.muted,
                                    lineHeight: "1.8",
                                }}
                            >
                                {currentSupplement.purpose}
                            </p>
                        </div>

                        <hr style={{ borderColor: "#E5EAE5" }} />

                        {/* Food sources */}
                        <div className="my-4">
                            <h5
                                className="fw-bold mb-3"
                                style={{ color: colors.green }}
                            >
                                Food Sources
                            </h5>

                            <div className="row g-2">
                                {currentSupplement.sources.map((food) => (
                                    <div
                                        className="col-md-6"
                                        key={food}
                                    >
                                        <div
                                            className="rounded-3 p-3 d-flex align-items-center gap-2 h-100"
                                            style={{
                                                background: colors.sageLight,
                                            }}
                                        >
                                            <span
                                                className="fw-bold"
                                                style={{ color: colors.sage }}
                                            >
                                                ✓
                                            </span>

                                            <span
                                                style={{ color: colors.green }}
                                            >
                                                {food}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <hr style={{ borderColor: "#E5EAE5" }} />

                        {/* Supplement guidance */}
                        <div className="mt-4">
                            <h5
                                className="fw-bold mb-3"
                                style={{ color: colors.green }}
                            >
                                Supplement Guidance
                            </h5>

                            <div
                                className="rounded-4 p-3 p-md-4"
                                style={{
                                    background: colors.lavenderLight,
                                }}
                            >
                                <div className="d-flex gap-3 align-items-start">
                                    <span style={{ fontSize: "1.5rem" }}>
                                        💡
                                    </span>

                                    <p
                                        className="mb-0"
                                        style={{
                                            color: colors.green,
                                            lineHeight: "1.8",
                                        }}
                                    >
                                        {currentSupplement.guidance}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Supplement safety */}
                <div
                    className="card border-0 shadow-sm rounded-4 mt-4"
                    style={{ background: colors.pinkLight }}
                >
                    <div className="card-body p-4">
                        <div className="d-flex align-items-center gap-3 mb-3">
                            <div
                                className="rounded-3 d-flex align-items-center justify-content-center"
                                style={{
                                    width: "48px",
                                    height: "48px",
                                    background: "#FFFFFF",
                                    fontSize: "1.5rem",
                                }}
                            >
                                ⚠️
                            </div>

                            <h5
                                className="fw-bold mb-0"
                                style={{ color: colors.green }}
                            >
                                Important Safety Information
                            </h5>
                        </div>

                        <div className="d-flex flex-column gap-3">
                            {[
                                "Take supplements according to your healthcare provider's instructions.",
                                "Do not combine several supplements without checking their ingredients and doses.",
                                "Avoid high-dose vitamin A supplements unless specifically prescribed.",
                                "Tell your healthcare provider about any supplements or medicines you already take.",
                                "Keep supplements out of children's reach.",
                            ].map((item, index) => (
                                <div
                                    className="d-flex align-items-start gap-2"
                                    key={index}
                                >
                                    <span
                                        className="fw-bold"
                                        style={{ color: colors.pink }}
                                    >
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

                {/* Medical reminder */}
                <div
                    className="card border-0 shadow-sm rounded-4 mt-4"
                    style={{ background: colors.sageLight }}
                >
                    <div className="card-body p-4">
                        <div className="d-flex align-items-center gap-3 mb-2">
                            <span style={{ fontSize: "1.8rem" }}>❤️</span>

                            <h5
                                className="fw-bold mb-0"
                                style={{ color: colors.green }}
                            >
                                Remember
                            </h5>
                        </div>

                        <p
                            className="mb-0"
                            style={{
                                color: colors.muted,
                                lineHeight: "1.8",
                            }}
                        >
                            This guide is for general education. Supplement
                            requirements and doses vary between individuals.
                            Follow the advice of your antenatal healthcare
                            provider and current national guidelines.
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

export default SupplementsGuide;

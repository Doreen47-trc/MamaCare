
import { useState } from "react";

function SupplementsGuide() {
    const [activeTab, setActiveTab] = useState("folic");

    const supplements = {
        folic: {
            name: "Folic Acid",
            icon: "🧠",
            purpose: "Supports the development of your baby's brain and spinal cord and helps prevent neural tube defects.",
            sources: [
                "Fortified cereals",
                "Dark green leafy vegetables",
                "Beans and peas",
                "Citrus fruits",
            ],
            guidance: "Folic acid is particularly important before conception and during early pregnancy. A common recommendation is 400 micrograms daily, but some women need a different prescribed dose.",
        },

        iron: {
            name: "Iron",
            icon: "🩸",
            purpose: "Helps your body produce haemoglobin, which carries oxygen in your blood. Iron needs increase during pregnancy.",
            sources: [
                "Beef and other lean meats",
                "Beans and lentils",
                "Dark green leafy vegetables",
                "Iron-fortified foods",
            ],
            guidance: "Iron supplementation is commonly recommended during pregnancy. Follow your antenatal clinic's prescribed dose. Vitamin C-rich foods can help your body absorb iron.",
        },

        calcium: {
            name: "Calcium",
            icon: "🦴",
            purpose: "Supports the development of your baby's bones and teeth and helps maintain your own bone health.",
            sources: [
                "Milk and yoghurt",
                "Cheese made with pasteurised milk",
                "Calcium-fortified foods",
                "Some green leafy vegetables",
            ],
            guidance: "Calcium supplementation may be recommended, particularly when dietary calcium intake is low. Your healthcare provider can advise on the appropriate amount and timing.",
        },

        vitaminD: {
            name: "Vitamin D",
            icon: "☀️",
            purpose: "Helps your body absorb calcium and supports healthy bones and teeth.",
            sources: [
                "Egg yolks",
                "Fatty fish",
                "Vitamin D-fortified foods",
                "Safe sunlight exposure",
            ],
            guidance: "Vitamin D needs vary. Your healthcare provider can advise whether you need a supplement and what dose is appropriate.",
        },

        iodine: {
            name: "Iodine",
            icon: "🧬",
            purpose: "Supports the production of thyroid hormones, which are important for your baby's brain and nervous system development.",
            sources: [
                "Iodised salt",
                "Fish and seafood",
                "Milk and dairy products",
                "Eggs",
            ],
            guidance: "Iodine needs increase during pregnancy. Ask your healthcare provider whether you need an iodine supplement, especially if your diet is limited.",
        },
    };

    const currentSupplement = supplements[activeTab];

    return (
        <div className="container py-5">

            <div className="text-center mb-5">
                <h1 className="fw-bold text-success">
                    Pregnancy Supplements 💊
                </h1>
                <p className="text-muted">
                    Understand important nutrients that support you and your baby's health.
                </p>
            </div>

            <div className="alert alert-success">
                <h5 className="fw-bold">A healthy pregnancy starts with good care 💚</h5>
                <p className="mb-0">
                    Eating a balanced diet and attending antenatal appointments
                    help you understand your nutritional needs throughout pregnancy.
                </p>
            </div>

            <h4 className="fw-bold mb-3">
                Explore Important Nutrients
            </h4>

            <div className="row g-3 mb-4">
                {Object.entries(supplements).map(([key, item]) => (
                    <div className="col-6 col-md-4 col-lg" key={key}>
                        <button
                            className={`btn w-100 h-100 py-3 ${
                                activeTab === key
                                    ? "btn-success"
                                    : "btn-outline-success"
                            }`}
                            onClick={() => setActiveTab(key)}
                        >
                            <div className="fs-2">{item.icon}</div>
                            <div className="fw-bold mt-2">{item.name}</div>
                        </button>
                    </div>
                ))}
            </div>

            <div className="card shadow-sm border-0">
                <div className="card-body p-4">

                    <h3 className="fw-bold text-success mb-3">
                        {currentSupplement.icon} {currentSupplement.name}
                    </h3>

                    <h5 className="fw-bold">Why is it important?</h5>
                    <p>{currentSupplement.purpose}</p>

                    <h5 className="fw-bold mt-4">
                        Food sources
                    </h5>

                    <ul className="list-group list-group-flush">
                        {currentSupplement.sources.map((food, index) => (
                            <li className="list-group-item" key={index}>
                                <span className="text-success me-2">✓</span>
                                {food}
                            </li>
                        ))}
                    </ul>

                    <h5 className="fw-bold mt-4">
                        Supplement guidance
                    </h5>

                    <p>{currentSupplement.guidance}</p>
                </div>
            </div>

            <div className="alert alert-warning mt-4">
                <h5 className="fw-bold">Important safety information</h5>
                <ul className="mb-0">
                    <li>Take supplements according to your healthcare provider's instructions.</li>
                    <li>Do not combine several supplements without checking their ingredients and doses.</li>
                    <li>Avoid high-dose vitamin A supplements unless specifically prescribed.</li>
                    <li>Tell your healthcare provider about any supplements or medicines you already take.</li>
                    <li>Keep supplements out of children's reach.</li>
                </ul>
            </div>

            <p className="text-muted small">
                This guide is for general education. Supplement requirements
                and doses vary between individuals. Follow the advice of your
                antenatal healthcare provider and current national guidelines.
            </p>

        </div>
    );
}

export default SupplementsGuide;


import { useState } from "react";
import { healthyFoodPhoto } from "../data/siteImages";

function NutritionGuide() {
    const [activeCategory, setActiveCategory] = useState("all");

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

    const categories = [
        { id: "all", label: "All Foods" },
        { id: "fruits", label: "Fruits" },
        { id: "vegetables", label: "Vegetables" },
        { id: "proteins", label: "Proteins" },
        { id: "grains", label: "Grains" },
        { id: "dairy", label: "Dairy" },
    ];

    const foods = [
        {
            name: "Oranges",
            category: "fruits",
            emoji: "🍊",
            description: "Provide vitamin C, which helps your body absorb iron.",
            benefit: "Supports immunity and iron absorption.",
            color: colors.pinkLight,
        },
        {
            name: "Bananas",
            category: "fruits",
            emoji: "🍌",
            description: "Contain potassium and vitamin B6.",
            benefit: "Support energy and normal muscle function.",
            color: colors.lavenderLight,
        },
        {
            name: "Avocados",
            category: "fruits",
            emoji: "🥑",
            description: "Contain healthy fats, fibre and folate.",
            benefit: "Support healthy growth and digestion.",
            color: colors.sageLight,
        },
        {
            name: "Spinach",
            category: "vegetables",
            emoji: "🥬",
            description: "Contains folate, iron and other vitamins.",
            benefit: "Supports healthy blood and development.",
            color: colors.sageLight,
        },
        {
            name: "Carrots",
            category: "vegetables",
            emoji: "🥕",
            description: "Provide beta-carotene, which the body converts into vitamin A.",
            benefit: "Supports normal growth and vision.",
            color: colors.pinkLight,
        },
        {
            name: "Sukuma Wiki",
            category: "vegetables",
            emoji: "🥗",
            description: "A useful source of fibre and several vitamins.",
            benefit: "Supports digestion and general health.",
            color: colors.lavenderLight,
        },
        {
            name: "Eggs",
            category: "proteins",
            emoji: "🥚",
            description: "Provide protein and choline. Eat thoroughly cooked eggs.",
            benefit: "Support baby's growth and development.",
            color: colors.pinkLight,
        },
        {
            name: "Beans",
            category: "proteins",
            emoji: "🫘",
            description: "Contain plant protein, iron and fibre.",
            benefit: "Support healthy blood and digestion.",
            color: colors.sageLight,
        },
        {
            name: "Fish",
            category: "proteins",
            emoji: "🐟",
            description: "Provides protein and some types contain omega-3 fats. Choose low-mercury fish and cook thoroughly.",
            benefit: "Supports baby's brain and eye development.",
            color: colors.lavenderLight,
        },
        {
            name: "Brown Rice",
            category: "grains",
            emoji: "🍚",
            description: "Provides energy and fibre.",
            benefit: "Supports digestion and energy levels.",
            color: colors.sageLight,
        },
        {
            name: "Wholemeal Bread",
            category: "grains",
            emoji: "🍞",
            description: "Contains fibre and B vitamins.",
            benefit: "Supports digestion and energy.",
            color: colors.pinkLight,
        },
        {
            name: "Milk",
            category: "dairy",
            emoji: "🥛",
            description: "Provides calcium and protein. Choose pasteurised milk.",
            benefit: "Supports baby's developing bones and teeth.",
            color: colors.lavenderLight,
        },
        {
            name: "Plain Yoghurt",
            category: "dairy",
            emoji: "🥣",
            description: "Provides calcium and protein. Choose pasteurised yoghurt.",
            benefit: "Supports bone health.",
            color: colors.sageLight,
        },
    ];

    const filteredFoods =
        activeCategory === "all"
            ? foods
            : foods.filter((food) => food.category === activeCategory);

    return (
        <div
            className="container py-4"
            style={{
                backgroundColor: colors.background,
                minHeight: "100vh",
            }}
        >
            {/* HEADER */}
            <div
                className="rounded-4 p-4 p-md-5 mb-4"
                style={{
                    background: `linear-gradient(120deg, ${colors.sageLight}, ${colors.pinkLight}, ${colors.lavenderLight})`,
                }}
            >
                <span
                    className="badge rounded-pill px-3 py-2 mb-3"
                    style={{
                        backgroundColor: "white",
                        color: colors.green,
                    }}
                >
                    MAMA CARE • HEALTHY EATING
                </span>

                <h2 className="fw-bold mb-2" style={{ color: colors.green }}>
                    Nutrition Guide 🥑
                </h2>

                <p
                    className="mb-0"
                    style={{ color: colors.muted, maxWidth: "650px" }}
                >
                    Discover foods that can support your health and your
                    baby's development throughout pregnancy.
                </p>
                <img
                    className="mc-photo-banner mt-4"
                    src={healthyFoodPhoto}
                    alt="A balanced meal with vegetables, grains and protein"
                />
            </div>

            {/* INTRODUCTION */}
            <div className="row g-3 mb-4">
                <div className="col-md-8">
                    <div className="card border-0 shadow-sm rounded-4 h-100">
                        <div className="card-body p-4">
                            <h5 className="fw-bold" style={{ color: colors.green }}>
                                Eating well during pregnancy
                            </h5>

                            <p className="text-secondary mb-0">
                                A balanced diet helps provide the nutrients
                                your body needs during pregnancy. Try to eat
                                a variety of fruits, vegetables, whole grains,
                                proteins and safe dairy products.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div
                        className="card border-0 rounded-4 h-100"
                        style={{ backgroundColor: colors.lavenderLight }}
                    >
                        <div className="card-body p-4">
                            <h5 className="fw-bold" style={{ color: colors.green }}>
                                💧 Stay hydrated
                            </h5>
                            <p className="text-secondary mb-0">
                                Drink safe, clean water regularly throughout
                                the day.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* FOOD CATEGORIES */}
            <div className="mb-4">
                <h4 className="fw-bold mb-3" style={{ color: colors.green }}>
                    Explore healthy foods
                </h4>

                <div className="d-flex flex-wrap gap-2">
                    {categories.map((category) => (
                        <button
                            key={category.id}
                            type="button"
                            onClick={() => setActiveCategory(category.id)}
                            className="btn rounded-pill px-4"
                            style={{
                                backgroundColor:
                                    activeCategory === category.id
                                        ? colors.green
                                        : "white",
                                color:
                                    activeCategory === category.id
                                        ? "white"
                                        : colors.green,
                                border: `1px solid ${colors.sage}`,
                            }}
                        >
                            {category.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* FOOD TABLE */}
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead>
                            <tr style={{ backgroundColor: colors.sageLight, color: colors.green }}>
                                <th scope="col" className="px-3 px-md-4 py-3">Food</th>
                                <th scope="col" className="py-3">Category</th>
                                <th scope="col" className="py-3">Nutrients and notes</th>
                                <th scope="col" className="px-3 px-md-4 py-3">How it helps</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredFoods.map((food) => (
                                <tr key={food.name}>
                                    <th scope="row" className="px-3 px-md-4 py-3">
                                        <div className="d-flex align-items-center gap-3">
                                            <span
                                                className="rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0"
                                                aria-hidden="true"
                                                style={{
                                                    width: "44px",
                                                    height: "44px",
                                                    backgroundColor: food.color,
                                                    fontSize: "24px",
                                                }}
                                            >
                                                {food.emoji}
                                            </span>
                                            <span className="fw-bold" style={{ color: colors.green }}>
                                                {food.name}
                                            </span>
                                        </div>
                                    </th>
                                    <td className="py-3">
                                        <span
                                            className="badge rounded-pill px-3 py-2"
                                            style={{ backgroundColor: colors.sageLight, color: colors.green }}
                                        >
                                            {categories.find((category) => category.id === food.category).label}
                                        </span>
                                    </td>
                                    <td className="py-3 text-secondary">{food.description}</td>
                                    <td className="px-3 px-md-4 py-3 text-secondary">{food.benefit}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* FOOD SAFETY */}
            <div
                className="rounded-4 p-4 mt-5"
                style={{ backgroundColor: colors.pinkLight }}
            >
                <h5 className="fw-bold" style={{ color: colors.green }}>
                    ⚠️ Important food safety tips
                </h5>

                <ul className="text-secondary mb-0">
                    <li>Wash fruits and vegetables thoroughly.</li>
                    <li>Eat meat, fish and eggs thoroughly cooked.</li>
                    <li>Avoid unpasteurised milk and dairy products.</li>
                    <li>Avoid alcohol during pregnancy.</li>
                    <li>Limit caffeine according to your healthcare provider's advice.</li>
                    <li>Choose safe drinking water and store food properly.</li>
                </ul>
            </div>

            {/* MEDICAL REMINDER */}
            <div className="alert alert-light border rounded-4 p-4 mt-4">
                <h5 className="fw-bold" style={{ color: colors.green }}>
                    ❤️ Remember
                </h5>

                <p className="text-secondary mb-0">
                    Every mother's nutritional needs are different. Speak
                    with your healthcare provider about your diet,
                    supplements, food allergies and any special dietary needs.
                </p>
            </div>

            {/* FOOTER */}
            <div className="text-center py-4">
                <h5 className="fw-bold" style={{ color: colors.green }}>
                    Mama Care
                </h5>
                <p className="text-secondary small mb-0">
                    Nourishing mothers, supporting healthy beginnings.
                </p>
            </div>
        </div>
    );
}

export default NutritionGuide;

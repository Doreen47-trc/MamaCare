
import { useState } from "react";

function NutritionGuide() {
    const [activeCategory, setActiveCategory] = useState("all");

    const nutritionCategories = [
        {
            id: "fruits",
            title: "Fruits and Vegetables",
            icon: "🥑",
            description: "Provide vitamins, minerals and fibre.",
            foods: [
                "Oranges",
                "Mangoes",
                "Avocados",
                "Spinach",
                "Carrots",
                "Bananas"
            ],
            tip: "Wash fruits and vegetables thoroughly before eating."
        },
        {
            id: "proteins",
            title: "Protein-Rich Foods",
            icon: "🥚",
            description: "Support your baby's growth and development.",
            foods: [
                "Well-cooked eggs",
                "Beans",
                "Lentils",
                "Well-cooked fish",
                "Chicken",
                "Lean meat"
            ],
            tip: "Include a variety of protein sources in your meals."
        },
        {
            id: "calcium",
            title: "Calcium-Rich Foods",
            icon: "🥛",
            description: "Help build your baby's bones and teeth.",
            foods: [
                "Pasteurised milk",
                "Plain yoghurt",
                "Cheese made with pasteurised milk",
                "Sardines with edible bones",
                "Calcium-fortified foods"
            ],
            tip: "Choose pasteurised dairy products and store them safely."
        },
        {
            id: "grains",
            title: "Whole Grains",
            icon: "🌾",
            description: "Provide energy and fibre.",
            foods: [
                "Whole maize",
                "Brown rice",
                "Oats",
                "Whole wheat bread",
                "Millet",
                "Sweet potatoes"
            ],
            tip: "Choose whole grains regularly for additional fibre."
        },
        {
            id: "iron",
            title: "Iron-Rich Foods",
            icon: "🥬",
            description: "Help your body make healthy red blood cells.",
            foods: [
                "Beans",
                "Lentils",
                "Lean meat",
                "Dark green leafy vegetables",
                "Fortified cereals"
            ],
            tip: "Eat vitamin C-rich foods such as oranges alongside plant-based iron sources to help your body absorb iron."
        }
    ];

    const displayedCategories =
        activeCategory === "all"
            ? nutritionCategories
            : nutritionCategories.filter(
                (category) => category.id === activeCategory
            );

    return (
        <div className="container py-4">

            {/* HEADER */}
            <div className="mb-4">
                <span className="badge bg-success-subtle text-success mb-2">
                    MAMA CARE
                </span>

                <h2 className="fw-bold">
                    Nutrition & Healthy Eating 🥗
                </h2>

                <p className="text-secondary">
                    Discover foods that support your health and your baby's
                    development throughout pregnancy.
                </p>
            </div>

            {/* INTRODUCTION */}
            <div className="card border-0 shadow-sm rounded-4 mb-4">
                <div className="card-body p-4">

                    <div className="d-flex align-items-center gap-3">
                        <div className="display-4">💚</div>

                        <div>
                            <h4 className="fw-bold mb-1">
                                Eat Well, Feel Well
                            </h4>

                            <p className="text-secondary mb-0">
                                A balanced diet helps provide the nutrients
                                needed during pregnancy.
                            </p>
                        </div>
                    </div>

                </div>
            </div>

            {/* CATEGORY FILTERS */}
            <h4 className="fw-bold mb-3">
                Explore Food Groups
            </h4>

            <div className="d-flex flex-wrap gap-2 mb-4">

                <button
                    className={`btn rounded-pill ${
                        activeCategory === "all"
                            ? "btn-success"
                            : "btn-outline-success"
                    }`}
                    onClick={() => setActiveCategory("all")}
                >
                    All Foods
                </button>

                {nutritionCategories.map((category) => (
                    <button
                        key={category.id}
                        className={`btn rounded-pill ${
                            activeCategory === category.id
                                ? "btn-success"
                                : "btn-outline-success"
                        }`}
                        onClick={() => setActiveCategory(category.id)}
                    >
                        {category.title}
                    </button>
                ))}

            </div>

            {/* FOOD GROUP CARDS */}
            <div className="row g-4">

                {displayedCategories.map((category) => (
                    <div className="col-md-6 col-lg-4" key={category.id}>

                        <div className="card border-0 shadow-sm rounded-4 h-100">

                            <div className="card-body p-4">

                                <div className="display-4 mb-3">
                                    {category.icon}
                                </div>

                                <h5 className="fw-bold">
                                    {category.title}
                                </h5>

                                <p className="text-secondary">
                                    {category.description}
                                </p>

                                <hr />

                                <h6 className="fw-bold">
                                    Foods to include
                                </h6>

                                <ul className="list-group list-group-flush mb-3">
                                    {category.foods.map((food) => (
                                        <li
                                            className="list-group-item px-0"
                                            key={food}
                                        >
                                            <span className="text-success me-2">
                                                ✓
                                            </span>
                                            {food}
                                        </li>
                                    ))}
                                </ul>

                                <div className="alert alert-success small mb-0">
                                    <strong>Tip:</strong> {category.tip}
                                </div>

                            </div>
                        </div>

                    </div>
                ))}

            </div>

            {/* HYDRATION */}
            <div className="card border-0 shadow-sm rounded-4 mt-4">
                <div className="card-body p-4">

                    <div className="d-flex gap-3 align-items-center">
                        <div className="display-4">💧</div>

                        <div>
                            <h5 className="fw-bold">
                                Stay Hydrated
                            </h5>

                            <p className="text-secondary mb-0">
                                Drink safe water regularly throughout the
                                day. Your fluid needs may vary depending on
                                your health, activity and environment.
                            </p>
                        </div>
                    </div>

                </div>
            </div>

            {/* FOOD SAFETY */}
            <div className="alert alert-warning border-0 rounded-4 p-4 mt-4">

                <h5 className="fw-bold">
                    ⚠️ Important Food Safety Reminders
                </h5>

                <ul className="mb-0">
                    <li>
                        Avoid raw or undercooked meat, eggs and seafood.
                    </li>

                    <li>
                        Avoid unpasteurised milk and dairy products.
                    </li>

                    <li>
                        Wash fruits and vegetables thoroughly.
                    </li>

                    <li>
                        Limit caffeine to no more than 200 mg daily.
                    </li>

                    <li>
                        Avoid alcohol during pregnancy.
                    </li>
                </ul>

            </div>

            {/* MEDICAL REMINDER */}
            <div className="alert alert-light border rounded-4 p-4 mt-4">
                <h5 className="fw-bold">
                    ❤️ Remember
                </h5>

                <p className="text-secondary mb-0">
                    Every mother's nutritional needs are different.
                    Speak with your healthcare provider about your diet,
                    supplements, food allergies and any special dietary needs.
                </p>
            </div>

            {/* FOOTER */}
            <div className="text-center py-3">
                <h5 className="text-success fw-bold">
                    Mama Care 💗
                </h5>

                <p className="text-muted small">
                    Nourishing mothers, nurturing tomorrow.
                </p>
            </div>

        </div>
    );
}

export default NutritionGuide;

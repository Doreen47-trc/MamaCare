
import { useState } from "react";

const resources = [
    {
        id: 1,
        title: "Understanding Pregnancy",
        category: "Pregnancy",
        icon: "🤰",
        description: "Learn about pregnancy changes and antenatal care.",
        introduction: "Pregnancy is a journey during which your body changes to support your growing baby. Every pregnancy is different, and regular antenatal care helps monitor your health and your baby's development.",
        sections: [
            {
                heading: "What happens during pregnancy?",
                content: "Pregnancy is generally divided into three trimesters. During each stage, your baby grows and develops while your body experiences physical and hormonal changes."
            },
            {
                heading: "Why are antenatal visits important?",
                content: "Antenatal visits allow healthcare professionals to monitor your health, check your baby's growth, screen for possible complications and provide important advice."
            },
            {
                heading: "Taking care of yourself",
                content: "Eat a balanced diet, drink enough water, get adequate rest, attend your clinic appointments and take prescribed supplements as directed by your healthcare provider."
            }
        ],
        tip: "Attend your antenatal appointments even when you feel well."
    },
    {
        id: 2,
        title: "Baby Development",
        category: "Pregnancy",
        icon: "👶",
        description: "Discover how your baby grows during pregnancy.",
        introduction: "Your baby develops throughout pregnancy. Different organs and body systems form and mature as the pregnancy progresses.",
        sections: [
            {
                heading: "First trimester",
                content: "During the first trimester, the foundations of your baby's major organs and body structures begin to develop."
            },
            {
                heading: "Second trimester",
                content: "Your baby continues growing. Movements may become noticeable, and your healthcare provider may monitor growth and development during clinic visits."
            },
            {
                heading: "Third trimester",
                content: "Your baby gains weight and continues developing in preparation for birth. Your healthcare provider will discuss birth planning and signs of labour."
            }
        ],
        tip: "Ask your healthcare provider about your baby's growth at each antenatal visit."
    },
    {
        id: 3,
        title: "Preparing for Birth",
        category: "Pregnancy",
        icon: "👜",
        description: "Prepare for labour, delivery and your hospital visit.",
        introduction: "Preparing for childbirth can help you feel more confident and organised as your due date approaches.",
        sections: [
            {
                heading: "Prepare your hospital bag",
                content: "Consider packing comfortable clothing, maternity pads, personal hygiene items, baby clothes, nappies, important documents and anything your maternity facility recommends."
            },
            {
                heading: "Make a birth plan",
                content: "Discuss your birth preferences with your healthcare provider. Include your preferred support person, transport arrangements and the facility where you plan to give birth."
            },
            {
                heading: "Know when to seek care",
                content: "Contact your maternity facility if you experience regular contractions, your waters break, vaginal bleeding or reduced baby movements. Follow your provider's instructions."
            }
        ],
        tip: "Arrange reliable transport to your maternity facility before your due date."
    },
    {
        id: 4,
        title: "Newborn Care",
        category: "Baby Care",
        icon: "🍼",
        description: "Learn about newborn hygiene, sleeping and safety.",
        introduction: "Newborn babies need gentle care, warmth, feeding, protection and regular health checks.",
        sections: [
            {
                heading: "Keeping your baby clean",
                content: "Handle your baby gently. Keep the umbilical cord stump clean and dry, and follow your healthcare provider's instructions for cord care."
            },
            {
                heading: "Safe sleeping",
                content: "Place your baby on their back for every sleep, on a firm, flat sleep surface. Keep pillows, loose blankets and soft toys out of the sleeping area."
            },
            {
                heading: "Health checks",
                content: "Attend newborn clinic visits for growth monitoring, immunisations and other recommended health services."
            }
        ],
        tip: "Seek medical attention promptly if your newborn has difficulty breathing, is unable to feed or develops a fever."
    },
    {
        id: 5,
        title: "Understanding Baby Crying",
        category: "Baby Care",
        icon: "💗",
        description: "Learn common reasons babies cry and how to comfort them.",
        introduction: "Crying is one of the main ways babies communicate. It can indicate hunger, discomfort, tiredness or a need for closeness.",
        sections: [
            {
                heading: "Common reasons for crying",
                content: "Your baby may be hungry, tired, too hot or cold, uncomfortable, overstimulated or in need of a nappy change."
            },
            {
                heading: "Ways to comfort your baby",
                content: "Try feeding if hungry, changing the nappy, holding your baby gently, speaking softly or offering a calm environment."
            },
            {
                heading: "When to seek help",
                content: "Seek medical advice if crying is unusual or persistent, or if your baby has difficulty breathing, fever, poor feeding, unusual sleepiness or other concerning symptoms."
            }
        ],
        tip: "Never shake a baby. If you feel overwhelmed, place your baby safely in their cot and ask someone you trust for support."
    },
    {
        id: 6,
        title: "Breastfeeding Basics",
        category: "Breastfeeding",
        icon: "🤱",
        description: "Explore breastfeeding positions and attachment.",
        introduction: "Breastfeeding provides nutrition and protection for babies. Learning comfortable positioning and attachment can make feeding easier.",
        sections: [
            {
                heading: "Getting started",
                content: "Where possible, begin breastfeeding soon after birth. Skin-to-skin contact can help support early feeding and bonding."
            },
            {
                heading: "Good attachment",
                content: "Your baby's mouth should take in a good portion of the breast, not just the nipple. Feeding should not cause ongoing severe pain."
            },
            {
                heading: "Feeding frequency",
                content: "Newborns usually feed frequently, including during the night. Watch your baby's feeding cues and seek support if feeding is difficult."
            }
        ],
        tip: "A midwife or breastfeeding counsellor can help if you experience pain, poor attachment or concerns about milk supply."
    },
    {
        id: 7,
        title: "Breastfeeding Challenges",
        category: "Breastfeeding",
        icon: "💞",
        description: "Understand common breastfeeding difficulties.",
        introduction: "Some mothers experience breastfeeding challenges. Getting support early can make a difference.",
        sections: [
            {
                heading: "Sore nipples",
                content: "Persistent nipple pain may be related to attachment or positioning. Ask a trained healthcare worker to observe a feed and help you adjust."
            },
            {
                heading: "Breast engorgement",
                content: "Breasts may become full and uncomfortable. Frequent effective feeding and professional guidance can help manage discomfort."
            },
            {
                heading: "Milk supply concerns",
                content: "Your baby's feeding, weight gain and wet nappies can help assess whether they are getting enough milk. Discuss concerns with a healthcare provider."
            }
        ],
        tip: "Seek medical advice if you develop a painful, red breast with fever or flu-like symptoms."
    },
    {
        id: 8,
        title: "Postpartum Recovery",
        category: "Postpartum",
        icon: "🌸",
        description: "Learn about physical recovery after childbirth.",
        introduction: "The postpartum period begins after childbirth. Your body needs time, rest and care as it recovers.",
        sections: [
            {
                heading: "Physical recovery",
                content: "You may experience bleeding, tiredness, soreness and changes in your body. Recovery varies depending on your birth experience."
            },
            {
                heading: "Rest and nutrition",
                content: "Rest when possible, eat nutritious meals, drink enough fluids and accept practical help from people you trust."
            },
            {
                heading: "Postnatal appointments",
                content: "Attend recommended postnatal visits so healthcare workers can check your recovery, emotional wellbeing and your baby's health."
            }
        ],
        tip: "Heavy bleeding, severe headache, chest pain, difficulty breathing or fever after childbirth require urgent medical assessment."
    },
    {
        id: 9,
        title: "Emotional Wellbeing",
        category: "Wellness",
        icon: "💚",
        description: "Understand emotional changes during motherhood.",
        introduction: "Pregnancy and motherhood can bring happiness, stress, worry and many other emotions. Your emotional wellbeing matters.",
        sections: [
            {
                heading: "Emotional changes",
                content: "Hormonal changes, lack of sleep, physical discomfort and changes in daily life can affect how you feel."
            },
            {
                heading: "Looking after yourself",
                content: "Talk to someone you trust, take breaks when possible, rest, eat regularly and ask for help when you need it."
            },
            {
                heading: "Getting support",
                content: "Persistent sadness, hopelessness, anxiety or difficulty coping deserve professional support. You do not have to manage these feelings alone."
            }
        ],
        tip: "If you feel at risk of harming yourself or your baby, seek emergency help immediately."
    },
    {
        id: 10,
        title: "Healthy Living for Mothers",
        category: "Wellness",
        icon: "🥗",
        description: "Explore nutrition, hydration, rest and self-care.",
        introduction: "Looking after your health helps support your wellbeing during pregnancy and after childbirth.",
        sections: [
            {
                heading: "Eat a balanced diet",
                content: "Include a variety of vegetables, fruits, whole grains, protein foods and calcium-rich foods. Follow your healthcare provider's nutrition advice."
            },
            {
                heading: "Stay hydrated",
                content: "Drink water regularly throughout the day. Your fluid needs may change during pregnancy and breastfeeding."
            },
            {
                heading: "Rest and activity",
                content: "Get enough rest and discuss suitable physical activity with your healthcare provider, especially if you have pregnancy complications."
            }
        ],
        tip: "Small, consistent healthy habits can support your wellbeing."
    }
];

function Resources() {
    const [activeCategory, setActiveCategory] = useState("All");
    const [selectedResource, setSelectedResource] = useState(null);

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
        "All",
        "Pregnancy",
        "Baby Care",
        "Breastfeeding",
        "Postpartum",
        "Wellness",
    ];

    const categoryStyles = {
        "Pregnancy": {
            background: colors.sageLight,
            color: colors.green,
            icon: "🤰",
        },
        "Baby Care": {
            background: colors.pinkLight,
            color: "#A65F79",
            icon: "🍼",
        },
        "Breastfeeding": {
            background: colors.lavenderLight,
            color: colors.green,
            icon: "🤱",
        },
        "Postpartum": {
            background: colors.pinkLight,
            color: "#A65F79",
            icon: "🌸",
        },
        "Wellness": {
            background: colors.sageLight,
            color: colors.green,
            icon: "💚",
        },
    };

    const getCategoryStyle = (category) =>
        categoryStyles[category] || {
            background: colors.sageLight,
            color: colors.green,
            icon: "📖",
        };

    const filteredResources =
        activeCategory === "All"
            ? resources
            : resources.filter(
                  (resource) => resource.category === activeCategory
              );

    const handleBack = () => {
        setSelectedResource(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleOpenResource = (resource) => {
        setSelectedResource(resource);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <div
            style={{
                background: colors.background,
                minHeight: "100vh",
            }}
        >
            <div className="container py-4 py-md-5">

                {selectedResource ? (
                    /* Individual article */
                    <div>
                        <button
                            className="btn rounded-3 mb-4 px-3"
                            onClick={handleBack}
                            style={{
                                background: colors.sageLight,
                                color: colors.green,
                                border: "none",
                                fontWeight: "600",
                            }}
                        >
                            ← Back to Resources
                        </button>

                        <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                            <div
                                className="p-4 p-md-5"
                                style={{
                                    background: getCategoryStyle(
                                        selectedResource.category
                                    ).background,
                                }}
                            >
                                <div
                                    className="rounded-4 d-flex align-items-center justify-content-center mb-4"
                                    style={{
                                        width: "85px",
                                        height: "85px",
                                        background: "#FFFFFF",
                                        fontSize: "3rem",
                                    }}
                                >
                                    {selectedResource.icon}
                                </div>

                                <span
                                    className="badge rounded-pill px-3 py-2 mb-3"
                                    style={{
                                        background: "#FFFFFF",
                                        color: getCategoryStyle(
                                            selectedResource.category
                                        ).color,
                                    }}
                                >
                                    {selectedResource.category}
                                </span>

                                <h2
                                    className="fw-bold mb-3"
                                    style={{ color: colors.green }}
                                >
                                    {selectedResource.title}
                                </h2>

                                <p
                                    className="mb-0"
                                    style={{
                                        color: colors.muted,
                                        lineHeight: "1.8",
                                    }}
                                >
                                    {selectedResource.introduction}
                                </p>
                            </div>

                            <div className="card-body p-4 p-md-5">
                                <h5
                                    className="fw-bold mb-4"
                                    style={{ color: colors.green }}
                                >
                                    What you need to know
                                </h5>

                                {selectedResource.sections.map(
                                    (section, index) => (
                                        <div
                                            className="d-flex gap-3 mb-4"
                                            key={index}
                                        >
                                            <div
                                                className="rounded-circle d-flex align-items-center justify-content-center"
                                                style={{
                                                    width: "36px",
                                                    height: "36px",
                                                    flexShrink: 0,
                                                    background: colors.sageLight,
                                                    color: colors.green,
                                                    fontWeight: "700",
                                                }}
                                            >
                                                {index + 1}
                                            </div>

                                            <div>
                                                <h6
                                                    className="fw-bold mb-2"
                                                    style={{ color: colors.green }}
                                                >
                                                    {section.heading}
                                                </h6>

                                                <p
                                                    className="mb-0"
                                                    style={{
                                                        color: colors.muted,
                                                        lineHeight: "1.8",
                                                    }}
                                                >
                                                    {section.content}
                                                </p>
                                            </div>
                                        </div>
                                    )
                                )}

                                {/* Article tip */}
                                <div
                                    className="rounded-4 p-4 mt-4"
                                    style={{
                                        background: colors.lavenderLight,
                                    }}
                                >
                                    <div className="d-flex gap-3 align-items-start">
                                        <span style={{ fontSize: "1.7rem" }}>
                                            💡
                                        </span>

                                        <div>
                                            <h6
                                                className="fw-bold mb-2"
                                                style={{ color: colors.green }}
                                            >
                                                Remember
                                            </h6>

                                            <p
                                                className="mb-0"
                                                style={{
                                                    color: colors.muted,
                                                    lineHeight: "1.7",
                                                }}
                                            >
                                                {selectedResource.tip}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div
                                    className="rounded-3 p-3 mt-4"
                                    style={{
                                        background: colors.sageLight,
                                    }}
                                >
                                    <small style={{ color: colors.green }}>
                                        This article provides general educational
                                        information and is not a substitute for
                                        professional medical advice.
                                    </small>
                                </div>

                                <button
                                    className="btn rounded-3 px-4 py-2 mt-4"
                                    onClick={handleBack}
                                    style={{
                                        background: colors.green,
                                        color: "#FFFFFF",
                                        border: "none",
                                        fontWeight: "600",
                                    }}
                                >
                                    ← Back to Learning Resources
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* Resources overview */
                    <div>

                        {/* Page heading */}
                        <div className="mb-4">
                            <p
                                className="fw-semibold mb-1"
                                style={{ color: colors.pink }}
                            >
                                MAMA CARE · YOUR LEARNING HUB
                            </p>

                            <h2
                                className="fw-bold mb-2"
                                style={{ color: colors.green }}
                            >
                                Mother's Learning Resources 📚
                            </h2>

                            <p style={{ color: colors.muted }}>
                                Knowledge and guidance for every stage of
                                pregnancy and motherhood.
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
                                            fontSize: "2.7rem",
                                            flexShrink: 0,
                                        }}
                                    >
                                        🌸
                                    </div>

                                    <div>
                                        <h4
                                            className="fw-bold mb-2"
                                            style={{ color: colors.green }}
                                        >
                                            Welcome to Your Learning Hub!
                                        </h4>

                                        <p
                                            className="mb-0"
                                            style={{ color: colors.muted }}
                                        >
                                            Explore helpful topics about pregnancy,
                                            childbirth, newborn care, breastfeeding
                                            and your wellbeing.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Category filters */}
                        <div className="mb-4">
                            <h4
                                className="fw-bold mb-3"
                                style={{ color: colors.green }}
                            >
                                Explore Topics
                            </h4>

                            <div className="d-flex flex-wrap gap-2">
                                {categories.map((category) => {
                                    const style =
                                        category === "All"
                                            ? {
                                                  background: colors.sageLight,
                                                  color: colors.green,
                                              }
                                            : getCategoryStyle(category);

                                    const isActive =
                                        activeCategory === category;

                                    return (
                                        <button
                                            type="button"
                                            key={category}
                                            className="btn rounded-pill px-3"
                                            onClick={() =>
                                                setActiveCategory(category)
                                            }
                                            style={{
                                                background: isActive
                                                    ? colors.green
                                                    : style.background,
                                                color: isActive
                                                    ? "#FFFFFF"
                                                    : style.color,
                                                border: "none",
                                                fontWeight: "600",
                                            }}
                                        >
                                            {category}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Result count */}
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <p
                                className="small mb-0"
                                style={{ color: colors.muted }}
                            >
                                Showing {filteredResources.length} learning
                                resource(s)
                            </p>
                        </div>

                        {/* Resource cards */}
                        <div className="row g-3">
                            {filteredResources.map((resource) => {
                                const style = getCategoryStyle(
                                    resource.category
                                );

                                return (
                                    <div
                                        className="col-md-6 col-lg-4"
                                        key={resource.id}
                                    >
                                        <div className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden">
                                            <div
                                                className="p-4"
                                                style={{
                                                    background: style.background,
                                                }}
                                            >
                                                <div
                                                    className="rounded-4 d-flex align-items-center justify-content-center"
                                                    style={{
                                                        width: "65px",
                                                        height: "65px",
                                                        background: "#FFFFFF",
                                                        fontSize: "2.2rem",
                                                    }}
                                                >
                                                    {resource.icon}
                                                </div>
                                            </div>

                                            <div className="card-body p-4 d-flex flex-column">
                                                <div className="mb-3">
                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{
                                                            background: style.background,
                                                            color: style.color,
                                                        }}
                                                    >
                                                        {resource.category}
                                                    </span>
                                                </div>

                                                <h5
                                                    className="fw-bold mb-2"
                                                    style={{ color: colors.green }}
                                                >
                                                    {resource.title}
                                                </h5>

                                                <p
                                                    className="small mb-4"
                                                    style={{
                                                        color: colors.muted,
                                                        lineHeight: "1.7",
                                                    }}
                                                >
                                                    {resource.description}
                                                </p>

                                                <div className="mt-auto">
                                                    <button
                                                        type="button"
                                                        className="btn rounded-3 w-100"
                                                        onClick={() =>
                                                            handleOpenResource(resource)
                                                        }
                                                        style={{
                                                            background: colors.sageLight,
                                                            color: colors.green,
                                                            border: "none",
                                                            fontWeight: "600",
                                                        }}
                                                    >
                                                        Explore Topic →
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Educational reminder */}
                        <div
                            className="card border-0 rounded-4 mt-5"
                            style={{ background: colors.lavenderLight }}
                        >
                            <div className="card-body p-4">
                                <div className="d-flex align-items-center gap-3 mb-2">
                                    <span style={{ fontSize: "1.8rem" }}>
                                        💡
                                    </span>

                                    <h5
                                        className="fw-bold mb-0"
                                        style={{ color: colors.green }}
                                    >
                                        Keep Learning
                                    </h5>
                                </div>

                                <p
                                    className="mb-0"
                                    style={{ color: colors.muted }}
                                >
                                    These articles provide educational
                                    starter content. They should be reviewed
                                    by qualified maternal healthcare
                                    professionals before publication.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Footer */}
                <div className="text-center mt-5 py-3">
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
                        Learning today, nurturing tomorrow.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Resources;

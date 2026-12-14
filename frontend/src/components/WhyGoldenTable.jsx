import { CalendarCheck, Utensils, SlidersHorizontal } from "lucide-react";
import "./WhyGoldenTable.css";

const benefits = [
    {
        icon: CalendarCheck,
        title: "Effortless Reservations",
        description:
            "Reserve your favorite restaurants with a simple and convenient booking experience."
    },
    {
        icon: Utensils,
        title: "Curated Dining Experiences",
        description:
            "Discover restaurants that match your taste, mood, and preferred atmosphere."
    },
    {
        icon: SlidersHorizontal,
        title: "Reservations Your Way",
        description:
            "Find the right table by choosing your preferred date, time, and dining experience."
    }
];

export const WhyGoldenTable = () => {
    return (
        <section className="why-golden-table">
            <div className="why-header">
                <span className="why-subtitle">THE GOLDEN TABLE EXPERIENCE</span>
                <h2>Why Choose Golden Table?</h2>
                <p>
                    More than just a reservation. A better way to discover
                    and experience dining.
                </p>
            </div>

            <div className="benefits-container">
                {benefits.map((benefit, index) => {
                    const Icon = benefit.icon;

                    return (
                        <article className="benefit-card" key={index}>
                            <div className="benefit-icon">
                                <Icon size={28} strokeWidth={1.5} />
                            </div>

                            <h3>{benefit.title}</h3>

                            <p>{benefit.description}</p>
                        </article>
                    );
                })}
            </div>

            <img src={'../../public/newLogos/full-logo-cropped-thicker.png'}></img>

        </section>
    );
};

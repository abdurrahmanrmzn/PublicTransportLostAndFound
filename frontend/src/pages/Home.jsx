
import { Link } from "react-router-dom";
import {
    BusFront,
    TrainFront,
    MapPin,
    ClipboardList,
    Search,
    PackageCheck,
    Target,
    ShieldCheck,
    ClipboardCheck,
    Building2,
    Bell,
    CheckCircle2
} from "lucide-react";

function Home() {
    const steps = [
        {
            number: "01",
            icon: ClipboardList,
            title: "Report an Item",
            description:
                "Submit details about an item you have lost or found during a bus or train journey."
        },
        {
            number: "02",
            icon: Search,
            title: "Find a Match",
            description:
                "The system identifies potential matches using item details, categories, dates and journey information."
        },
        {
            number: "03",
            icon: PackageCheck,
            title: "Recover Your Item",
            description:
                "Submit a claim and coordinate with the responsible depot to verify and collect your belongings."
        }
    ];

    const features = [
        {
            icon: MapPin,
            title: "Location-Based Search",
            description:
                "Find items using transport routes, stations, locations and journey details."
        },
        {
            icon: Target,
            title: "Priority Matching",
            description:
                "Discover potential matches based on category, colour, date, location and description."
        },
        {
            icon: ShieldCheck,
            title: "Verified Found Items",
            description:
                "Found items reported by passengers are reviewed by depot staff before publication."
        },
        {
            icon: ClipboardCheck,
            title: "Claim Management",
            description:
                "Submit claims and track their progress through the verification and collection process."
        },
        {
            icon: Building2,
            title: "Multiple Depot Support",
            description:
                "Connect transport depots through a centralized lost and found management platform."
        },
        {
            icon: Bell,
            title: "Notifications",
            description:
                "Stay informed about matching suggestions, claims and important status updates."
        }
    ];

    const stats = [
        { value: "02", label: "Transport Modes" },
        { value: "03", label: "User Roles" },
        { value: "50%+", label: "Minimum Match Score" },
        { value: "24/7", label: "Platform Access" }
    ];

    return (
        <div className="min-h-screen bg-slate-950 text-white">

            {/* Navigation */}
            <nav className="flex items-center justify-between px-6 py-5 lg:px-16">
                <Link to="/" className="text-2xl font-bold tracking-wide">
                    Transit<span className="text-teal-400">Find</span>
                </Link>

                <div className="flex items-center gap-4">
                    <Link
                        to="/login"
                        className="text-sm font-medium text-slate-300 transition hover:text-white"
                    >
                        Login
                    </Link>

                    <Link
                        to="/register"
                        className="rounded-lg bg-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
                    >
                        Get Started
                    </Link>
                </div>
            </nav>

            {/* Hero Section */}
            <main className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:px-16">
                <section>
                    <p className="mb-5 inline-block rounded-full border border-teal-500/30 bg-teal-500/10 px-4 py-2 text-sm text-teal-300">
                        Public Transport Lost & Found
                    </p>

                    <h1 className="max-w-2xl text-5xl font-bold leading-tight md:text-6xl">
                        Lost something on your journey?
                        <span className="text-teal-400">
                            {" "}Let's help you find it.
                        </span>
                    </h1>

                    <p className="mt-6 max-w-xl text-lg leading-8 text-slate-400">
                        A centralized platform to report lost belongings,
                        discover found items, and reconnect passengers with
                        their missing possessions across buses and trains.
                    </p>

                    <div className="mt-9 flex flex-wrap gap-4">
                        <Link
                            to="/register"
                            className="rounded-lg bg-teal-500 px-7 py-3.5 font-semibold text-slate-950 transition hover:bg-teal-400"
                        >
                            Report an Item
                        </Link>

                        <Link
                            to="/login"
                            className="rounded-lg border border-slate-700 px-7 py-3.5 font-semibold text-white transition hover:bg-slate-800"
                        >
                            Explore Found Items
                        </Link>
                    </div>
                </section>

                {/* Transport Network Visual */}
                <section className="relative">
                    <div className="rounded-3xl border border-slate-700 bg-slate-900 p-8 shadow-2xl">

                        <div className="mb-8 flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-400">
                                    Your journey matters
                                </p>
                                <h2 className="mt-1 text-xl font-semibold">
                                    Lost & Found Network
                                </h2>
                            </div>

                            <span className="rounded-full bg-teal-500/10 px-3 py-1 text-xs text-teal-300">
                                Connected
                            </span>
                        </div>

                        <div className="space-y-7">

                            <div className="flex items-center gap-4">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
                                    <BusFront size={24} strokeWidth={1.8} />
                                </div>

                                <div>
                                    <p className="font-semibold">Bus Network</p>
                                    <p className="text-sm text-slate-400">
                                        Report items lost during bus journeys
                                    </p>
                                </div>
                            </div>

                            <div className="ml-6 h-8 border-l-2 border-dashed border-teal-500/50" />

                            <div className="flex items-center gap-4">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500/15 text-teal-400">
                                    <MapPin size={24} strokeWidth={1.8} />
                                </div>

                                <div>
                                    <p className="font-semibold">Smart Matching</p>
                                    <p className="text-sm text-slate-400">
                                        Discover potential matches for your item
                                    </p>
                                </div>
                            </div>

                            <div className="ml-6 h-8 border-l-2 border-dashed border-teal-500/50" />

                            <div className="flex items-center gap-4">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400">
                                    <TrainFront size={24} strokeWidth={1.8} />
                                </div>

                                <div>
                                    <p className="font-semibold">Train Network</p>
                                    <p className="text-sm text-slate-400">
                                        Reconnect with belongings across train journeys
                                    </p>
                                </div>
                            </div>

                        </div>
                    </div>
                </section>
            </main>

            {/* How It Works */}
            <section
                id="how-it-works"
                className="bg-slate-900/70 px-6 py-24 lg:px-16"
            >
                <div className="mx-auto max-w-7xl">

                    <div className="mb-16 text-center">
                        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-teal-400">
                            Simple Process
                        </p>

                        <h2 className="text-3xl font-bold md:text-4xl">
                            How TransitFind Works
                        </h2>

                        <p className="mx-auto mt-4 max-w-2xl text-slate-400">
                            Three simple steps to help reconnect passengers
                            with their lost belongings.
                        </p>
                    </div>

                    <div className="grid gap-8 md:grid-cols-3">
                        {steps.map((step) => {
                            const Icon = step.icon;

                            return (
                                <div
                                    key={step.number}
                                    className="rounded-2xl border border-slate-800 bg-slate-950 p-8 transition duration-300 hover:-translate-y-1 hover:border-teal-500/50"
                                >
                                    <div className="mb-6 flex items-center justify-between">
                                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400">
                                            <Icon size={26} strokeWidth={1.8} />
                                        </div>

                                        <span className="text-3xl font-bold text-teal-500/30">
                                            {step.number}
                                        </span>
                                    </div>

                                    <h3 className="mb-3 text-xl font-semibold">
                                        {step.title}
                                    </h3>

                                    <p className="leading-7 text-slate-400">
                                        {step.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Key Features */}
            <section id="features" className="px-6 py-24 lg:px-16">
                <div className="mx-auto max-w-7xl">

                    <div className="mb-16 text-center">
                        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-teal-400">
                            Platform Features
                        </p>

                        <h2 className="text-3xl font-bold md:text-4xl">
                            Everything in One Place
                        </h2>

                        <p className="mx-auto mt-4 max-w-2xl text-slate-400">
                            A centralized solution designed to make public
                            transport lost and found management easier.
                        </p>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {features.map((feature) => {
                            const Icon = feature.icon;

                            return (
                                <div
                                    key={feature.title}
                                    className="rounded-2xl border border-slate-800 bg-slate-900/60 p-7 transition duration-300 hover:border-teal-500/50"
                                >
                                    <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400">
                                        <Icon size={24} strokeWidth={1.8} />
                                    </div>

                                    <h3 className="mb-3 text-lg font-semibold">
                                        {feature.title}
                                    </h3>

                                    <p className="text-sm leading-7 text-slate-400">
                                        {feature.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Platform Highlights */}
            <section className="border-y border-slate-800 bg-slate-900/70 px-6 py-20 lg:px-16">
                <div className="mx-auto max-w-7xl">

                    <div className="mb-12 text-center">
                        <h2 className="text-3xl font-bold md:text-4xl">
                            One Platform. Two Transport Networks.
                        </h2>

                        <p className="mt-4 text-slate-400">
                            Bringing bus and train lost and found services together.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
                        {stats.map((stat) => (
                            <div key={stat.label} className="text-center">
                                <p className="text-3xl font-bold text-teal-400 md:text-4xl">
                                    {stat.value}
                                </p>

                                <p className="mt-3 text-sm text-slate-400">
                                    {stat.label}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Call to Action */}
            <section className="px-6 py-24 lg:px-16">
                <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-teal-500/20 bg-gradient-to-br from-teal-950 via-slate-900 to-slate-950 px-8 py-16 text-center md:px-16">

                    <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-teal-400">
                        Your Belongings Matter
                    </p>

                    <h2 className="text-3xl font-bold md:text-5xl">
                        Lost something?
                        <br />
                        Let's bring it back.
                    </h2>

                    <p className="mx-auto mt-6 max-w-2xl leading-7 text-slate-400">
                        Join TransitFind and make reporting, finding and
                        recovering lost belongings across public transport easier.
                    </p>

                    <Link
                        to="/register"
                        className="mt-9 inline-block rounded-lg bg-teal-500 px-8 py-3.5 font-semibold text-slate-950 transition hover:bg-teal-400"
                    >
                        Create Your Account
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-slate-800 bg-slate-950 px-6 py-10 lg:px-16">
                <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row md:items-center">

                    <div>
                        <Link to="/" className="text-2xl font-bold">
                            Transit<span className="text-teal-400">Find</span>
                        </Link>

                        <p className="mt-3 max-w-sm text-sm text-slate-500">
                            Connecting passengers with their lost belongings
                            across public transport networks.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-6 text-sm text-slate-400">
                        <a href="#how-it-works" className="transition hover:text-teal-400">
                            How It Works
                        </a>

                        <a href="#features" className="transition hover:text-teal-400">
                            Features
                        </a>

                        <Link to="/login" className="transition hover:text-teal-400">
                            Login
                        </Link>

                        <Link to="/register" className="transition hover:text-teal-400">
                            Register
                        </Link>
                    </div>
                </div>

                <div className="mx-auto mt-10 max-w-7xl border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
                    © {new Date().getFullYear()} TransitFind. All rights reserved.
                </div>
            </footer>

        </div>
    );
}

export default Home;

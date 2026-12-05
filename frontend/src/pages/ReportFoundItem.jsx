
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function ReportFoundItem() {
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [routes, setRoutes] = useState([]);
    const [locations, setLocations] = useState([]);
    const [depots, setDepots] = useState([]);

    const [form, setForm] = useState({
        categoryId: "",
        transportType: "",
        routeId: "",
        locationId: "",
        depotId: "",
        startPoint: "",
        endPoint: "",
        locationDetails: "",
        description: "",
        colour: "",
        foundDate: new Date().toISOString().split("T")[0],
    });

    const [images, setImages] = useState([]);
    const [previews, setPreviews] = useState([]);

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Load categories, routes, locations and depots
    useEffect(() => {
        async function loadFormData() {
            try {
                const [
                    categoryRes,
                    routeRes,
                    locationRes,
                    depotRes,
                ] = await Promise.all([
                    api.get("/categories"),
                    api.get("/routes"),
                    api.get("/locations"),
                    api.get("/depots"),
                ]);

                setCategories(categoryRes.data);
                setRoutes(routeRes.data);
                setLocations(locationRes.data);
                setDepots(depotRes.data);
            } catch (err) {
                setError("Unable to load form data. Please refresh the page.");
            } finally {
                setFetching(false);
            }
        }

        loadFormData();
    }, []);

    // Generate and clean up image previews
    useEffect(() => {
        const previewUrls = images.map((image) =>
            URL.createObjectURL(image)
        );

        setPreviews(previewUrls);

        return () => {
            previewUrls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [images]);

    const filteredRoutes = routes.filter(
        (route) => route.transport_type === form.transportType
    );

    const filteredLocations = locations.filter((location) => {
        if (form.transportType === "Bus") {
            return location.location_type === "BusStop";
        }

        if (form.transportType === "Train") {
            return location.location_type === "RailwayStation";
        }

        return false;
    });

    function handleChange(e) {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
            ...(name === "transportType"
                ? { routeId: "", locationId: "" }
                : {}),
        }));

        setError("");
    }

    // Select and validate images
    function handleImageChange(e) {
        const selectedFiles = Array.from(e.target.files);

        setError("");

        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        const maxSize = 2 * 1024 * 1024;

        if (images.length + selectedFiles.length > 3) {
            setError("You can upload a maximum of 3 images.");
            e.target.value = "";
            return;
        }

        for (const file of selectedFiles) {
            if (!allowedTypes.includes(file.type)) {
                setError("Only JPG, PNG and WEBP images are allowed.");
                e.target.value = "";
                return;
            }

            if (file.size > maxSize) {
                setError(`${file.name} exceeds the 2 MB size limit.`);
                e.target.value = "";
                return;
            }
        }

        setImages((prev) => [...prev, ...selectedFiles]);
        e.target.value = "";
    }

    // Remove selected image
    function removeImage(index) {
        setImages((prev) => prev.filter((_, i) => i !== index));
    }

    // Submit found-item report
    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const payload = new FormData();

            payload.append("categoryId", form.categoryId);
            payload.append("transportType", form.transportType);
            payload.append("routeId", form.routeId);
            payload.append("locationId", form.locationId);
            payload.append("depotId", form.depotId);

            payload.append("startPoint", form.startPoint);
            payload.append("endPoint", form.endPoint);
            payload.append("locationDetails", form.locationDetails);

            payload.append("description", form.description);
            payload.append("colour", form.colour);
            payload.append("foundDate", form.foundDate);

            images.forEach((image) => {
                payload.append("images", image);
            });

            const response = await api.post("/found-items", payload);

            setSuccess(
                `Your found-item report was submitted successfully. Report ID: ${response.data.foundItem.found_item_id}. It is awaiting depot confirmation.`
            );

            setForm({
                categoryId: "",
                transportType: "",
                routeId: "",
                locationId: "",
                depotId: "",
                startPoint: "",
                endPoint: "",
                locationDetails: "",
                description: "",
                colour: "",
                foundDate: new Date().toISOString().split("T")[0],
            });

            setImages([]);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to submit your report. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    const inputClass =
        "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100";

    const labelClass =
        "mb-2 block text-sm font-semibold text-slate-700";

    if (fetching) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center">
                <p className="text-sm text-slate-500">
                    Loading report form...
                </p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100 px-4 py-7 sm:px-6 lg:px-8 lg:py-10">

            <div className="mx-auto max-w-5xl">

                {/* Page heading */}
                <div className="mb-6">
                    <button
                        type="button"
                        onClick={() => navigate("/passenger/dashboard")}
                        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-blue-600 transition hover:text-blue-800"
                    >
                        <span>←</span>
                        Back to Dashboard
                    </button>

                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            Report a Found Item
                        </h1>

                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
                            Report an item you found during your bus or train
                            journey and help return it to its rightful owner.
                        </p>
                    </div>
                </div>

                {/* Form container */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                    <div className="border-b border-slate-100 px-5 py-5 sm:px-8">
                        <h2 className="font-semibold text-slate-900">
                            Found Item Report Form
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                            Fields marked with * are required.
                        </p>
                    </div>

                    {/* Success and error messages */}
                    <div className="space-y-3 px-5 pt-5 sm:px-8">
                        {success && (
                            <div
                                role="status"
                                className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
                            >
                                {success}
                            </div>
                        )}

                        {error && (
                            <div
                                role="alert"
                                className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                            >
                                {error}
                            </div>
                        )}
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-7 p-5 sm:p-8">

                        {/* SECTION 1: Item and Transport Information */}
                        <section>
                            <div className="mb-5 flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 font-bold text-blue-600">
                                    01
                                </div>

                                <div>
                                    <h3 className="font-bold text-slate-900">
                                        Item and Transport Information
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Identify the found item and the transport used.
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">

                                <div>
                                    <label className={labelClass}>
                                        Item Category *
                                    </label>

                                    <select
                                        name="categoryId"
                                        value={form.categoryId}
                                        onChange={handleChange}
                                        required
                                        className={inputClass}
                                    >
                                        <option value="">Select category</option>

                                        {categories.map((category) => (
                                            <option
                                                key={category.category_id}
                                                value={category.category_id}
                                            >
                                                {category.category_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Transport Type *
                                    </label>

                                    <select
                                        name="transportType"
                                        value={form.transportType}
                                        onChange={handleChange}
                                        required
                                        className={inputClass}
                                    >
                                        <option value="">Select transport type</option>
                                        <option value="Bus">Bus</option>
                                        <option value="Train">Train</option>
                                    </select>
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Route
                                    </label>

                                    <select
                                        name="routeId"
                                        value={form.routeId}
                                        onChange={handleChange}
                                        disabled={!form.transportType}
                                        className={inputClass}
                                    >
                                        <option value="">
                                            Select route (optional)
                                        </option>

                                        {filteredRoutes.map((route) => (
                                            <option
                                                key={route.route_id}
                                                value={route.route_id}
                                            >
                                                {route.route_code} - {route.route_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Location
                                    </label>

                                    <select
                                        name="locationId"
                                        value={form.locationId}
                                        onChange={handleChange}
                                        disabled={!form.transportType}
                                        className={inputClass}
                                    >
                                        <option value="">
                                            Select location (optional)
                                        </option>

                                        {filteredLocations.map((location) => (
                                            <option
                                                key={location.location_id}
                                                value={location.location_id}
                                            >
                                                {location.location_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </section>

                        <div className="border-t border-slate-100" />

                        {/* SECTION 2: Receiving Depot */}
                        <section>
                            <div className="mb-5 flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 font-bold text-blue-600">
                                    02
                                </div>

                                <div>
                                    <h3 className="font-bold text-slate-900">
                                        Receiving Depot
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Choose where the found item will be handed over.
                                    </p>
                                </div>
                            </div>

                            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 sm:p-5">

                                <div className="mb-4 flex items-start gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-lg">
                                        🏢
                                    </div>

                                    <div>
                                        <h4 className="text-sm font-semibold text-slate-900">
                                            Select Receiving Depot *
                                        </h4>

                                        <p className="mt-1 text-xs leading-5 text-slate-600">
                                            You must physically hand over the found item
                                            to the selected depot. Depot staff will
                                            confirm receipt before the item is published.
                                        </p>
                                    </div>
                                </div>

                                <label className={labelClass}>
                                    Available Depots
                                </label>

                                <select
                                    name="depotId"
                                    value={form.depotId}
                                    onChange={handleChange}
                                    required
                                    className={inputClass}
                                >
                                    <option value="">Select receiving depot</option>

                                    {depots.map((depot) => (
                                        <option
                                            key={depot.depot_id}
                                            value={depot.depot_id}
                                        >
                                            {depot.depot_name} - {depot.address}
                                        </option>
                                    ))}
                                </select>

                                {depots.length === 0 && (
                                    <p className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-600">
                                        No active depots are currently available.
                                        Please contact the administrator.
                                    </p>
                                )}

                                {form.depotId && (
                                    <div className="mt-4 rounded-lg border border-blue-100 bg-white p-3">
                                        <p className="text-xs font-semibold text-blue-700">
                                            Selected Depot
                                        </p>

                                        <p className="mt-1 text-sm font-semibold text-slate-800">
                                            {depots.find(
                                                (depot) =>
                                                    String(depot.depot_id) ===
                                                    String(form.depotId)
                                            )?.depot_name}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            {depots.find(
                                                (depot) =>
                                                    String(depot.depot_id) ===
                                                    String(form.depotId)
                                            )?.address}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </section>

                        <div className="border-t border-slate-100" />

                        {/* SECTION 3: Journey and Location Details */}
                        <section>
                            <div className="mb-5 flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 font-bold text-blue-600">
                                    03
                                </div>

                                <div>
                                    <h3 className="font-bold text-slate-900">
                                        Journey and Location Details
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Provide additional details about where the item was found.
                                    </p>
                                </div>
                            </div>

                            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">

                                <div className="mb-5">
                                    <h4 className="text-sm font-semibold text-slate-800">
                                        Manual Journey Details
                                    </h4>

                                    <p className="mt-1 text-xs leading-5 text-slate-500">
                                        If your route or location is not listed above,
                                        enter the journey details manually.
                                    </p>
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">

                                    <div>
                                        <label className={labelClass}>
                                            Starting Point
                                        </label>

                                        <input
                                            type="text"
                                            name="startPoint"
                                            value={form.startPoint}
                                            onChange={handleChange}
                                            maxLength={150}
                                            placeholder="e.g. Colombo Fort"
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className={labelClass}>
                                            Destination
                                        </label>

                                        <input
                                            type="text"
                                            name="endPoint"
                                            value={form.endPoint}
                                            onChange={handleChange}
                                            maxLength={150}
                                            placeholder="e.g. Kandy"
                                            className={inputClass}
                                        />
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className={labelClass}>
                                            Specific Location Details
                                        </label>

                                        <textarea
                                            name="locationDetails"
                                            value={form.locationDetails}
                                            onChange={handleChange}
                                            maxLength={250}
                                            rows={3}
                                            placeholder="e.g. Under the last seat near the rear entrance"
                                            className={inputClass}
                                        />

                                        <p className="mt-1 text-right text-xs text-slate-400">
                                            {form.locationDetails.length}/250
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <div className="border-t border-slate-100" />

                        {/* SECTION 4: Item Description */}
                        <section>
                            <div className="mb-5 flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 font-bold text-blue-600">
                                    04
                                </div>

                                <div>
                                    <h3 className="font-bold text-slate-900">
                                        Item Description
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Describe the found item and its identifying features.
                                    </p>
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Detailed Item Description *
                                </label>

                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    required
                                    maxLength={1000}
                                    rows={5}
                                    placeholder="Describe the item you found, including its appearance, brand, unique features or identifying details..."
                                    className={inputClass}
                                />

                                <p className="mt-2 text-right text-xs text-slate-400">
                                    {form.description.length}/1000 characters
                                </p>
                            </div>
                        </section>

                        <div className="border-t border-slate-100" />

                        {/* SECTION 5: Additional Information */}
                        <section>
                            <div className="mb-5 flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 font-bold text-blue-600">
                                    05
                                </div>

                                <div>
                                    <h3 className="font-bold text-slate-900">
                                        Additional Information
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Add the colour, date and photographs if available.
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">

                                <div>
                                    <label className={labelClass}>
                                        Colour
                                    </label>

                                    <input
                                        type="text"
                                        name="colour"
                                        value={form.colour}
                                        onChange={handleChange}
                                        maxLength={50}
                                        placeholder="e.g. Black"
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Date Found *
                                    </label>

                                    <input
                                        type="date"
                                        name="foundDate"
                                        value={form.foundDate}
                                        onChange={handleChange}
                                        max={new Date().toISOString().split("T")[0]}
                                        required
                                        className={inputClass}
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className={labelClass}>
                                        Item Images (Optional)
                                    </label>

                                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 transition hover:border-blue-400">

                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            multiple
                                            onChange={handleImageChange}
                                            disabled={images.length >= 3}
                                            className="w-full cursor-pointer text-sm text-slate-600 file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100 disabled:opacity-50"
                                        />

                                        <p className="mt-3 text-xs leading-5 text-slate-500">
                                            JPG, PNG or WEBP. Maximum 2 MB per image.
                                            You can upload up to 3 images.
                                        </p>

                                        <p className="mt-1 text-xs font-medium text-slate-500">
                                            {images.length}/3 images selected
                                        </p>
                                    </div>

                                    {previews.length > 0 && (
                                        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                                            {previews.map((preview, index) => (
                                                <div
                                                    key={preview}
                                                    className="relative overflow-hidden rounded-xl border border-slate-200 bg-white"
                                                >
                                                    <img
                                                        src={preview}
                                                        alt={`Found item ${index + 1}`}
                                                        className="h-36 w-full object-cover"
                                                    />

                                                    <button
                                                        type="button"
                                                        onClick={() => removeImage(index)}
                                                        className="absolute right-2 top-2 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-red-700"
                                                    >
                                                        Remove
                                                    </button>

                                                    <p className="truncate px-3 py-2 text-xs text-slate-500">
                                                        {images[index]?.name}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </section>

                        {/* Depot confirmation notice */}
                        <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                            <div className="flex items-start gap-3">
                                <span className="text-lg">ℹ️</span>

                                <div>
                                    <p className="text-sm font-semibold text-blue-900">
                                        Important: Physical Depot Confirmation
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-blue-800">
                                        Your report will remain pending until staff
                                        at your selected depot physically receive
                                        and confirm the item. It will only be
                                        published after confirmation.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Submit */}
                        <div className="border-t border-slate-100 pt-6">
                            <button
                                type="submit"
                                disabled={loading || depots.length === 0}
                                className="w-full rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-64"
                            >
                                {loading ? "Submitting Report..." : "Submit Found Item Report"}
                            </button>

                            <p className="mt-3 text-xs text-slate-400">
                                Please ensure the item is handed over to the selected depot.
                            </p>
                        </div>

                    </form>
                </div>
            </div>
        </div>
    );
}

export default ReportFoundItem;

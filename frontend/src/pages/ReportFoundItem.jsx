
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function ReportFoundItem() {
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [routes, setRoutes] = useState([]);
    const [locations, setLocations] = useState([]);

    const [form, setForm] = useState({
        categoryId: "",
        transportType: "",
        routeId: "",
        locationId: "",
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

    // Load categories, routes and locations
    useEffect(() => {
        async function loadFormData() {
            try {
                const [categoryRes, routeRes, locationRes] =
                    await Promise.all([
                        api.get("/categories"),
                        api.get("/routes"),
                        api.get("/locations"),
                    ]);

                setCategories(categoryRes.data);
                setRoutes(routeRes.data);
                setLocations(locationRes.data);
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
        "w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

    if (fetching) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                Loading form data...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100 px-4 py-10">
            <div className="mx-auto max-w-3xl rounded-xl bg-white p-6 shadow-sm sm:p-8">

                <button
                    type="button"
                    onClick={() => navigate("/passenger/dashboard")}
                    className="mb-6 text-sm font-medium text-blue-600 hover:text-blue-800"
                >
                    ← Back to Dashboard
                </button>

                <h1 className="text-2xl font-bold text-slate-800">
                    Report a Found Item
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    Report an item you found during your bus or train journey.
                </p>

                {success && (
                    <div className="mt-6 rounded-lg bg-green-50 p-4 text-sm text-green-700">
                        {success}
                    </div>
                )}

                {error && (
                    <div className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="mt-8 space-y-5">

                    <div>
                        <label className="mb-2 block text-sm font-medium">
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
                        <label className="mb-2 block text-sm font-medium">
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
                        <label className="mb-2 block text-sm font-medium">
                            Route
                        </label>
                        <select
                            name="routeId"
                            value={form.routeId}
                            onChange={handleChange}
                            disabled={!form.transportType}
                            className={inputClass}
                        >
                            <option value="">Select route (optional)</option>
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
                        <label className="mb-2 block text-sm font-medium">
                            Location
                        </label>
                        <select
                            name="locationId"
                            value={form.locationId}
                            onChange={handleChange}
                            disabled={!form.transportType}
                            className={inputClass}
                        >
                            <option value="">Select location (optional)</option>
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


                    {/* Manual journey details */}
                    <div className="rounded-lg border border-slate-200 p-4 space-y-4">
                        <div>
                            <h2 className="font-semibold text-slate-800">
                                Journey Details
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                If the route is not listed above, enter the journey details manually.
                            </p>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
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
                            <label className="mb-2 block text-sm font-medium">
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

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Specific Location Details
                            </label>
                            <textarea
                                name="locationDetails"
                                value={form.locationDetails}
                                onChange={handleChange}
                                maxLength={250}
                                rows={2}
                                placeholder="e.g. Under the last seat near the rear entrance"
                                className={inputClass}
                            />
                            <p className="mt-1 text-right text-xs text-slate-400">
                                {form.locationDetails.length}/250
                            </p>
                        </div>
                    </div>


                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Item Description *
                        </label>
                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            required
                            maxLength={1000}
                            rows={4}
                            placeholder="Describe the item you found, including identifying details..."
                            className={inputClass}
                        />
                        <p className="mt-1 text-right text-xs text-slate-400">
                            {form.description.length}/1000
                        </p>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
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
                        <label className="mb-2 block text-sm font-medium">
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

                    {/* Optional image upload */}
                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Item Images (Optional)
                        </label>

                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            multiple
                            onChange={handleImageChange}
                            disabled={images.length >= 3}
                            className="w-full rounded-lg border border-slate-300 p-3 text-sm disabled:opacity-50"
                        />

                        <p className="mt-2 text-xs text-slate-500">
                            JPG, PNG or WEBP. Maximum 2 MB per image.
                            You can upload up to 3 images.
                        </p>

                        {previews.length > 0 && (
                            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                                {previews.map((preview, index) => (
                                    <div
                                        key={preview}
                                        className="relative"
                                    >
                                        <img
                                            src={preview}
                                            alt={`Found item ${index + 1}`}
                                            className="h-32 w-full rounded-lg border object-cover"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => removeImage(index)}
                                            className="absolute right-2 top-2 rounded-full bg-red-600 px-2 py-1 text-xs text-white hover:bg-red-700"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-800">
                        Your report will remain pending until depot staff
                        confirm physical receipt of the item.
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Submitting..." : "Submit Found Item Report"}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default ReportFoundItem;

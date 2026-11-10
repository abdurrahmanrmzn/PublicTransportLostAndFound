
const STOP_WORDS = new Set([
    "the", "a", "an", "and", "or", "with", "of",
    "in", "on", "at", "to", "for", "my", "is",
    "was", "it", "this", "that", "near"
]);

// Normalise text before comparing
function normalizeText(value) {
    return typeof value === "string"
        ? value.trim().toLowerCase().replace(/\s+/g, " ")
        : "";
}

// Compare two non-empty text values
function sameText(value1, value2) {
    const first = normalizeText(value1);
    const second = normalizeText(value2);

    return first !== "" && second !== "" && first === second;
}

// Check journey and location compatibility
function hasJourneyOrLocationMatch(lostItem, foundItem) {

    // Existing route ID comparison
    const sameRoute =
        lostItem.route_id != null &&
        foundItem.route_id != null &&
        Number(lostItem.route_id) === Number(foundItem.route_id);

    // Manual starting point and destination comparison
    const sameJourney =
        sameText(lostItem.start_point, foundItem.start_point) &&
        sameText(lostItem.end_point, foundItem.end_point);

    // Existing location ID comparison
    const sameLocation =
        lostItem.location_id != null &&
        foundItem.location_id != null &&
        Number(lostItem.location_id) === Number(foundItem.location_id);

    // Manual specific location comparison
    const sameLocationDetails = sameText(
        lostItem.location_details,
        foundItem.location_details
    );

    return (
        sameRoute ||
        sameJourney ||
        sameLocation ||
        sameLocationDetails
    );
}

// Calculate description keyword similarity
function getDescriptionScore(lostDescription, foundDescription) {

    const getKeywords = (description) =>
        new Set(
            (typeof description === "string" ? description : "")
                .toLowerCase()
                .match(/[a-z0-9]+/g)
                ?.filter(word =>
                    word.length > 1 && !STOP_WORDS.has(word)
                ) || []
        );

    const lostKeywords = getKeywords(lostDescription);
    const foundKeywords = getKeywords(foundDescription);

    if (lostKeywords.size === 0) {
        return 0;
    }

    const matchingWords = [...lostKeywords].filter(word =>
        foundKeywords.has(word)
    );

    return (matchingWords.length / lostKeywords.size) * 10;
}

// Calculate overall matching score
function calculateMatchScore(lostItem, foundItem) {

    // Different transport types cannot match
    if (lostItem.transport_type !== foundItem.transport_type) {
        return 0;
    }

    // Category must match
    if (Number(lostItem.category_id) !== Number(foundItem.category_id)) {
        return 0;
    }

    let score = 0;

    // Journey or location: 35%
    if (hasJourneyOrLocationMatch(lostItem, foundItem)) {
        score += 35;
    }

    // Category: 25%
    score += 25;

    // Date: 20%, within 3 days
    const lostDate = new Date(lostItem.lost_date);
    const foundDate = new Date(foundItem.found_date);

    if (
        !Number.isNaN(lostDate.getTime()) &&
        !Number.isNaN(foundDate.getTime())
    ) {
        const difference = Math.abs(lostDate - foundDate);
        const differenceInDays = difference / (1000 * 60 * 60 * 24);

        if (differenceInDays <= 3) {
            score += 20;
        }
    }

    // Colour: 10%
    if (sameText(lostItem.colour, foundItem.colour)) {
        score += 10;
    }

    // Description: 10%
    score += getDescriptionScore(
        lostItem.description,
        foundItem.description
    );

    return Math.min(100, Math.round(score));
}

module.exports = {
    calculateMatchScore
};

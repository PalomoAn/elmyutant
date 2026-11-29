export function stars(rating: number | null) {
    if (rating === null) return "unrated";
    const full = Math.floor(rating);
    return "★".repeat(full) + (rating % 1 ? "½" : "");
}
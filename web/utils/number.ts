export function formatNumber(number: number | string) {
    return typeof number === "number" ? number.toLocaleString() : parseFloat(number).toLocaleString();
}

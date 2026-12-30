export function formatNumber(number: number | string) {
    return typeof number === "number" ? number.toLocaleString() : parseFloat(number).toLocaleString();
}

export function formatPhoneNumber(phone: string | number) {
    return typeof phone === "number" ? phone.toLocaleString() : phone.toString().replace(/(\d{3})(\d{4})(\d{4})/, "$1-$2-$3");
}
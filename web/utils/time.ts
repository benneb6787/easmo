export function getCurrentTimestamp(): string {
    return new Date().toISOString().replace("T", " ").substring(0, 19).replace(/[\-\:\ ]/g, "");
}
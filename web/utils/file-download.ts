export type AppFileDownloadQuery = {
    fileName: string;
    downloadAs: string;
    deleteAfter?: boolean;
};

export function buildAppFileDownloadPath(options: AppFileDownloadQuery): string {
    const params = new URLSearchParams({
        fileName: options.fileName,
        downloadAs: options.downloadAs,
    });
    if (options.deleteAfter) {
        params.set("deleteAfter", "true");
    }
    return `/api/files/download?${params.toString()}`;
}
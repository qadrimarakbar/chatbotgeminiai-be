export function generateFolderName(id: string, prefix = ''): string {
    const now = new Date();

    const YYYY = now.getFullYear();
    const MM = String(now.getMonth() + 1).padStart(2, '0');
    const DD = String(now.getDate()).padStart(2, '0');
    const HH = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');

    const timestamp = `${YYYY}${MM}${DD}-${HH}${mm}${ss}`;

    return `${prefix}${timestamp}-${id}`;
}

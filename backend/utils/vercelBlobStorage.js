import { put, del } from "@vercel/blob";
import { getMediaConfig } from "../config/mediaConfig.js";
import AppError from "./AppError.js";

function getBlobToken() {
    const { blobToken } = getMediaConfig();
    if (!blobToken) {
        throw new AppError(
            "Vercel Blob storage token is not configured on the server.",
            500,
            "BLOB_TOKEN_MISSING"
        );
    }
    return blobToken;
}

/**
 * Uploads a validated buffer directly to Vercel Blob.
 * Never touches Vercel's ephemeral filesystem.
 */
export async function uploadBufferToBlob(storageKey, buffer, contentType) {
    const token = getBlobToken();

    const result = await put(storageKey, buffer, {
        access: "public",
        contentType,
        addRandomSuffix: false,
        allowOverwrite: false,
        token,
    });

    return {
        url: result.url,
        pathname: result.pathname,
    };
}

/**
 * Deletes one or more blobs by URL or pathname from Vercel Blob.
 */
export async function deleteBlobSafe(urlOrPathname) {
    if (!urlOrPathname) return { deleted: false, missing: true };
    const token = getBlobToken();
    await del(urlOrPathname, { token });
    return { deleted: true, missing: false };
}

/**
 * Best-effort cleanup for partially uploaded blobs when an upload or DB write fails.
 */
export async function cleanupBlobFiles(urls = []) {
    const valid = urls.filter(Boolean);
    if (valid.length === 0) return;

    await Promise.allSettled(valid.map((target) => deleteBlobSafe(target)));
}

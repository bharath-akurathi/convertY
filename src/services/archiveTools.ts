import { Inflate, Zip, ZipDeflate } from 'fflate';

export interface ZipEntry {
  name: string;
  size: number;
  data: Uint8Array;
}

/** Largest archive file accepted for extraction (100 MB). */
export const MAX_ZIP_ARCHIVE_BYTES = 100 * 1024 * 1024;
/** Largest number of entries accepted in one archive. */
export const MAX_ZIP_ENTRIES = 1000;
/** Largest total uncompressed size accepted in one archive (500 MB). */
export const MAX_ZIP_EXTRACTED_BYTES = 500 * 1024 * 1024;

export interface ZipLimits {
  maxArchiveBytes: number;
  maxEntries: number;
  maxExtractedBytes: number;
}

export const DEFAULT_ZIP_LIMITS: ZipLimits = {
  maxArchiveBytes: MAX_ZIP_ARCHIVE_BYTES,
  maxEntries: MAX_ZIP_ENTRIES,
  maxExtractedBytes: MAX_ZIP_EXTRACTED_BYTES,
};

/** Converts an unknown thrown value to an Error. */
export function toError(value: unknown): Error {
  return value instanceof Error ? value : new Error('ZIP extraction failed.');
}

/** One entry from the ZIP central directory (the archive's index). */
export interface ZipCentralDirectoryEntry {
  name: string;
  /** Declared uncompressed size, in bytes. */
  uncompressedSize: number;
}

export function formatZipLimit(bytes: number): string {
  return `${String(Math.round(bytes / (1024 * 1024)))} MB`;
}

/**
 * Returns a name that is not already in `used`, adding a numeric suffix
 * (for example, photo.png becomes photo-2.png) when the name collides.
 * The returned name is added to `used`.
 */
export function getUniqueZipEntryName(name: string, used: Set<string>): string {
  if (!used.has(name)) {
    used.add(name);
    return name;
  }

  const dot = name.lastIndexOf('.');
  const base = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot) : '';
  let index = 2;
  let candidate = `${base}-${String(index)}${ext}`;

  while (used.has(candidate)) {
    index += 1;
    candidate = `${base}-${String(index)}${ext}`;
  }

  used.add(candidate);
  return candidate;
}

export async function createZip(files: File[]): Promise<Blob> {
  const chunks: BlobPart[] = [];
  const zip = new Zip((error, chunk) => {
    if (error) throw error;
    chunks.push(chunk);
  });
  const used = new Set<string>();

  for (const file of files) {
    const entry = new ZipDeflate(getUniqueZipEntryName(file.name, used));
    zip.add(entry);
    entry.push(new Uint8Array(await file.arrayBuffer()), true);
  }

  zip.end();
  return new Blob(chunks, { type: 'application/zip' });
}

export function assertZipEntryLimits(
  entries: Record<string, Uint8Array>,
  limits: ZipLimits = DEFAULT_ZIP_LIMITS,
): void {
  const names = Object.keys(entries);

  if (names.length > limits.maxEntries) {
    throw new Error(
      `ZIP archive has too many entries (${String(names.length)}). Maximum is ${String(limits.maxEntries)}.`,
    );
  }

  let total = 0;

  for (const name of names) {
    total += entries[name].length;

    if (total > limits.maxExtractedBytes) {
      throw new Error(
        `ZIP archive expands to more than ${formatZipLimit(limits.maxExtractedBytes)} when extracted.`,
      );
    }
  }
}

const EOCD_SIGNATURE = 0x06054b50;
const CENTRAL_DIRECTORY_SIGNATURE = 0x02014b50;
const EOCD_SIZE = 22;
const CENTRAL_DIRECTORY_FIXED_SIZE = 46;
/** A ZIP comment can be at most 64 KiB, so the EOCD is within this range. */
const MAX_ZIP_COMMENT_BYTES = 65535;
const ZIP64_SENTINEL_16 = 0xffff;
const ZIP64_SENTINEL_32 = 0xffffffff;

interface IndexedEntry extends ZipCentralDirectoryEntry {
  start: number;
  compressedSize: number;
  method: number;
  checksum: number;
}

// ZIP's default encoding for names without the UTF-8 flag.
const CP437_HIGH_BYTES =
  'ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■ ';

function decodeZipName(rawName: Uint8Array, flags: number): string {
  if (flags & 0x800) return new TextDecoder().decode(rawName);
  // macOS archive writers can store UTF-8 without setting its flag.
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(rawName);
  } catch {
    return Array.from(rawName, (byte) =>
      byte < 128 ? String.fromCharCode(byte) : CP437_HIGH_BYTES[byte - 128],
    ).join('');
  }
}

/** Reads file boundaries and metadata from the archive's central directory. */
export function readZipCentralDirectory(data: Uint8Array): IndexedEntry[] {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);

  // The end-of-central-directory record sits at the very end of the file,
  // optionally followed by a comment, so scan backwards for its signature.
  let eocd = -1;
  const scanStart = Math.max(
    0,
    data.length - EOCD_SIZE - MAX_ZIP_COMMENT_BYTES,
  );

  for (let i = data.length - EOCD_SIZE; i >= scanStart; i--) {
    if (
      view.getUint32(i, true) === EOCD_SIGNATURE &&
      i + EOCD_SIZE + view.getUint16(i + 20, true) === data.length
    ) {
      eocd = i;
      break;
    }
  }

  if (eocd === -1) {
    throw new Error('Invalid ZIP archive: end of central directory not found.');
  }

  const totalEntries = view.getUint16(eocd + 10, true);
  const cdOffset = view.getUint32(eocd + 16, true);

  if (totalEntries === ZIP64_SENTINEL_16 || cdOffset === ZIP64_SENTINEL_32) {
    throw new Error('ZIP64 archives are not supported.');
  }

  const entries: IndexedEntry[] = [];
  let offset = cdOffset;

  for (let n = 0; n < totalEntries; n++) {
    if (
      offset + CENTRAL_DIRECTORY_FIXED_SIZE > data.length ||
      view.getUint32(offset, true) !== CENTRAL_DIRECTORY_SIGNATURE
    ) {
      throw new Error(
        'Invalid ZIP archive: central directory is truncated or corrupt.',
      );
    }

    const uncompressedSize = view.getUint32(offset + 24, true);

    if (uncompressedSize === ZIP64_SENTINEL_32) {
      throw new Error('ZIP64 archives are not supported.');
    }

    const nameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const nameStart = offset + CENTRAL_DIRECTORY_FIXED_SIZE;
    const nameEnd = nameStart + nameLength;

    if (nameEnd + extraLength + commentLength > eocd) {
      throw new Error(
        'Invalid ZIP archive: central directory is truncated or corrupt.',
      );
    }

    const local = view.getUint32(offset + 42, true);
    if (local + 30 > cdOffset || view.getUint32(local, true) !== 0x04034b50) {
      throw new Error('Invalid ZIP archive: missing local file header.');
    }
    const flags = view.getUint16(offset + 8, true);
    const method = view.getUint16(offset + 10, true);
    if (flags & 1)
      throw new Error('Password-protected ZIP files are not supported.');
    if (method !== view.getUint16(local + 8, true)) {
      throw new Error('Invalid ZIP archive: inconsistent compression method.');
    }
    if (method !== 0 && method !== 8) {
      throw new Error(`Unsupported ZIP compression method ${String(method)}.`);
    }
    const start =
      local +
      30 +
      view.getUint16(local + 26, true) +
      view.getUint16(local + 28, true);
    const compressedSize = view.getUint32(offset + 20, true);
    if (start + compressedSize > cdOffset) {
      throw new Error('Invalid ZIP archive: file data is truncated.');
    }
    const rawName = data.subarray(nameStart, nameEnd);
    entries.push({
      start,
      compressedSize,
      method,
      name: decodeZipName(rawName, flags),
      checksum: view.getUint32(offset + 16, true),
      uncompressedSize,
    });
    offset = nameEnd + extraLength + commentLength;
  }

  return entries;
}

/**
 * Enforces the entry-count and total-uncompressed-size limits against the
 * sizes declared in the central directory, before any decompression.
 */
export function assertZipCentralDirectoryLimits(
  entries: ZipCentralDirectoryEntry[],
  limits: ZipLimits = DEFAULT_ZIP_LIMITS,
): void {
  if (entries.length > limits.maxEntries) {
    throw new Error(
      `ZIP archive has too many entries (${String(entries.length)}). Maximum is ${String(limits.maxEntries)}.`,
    );
  }

  let total = 0;

  for (const entry of entries) {
    total += entry.uncompressedSize;

    if (total > limits.maxExtractedBytes) {
      throw new Error(
        `ZIP archive expands to more than ${formatZipLimit(limits.maxExtractedBytes)} when extracted.`,
      );
    }
  }
}

/** Compressed input is fed to the streaming decoder in chunks of this size. */
const ZIP_PUSH_CHUNK_BYTES = 64 * 1024;

const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, byte) => {
  let crc = byte;
  for (let bit = 0; bit < 8; bit++) {
    crc = (crc >>> 1) ^ ((crc & 1) * 0xedb88320);
  }
  return crc;
});

/**
 * Decompresses a ZIP archive entry by entry, enforcing the limits on the
 * actual decompressed bytes as they arrive. Extraction aborts as soon as
 * the entry count or the decompressed-byte budget is exceeded, so an
 * archive whose headers understate its true size cannot keep expanding
 * unchecked. Rejects on malformed input.
 */
export async function unzipWithLimits(
  source: Uint8Array | Blob,
  limits: ZipLimits = DEFAULT_ZIP_LIMITS,
): Promise<ZipEntry[]> {
  const data =
    source instanceof Uint8Array
      ? source
      : new Uint8Array(await source.arrayBuffer());
  const index = readZipCentralDirectory(data);
  assertZipCentralDirectoryLimits(index, limits);
  let totalBytes = 0;

  return index.map(
    ({ name, start, compressedSize, uncompressedSize, method, checksum }) => {
      const compressed = data.subarray(start, start + compressedSize);
      const output = new Uint8Array(uncompressedSize);
      let written = 0;
      let crc = 0xffffffff;
      function append(chunk: Uint8Array) {
        totalBytes += chunk.length;
        if (totalBytes > limits.maxExtractedBytes) {
          throw new Error(
            `ZIP archive expands to more than ${formatZipLimit(limits.maxExtractedBytes)} when extracted.`,
          );
        }
        if (written + chunk.length > output.length) {
          throw new Error(`Invalid ZIP archive: incorrect size for ${name}.`);
        }
        output.set(chunk, written);
        written += chunk.length;
        for (const byte of chunk)
          crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ byte) & 255];
      }

      if (method === 0) {
        append(compressed);
      } else {
        const decoder = new Inflate(append);
        for (let at = 0; at < compressedSize; at += ZIP_PUSH_CHUNK_BYTES) {
          const end = Math.min(at + ZIP_PUSH_CHUNK_BYTES, compressedSize);
          decoder.push(compressed.subarray(at, end), end === compressedSize);
        }
      }
      if (written !== uncompressedSize || ~crc >>> 0 !== checksum) {
        throw new Error(
          `Invalid ZIP archive: integrity check failed for ${name}.`,
        );
      }
      return { name, size: written, data: output };
    },
  );
}

export async function extractZip(
  file: File,
  limits: ZipLimits = DEFAULT_ZIP_LIMITS,
): Promise<ZipEntry[]> {
  if (file.size > limits.maxArchiveBytes) {
    throw new Error(
      `ZIP archive is too large (${formatZipLimit(file.size)}). Maximum is ${formatZipLimit(limits.maxArchiveBytes)}.`,
    );
  }

  return unzipWithLimits(file, limits);
}

export function downloadZipEntry(entry: ZipEntry): void {
  const blob = new Blob([entry.data as BlobPart], {
    type: 'application/octet-stream',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = entry.name;
  anchor.click();
  URL.revokeObjectURL(url);
}

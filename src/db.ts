import Dexie, { type Table } from "dexie";

export type Subject = "Physics" | "Physical Chemistry" | "Organic Chemistry" | "Inorganic Chemistry" | "Mathematics";
export type ChapterStatus = "Not Started" | "Learning" | "Completed" | "Needs Revision";

export interface Chapter {
  id?: number; subject: Subject; name: string; description: string;
  status: ChapterStatus; favorite: boolean; createdAt: number; updatedAt: number;
}
export interface StudyFile {
  id?: number; chapterId: number; name: string; type: string; size: number;
  blob: Blob; addedAt: number; favorite: boolean; lastPage?: number;
  /** Per-chapter stable numbering for uploaded images. */
  sequence?: number;
  /** User-editable label shown beside the automatic photo number. */
  displayName?: string;
}
export interface PageBookmark {
  id?: number; chapterId: number; fileId: number; page: number; label: string; createdAt: number;
}

class VaultDB extends Dexie {
  chapters!: Table<Chapter, number>;
  files!: Table<StudyFile, number>;
  bookmarks!: Table<PageBookmark, number>;
  constructor() {
    super("jee-vault-local");
    this.version(1).stores({
      chapters: "++id, subject, name, status, favorite, updatedAt",
      files: "++id, chapterId, name, type, addedAt, favorite"
    });
    this.version(2).stores({
      chapters: "++id, subject, name, status, favorite, updatedAt",
      files: "++id, chapterId, name, type, addedAt, favorite",
      bookmarks: "++id, chapterId, fileId, page, createdAt"
    }).upgrade(async tx => {
      await tx.table("files").toCollection().modify((file: StudyFile) => {
        if (file.lastPage === undefined) file.lastPage = 1;
      });
    });
    this.version(3).stores({
      chapters: "++id, subject, name, status, favorite, updatedAt",
      files: "++id, chapterId, name, type, addedAt, favorite",
      bookmarks: "++id, chapterId, fileId, page, createdAt"
    }).upgrade(async tx => {
      const records = await tx.table("files").toArray();
      records.sort((a: StudyFile, b: StudyFile) => a.chapterId - b.chapterId || a.addedAt - b.addedAt || (a.id ?? 0) - (b.id ?? 0));
      const counters = new Map<number, number>();
      for (const file of records) {
        const isImage = (file.type || "").startsWith("image/") || /\\.(jpe?g|png|webp)$/i.test(file.name || "");
        if (!isImage || file.id === undefined) continue;
        const sequence = (counters.get(file.chapterId) ?? 0) + 1;
        counters.set(file.chapterId, sequence);
        await tx.table("files").update(file.id, { sequence });
      }
    });
  }
}
export const db = new VaultDB();
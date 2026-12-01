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
  }
}
export const db = new VaultDB();
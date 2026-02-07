import { OfflineAttendanceRecord } from '../types';

const DB_NAME = 'NCCAttendanceDB';
const DB_VERSION = 1;
const STORE_NAME = 'offlineAttendance';

/**
 * IndexedDB utility for offline attendance storage
 */
class OfflineDB {
    private db: IDBDatabase | null = null;

    /**
     * Initialize the database
     */
    async init(): Promise<void> {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onerror = () => {
                console.error('IndexedDB error:', request.error);
                reject(request.error);
            };

            request.onsuccess = () => {
                this.db = request.result;
                resolve();
            };

            request.onupgradeneeded = (event) => {
                const db = (event.target as IDBOpenDBRequest).result;

                // Create object store for offline attendance
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    const store = db.createObjectStore(STORE_NAME, { keyPath: 'localId' });
                    store.createIndex('userId', 'userId', { unique: false });
                    store.createIndex('date', 'date', { unique: false });
                    store.createIndex('isSynced', 'isSynced', { unique: false });
                    store.createIndex('createdAt', 'createdAt', { unique: false });
                }
            };
        });
    }

    /**
     * Ensure database is initialized
     */
    private async ensureDB(): Promise<IDBDatabase> {
        if (!this.db) {
            await this.init();
        }
        return this.db!;
    }

    /**
     * Save an offline attendance record
     */
    async saveAttendance(record: OfflineAttendanceRecord): Promise<void> {
        const db = await this.ensureDB();

        return new Promise((resolve, reject) => {
            const transaction = db.transaction([STORE_NAME], 'readwrite');
            const store = transaction.objectStore(STORE_NAME);

            const request = store.put(record);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve();
        });
    }

    /**
     * Save multiple attendance records
     */
    async saveMultipleAttendances(records: OfflineAttendanceRecord[]): Promise<void> {
        const db = await this.ensureDB();

        return new Promise((resolve, reject) => {
            const transaction = db.transaction([STORE_NAME], 'readwrite');
            const store = transaction.objectStore(STORE_NAME);

            let completed = 0;
            let hasError = false;

            records.forEach((record) => {
                const request = store.put(record);

                request.onerror = () => {
                    hasError = true;
                    reject(request.error);
                };

                request.onsuccess = () => {
                    completed++;
                    if (completed === records.length && !hasError) {
                        resolve();
                    }
                };
            });

            if (records.length === 0) {
                resolve();
            }
        });
    }

    /**
     * Get all unsynced records
     */
    async getUnsyncedRecords(): Promise<OfflineAttendanceRecord[]> {
        const db = await this.ensureDB();

        return new Promise((resolve, reject) => {
            const transaction = db.transaction([STORE_NAME], 'readonly');
            const store = transaction.objectStore(STORE_NAME);
            const index = store.index('isSynced');
            const request = index.getAll(IDBKeyRange.only(false));

            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
        });
    }

    /**
     * Get all records
     */
    async getAllRecords(): Promise<OfflineAttendanceRecord[]> {
        const db = await this.ensureDB();

        return new Promise((resolve, reject) => {
            const transaction = db.transaction([STORE_NAME], 'readonly');
            const store = transaction.objectStore(STORE_NAME);
            const request = store.getAll();

            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
        });
    }

    /**
     * Get records for a specific date
     */
    async getRecordsByDate(date: string): Promise<OfflineAttendanceRecord[]> {
        const db = await this.ensureDB();

        return new Promise((resolve, reject) => {
            const transaction = db.transaction([STORE_NAME], 'readonly');
            const store = transaction.objectStore(STORE_NAME);
            const index = store.index('date');
            const request = index.getAll(IDBKeyRange.only(date));

            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
        });
    }

    /**
     * Mark records as synced
     */
    async markAsSynced(localIds: string[]): Promise<void> {
        const db = await this.ensureDB();

        return new Promise((resolve, reject) => {
            const transaction = db.transaction([STORE_NAME], 'readwrite');
            const store = transaction.objectStore(STORE_NAME);

            let completed = 0;
            let hasError = false;

            localIds.forEach((localId) => {
                const getRequest = store.get(localId);

                getRequest.onsuccess = () => {
                    const record = getRequest.result;
                    if (record) {
                        record.isSynced = true;
                        const putRequest = store.put(record);

                        putRequest.onerror = () => {
                            hasError = true;
                            reject(putRequest.error);
                        };

                        putRequest.onsuccess = () => {
                            completed++;
                            if (completed === localIds.length && !hasError) {
                                resolve();
                            }
                        };
                    } else {
                        completed++;
                        if (completed === localIds.length && !hasError) {
                            resolve();
                        }
                    }
                };

                getRequest.onerror = () => {
                    hasError = true;
                    reject(getRequest.error);
                };
            });

            if (localIds.length === 0) {
                resolve();
            }
        });
    }

    /**
     * Delete synced records older than a certain date
     */
    async cleanupSyncedRecords(daysOld: number = 7): Promise<number> {
        const db = await this.ensureDB();
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysOld);

        return new Promise((resolve, reject) => {
            const transaction = db.transaction([STORE_NAME], 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            const request = store.getAll();

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                const records = request.result as OfflineAttendanceRecord[];
                let deleteCount = 0;

                records.forEach((record) => {
                    if (record.isSynced && new Date(record.createdAt) < cutoffDate) {
                        store.delete(record.localId);
                        deleteCount++;
                    }
                });

                resolve(deleteCount);
            };
        });
    }

    /**
     * Delete a specific record
     */
    async deleteRecord(localId: string): Promise<void> {
        const db = await this.ensureDB();

        return new Promise((resolve, reject) => {
            const transaction = db.transaction([STORE_NAME], 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            const request = store.delete(localId);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve();
        });
    }

    /**
     * Clear all records
     */
    async clearAll(): Promise<void> {
        const db = await this.ensureDB();

        return new Promise((resolve, reject) => {
            const transaction = db.transaction([STORE_NAME], 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            const request = store.clear();

            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve();
        });
    }

    /**
     * Get count of unsynced records
     */
    async getUnsyncedCount(): Promise<number> {
        const records = await this.getUnsyncedRecords();
        return records.length;
    }
}

// Export singleton instance
export const offlineDB = new OfflineDB();

/**
 * Generate a unique local ID for offline records
 */
export function generateLocalId(): string {
    return `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

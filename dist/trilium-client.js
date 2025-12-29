import axios from 'axios';
export class TriliumClient {
    client;
    testMode;
    constructor(baseUrl, token, testMode = false) {
        this.testMode = testMode;
        this.client = axios.create({
            baseURL: baseUrl,
            headers: {
                'Authorization': token,
                'Content-Type': 'application/json',
            },
        });
    }
    async searchNotes(query) {
        if (this.testMode) {
            return {
                results: [
                    {
                        noteId: "test-note-1",
                        title: `Test Note: ${query}`,
                        type: "text",
                        mime: "text/html",
                        isProtected: false,
                        dateCreated: new Date().toISOString(),
                        dateModified: new Date().toISOString(),
                        parentNoteIds: ["root"],
                        childNoteIds: []
                    }
                ]
            };
        }
        const response = await this.client.get('/notes', {
            params: { search: query },
        });
        return response.data;
    }
    async getNote(noteId) {
        if (this.testMode) {
            return {
                noteId: noteId,
                title: "Test Note",
                type: "text",
                mime: "text/html",
                isProtected: false,
                dateCreated: new Date().toISOString(),
                dateModified: new Date().toISOString(),
                parentNoteIds: ["root"],
                childNoteIds: []
            };
        }
        const response = await this.client.get(`/notes/${noteId}`);
        return response.data;
    }
    async getNoteContent(noteId) {
        if (this.testMode) {
            return `<p>This is test content for note ${noteId}</p>`;
        }
        const response = await this.client.get(`/notes/${noteId}/content`, {
            responseType: 'text',
        });
        return response.data;
    }
    async createNote(params) {
        if (this.testMode) {
            return {
                noteId: "new-test-note",
                title: params.title,
                type: params.type,
                mime: params.mime || "text/html",
                isProtected: false,
                dateCreated: new Date().toISOString(),
                dateModified: new Date().toISOString(),
                parentNoteIds: [params.parentNoteId],
                childNoteIds: []
            };
        }
        const response = await this.client.post('/create-note', params);
        return response.data;
    }
    async updateNote(noteId, params) {
        if (this.testMode) {
            return {
                noteId: noteId,
                title: params.title || "Updated Test Note",
                type: params.type || "text",
                mime: params.mime || "text/html",
                isProtected: false,
                dateCreated: new Date().toISOString(),
                dateModified: new Date().toISOString(),
                parentNoteIds: ["root"],
                childNoteIds: []
            };
        }
        // Update metadata
        if (params.title || params.type || params.mime) {
            await this.client.patch(`/notes/${noteId}`, {
                title: params.title,
                type: params.type,
                mime: params.mime
            });
        }
        // Update content if provided
        if (params.content !== undefined) {
            await this.client.put(`/notes/${noteId}/content`, params.content, {
                headers: { 'Content-Type': 'text/plain' } // Assuming text content for now
            });
        }
        return this.getNote(noteId);
    }
    async moveNote(noteId, parentNoteId) {
        if (this.testMode) {
            return {
                noteId: noteId,
                title: "Moved Test Note",
                type: "text",
                mime: "text/html",
                isProtected: false,
                dateCreated: new Date().toISOString(),
                dateModified: new Date().toISOString(),
                parentNoteIds: [parentNoteId],
                childNoteIds: []
            };
        }
        // In Trilium, moving a note usually means changing its parent.
        // We can use PATCH to update parentNoteIds.
        // WARNING: This replaces all parents. If a note is cloned, this might unclone it from other locations.
        // For simple "move", this is acceptable.
        await this.client.patch(`/notes/${noteId}`, {
            parentNoteIds: [parentNoteId],
        });
        return this.getNote(noteId);
    }
    // Attribute Management
    async createAttribute(noteId, type, name, value, isInheritable = false) {
        if (this.testMode) {
            return {
                attributeId: "test-attr-1",
                noteId: noteId,
                type: type,
                name: name,
                value: value,
                isInheritable: isInheritable || false
            };
        }
        const response = await this.client.post('/attributes', {
            noteId,
            type,
            name,
            value,
            isInheritable,
        });
        return response.data;
    }
    async updateAttribute(attributeId, value, isInheritable) {
        if (this.testMode) {
            return;
        }
        await this.client.patch(`/attributes/${attributeId}`, {
            value,
            isInheritable
        });
    }
    async deleteAttribute(attributeId) {
        if (this.testMode) {
            return;
        }
        await this.client.delete(`/attributes/${attributeId}`);
    }
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SuiholarSDK = void 0;
const transactions_1 = require("@mysten/sui.js/transactions");
class SuiholarSDK {
    constructor(client, packageId) {
        this.client = client;
        this.packageId = packageId;
    }
    /**
     * Create a new academic project on the blockchain
     */
    async createProject(args, keypair) {
        const tx = new transactions_1.TransactionBlock();
        // Create payment coin
        const [coin] = tx.splitCoins(tx.gas, [tx.pure(args.payment)]);
        // Call the create_project function
        tx.moveCall({
            target: `${this.packageId}::project_factory::create_project`,
            arguments: [
                tx.object('0x0'),
                coin,
                tx.pure(args.title),
                tx.pure(args.authors),
                tx.pure(args.abstract),
                tx.pure(args.keywords),
                tx.pure(args.walrusCid),
            ],
        });
        // Execute transaction
        const result = await this.client.signAndExecuteTransactionBlock({
            signer: keypair,
            transactionBlock: tx,
            options: {
                showEffects: true,
                showObjectChanges: true,
            },
        });
        return result.digest;
    }
    /**
     * Publish a project (make it publicly available)
     */
    async publishProject(projectObjectId, keypair) {
        const tx = new transactions_1.TransactionBlock();
        tx.moveCall({
            target: `${this.packageId}::project_factory::publish_project`,
            arguments: [
                tx.object(projectObjectId),
            ],
        });
        const result = await this.client.signAndExecuteTransactionBlock({
            signer: keypair,
            transactionBlock: tx,
            options: {
                showEffects: true,
            },
        });
        return result.digest;
    }
    /**
     * Cite a project (increase citation count)
     */
    async citeProject(citedProjectObjectId, citingProjectId, keypair) {
        const tx = new transactions_1.TransactionBlock();
        tx.moveCall({
            target: `${this.packageId}::project_factory::cite_project`,
            arguments: [
                tx.object(citedProjectObjectId),
                tx.pure(citingProjectId),
            ],
        });
        const result = await this.client.signAndExecuteTransactionBlock({
            signer: keypair,
            transactionBlock: tx,
            options: {
                showEffects: true,
            },
        });
        return result.digest;
    }
    /**
     * Get project metadata from object
     */
    async getProjectMetadata(projectObjectId) {
        try {
            const objectData = await this.client.getObject({
                id: projectObjectId,
                options: {
                    showContent: true,
                },
            });
            if (!objectData.data || !objectData.data.content ||
                objectData.data.content.dataType !== 'moveObject') {
                return null;
            }
            const fields = objectData.data.content.fields;
            return {
                projectId: parseInt(fields.project_id),
                title: fields.title,
                authors: fields.authors,
                abstract: fields.abstract,
                keywords: fields.keywords,
                creator: fields.creator,
                creationTimestamp: parseInt(fields.creation_timestamp),
                isPublished: fields.is_published,
                citationCount: parseInt(fields.citation_count),
            };
        }
        catch (error) {
            console.error('Error fetching project metadata:', error);
            return null;
        }
    }
    /**
     * Get factory information
     */
    async getFactoryInfo(factoryObjectId) {
        try {
            const objectData = await this.client.getObject({
                id: factoryObjectId,
                options: {
                    showContent: true,
                },
            });
            if (!objectData.data || !objectData.data.content ||
                objectData.data.content.dataType !== 'moveObject') {
                return null;
            }
            const fields = objectData.data.content.fields;
            return {
                admin: fields.admin,
                creationFee: parseInt(fields.creation_fee),
                totalProjects: parseInt(fields.total_projects),
            };
        }
        catch (error) {
            console.error('Error fetching factory info:', error);
            return null;
        }
    }
    /**
     * Get events related to project creation
     */
    async getProjectCreatedEvents(cursor) {
        try {
            const events = await this.client.queryEvents({
                query: {
                    MoveEventType: `${this.packageId}::project_factory::ProjectCreated`,
                },
                cursor,
                limit: 50,
            });
            return events;
        }
        catch (error) {
            console.error('Error fetching project created events:', error);
            return null;
        }
    }
    /**
     * Get all projects by filtering creation events
     */
    async getAllProjects() {
        try {
            const events = await this.getProjectCreatedEvents();
            if (!events || !events.data) {
                return [];
            }
            const projects = [];
            for (const event of events.data) {
                if (event.parsedJson) {
                    const eventData = event.parsedJson;
                    // In a real implementation, you would fetch the actual object data
                    // using the object ID from the event or maintain an index
                    projects.push({
                        projectId: parseInt(eventData.project_id),
                        title: eventData.title,
                        authors: [],
                        abstract: '',
                        keywords: [],
                        creator: eventData.creator,
                        creationTimestamp: parseInt(eventData.timestamp),
                        isPublished: false,
                        citationCount: 0, // Would need to fetch from object
                    });
                }
            }
            return projects;
        }
        catch (error) {
            console.error('Error fetching all projects:', error);
            return [];
        }
    }
}
exports.SuiholarSDK = SuiholarSDK;
//# sourceMappingURL=suiholarSDK.js.map
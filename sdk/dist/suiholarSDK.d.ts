import { SuiClient } from '@mysten/sui.js/client';
import { Ed25519Keypair } from '@mysten/sui.js/keypairs/ed25519';
export interface CreateProjectArgs {
    title: string;
    authors: string[];
    abstract: string;
    keywords: string[];
    walrusCid: string;
    payment: number;
}
export interface ProjectMetadata {
    projectId: number;
    title: string;
    authors: string[];
    abstract: string;
    keywords: string[];
    creator: string;
    creationTimestamp: number;
    isPublished: boolean;
    citationCount: number;
}
export declare class SuiholarSDK {
    private client;
    private packageId;
    constructor(client: SuiClient, packageId: string);
    /**
     * Create a new academic project on the blockchain
     */
    createProject(args: CreateProjectArgs, keypair: Ed25519Keypair): Promise<string>;
    /**
     * Publish a project (make it publicly available)
     */
    publishProject(projectObjectId: string, keypair: Ed25519Keypair): Promise<string>;
    /**
     * Cite a project (increase citation count)
     */
    citeProject(citedProjectObjectId: string, citingProjectId: number, keypair: Ed25519Keypair): Promise<string>;
    /**
     * Get project metadata from object
     */
    getProjectMetadata(projectObjectId: string): Promise<ProjectMetadata | null>;
    /**
     * Get factory information
     */
    getFactoryInfo(factoryObjectId: string): Promise<{
        admin: any;
        creationFee: number;
        totalProjects: number;
    } | null>;
    /**
     * Get events related to project creation
     */
    getProjectCreatedEvents(cursor?: string): Promise<import("@mysten/sui.js/client").PaginatedEvents | null>;
    /**
     * Get all projects by filtering creation events
     */
    getAllProjects(): Promise<ProjectMetadata[]>;
}
//# sourceMappingURL=suiholarSDK.d.ts.map
import { SuiClient } from '@mysten/sui.js/client';
import { TransactionBlock } from '@mysten/sui.js/transactions';
import { Ed25519Keypair } from '@mysten/sui.js/keypairs/ed25519';

export interface CreateProjectArgs {
  title: string;
  authors: string[];
  abstract: string;
  keywords: string[];
  walrusCid: string;
  payment: number; // Amount in MIST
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

export class SuiholarSDK {
  private client: SuiClient;
  private packageId: string;

  constructor(client: SuiClient, packageId: string) {
    this.client = client;
    this.packageId = packageId;
  }

  /**
   * Create a new academic project on the blockchain
   */
  async createProject(
    args: CreateProjectArgs,
    keypair: Ed25519Keypair
  ): Promise<string> {
    const tx = new TransactionBlock();
    
    // Create payment coin
    const [coin] = tx.splitCoins(tx.gas, [tx.pure(args.payment)]);
    
    // Call the create_project function
    tx.moveCall({
      target: `${this.packageId}::project_factory::create_project`,
      arguments: [
        tx.object('0x0'), // Factory object ID (will be replaced with actual)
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
  async publishProject(
    projectObjectId: string,
    keypair: Ed25519Keypair
  ): Promise<string> {
    const tx = new TransactionBlock();
    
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
  async citeProject(
    citedProjectObjectId: string,
    citingProjectId: number,
    keypair: Ed25519Keypair
  ): Promise<string> {
    const tx = new TransactionBlock();
    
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
  async getProjectMetadata(projectObjectId: string): Promise<ProjectMetadata | null> {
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

      const fields = (objectData.data.content as any).fields;
      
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
    } catch (error) {
      console.error('Error fetching project metadata:', error);
      return null;
    }
  }

  /**
   * Get factory information
   */
  async getFactoryInfo(factoryObjectId: string) {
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

      const fields = (objectData.data.content as any).fields;
      
      return {
        admin: fields.admin,
        creationFee: parseInt(fields.creation_fee),
        totalProjects: parseInt(fields.total_projects),
      };
    } catch (error) {
      console.error('Error fetching factory info:', error);
      return null;
    }
  }

  /**
   * Get events related to project creation
   */
  async getProjectCreatedEvents(cursor?: string) {
    try {
      const events = await this.client.queryEvents({
        query: {
          MoveEventType: `${this.packageId}::project_factory::ProjectCreated`,
        },
        cursor,
        limit: 50,
      });

      return events;
    } catch (error) {
      console.error('Error fetching project created events:', error);
      return null;
    }
  }

  /**
   * Get all projects by filtering creation events
   */
  async getAllProjects(): Promise<ProjectMetadata[]> {
    try {
      const events = await this.getProjectCreatedEvents();
      if (!events || !events.data) {
        return [];
      }

      const projects: ProjectMetadata[] = [];
      
      for (const event of events.data) {
        if (event.parsedJson) {
          const eventData = event.parsedJson as any;
          // In a real implementation, you would fetch the actual object data
          // using the object ID from the event or maintain an index
          projects.push({
            projectId: parseInt(eventData.project_id),
            title: eventData.title,
            authors: [], // Would need to fetch from object
            abstract: '', // Would need to fetch from object
            keywords: [], // Would need to fetch from object
            creator: eventData.creator,
            creationTimestamp: parseInt(eventData.timestamp),
            isPublished: false, // Would need to fetch from object
            citationCount: 0, // Would need to fetch from object
          });
        }
      }

      return projects;
    } catch (error) {
      console.error('Error fetching all projects:', error);
      return [];
    }
  }
}
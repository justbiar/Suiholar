/// Suiholar Project Factory Module
/// This module handles the creation and management of academic paper tokens on Sui blockchain
module suiholar::project_factory {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use std::string::{Self, String};
    use sui::event;
    use sui::coin::{Self, Coin};
    use sui::sui::SUI;
    use sui::balance::{Self, Balance};
    use std::vector;

    /// Error codes
    const EINVALID_TITLE: u64 = 1;
    const EINVALID_AUTHORS: u64 = 2;
    const EINVALID_WALRUS_CID: u64 = 3;
    const EINSUFFICIENT_PAYMENT: u64 = 4;
    const EPROJECT_NOT_FOUND: u64 = 5;

    /// Project Factory for creating academic paper tokens
    public struct ProjectFactory has key {
        id: UID,
        admin: address,
        creation_fee: u64,
        total_projects: u64,
        treasury: Balance<SUI>,
    }

    /// Academic Project Token
    public struct AcademicProject has key, store {
        id: UID,
        title: String,
        authors: vector<String>,
        abstract: String,
        keywords: vector<String>,
        walrus_cid: String, // Walrus storage content identifier
        creator: address,
        creation_timestamp: u64,
        project_id: u64,
        is_published: bool,
        citation_count: u64,
    }

    /// Project metadata for public viewing
    public struct ProjectMetadata has copy, drop {
        project_id: u64,
        title: String,
        authors: vector<String>,
        abstract: String,
        keywords: vector<String>,
        creator: address,
        creation_timestamp: u64,
        is_published: bool,
        citation_count: u64,
    }

    /// Events
    public struct ProjectCreated has copy, drop {
        project_id: u64,
        title: String,
        creator: address,
        walrus_cid: String,
        timestamp: u64,
    }

    public struct ProjectPublished has copy, drop {
        project_id: u64,
        publisher: address,
        timestamp: u64,
    }

    public struct ProjectCited has copy, drop {
        project_id: u64,
        citing_project_id: u64,
        timestamp: u64,
    }

    /// Initialize the project factory
    fun init(ctx: &mut TxContext) {
        let factory = ProjectFactory {
            id: object::new(ctx),
            admin: tx_context::sender(ctx),
            creation_fee: 1000000000, // 1 SUI in MIST
            total_projects: 0,
            treasury: balance::zero(),
        };
        transfer::share_object(factory);
    }

    /// Create a new academic project
    public entry fun create_project(
        factory: &mut ProjectFactory,
        payment: Coin<SUI>,
        title: String,
        authors: vector<String>,
        abstract: String,
        keywords: vector<String>,
        walrus_cid: String,
        ctx: &mut TxContext
    ) {
        // Validate inputs
        assert!(!string::is_empty(&title), EINVALID_TITLE);
        assert!(!vector::is_empty(&authors), EINVALID_AUTHORS);
        assert!(!string::is_empty(&walrus_cid), EINVALID_WALRUS_CID);
        
        // Check payment
        let payment_amount = coin::value(&payment);
        assert!(payment_amount >= factory.creation_fee, EINSUFFICIENT_PAYMENT);
        
        // Add payment to treasury
        let payment_balance = coin::into_balance(payment);
        balance::join(&mut factory.treasury, payment_balance);
        
        // Increment project counter
        factory.total_projects = factory.total_projects + 1;
        let project_id = factory.total_projects;
        
        // Create the academic project
        let project = AcademicProject {
            id: object::new(ctx),
            title,
            authors,
            abstract,
            keywords,
            walrus_cid,
            creator: tx_context::sender(ctx),
            creation_timestamp: tx_context::epoch_timestamp_ms(ctx),
            project_id,
            is_published: false,
            citation_count: 0,
        };
        
        // Emit event
        event::emit(ProjectCreated {
            project_id,
            title: project.title,
            creator: project.creator,
            walrus_cid: project.walrus_cid,
            timestamp: project.creation_timestamp,
        });
        
        // Transfer project to creator
        transfer::transfer(project, tx_context::sender(ctx));
    }

    /// Publish a project (make it publicly available)
    public entry fun publish_project(
        project: &mut AcademicProject,
        ctx: &mut TxContext
    ) {
        assert!(tx_context::sender(ctx) == project.creator, EPROJECT_NOT_FOUND);
        project.is_published = true;
        
        event::emit(ProjectPublished {
            project_id: project.project_id,
            publisher: project.creator,
            timestamp: tx_context::epoch_timestamp_ms(ctx),
        });
    }

    /// Cite a project (increase citation count)
    public entry fun cite_project(
        cited_project: &mut AcademicProject,
        citing_project_id: u64,
        ctx: &mut TxContext
    ) {
        cited_project.citation_count = cited_project.citation_count + 1;
        
        event::emit(ProjectCited {
            project_id: cited_project.project_id,
            citing_project_id,
            timestamp: tx_context::epoch_timestamp_ms(ctx),
        });
    }

    /// Get project metadata
    public fun get_project_metadata(project: &AcademicProject): ProjectMetadata {
        ProjectMetadata {
            project_id: project.project_id,
            title: project.title,
            authors: project.authors,
            abstract: project.abstract,
            keywords: project.keywords,
            creator: project.creator,
            creation_timestamp: project.creation_timestamp,
            is_published: project.is_published,
            citation_count: project.citation_count,
        }
    }

    /// Admin functions
    public entry fun update_creation_fee(
        factory: &mut ProjectFactory,
        new_fee: u64,
        ctx: &mut TxContext
    ) {
        assert!(tx_context::sender(ctx) == factory.admin, EPROJECT_NOT_FOUND);
        factory.creation_fee = new_fee;
    }

    public entry fun withdraw_treasury(
        factory: &mut ProjectFactory,
        amount: u64,
        ctx: &mut TxContext
    ) {
        assert!(tx_context::sender(ctx) == factory.admin, EPROJECT_NOT_FOUND);
        let withdrawn = coin::take(&mut factory.treasury, amount, ctx);
        transfer::public_transfer(withdrawn, factory.admin);
    }

    /// Getter functions
    public fun get_creation_fee(factory: &ProjectFactory): u64 {
        factory.creation_fee
    }

    public fun get_total_projects(factory: &ProjectFactory): u64 {
        factory.total_projects
    }

    public fun get_project_title(project: &AcademicProject): String {
        project.title
    }

    public fun get_project_authors(project: &AcademicProject): vector<String> {
        project.authors
    }

    public fun get_walrus_cid(project: &AcademicProject): String {
        project.walrus_cid
    }

    public fun get_project_id(project: &AcademicProject): u64 {
        project.project_id
    }

    public fun is_published(project: &AcademicProject): bool {
        project.is_published
    }

    public fun get_citation_count(project: &AcademicProject): u64 {
        project.citation_count
    }
}
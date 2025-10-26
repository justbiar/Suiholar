/// Suiholar Dynamic Research Project Module
/// This module handles unique token creation for each research project
module suiholar::dynamic_research_project {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use std::string::String;
    use sui::event;
    use sui::coin::{Self, Coin, TreasuryCap};
    use sui::sui::SUI;
    use sui::balance::{Self, Balance};
    use std::option;
    use std::vector;
    use sui::dynamic_object_field;

    /// Error codes
    const EINSUFFICIENT_FUNDING: u64 = 1;
    const EUNAUTHORIZED_ACCESS: u64 = 2;
    const EPROJECT_NOT_FOUND: u64 = 3;
    const EINVALID_AMOUNT: u64 = 4;
    const EPROJECT_NOT_ACTIVE: u64 = 5;

    /// Project registry to track all projects
    public struct ProjectRegistry has key {
        id: UID,
        project_count: u64,
        projects: vector<address>, // List of all project addresses
    }

    /// Individual research project with unique tokens
    public struct ResearchProject has key, store {
        id: UID,
        title: String,
        creator: address,
        project_number: u64, // Unique project number
        total_funding_received: u64,
        total_finance_tokens_issued: u64,
        total_paper_tokens_issued: u64,
        is_active: bool,
        funding_goal: u64,
        token_price_rate: u64,
        treasury: Balance<SUI>,
        paper_token_symbol: String, // e.g., "PAPER_ARF"
        investment_token_symbol: String, // e.g., "ARF"
        finance_token_type: String, // Dynamic token type identifier
        paper_token_type: String, // Dynamic token type identifier
        walrus_cid: String, // Document CID on Walrus
    }

    /// Project funding capabilities for dynamic tokens
    public struct ProjectFundingCap has key, store {
        id: UID,
        project_id: address,
        project_number: u64,
        // These will store the actual treasury caps as dynamic fields
    }

    /// Events
    public struct ProjectCreated has copy, drop {
        project_id: address,
        project_number: u64,
        creator: address,
        title: String,
        paper_token_symbol: String,
        investment_token_symbol: String,
        funding_goal: u64,
        timestamp: u64,
    }

    public struct ProjectFunded has copy, drop {
        project_id: address,
        project_number: u64,
        investor: address,
        sui_amount: u64,
        tokens_received: u64,
        token_symbol: String,
        timestamp: u64,
    }

    public struct ScholarRewarded has copy, drop {
        project_id: address,
        project_number: u64,
        scholar_address: address,
        tokens_amount: u64,
        token_symbol: String,
        timestamp: u64,
    }

    /// Initialize the project registry (call once)
    public fun init_registry(ctx: &mut TxContext) {
        let registry = ProjectRegistry {
            id: object::new(ctx),
            project_count: 0,
            projects: vector::empty(),
        };
        transfer::share_object(registry);
    }

    /// Create a new research project with unique tokens
    public fun create_research_project(
        registry: &mut ProjectRegistry,
        title: String,
        funding_goal: u64,
        token_price_rate: u64,
        paper_token_suffix: String, // e.g., "ARF" -> becomes "PAPER_ARF"
        investment_token_symbol: String, // e.g., "ARF"
        walrus_cid: String,
        ctx: &mut TxContext
    ) {
        let project_id = object::new(ctx);
        let project_address = object::uid_to_address(&project_id);
        
        // Increment project counter
        registry.project_count = registry.project_count + 1;
        let project_number = registry.project_count;
        
        // Add to registry
        vector::push_back(&mut registry.projects, project_address);
        
        // Create unique token type identifiers
        let paper_token_symbol = paper_token_suffix;
        let finance_token_type = investment_token_symbol;
        let paper_token_type = paper_token_suffix;
        
        // Create the research project
        let project = ResearchProject {
            id: project_id,
            title,
            creator: tx_context::sender(ctx),
            project_number,
            total_funding_received: 0,
            total_finance_tokens_issued: 0,
            total_paper_tokens_issued: 0,
            is_active: true,
            funding_goal,
            token_price_rate: if (token_price_rate == 0) { 100 } else { token_price_rate },
            treasury: balance::zero(),
            paper_token_symbol,
            investment_token_symbol,
            finance_token_type,
            paper_token_type,
            walrus_cid,
        };

        // Create funding capability
        let funding_cap = ProjectFundingCap {
            id: object::new(ctx),
            project_id: project_address,
            project_number,
        };

        // Emit project creation event
        event::emit(ProjectCreated {
            project_id: project_address,
            project_number,
            creator: tx_context::sender(ctx),
            title: project.title,
            paper_token_symbol,
            investment_token_symbol,
            funding_goal,
            timestamp: tx_context::epoch_timestamp_ms(ctx),
        });

        // Transfer ownership
        transfer::transfer(project, tx_context::sender(ctx));
        transfer::transfer(funding_cap, tx_context::sender(ctx));
    }

    /// Get all projects from registry
    public fun get_all_projects(registry: &ProjectRegistry): vector<address> {
        registry.projects
    }

    /// Get project details
    public fun get_project_details(project: &ResearchProject): (
        String, // title
        address, // creator
        u64, // project_number
        String, // paper_token_symbol
        String, // investment_token_symbol
        String, // finance_token_type
        String, // paper_token_type
        String, // walrus_cid
        u64, // total_funding_received
        u64, // funding_goal
        bool, // is_active
    ) {
        (
            project.title,
            project.creator,
            project.project_number,
            project.paper_token_symbol,
            project.investment_token_symbol,
            project.finance_token_type,
            project.paper_token_type,
            project.walrus_cid,
            project.total_funding_received,
            project.funding_goal,
            project.is_active,
        )
    }

    /// Get project token info
    public fun get_project_token_info(project: &ResearchProject): (
        String, // paper_token_symbol
        String, // investment_token_symbol
        String, // finance_token_type
        String, // paper_token_type
        u64, // total_paper_tokens_issued
        u64, // total_finance_tokens_issued
    ) {
        (
            project.paper_token_symbol,
            project.investment_token_symbol,
            project.finance_token_type,
            project.paper_token_type,
            project.total_paper_tokens_issued,
            project.total_finance_tokens_issued,
        )
    }

    /// Get registry stats
    public fun get_registry_stats(registry: &ProjectRegistry): (u64, u64) {
        (registry.project_count, vector::length(&registry.projects))
    }

    /// Check if user has tokens for a specific project
    /// This function returns the token type identifiers that should be used for querying
    public fun get_user_token_types_for_project(project: &ResearchProject): (String, String) {
        (project.finance_token_type, project.paper_token_type)
    }

    /// Fund project with SUI (investors will receive unique project tokens)
    /// Note: This is a simplified version. In practice, you'd need dynamic token creation
    public fun fund_project_with_sui(
        project: &mut ResearchProject,
        payment: Coin<SUI>,
        ctx: &mut TxContext
    ): u64 {
        // Validate project is active
        assert!(project.is_active, EPROJECT_NOT_ACTIVE);
        
        // Get payment amount
        let sui_amount = coin::value(&payment);
        assert!(sui_amount > 0, EINVALID_AMOUNT);
        
        // Calculate tokens to issue
        let tokens_to_issue = sui_amount * project.token_price_rate;
        
        // Add payment to project treasury
        let payment_balance = coin::into_balance(payment);
        balance::join(&mut project.treasury, payment_balance);
        
        // Update project statistics
        project.total_funding_received = project.total_funding_received + sui_amount;
        project.total_finance_tokens_issued = project.total_finance_tokens_issued + tokens_to_issue;
        
        // Emit funding event
        event::emit(ProjectFunded {
            project_id: object::uid_to_address(&project.id),
            project_number: project.project_number,
            investor: tx_context::sender(ctx),
            sui_amount,
            tokens_received: tokens_to_issue,
            token_symbol: project.investment_token_symbol,
            timestamp: tx_context::epoch_timestamp_ms(ctx),
        });

        tokens_to_issue
    }

    /// Reward scholar with paper tokens
    public fun reward_scholar_with_paper_tokens(
        project: &mut ResearchProject,
        scholar_address: address,
        token_amount: u64,
        ctx: &mut TxContext
    ) {
        // Validate caller authorization
        assert!(tx_context::sender(ctx) == project.creator, EUNAUTHORIZED_ACCESS);
        
        // Validate amount
        assert!(token_amount > 0, EINVALID_AMOUNT);
        
        // Update project statistics
        project.total_paper_tokens_issued = project.total_paper_tokens_issued + token_amount;
        
        // Emit scholar reward event
        event::emit(ScholarRewarded {
            project_id: object::uid_to_address(&project.id),
            project_number: project.project_number,
            scholar_address,
            tokens_amount: token_amount,
            token_symbol: project.paper_token_symbol,
            timestamp: tx_context::epoch_timestamp_ms(ctx),
        });
    }

    /// Toggle project active status
    public fun toggle_project_status(
        project: &mut ResearchProject,
        ctx: &mut TxContext
    ) {
        assert!(tx_context::sender(ctx) == project.creator, EUNAUTHORIZED_ACCESS);
        project.is_active = !project.is_active;
    }

    /// Withdraw funds from project treasury
    public fun withdraw_funding(
        project: &mut ResearchProject,
        amount: u64,
        ctx: &mut TxContext
    ) {
        assert!(tx_context::sender(ctx) == project.creator, EUNAUTHORIZED_ACCESS);
        assert!(amount <= balance::value(&project.treasury), EINSUFFICIENT_FUNDING);
        
        let withdrawn = coin::take(&mut project.treasury, amount, ctx);
        transfer::public_transfer(withdrawn, project.creator);
    }
}
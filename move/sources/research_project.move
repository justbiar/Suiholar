/// Suiholar Research Project Module
/// This module handles token distribution and funding for academic research projects
module suiholar::research_project {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use std::string::String;
    use sui::event;
    use sui::coin::{Self, Coin, TreasuryCap};
    use sui::sui::SUI;
    use sui::balance::{Self, Balance};
    use std::option;

    /// Error codes
    const EINSUFFICIENT_FUNDING: u64 = 1;
    const EUNAUTHORIZED_ACCESS: u64 = 2;
    const EPROJECT_NOT_FOUND: u64 = 3;
    const EINVALID_AMOUNT: u64 = 4;
    const EPROJECT_NOT_ACTIVE: u64 = 5;

    /// Project Finance Token ($Arf) - Yatırımcı token'ı
    public struct PROJECT_FINANCE_TOKEN has drop {}

    /// Project Paper Token ($PAPER_ARF) - Akademisyen token'ı  
    public struct PROJECT_PAPER_TOKEN has drop {}

    /// One-Time Witness for PROJECT_FINANCE_TOKEN
    public struct PROJECT_FINANCE_TOKEN_OTW has drop {}

    /// One-Time Witness for PROJECT_PAPER_TOKEN
    public struct PROJECT_PAPER_TOKEN_OTW has drop {}

    /// Research project structure with funding capabilities
    public struct ResearchProject has key, store {
        id: UID,
        title: String,
        creator: address,
        total_funding_received: u64, // Total SUI received
        total_finance_tokens_issued: u64, // Total investment tokens issued
        total_paper_tokens_issued: u64, // Total academic paper tokens issued
        is_active: bool,
        funding_goal: u64, // Target funding amount in SUI (MIST)
        token_price_rate: u64, // 1 SUI = token_price_rate investment tokens (100 default)
        treasury: Balance<SUI>, // Project treasury
        paper_token_symbol: String, // Custom paper token symbol ($PAPER + user suffix)
        investment_token_symbol: String, // Investment token symbol for DAO.fun style
    }

    /// Project funding capabilities
    public struct ProjectFundingCap has key, store {
        id: UID,
        project_id: address, // Reference to ResearchProject
        finance_token_treasury: TreasuryCap<PROJECT_FINANCE_TOKEN>,
        paper_token_treasury: TreasuryCap<PROJECT_PAPER_TOKEN>,
    }

    /// Events
    public struct ProjectFunded has copy, drop {
        project_id: address,
        investor: address,
        sui_amount: u64,
        tokens_received: u64,
        timestamp: u64,
    }

    public struct ScholarRewarded has copy, drop {
        project_id: address,
        scholar_address: address,
        tokens_amount: u64,
        timestamp: u64,
    }

    public struct ProjectCreated has copy, drop {
        project_id: address,
        creator: address,
        title: String,
        funding_goal: u64,
        timestamp: u64,
    }

    /// Create a new research project with funding capabilities
    public entry fun create_research_project(
        title: String,
        funding_goal: u64,
        token_price_rate: u64,
        paper_token_suffix: String, // User-defined suffix for $PAPER token
        investment_token_symbol: String, // Full investment token symbol
        ctx: &mut TxContext
    ) {
        let project_id = object::new(ctx);
        let project_address = object::uid_to_address(&project_id);
        
        // Create the research project
        let project = ResearchProject {
            id: project_id,
            title,
            creator: tx_context::sender(ctx),
            total_funding_received: 0,
            total_finance_tokens_issued: 0,
            total_paper_tokens_issued: 0,
            is_active: true,
            funding_goal,
            token_price_rate: if (token_price_rate == 0) { 100 } else { token_price_rate }, // Default: 1 SUI = 100 investment tokens
            treasury: balance::zero(),
            paper_token_symbol: paper_token_suffix, // Will be displayed as $PAPER{suffix}
            investment_token_symbol,
        };

        // Create treasury capabilities with basic symbols for now
        // Frontend will display custom names using the stored symbol fields
        let (finance_treasury_cap, finance_metadata) = coin::create_currency<PROJECT_FINANCE_TOKEN>(
            PROJECT_FINANCE_TOKEN {},
            9, // decimals
            b"INV", // Investment token symbol
            b"Investment Token",
            b"Token for project investors",
            option::none(),
            ctx
        );

        let (paper_treasury_cap, paper_metadata) = coin::create_currency<PROJECT_PAPER_TOKEN>(
            PROJECT_PAPER_TOKEN {},
            9, // decimals  
            b"PAPER",
            b"Paper Token",
            b"Token for academic contributors",
            option::none(),
            ctx
        );

        // Create funding capability
        let funding_cap = ProjectFundingCap {
            id: object::new(ctx),
            project_id: project_address,
            finance_token_treasury: finance_treasury_cap,
            paper_token_treasury: paper_treasury_cap,
        };

        // Emit project creation event
        event::emit(ProjectCreated {
            project_id: project_address,
            creator: tx_context::sender(ctx),
            title: project.title,
            funding_goal,
            timestamp: tx_context::epoch_timestamp_ms(ctx),
        });

        // Transfer ownership
        transfer::transfer(project, tx_context::sender(ctx));
        transfer::transfer(funding_cap, tx_context::sender(ctx));
        
        // Freeze metadata objects (make them immutable)
        transfer::public_freeze_object(finance_metadata);
        transfer::public_freeze_object(paper_metadata);
    }

    /// YATIRIMCI FONLAMA FONKSİYONU
    /// DAO.fun mantığı: Kullanıcılar SUI ile projeye yatırım yaparak $Arf token'ı alırlar
    public entry fun fund_project(
        project: &mut ResearchProject,
        funding_cap: &mut ProjectFundingCap,
        payment: Coin<SUI>,
        ctx: &mut TxContext
    ) {
        // Validate project is active
        assert!(project.is_active, EPROJECT_NOT_ACTIVE);
        
        // Validate funding cap belongs to this project
        assert!(funding_cap.project_id == object::uid_to_address(&project.id), EPROJECT_NOT_FOUND);
        
        // Get payment amount
        let sui_amount = coin::value(&payment);
        assert!(sui_amount > 0, EINVALID_AMOUNT);
        
        // Calculate $Arf tokens to mint (1 SUI = token_price_rate $Arf tokens)
        let tokens_to_mint = sui_amount * project.token_price_rate;
        
        // Mint PROJECT_FINANCE_TOKEN ($Arf) for investor
        let finance_tokens = coin::mint(
            &mut funding_cap.finance_token_treasury,
            tokens_to_mint,
            ctx
        );
        
        // Add payment to project treasury
        let payment_balance = coin::into_balance(payment);
        balance::join(&mut project.treasury, payment_balance);
        
        // Update project statistics
        project.total_funding_received = project.total_funding_received + sui_amount;
        project.total_finance_tokens_issued = project.total_finance_tokens_issued + tokens_to_mint;
        
        // Transfer tokens to investor (transaction sender)
        let investor = tx_context::sender(ctx);
        transfer::public_transfer(finance_tokens, investor);
        
        // Emit funding event
        event::emit(ProjectFunded {
            project_id: object::uid_to_address(&project.id),
            investor,
            sui_amount,
            tokens_received: tokens_to_mint,
            timestamp: tx_context::epoch_timestamp_ms(ctx),
        });
    }

    /// AKADEMİSYEN PAYI DAĞITIM FONKSİYONU
    /// Bu fonksiyon PROJECT_PAPER_TOKEN ($PAPER_ARF) basıp belirli bir adrese gönderir
    public entry fun reward_scholar(
        project: &mut ResearchProject,
        funding_cap: &mut ProjectFundingCap,
        scholar_address: address,
        token_amount: u64,
        ctx: &mut TxContext
    ) {
        // TODO: VSC/KYC Kontrolü Ekle
        // Gelecekte bu fonksiyona VSC (Verified Scholar Credential) ve KYC kontrolü eklenecek
        
        // Validate project exists and funding cap matches
        assert!(funding_cap.project_id == object::uid_to_address(&project.id), EPROJECT_NOT_FOUND);
        
        // Validate caller authorization (currently only project creator)
        assert!(tx_context::sender(ctx) == project.creator, EUNAUTHORIZED_ACCESS);
        
        // Validate amount
        assert!(token_amount > 0, EINVALID_AMOUNT);
        
        // Mint PROJECT_PAPER_TOKEN ($PAPER_ARF) for scholar
        let paper_tokens = coin::mint(
            &mut funding_cap.paper_token_treasury,
            token_amount,
            ctx
        );
        
        // Update project statistics
        project.total_paper_tokens_issued = project.total_paper_tokens_issued + token_amount;
        
        // Transfer tokens to scholar
        transfer::public_transfer(paper_tokens, scholar_address);
        
        // Emit scholar reward event
        event::emit(ScholarRewarded {
            project_id: object::uid_to_address(&project.id),
            scholar_address,
            tokens_amount: token_amount,
            timestamp: tx_context::epoch_timestamp_ms(ctx),
        });
    }

    /// Withdraw funds from project treasury (only for project creator)
    public entry fun withdraw_funding(
        project: &mut ResearchProject,
        amount: u64,
        ctx: &mut TxContext
    ) {
        assert!(tx_context::sender(ctx) == project.creator, EUNAUTHORIZED_ACCESS);
        assert!(amount <= balance::value(&project.treasury), EINSUFFICIENT_FUNDING);
        
        let withdrawn = coin::take(&mut project.treasury, amount, ctx);
        transfer::public_transfer(withdrawn, project.creator);
    }

    /// Toggle project active status
    public entry fun toggle_project_status(
        project: &mut ResearchProject,
        ctx: &mut TxContext
    ) {
        assert!(tx_context::sender(ctx) == project.creator, EUNAUTHORIZED_ACCESS);
        project.is_active = !project.is_active;
    }

    /// Getter functions
    public fun get_project_funding_info(project: &ResearchProject): (u64, u64, u64, u64, bool) {
        (
            project.total_funding_received,
            project.total_finance_tokens_issued,
            project.total_paper_tokens_issued,
            project.funding_goal,
            project.is_active
        )
    }

    public fun get_project_token_symbols(project: &ResearchProject): (String, String) {
        (project.paper_token_symbol, project.investment_token_symbol)
    }

    public fun get_project_treasury_balance(project: &ResearchProject): u64 {
        balance::value(&project.treasury)
    }

    public fun get_token_price_rate(project: &ResearchProject): u64 {
        project.token_price_rate
    }

    public fun get_project_creator(project: &ResearchProject): address {
        project.creator
    }

    public fun calculate_tokens_for_sui(project: &ResearchProject, sui_amount: u64): u64 {
        sui_amount * project.token_price_rate
    }

    // ======================== TOKEN SORGULAMA YARDIMCI FONKSİYONLARI ========================
    
    /// NOT: Sui blockchain'de token sorgulamaları genellikle SDK tarafından yapılır.
    /// Bu fonksiyonlar Move tarafında temel bilgi almanız için eklenmiştir.
    /// Gerçek kullanımda TypeScript SDK'dan şu şekilde sorgulayın:
    /// 
    /// // Paper token'ları sorgulamak için:
    /// const paperTokens = await client.getCoins({
    ///     owner: userAddress,
    ///     coinType: `${PACKAGE_ID}::research_project::PROJECT_PAPER_TOKEN`
    /// });
    /// 
    /// // Finance token'ları sorgulamak için:
    /// const financeTokens = await client.getCoins({
    ///     owner: userAddress, 
    ///     coinType: `${PACKAGE_ID}::research_project::PROJECT_FINANCE_TOKEN`
    /// });

    /// Bu fonksiyon sadece bu proje ile ilgili istatistikleri verir
    /// Gerçek token sayıları SDK üzerinden sorgulanmalıdır
    public fun get_project_token_info(project: &ResearchProject): (u64, u64) {
        (project.total_paper_tokens_issued, project.total_finance_tokens_issued)
    }

    /// Proje sahibinin toplam çıkardığı token istatistikleri
    public fun get_creator_token_stats(project: &ResearchProject): (address, u64, u64) {
        (
            project.creator,
            project.total_paper_tokens_issued,
            project.total_finance_tokens_issued
        )
    }

    /// Belirli bir SUI miktarı için alınacak token sayısını hesapla
    public fun estimate_tokens_for_investment(project: &ResearchProject, sui_amount: u64): u64 {
        if (!project.is_active) {
            0
        } else {
            sui_amount * project.token_price_rate
        }
    }

    /// Proje finansman durumu özet bilgisi
    public fun get_funding_summary(project: &ResearchProject): (u64, u64, u64, bool) {
        (
            project.total_funding_received,
            project.funding_goal,
            balance::value(&project.treasury),
            project.is_active
        )
    }

    // ======================== SİSTEM BİLGİLERİ ========================

    /// Bu fonksiyonlar frontend'de token tiplerini almak için kullanılabilir
    public fun get_paper_token_type(): std::ascii::String {
        std::ascii::string(b"PROJECT_PAPER_TOKEN")
    }

    public fun get_finance_token_type(): std::ascii::String {
        std::ascii::string(b"PROJECT_FINANCE_TOKEN")
    }
}